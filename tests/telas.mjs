/*! Livra.me · JeanCarloEM.com · https://github.com/livra-me/core · Proprietário · RCF.md FT-005 */
import assert from 'node:assert/strict'
import {chromium} from 'playwright-core'
import {preview} from 'vite'
import {resolve} from 'node:path'
import {mkdirSync,writeFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'

const dir=resolve('tmp/campanha/telas')
mkdirSync(dir,{recursive:true})
const server=await preview({preview:{host:'127.0.0.1',port:4192,strictPort:true}})
const base=server.resolvedUrls.local[0]
const browser=await chromium.launch({channel:'chrome'})
const erros=[],linhas=[],destinos=new Set()
try{
  const context=await browser.newContext({viewport:{width:390,height:844},reducedMotion:'reduce'})
  await context.route('https://**/*',r=>r.abort())
  const p=await context.newPage(),app=await context.newPage()
  for(const aba of [p,app]){
    aba.on('pageerror',e=>erros.push(e.message))
    aba.setDefaultTimeout(5500);aba.setDefaultNavigationTimeout(60000)
  }
  await p.goto(pathToFileURL(resolve('docs/prototipos/livra/index.html')).href)
  await app.goto(base)
  await app.locator('#calcular').waitFor()
  const telas=await p.evaluate(()=>Object.keys(TELAS))
  for(const id of telas){
    if(linhas.length%25===0)console.log(linhas.length,id)
    const antes=await p.evaluate(id=>{
      limparVisita();modoAjuda=false;plano='meta';acesso=false;aguardandoEntrada=false;origemLivre=''
      history.replaceState(null,'','#'+id);mostrar();clearTimeout(timer)
      return {titulo:quadro.querySelector('h1').innerText.trim().replace(/\s+/g,' '),controles:quadro.querySelectorAll('main button,main a,main input,main select').length}
    },id)
    await app.evaluate(id=>{location.hash=id},id)
    const direto=await app.evaluate(id=>document.getElementById(id==='menu'?'mais':id)?.tagName,[id].join(''))
    const alvo=direto?'#'+(id==='menu'?'mais':id):'dialog[open][data-tela="'+id+'"]'
    await app.waitForFunction(alvo=>{
      const el=document.querySelector(alvo)
      return el&&el.getBoundingClientRect().width>0&&(el.tagName==='DIALOG'||!document.querySelector('dialog[open]'))
    },alvo).catch(()=>erros.push('Destino ausente '+id))
    const depois=await app.evaluate(alvo=>{
      const el=document.querySelector(alvo)
      if(!el)return
      const links=[...el.querySelectorAll('a[href^="#"]')].map(a=>a.hash.slice(1))
      const titulo=el.querySelector('h2,h1,summary,h3')?.innerText?.replace(/\s+/g,' ')??el.textContent.trim().slice(0,30)
      const largura=el.scrollWidth<=el.clientWidth+1
      return {titulo,links,largura,controles:el.querySelectorAll('button,a,input,select,summary').length}
    },alvo)
    if(!depois?.titulo||!depois.largura)erros.push('Título/largura '+id)
    if(!direto&&(!depois?.links.length||id!=='naoEncontrada'&&depois.titulo==='Não encontramos esta tela'))erros.push('Sem ação '+id)
    for(const href of depois?.links??[])destinos.add(href)
    const tipo=direto?'seção':/Real$|^poder$|^aporteFixo$/.test(id)?'exemplo':'orientação com ação'
    linhas.push([id,antes.titulo,antes.controles,tipo,depois?.titulo,depois?.controles,depois?.links.join(' ')||'—'].join(' | '))
    if(['inicio','mapa','poder','acumularReal','site','aposentar','semSolucao','retornoPlano'].includes(id)){
      if(id==='inicio'||id==='mapa')await app.locator(alvo).evaluate(el=>el.scrollIntoView())
      await app.screenshot({path:dir+'/'+id+'.png'})
      await p.screenshot({path:dir+'/'+id+'-estudo.png'})
    }
  }
  for(const id of destinos){
    if(telas.includes(id))continue
    await app.evaluate(id=>{location.hash=id},id)
    await app.waitForFunction(id=>!document.querySelector('dialog[open]')&&
      (document.getElementById(id)||document.querySelector('#calcular form')&&
      ['xmf','nmo','pm','xai','pa','na','nma','full','meus-planos','resposta','prova-calculo','avaliacao','extrato'].includes(id)),id)
      .catch(()=>erros.push('Vínculo pendente '+id))
  }
  writeFileSync(dir+'/comparacao.md','Rota | Estudo | Controles | Tratamento no cliente | Título | Controles | Destinos\n---|---|---:|---|---|---:|---\n'+linhas.join('\n')+'\n')
  console.log(linhas.length,'telas',destinos.size,'destinos',erros)
  assert.equal(linhas.length,124);assert.deepEqual(erros,[])
}finally{await browser.close();await server.close()}
