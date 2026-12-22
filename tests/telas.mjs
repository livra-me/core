/*! Livra.me · JeanCarloEM.com · https://github.com/livra-me/core · Proprietário · RCF.md FT-005 */
import assert from 'node:assert/strict'
import {chromium} from 'playwright-core'
import {preview} from 'vite'
import {resolve} from 'node:path'
import {mkdirSync,writeFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'

const online=process.argv.includes('--online')
const dir=resolve(online?'tmp/campanha/producao/telas':'tmp/campanha/telas')
mkdirSync(dir,{recursive:true})
const server=online?null:await preview({preview:{host:'127.0.0.1',port:4192,strictPort:true}})
const base=server?.resolvedUrls.local[0]??'https://livra.me/'
const browser=await chromium.launch({channel:'chrome'})
const erros=[],linhas=[],destinos=new Set()
try{
  const context=await browser.newContext({viewport:{width:390,height:844},reducedMotion:'reduce'})
  await context.route('https://**/*',r=>r.request().url().startsWith(base)&&r.request().method()==='GET'?r.continue():r.abort())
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
    const legado=['custos','historico'].includes(id)
    const direto=legado||await app.evaluate(id=>document.getElementById(id==='menu'?'mais':id)?.tagName,[id].join(''))
    const alvo=legado?'#sobre':direto?'#'+(id==='menu'?'mais':id):'dialog[open][data-tela="'+id+'"]'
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
    const tipo=legado?'removida em X17, redirecionada':direto?'seção':/Real$|^poder$|^aporteFixo$/.test(id)?'exemplo':'orientação com ação'
    linhas.push([id,antes.titulo,antes.controles,tipo,depois?.titulo,depois?.controles,depois?.links.join(' ')||'—'].join(' | '))
    if(['inicio','mapa','poder','acumularReal','site','aposentar','semSolucao','retornoPlano'].includes(id)){
      if(id==='inicio'||id==='mapa')await app.locator(alvo).evaluate(el=>el.scrollIntoView())
      await app.screenshot({path:dir+'/'+id+'.png'})
      await p.screenshot({path:dir+'/'+id+'-estudo.png'})
    }
  }
  // Mesmo conjunto em cada largura de U4. Não usar o título da orientação como prova de cálculo.
  for(const width of [320,390,610,768,880,1024,1440]){
    await app.setViewportSize({width,height:width>820?650:844})
    const problemas=await app.evaluate(async telas=>{
      const erros=[]
      const pintura=()=>new Promise(ok=>requestAnimationFrame(ok))
      for(const id of telas){
        location.hash=id
        await pintura()
        for(let n=0;n<15;n++){
          const dialogo=document.querySelector('dialog[open]')
          const el=document.getElementById(['custos','historico'].includes(id)?'sobre':id==='menu'?'mais':id)
          const tela=el&&(!dialogo||el===dialogo)?el:dialogo?.dataset.tela===id?dialogo:null
          if(tela&&tela.clientWidth){
            for(const tema of ['claro','escuro']){
              document.documentElement.dataset.tema=tema
              if(tela.scrollWidth>tela.clientWidth+1||document.documentElement.scrollWidth>innerWidth+1)erros.push(id+' '+tema)
            }
            break
          }
          if(n===14)erros.push(id+' sem tela')
          await pintura()
        }
      }
      return erros
    },telas)
    if(problemas.length)erros.push({width,problemas})
    console.log(width,'px',problemas.length,'falhas')
  }
  for(const id of destinos){
    if(telas.includes(id))continue
    await app.evaluate(id=>{location.hash=id},id)
    if(id==='participar'){
      await app.locator('dialog[open][data-tela=participar]').getByText(/O anunciante não fornece/).waitFor()
      continue
    }
    await app.waitForFunction(id=>!document.querySelector('dialog[open]')&&
      (document.getElementById(id)||document.querySelector('#calcular form')&&
      ['xmf','nmo','pm','xai','pa','na','nma','full','meus-planos','resposta','prova-calculo','avaliacao','extrato'].includes(id)),id)
      .catch(()=>erros.push('Vínculo pendente '+id))
  }
  writeFileSync(dir+'/comparacao.md','Rota | Estudo | Controles | Tratamento no cliente | Título | Controles | Destinos\n---|---|---:|---|---|---:|---\n'+linhas.join('\n')+'\n')
  console.log(linhas.length,'telas',destinos.size,'destinos',erros)
  assert.equal(linhas.length,124);assert.deepEqual(erros,[])
}finally{await browser.close();await server?.close()}
