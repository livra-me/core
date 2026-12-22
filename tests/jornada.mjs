/*! Livra.me · JeanCarloEM.com · github.com/livra-me/core · Proprietário · FT-005 A9 */
import {chromium} from 'playwright-core'
import {preview} from 'vite'
import assert from 'node:assert/strict'
import {mkdirSync,writeFileSync,readFileSync} from 'node:fs'
import {cpus,release,arch} from 'node:os'
import {createHash} from 'node:crypto'
import {execFileSync} from 'node:child_process'

const pares=Number(process.argv[2]??30),pistas=Number(process.argv[3]??1)
assert(Number.isSafeInteger(pares)&&pares>0&&Number.isSafeInteger(pistas)&&pistas>=1&&pistas<=pares)
const rede={offline:false,latency:800,downloadThroughput:50000/8,uploadThroughput:20000/8}
const servidor=await preview({preview:{host:'127.0.0.1',port:4188,strictPort:true}})
const base=servidor.resolvedUrls.local[0]
const browser=await chromium.launch({channel:'chrome'})
const pasta='tmp/campanha'
mkdirSync(pasta,{recursive:true})
const meta={inicio:new Date(),cpu:cpus()[0].model,arch:arch(),sistema:release(),chrome:browser.version(),pares,pistas,rede,
  commit:execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim(),
  home:createHash('sha256').update(readFileSync('dist/web/index.html')).digest('hex')}
const amostras=[]

/** Uma página por visita. A segunda compartilha apenas o contexto e o armazenamento da primeira. */
async function medir(ctx,perfil,cache,par){
  const p=await ctx.newPage()
  p.setDefaultTimeout(90000)
  const cdp=await ctx.newCDPSession(p)
  await cdp.send('Network.enable')
  await cdp.send('Performance.enable')
  if(perfil==='2G')await cdp.send('Network.emulateNetworkConditions',rede)
  const pedidos=new Map(),erros=[]
  p.on('pageerror',e=>erros.push(e.message))
  cdp.on('Network.requestWillBeSent',e=>{
    if(!e.request.url.startsWith('http'))return
    const url=new URL(e.request.url)
    if(!url.href.startsWith(base)||e.request.method!=='GET')erros.push(url.origin)
    pedidos.set(e.requestId,{path:url.pathname,tipo:e.type,bytes:0})
  })
  cdp.on('Network.responseReceived',e=>{
    const item=pedidos.get(e.requestId)
    if(item){item.status??=e.response.status;item.mime=e.response.mimeType}
    if(e.response.status>=400)erros.push(e.response.status+' '+e.response.url)
  })
  cdp.on('Network.responseReceivedExtraInfo',e=>{
    const item=pedidos.get(e.requestId)
    if(item)item.status=e.statusCode
  })
  cdp.on('Network.loadingFinished',e=>{
    const item=pedidos.get(e.requestId)
    if(item)item.bytes=e.encodedDataLength
  })
  let pico=0
  const metricas=async()=>{
    const {metrics}=await cdp.send('Performance.getMetrics')
    const m=Object.fromEntries(metrics.map(x=>[x.name,x.value]))
    pico=Math.max(pico,m.JSHeapUsedSize)
    return m.TaskDuration
  }
  const cpu=await metricas()
  // FCP e disponibilidade do formulário são relativos ao início da navegação.
  await p.goto(base)
  await p.locator('#calcular').waitFor()
  await metricas()
  await p.waitForFunction(()=>performance.getEntriesByName('first-contentful-paint').length>0)
  const tela=await p.evaluate(()=>performance.getEntriesByName('first-contentful-paint')[0].startTime)
  await p.evaluate(()=>{location.hash='xmf'})
  await p.locator('#rentabilidade:enabled').waitFor()
  const formulario=await p.evaluate(()=>performance.now())
  await metricas()
  await p.fill('[name=pm]','100')
  await p.fill('[name=nm]','12')
  const enviar=p.getByRole('button',{name:'Calcular meu plano',exact:true})
  await enviar.waitFor()
  // Não incluir o tempo dos comandos do teste como tempo de processamento.
  await p.evaluate(()=>document.querySelector('#editar').addEventListener('submit',()=>{
    window.envio=performance.now()
    const obs=new MutationObserver(()=>{
      if(document.querySelector('#resposta strong')){
        window.termino=performance.now()
        obs.disconnect()
      }
    })
    obs.observe(document.body,{subtree:true,childList:true})
  },{once:true}))
  await enviar.click()
  const saldo=await p.locator('#resposta strong').first().innerText()
  const [envio,resultado]=await p.evaluate(()=>[window.envio,window.termino])
  const tarefa=1000*(await metricas()-cpu)
  const recursos=await p.evaluate(()=>performance.getEntriesByType('resource').map(x=>[new URL(x.name).pathname,x.transferSize,x.encodedBodySize]))
  const itens=[...pedidos.values()]
  for(const item of itens){
    if(item.path.includes('calculo.worker')&&!item.bytes){
      const r=recursos.find(x=>x[0]===item.path)
      if(r){item.bytes=r[1];item.fonte='ResourceTiming'}
    }
  }
  const tipos={Document:0,Script:0,Image:0,Stylesheet:0,Fetch:0,Other:0}
  for(const item of itens)tipos[item.tipo]=(tipos[item.tipo]??0)+item.bytes
  assert.deepEqual(erros,[])
  assert(tela>0&&resultado>=envio&&envio>=formulario&&pico>0&&tarefa>0,JSON.stringify({tela,resultado,envio,formulario,pico,tarefa}))
  assert(!itens.some(i=>i.tipo==='Media'))
  // O Chrome pode revalidar o favicon numa troca de fragmento. Contar o 304 sem atribuir um segundo corpo.
  const corpos=itens.filter(i=>i.bytes>0&&i.status!==304)
  assert.equal(new Set(corpos.map(i=>i.path)).size,corpos.length,JSON.stringify(itens))
  assert.equal(itens.filter(i=>i.path==='/indicadores.json').length,cache?0:1)
  await p.close()
  return {perfil,cache,par,saldo,tela,formulario,resultado,interacao:envio-formulario,
    calculo:resultado-envio,tecnico:formulario+resultado-envio,tarefa,pico,
    bytes:Object.values(tipos).reduce((a,b)=>a+b,0),pedidos:itens.length,...tipos,itens}
}

