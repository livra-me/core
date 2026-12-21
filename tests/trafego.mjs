/*! Livra.me · JeanCarloEM.com · https://github.com/livra-me/core · Proprietário · RCF.md FT-005 */
import {chromium} from 'playwright-core'
import {preview} from 'vite'
import assert from 'node:assert/strict'
import {mkdirSync,writeFileSync} from 'node:fs'

/** Medição optativa com fontes reais. CDP contabiliza respostas, inclusive cabeçalhos. */
const dir='tmp/campanha'
mkdirSync(dir,{recursive:true})
const server=await preview({preview:{host:'127.0.0.1',port:4177,strictPort:true}})
const base=server.resolvedUrls.local[0]
const browser=await chromium.launch({channel:'chrome'})
const medidas=[]
try{
  for(const lenta of [false,true]){
    const ctx=await browser.newContext({viewport:{width:390,height:844}})
    const p=await ctx.newPage()
    p.setDefaultTimeout(18000)
    const cdp=await ctx.newCDPSession(p)
    await cdp.send('Network.enable')
    const requisicoes=new Map()
    let inicio=0,fase=''
    const tempo=()=>Math.round(performance.now()-inicio)
    cdp.on('Network.requestWillBeSent',e=>{
      const url=new URL(e.request.url)
      if(!['api.bcb.gov.br','servicodados.ibge.gov.br'].includes(url.hostname))return
      const serie=url.pathname.match(/sgs\.(\d+)/)?.[1]??'IBGE'
      requisicoes.set(e.requestId,{serie,fase,inicio:tempo(),corpo:0})
    })
    cdp.on('Network.dataReceived',e=>{
      const r=requisicoes.get(e.requestId)
      if(r)r.corpo+=e.dataLength
    })
    cdp.on('Network.loadingFinished',e=>{
      const r=requisicoes.get(e.requestId)
      if(r)Object.assign(r,{fim:tempo(),bytes:e.encodedDataLength})
    })
    for(const cache of [false,true]){
      requisicoes.clear()
      inicio=performance.now();fase='página'
      await p.goto(base)
      await p.locator('#calcular').waitFor()
      assert(![...requisicoes.values()].some(r=>r.serie!=='IBGE'))
      if(lenta)await cdp.send('Network.emulateNetworkConditions',{offline:false,latency:300,downloadThroughput:50000,uploadThroughput:25000})
      fase='simulador';inicio=performance.now()
      await p.evaluate(()=>{location.hash='xmf'})
      await p.locator('#rentabilidade').waitFor()
      const abertura=tempo()
      await p.fill('input[name=pm]','100')
      await p.fill('input[name=nm]','12')
      const clique=tempo()
      await p.getByRole('button',{name:'Calcular meu plano',exact:true}).click()
      await p.locator('#resposta, #erro-formulario').first().waitFor()
      const resultado=tempo()
      await p.waitForFunction(()=>!document.querySelector('#editar progress'))
      const completo=tempo()
      const opcoes=await p.locator('#rentabilidade option').allTextContents()
      const registros=[...requisicoes.values()]
      const medida={lenta,cache,abertura,clique,resultado,completo,opcoes,registros,
        bytes:registros.reduce((s,r)=>s+(r.bytes??0),0),corpo:registros.reduce((s,r)=>s+r.corpo,0)}
      console.log(JSON.stringify(medida))
      medidas.push(medida)
      await p.locator('div:has(>#rentabilidade)').screenshot({path:dir+'/taxas.png'})
      assert(await p.locator('#resposta').count(),await p.locator('#erro-formulario').allTextContents()+'')
      assert(!opcoes.some(o=>/indisponível|estimando/.test(o)))
      if(cache)assert(!registros.some(r=>r.fase==='simulador'))
    }
    await ctx.close()
  }
}finally{
  writeFileSync(dir+'/trafego.json',JSON.stringify(medidas,null,2))
  await browser.close()
  await server.close()
}
