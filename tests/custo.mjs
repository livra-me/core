/*! Livra.me · JeanCarloEM.com · https://github.com/livra-me/core · Proprietário · RCF.md FT-005 */
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import assert from 'node:assert/strict'
import {createServer} from 'vite'
import {chromium} from 'playwright-core'

// Mesma janela para os dois caminhos. Sem rede externa, pintura ou custo do IndexedDB.
const texto=readFileSync('src/web/public/indicadores.json','utf8')
const blocos=Object.keys(JSON.parse(texto).d).map(k=>{
  const lista=JSON.parse(gunzipSync(readFileSync('dados/originais/'+k+'.json.gz')))
  return lista.filter(b=>b.q.meses===60).at(-1)
})
const server=await createServer({configFile:false,root:'src',publicDir:false,server:{host:'127.0.0.1',hmr:false}})
await server.listen()
const browser=await chromium.launch({channel:'chrome'})
try{
  const p=await browser.newPage()
  const base=server.resolvedUrls.local[0]
  await p.route(base,r=>r.fulfill({contentType:'text/html',body:'<!doctype html>'}))
  await p.goto(base)
  const tempos=await p.evaluate(async ({texto,blocos})=>{
    const {validarSerie,derivar}=await import('/integracoes/mercado.ts')
    const {conferir}=await import('/integracoes/consolidado.ts')
    const amostras={fontes:[],consolidado:[]}
    let controle=0
    for(let i=0;i<22;i++)for(const k of i%2?['fontes','consolidado']:['consolidado','fontes']){
      const inicio=performance.now()
      for(let j=0;j<10;j++){
        if(k==='fontes'){
          for(const {q,sgs,ibge} of blocos){
            const amostra=validarSerie(q,sgs,ibge)
            controle+=derivar(q,{amostra,obtido:Date.now()}).mensal
          }
        }else{
          const b=await conferir(JSON.parse(texto))
          for(const x of Object.values(b.d))controle+=x.j[60][0]
        }
      }
      if(i>=2)amostras[k].push((performance.now()-inicio)/10)
    }
    if(!Number.isFinite(controle))throw Error('Resultado inválido')
    return Object.fromEntries(Object.entries(amostras).map(([k,a])=>{
      a.sort((a,b)=>a-b)
      return [k,(a[9]+a[10])/2]
    }))
  },{texto,blocos})
  assert(tempos.consolidado>0&&tempos.fontes>0)
  console.log('Mediana em ms por conjunto de quatro séries de 60 meses',tempos)
}finally{await browser.close();await server.close()}
