/*! Livra.me · JeanCarloEM.com · https://github.com/livra-me/core · Proprietário · FT-005 A11 */
import assert from 'node:assert/strict'
import {gzipSync} from 'node:zlib'

/** O teto permanece ancorado à Home anterior às issues, mesmo após aumentos pequenos sucessivos. */
export function conferirAbertura({html,css,js,imagens,pedidos}){
  const codigo=html+css+js,total=codigo+imagens
  assert(html>0&&html<=10000,'A11 · HTML')
  assert(css>0&&css<=15000,'A11 · CSS')
  assert(js>0&&js<=30000,'A11 · JS inicial')
  assert(pedidos<=6&&total<=60000,'A11 · abertura')
  // Base 993df8d. O total inclui SVG gzip, foto AVIF e ícone PNG em formato de entrega.
  for(const [nome,bytes,base] of [['HTML + CSS + JS',codigo,26353],['total',total,55442]]){
    const delta=bytes-base
    assert(delta*100<=10*base,'A11 · crescimento acumulado acima de 10% em '+nome)
    if(delta*100>5*base)console.warn('A11 · investigar crescimento em '+nome,delta,'bytes')
  }
  return {html,css,js,imagens,pedidos,codigo,total}
}

/** Observa a primeira navegação sem simulação. A prévia local fornece os corpos descomprimidos. */
export async function medirAbertura(browser,base){
  const p=await browser.newPage({viewport:{width:390,height:844}})
  const recursos=new Map(),falhas=[]
  try{
    await p.route('**/*',async rota=>{
      const req=rota.request(),url=req.url()
      if(!url.startsWith(base)||req.method()!=='GET'||recursos.has(url)){
        falhas.push(url)
        return rota.abort()
      }
      recursos.set(url,req.resourceType())
      return rota.continue()
    })
    const respostas=new Map()
    p.on('response',r=>respostas.set(r.url(),r))
    await p.goto(base,{waitUntil:'networkidle'})
    assert.deepEqual(falhas,[])
    // O Playwright pode omitir a requisição de favicon do Chrome. Contabilizar o arquivo uma vez.
    const icone=await p.locator('link[rel=icon]').evaluate(el=>el.href)
    assert(icone.startsWith(base))
    if(!recursos.has(icone)){
      recursos.set(icone,'image')
      respostas.set(icone,await p.request.get(icone,{maxRedirects:0}))
    }
    const medidas={html:0,css:0,js:0,imagens:0,pedidos:recursos.size}
    for(const [url,tipo] of recursos){
      const resposta=respostas.get(url)
      assert.equal(resposta?.status(),200,url)
      const corpo=await resposta.body()
      const grupo=url===icone?'imagens':({document:'html',stylesheet:'css',script:'js',image:'imagens'})[tipo]
      assert(grupo,'Recurso inesperado na abertura '+url)
      medidas[grupo]+=grupo==='imagens'&&!url.endsWith('.svg')?corpo.length:gzipSync(corpo).length
    }
    console.log('A11',JSON.stringify(conferirAbertura(medidas)))
  }finally{await p.close()}
}
