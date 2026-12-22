/*! Livra.me · JeanCarloEM.com · https://github.com/livra-me/core · Proprietário · RCF.md FT-005 */
import {chromium} from 'playwright-core'
import {preview} from 'vite'
import {readFileSync,readdirSync} from 'node:fs'
import {registrosPrivados} from './privacidade.mjs'
import {paridade} from './paridade.mjs'
import {experienciaPublica} from './publicacoes.mjs'
import {medirAbertura} from './abertura.mjs'
import assert from 'node:assert/strict'

/** Confere a revisão efetivamente carregada e usa somente dados sintéticos. */
const online=process.argv.includes('--online')
const pacote=process.argv.includes('--pacote')
assert(!(online&&pacote))
const servidor=online||pacote?null:await preview({preview:{host:'127.0.0.1',port:4196,strictPort:true}})
const base=pacote?'https://localhost/':servidor?.resolvedUrls.local[0]??'https://livra.me/'

/** M1 e M3. Só nomes efetivos do build entram na origem local, inclusive na aba de leitura. */
function arquivosLocais(){
  const arquivos=new Map()
  for(const item of readdirSync('dist/web',{recursive:true,withFileTypes:true})){
    assert(!item.isSymbolicLink())
    if(!item.isFile())continue
    const path=(item.parentPath+'/'+item.name).replaceAll('\\','/')
    const url=base+path.slice('dist/web/'.length)
    arquivos.set(url,path)
    if(item.name==='index.html')arquivos.set(url.slice(0,-item.name.length),path)
  }
  return arquivos
}
let browser
try{
  browser=await chromium.launch({channel:'chrome'})
  if(servidor)await medirAbertura(browser,base)
  const p=await browser.newPage({viewport:{width:390,height:844},offline:pacote})
  p.setDefaultTimeout(15000)
  const falhas=[],pedidos=[]
  p.on('pageerror',e=>falhas.push(e.message))
  p.on('response',r=>{if(r.url().startsWith(base)&&r.status()>=400)falhas.push(r.status()+' '+new URL(r.url()).pathname)})
  const arquivos=pacote?arquivosLocais():null
  const alvo=pacote?p.context():p
  await alvo.route('**/*',r=>{
    const url=r.request().url()
    pedidos.push(url)
    if(arquivos){
      const path=arquivos.get(url)
      if(path&&r.request().method()==='GET')return r.fulfill({path})
      falhas.push(url)
      return r.abort()
    }
    return url.startsWith(base)&&r.request().method()==='GET'?r.continue():r.abort()
  })
  if(servidor){
    // Exercita o endereço HTTP com o HTML compilado, sem tocar no domínio real.
    const aba=await browser.newPage()
    await aba.route('**/*',r=>r.request().url()==='http://livra.me/?teste=1'?
      r.fulfill({path:'dist/web/index.html',contentType:'text/html'}):r.fulfill({contentType:'text/html',body:'OK'}))
    await aba.goto('http://livra.me/?teste=1#xmf',{waitUntil:'commit'})
    await aba.waitForURL('https://livra.me/?teste=1#xmf',{timeout:7000})
    await aba.close()
  }
  const inicial=await p.goto(base+'#xmf')
  assert.equal(inicial.status(),200)
  if(pacote)assert.equal(await p.evaluate(()=>navigator.onLine),false)
  const modulo=readFileSync('dist/web/index.html','utf8').match(/src="(\/assets\/index-[\w-]+\.js)"/)[1]
  assert.equal(await p.locator('script[type=module][src]').first().getAttribute('src'),modulo)
  await p.locator('#rentabilidade').click()
  await paridade(p,await p.locator('#rentabilidade').getAttribute('data-valor'))
  await p.locator('#taxa-manual').click()
  await p.locator('#inflacao>summary').click()
  await p.getByLabel('Origem da inflação').selectOption('manual')
  for(const [campo,v] of Object.entries({pm:100,nm:12,i:0,pi:0}))await p.fill('input[name='+campo+']',String(v))
  await p.getByRole('button',{name:'Calcular meu plano',exact:true}).click()
  const saldo=await p.locator('#resposta strong').first().innerText()
  assert.match(saldo,/1\.200,00/)
  assert.equal(await p.getByRole('button',{name:/Google|Verificar assinatura/}).count(),0)
  assert.equal(pedidos.some(u=>/firebase|identitytoolkit|\/direitos|relatorio-|\/v1\/produtos\//i.test(u)),false)
  assert.deepEqual(await p.evaluate(registrosPrivados),[[],0,''])
  await experienciaPublica(p,base,saldo)
  if(pacote)assert(pedidos.some(url=>url.includes('/assets/calculo.worker-')))
  assert.deepEqual(falhas,[])
  console.log(base,modulo,saldo,'· cálculo anônimo confirmado')
}finally{
  await browser?.close()
  await servidor?.close()
}