/** Mantém a ordem fria/quente para cada par e alterna a ordem dos perfis. */
async function executar(pista){
  for(let i=pista;i<pares;i+=pistas){
    for(const perfil of i%2?['2G','livre']:['livre','2G']){
      const ctx=await browser.newContext({viewport:{width:390,height:844},reducedMotion:'reduce'})
      try{
        for(const cache of [false,true])amostras.push(await medir(ctx,perfil,cache,i))
        console.log(perfil,i,'OK')
      }finally{await ctx.close()}
    }
  }
}

/** Mediana convencional e p95 pelo posto superior, sem excluir extremos. */
function resumir(itens){
  assert.equal(itens.length,pares)
  const resumo={}
  for(const k of Object.keys(itens[0]).filter(k=>k!=='par'&&typeof itens[0][k]==='number')){
    const v=itens.map(i=>i[k]).sort((a,b)=>a-b)
    resumo[k]=[(v[Math.floor((pares-1)/2)]+v[Math.floor(pares/2)])/2,v[Math.ceil(.95*pares)-1]]
  }
  return resumo
}
const resumo={}
try{
  await Promise.all(Array.from({length:pistas},(_,i)=>executar(i)))
  assert.equal(new Set(amostras.map(a=>a.saldo)).size,1)
  for(const perfil of ['livre','2G'])for(const cache of [false,true]){
    resumo[perfil+(cache?'-quente':'-fria')]=resumir(amostras.filter(i=>i.perfil===perfil&&i.cache===cache))
  }
  console.log(JSON.stringify(resumo))
}finally{
  writeFileSync(pasta+'/jornada-'+pares+'.json',JSON.stringify({meta,fim:new Date(),resumo,amostras},null,2))
  await browser.close()
  await servidor.close()
}
