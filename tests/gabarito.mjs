// Livra.me · JeanCarloEM.com · https://github.com/livra-me/core · MPL-2.0 · FT-025 N14
import {execFileSync} from 'node:child_process'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'

/** Carrega os mesmos casos do oráculo sem deduzir respostas do produto. */
export function suite(){
  return JSON.parse(execFileSync(process.env.PYTHON||'python',['-B','tests/gabarito.py'],
    {encoding:'utf8',maxBuffer:16*1024*1024}))
}
/** Confere o contrato observável inclusive a ausência de valor nos erros. */
export function conferir({id,esperado},r){
  for(const [key,value] of Object.entries(esperado))
    assert.deepEqual(r[key],value,id+' '+key+' '+JSON.stringify([r[key],value]))
  if(r.estado!=='unico')assert.equal(r.valor,undefined,id)
  if(id.startsWith('inversa-')){
    const ramo=id.split('-')[1],a=ramo==='retirada'?0:24,b={patrimonio:0,retirada:24,renda:36}[ramo]
    const mi=ramo==='retirada'?360000:120000
    assert.deepEqual(r.serie.map(x=>x.fim),Array.from({length:a+b+1},(_,m)=>mi+10000*(Math.min(m,a)-Math.max(m-a,0))),id)
  }
  if(id==='poder-de-compra')assert.equal(r.serie.at(-1).fim,106178)
  if(id==='deficit-antecipado')assert.deepEqual(r.pontos[0].deficit,{mes:2,falta:50})
  if(id==='deficit')assert.equal(r.pontos[0].deficit.mes,12)
  if(id==='direto')assert.deepEqual(r.serie.map(x=>x.fim),Array.from({length:13},(_,i)=>i*10000))
}
/** Reaplica a mesma prova de motor, série e fechamento usada pela ABI nativa. */
export function conferirLote(alvo,casos,resultados,registrar=true){
  assert.equal(resultados.length,casos.length)
  const input=JSON.stringify(Object.fromEntries(casos.map(({id},i)=>[id,resultados[i]])))
  execFileSync(process.env.PYTHON||'python',['-B','tests/resultados.py',alvo],{input,
    env:registrar?process.env:{...process.env,LIVRA_REGISTRAR:'0'}})
}
/** Exercita o ESM ou o adaptador Rust sem aceitar contingência silenciosa. */
export async function validar(dir,wasm=false){
  const importar=n=>import(pathToFileURL(resolve(dir,n)))
  const m=await importar('motor.js')
  const api=wasm?m.criarWasm(new WebAssembly.Module((await import('node:fs')).readFileSync(resolve(dir,'motor.wasm')))):
    {...await importar('livra.js'),resolver:m.resolver}
  const casos=suite(),falhas=[],resultados=[]
  for(const c of casos){
    try{
      const r=await api[c.operacao](c.entrada,c.cancelado?AbortSignal.abort():undefined)
      conferir(c,r)
      resultados.push(r)
      if(wasm)assert.match(r.motor,/^rust-wasm/)
    }catch(err){falhas.push(c.id+' '+err.message)}
  }
  assert.equal(falhas.length,0,falhas.slice(0,12).join('\n'))
  conferirLote(wasm?'wasm':'ts',casos,resultados)
  console.log(wasm?'Rust/WASM':'TS',casos.length,'casos aprovados')
  return resultados
}

/** N2. Compara a representação JSON pública. O nome e o custo do motor variam. */
export function comparar(casos,origem,destino){
  function observavel({motor,passos,avaliacoes,...dados}){
    return JSON.parse(JSON.stringify(dados))
  }
  assert.equal(origem.length,casos.length)
  assert.equal(destino.length,casos.length)
  for(const [i,c] of casos.entries())
    assert.deepEqual(observavel(origem[i]),observavel(destino[i]),c.id)
  console.log('Comparação de respostas e séries completas',casos.length,'OK')
}
if(import.meta.url===pathToFileURL(process.argv[1]).href){
  const dir=process.argv[2]||'dist/core/browser'
  if(process.argv.includes('--comparar'))comparar(suite(),await validar(dir),await validar(dir,true))
  else await validar(dir,process.argv.includes('--wasm'))
}
