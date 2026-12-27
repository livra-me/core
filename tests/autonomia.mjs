/*! Livra.me · JeanCarloEM.com · https://github.com/livra-me/core · MPL-2.0 · FT-025 N10–15 */
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {mkdtempSync,readFileSync,readdirSync} from 'node:fs'
import {join} from 'node:path'
import {chromium} from 'playwright-core'
import {suite,conferir,conferirLote,comparar} from './gabarito.mjs'

import {validarA1,casosA1,chamar,anexar} from './auxiliares.mjs'

const dir=mkdtempSync('dist/core/web-')
execFileSync(process.env.PYTHON||'python',['-B','-m','zipfile','-e','dist/core/livra-wasm32-browser.zip',dir])
const casos=suite(),isolados=[]
const mod=new WebAssembly.Module(readFileSync(join(dir,'motor.wasm')))
assert.deepEqual(WebAssembly.Module.imports(mod),[{module:'env',name:'linha',kind:'function'}])
const w=new WebAssembly.Instance(mod,{env:{linha(){throw Error('Retorno ao JS durante cálculo')}}}).exports
function executar(pedido){
  const b=Buffer.isBuffer(pedido)?pedido:Buffer.from(JSON.stringify(pedido)),p=w.livra_reservar(b.length)
  assert(p)
  let r
  try{
    new Uint8Array(w.memory.buffer,p,b.length).set(b)
    r=w.livra_executar(p,b.length)
    assert(r)
    return JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(
      new Uint8Array(w.memory.buffer,w.livra_dados(r),w.livra_tamanho(r))))
  }finally{
    if(r)w.livra_liberar(r)
    w.livra_devolver(p,b.length)
  }
}
validarA1(executar)
assert.equal(w.livra_reservar(4194305),0)
for(const {operacao,entrada,cancelado,...c} of casos){
  const r=executar({operacao,entrada,cancelado})
  assert.match(r.motor,/^rust-wasm-/)
  conferir(c,r)
  isolados.push(r)
}
conferirLote('wasm',casos,isolados,false)
console.log('WASM isolado',casos.length,'casos, memória linear',w.memory.buffer.byteLength)
// N12. Alternar respostas válidas, canceladas e inválidas na mesma instância.
// A memória linear só cresce. Após aquecer o alocador, o lote deve reutilizar as páginas.
const direto=casos.find(c=>c.id==='direto')
const pedido={operacao:direto.operacao,entrada:direto.entrada}
const invalido=Buffer.alloc(4*1024*1024,0xff)
assert.equal(w.livra_reservar(0),0)
function lote(){
  assert.deepEqual(executar(invalido),{estado:'invalido',codigo:'json'})
  for(let i=0;i<64;i++){
    assert.equal(executar({...pedido,cancelado:true}).estado,'cancelado')
    assert.deepEqual(executar(Buffer.from('{')),{estado:'invalido',codigo:'json'})
    conferir(direto,executar(pedido))
  }
}
lote()
lote()
const memoria=w.memory.buffer.byteLength
for(let i=0;i<16;i++){
  lote()
  assert.equal(w.memory.buffer.byteLength,memoria)
}
console.log('WASM após aquecimento, 16 lotes sem crescimento de memória linear',memoria)

// O primeiro resultado confirma que o Worker entrou no lote com o motor correto.
// A interrupção é do Worker inteiro. O consumidor cria outra instância para retomar.
const interrupcao=`
self.onmessage=async({data})=>{
  try{
    const {iniciarMotor}=await import('./motor.js')
    const api=await iniciarMotor()
    for(let i=0;i<data.quantidade;i++){
      const r=api.projetar(data.entrada)
      if(i===0)postMessage({motor:r.motor,valor:r.valor})
    }
    postMessage({fim:true})
  }catch(e){postMessage({erro:String(e)})}
}`
async function interromper(p){
  const entrada=casos.find(c=>c.id==='vinculado-1440').entrada
  const eventos=await p.evaluate(entrada=>new Promise((ok,erro)=>{
    const lista=[]
    let ativo
    const limite=setTimeout(()=>{ativo?.terminate();erro(Error('Lote não concluído'))},30000)
    function rodar(quantidade){
      const w=ativo=new Worker('/lote.js',{type:'module'})
      w.onerror=e=>{clearTimeout(limite);w.terminate();erro(Error(e.message))}
      w.onmessage=({data})=>{
        lista.push({quantidade,...data})
        if(data.erro){clearTimeout(limite);w.terminate();erro(Error(data.erro));return}
        if(quantidade>1){
          w.terminate()
          rodar(1)
        }else if(data.fim){
          w.terminate()
          clearTimeout(limite)
          ok(lista)
        }
      }
      w.postMessage({entrada,quantidade})
    }
    rodar(100)
  }),entrada)
  assert.deepEqual(eventos,[
    {quantidade:100,motor:'rust-wasm-decimal',valor:720},
    {quantidade:1,motor:'rust-wasm-decimal',valor:720},
    {quantidade:1,fim:true}
  ])
  console.log('Worker WASM interrompido durante o lote e recriado com sucesso')
}

// A distribuição TS recebe um executor v1 de teste. O Worker WASM não o recebe.
const legado='var module={exports:{}};\n'+readFileSync('legado/backend/calc.js','utf8')+'\n'
const worker=`
${chamar.toString()}
self.onmessage=async({data:{lista:data,fichas}})=>{
  try{
    const m=await import('./motor.js')
    const api={...m,...await m.iniciarMotor()}
    const executor=(nome,args)=>new Promise((ok,erro)=>{
      if(api.motor!=='ts-v2'||!['fv','xai'].includes(nome))return erro(Error('Executor inesperado'))
      if(module.exports['__'+nome](...args,null,ok))erro(Error(nome))
    })
    const respostas=[]
    for(const {operacao,entrada} of fichas)respostas.push(await chamar(api,operacao,entrada,executor))
    const resultados=[]
    for(const {operacao,entrada,cancelado} of data)resultados.push(await api[operacao](entrada,cancelado?AbortSignal.abort():undefined))
    let erro
    try{api.mensal('-1')}catch(e){erro=e.message}
    const direto=resultados[data.findIndex(c=>c.id==='direto')]
    postMessage({motor:api.motor,resultados,respostas,erro,total:api.fechar(direto.serie,12).final,
      mensal:api.mensal('4095'),duracao:api.duracao(120,480),prazo:api.prazo('nm'),
      taxa:api.taxa('ir'),ler:api.ler('mi','0.01',12),faixa:api.faixa('nm',1440),
      campos:api.campos,ativos:api.independentes('retirada'),alvo:api.validar(data[0].entrada).alvo})
  }catch(e){postMessage({falha:String(e.stack||e)})}
}`
const browser=await chromium.launch({channel:'chrome'})
try{
  for(const puro of [true,false]){
    const base=puro?'dist/core/ts':dir
    const arquivos=readdirSync(base)
    if(puro)for(const n of arquivos){
      assert(!n.endsWith('.wasm'))
      if(n.endsWith('.js'))assert.doesNotMatch(readFileSync(join(base,n),'utf8'),/WebAssembly|motor\.wasm/)
    }
    const ctx=await browser.newContext({serviceWorkers:'block'})
    const raiz='https://core.invalid/',vistos=[]
    await ctx.route('**/*',rota=>{
      const n=rota.request().url().slice(raiz.length)
      if(!n)return rota.fulfill({contentType:'text/html',body:'<!doctype html>'})
      if(n==='worker.js')return rota.fulfill({contentType:'text/javascript',body:(puro?legado:'')+worker})
      if(n==='lote.js')return rota.fulfill({contentType:'text/javascript',body:interrupcao})
      vistos.push(n)
      if(!arquivos.includes(n))return rota.abort()
      return rota.fulfill({contentType:n.endsWith('wasm')?'application/wasm':'text/javascript',body:readFileSync(join(base,n))})
    })
    const p=await ctx.newPage()
    await p.goto(raiz)
    const {motor,resultados,respostas,falha,...aux}=await p.evaluate(lista=>new Promise((ok,erro)=>{
      const w=new Worker('/worker.js',{type:lista.tipo})
      const t=setTimeout(()=>{w.terminate();erro(Error('Tempo excedido'))},120000)
      w.onerror=e=>erro(Error(e.message))
      w.onmessage=e=>{clearTimeout(t);w.terminate();ok(e.data)}
      w.postMessage(lista)
    }),{tipo:puro?'classic':'module',lista:casos.map(({operacao,entrada,id,cancelado})=>({operacao,entrada,id,cancelado})),
        fichas:casosA1.map(({operacao,entrada})=>({operacao,entrada}))})
    assert(!falha,falha)
    assert.equal(respostas.length,casosA1.length)
    respostas.forEach((r,i)=>assert.deepEqual(r,casosA1[i].esperado,motor+' '+casosA1[i].id))
    assert.equal(motor,puro?'ts-v2':'rust-wasm-v2')
    assert.equal(vistos.filter(n=>n==='motor.wasm').length,puro?0:1)
    if(!puro)assert(!vistos.some(n=>n.startsWith('livra')||n.startsWith('precisao')))
    assert.deepEqual(aux,{erro:'Taxa anual fora da faixa.',total:120000,mensal:'1.000000000000',
      duracao:360,prazo:true,taxa:true,ler:.01,faixa:[0,1440],alvo:'mf',
      campos:['mi','pm','nm','i','cm','pa','na','ca','mf','ir','pi'],
      ativos:['mi','i','pa','ca','na','mf']})
    assert.equal(resultados.length,casos.length)
    resultados.forEach((r,i)=>{assert.match(r.motor,puro?/^ts-/:/^rust-wasm-/);conferir(casos[i],r)})
    conferirLote(puro?'ts':'worker',casos,resultados,!puro)
    if(!puro)anexar('worker',respostas)
    comparar(casos,isolados,resultados)
    console.log('Worker',motor,resultados.length,'casos e',respostas.length,'auxiliares OK')
    if(!puro){
      await interromper(p)
      assert.equal(vistos.filter(n=>n==='motor.wasm').length,3)
      assert(!vistos.some(n=>n.startsWith('livra')||n.startsWith('precisao')))
    }
    await ctx.close()
  }
}finally{await browser.close()}
