/*! Livra.me · JeanCarloEM.com · https://github.com/livra-me/core · Proprietário · RCF.md FT-005 */
import {registrosPrivados} from './privacidade.mjs'
import assert from 'node:assert/strict'
import {mkdirSync,readFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {chromium} from 'playwright-core'
import {build,preview} from 'vite'

const online=process.argv.includes('--online')
assert(!(online&&process.argv.includes('--sessao')),'A sessão simulada só pode rodar localmente')
const dir=resolve(online?'tmp/campanha/producao':'tmp/campanha')
mkdirSync(dir,{recursive:true})
const browser=await chromium.launch({channel:'chrome',downloadsPath:dir})
const erros=[]
const limitarOrigem=base=>r=>r.request().url().startsWith(base)&&(!online||r.request().method()==='GET')?r.continue():r.abort()
/** A fixture existe apenas no artefato isolado, fora da distribuição. */
async function rodada(fixture){
  assert(!online||!fixture)
  const outDir=resolve(fixture?'tmp/campanha/teste':'dist/web')
  if(fixture)await build({logLevel:'error',define:{'import.meta.env.LIVRA_CONTA':'true'},build:{outDir},plugins:[{name:'conta-isolada',enforce:'pre',
    load(id){
      if(id.endsWith('/config/produto.json'))return readFileSync(id,'utf8').replace('"loginObrigatorio": false','"loginObrigatorio": true').replace('"verificarAssinatura": false','"verificarAssinatura": true').replace('"habilitado": false','"habilitado": true').replace('"origem": ""','"origem": "https://api.example.test"').replace('"apiKey": ""','"apiKey": "teste"')
        .replace('"projectId": ""','"projectId": "teste"').replace('"authDomain": ""','"authDomain": "teste.firebaseapp.com"').replace('"appId": ""','"appId": "teste"')
      if(id.endsWith('/integracoes/firebase.ts'))return "export function conectar(c,publicar){return {entrar:async()=>{publicar({uid:'sessao-fixture',nome:'Teste',offline:false,token:async()=>'demonstracao'});window.addEventListener('offline',()=>publicar({uid:'sessao-fixture',nome:'Teste',offline:true}))},sair:async()=>publicar(null)}}"
    }}]})
  const servidor=online?null:await preview({build:{outDir},preview:{host:'127.0.0.1',port:4185,strictPort:true}})
  try{
    const base=servidor?.resolvedUrls.local[0]??'https://livra.me/'
    if(!fixture)await experiencia(base)
    await jornadas(base,fixture)
    for(const width of fixture?[390]:[320,390,610,768,880,1024,1366,1440]){
      const p=await browser.newPage({viewport:{width,height:820},reducedMotion:'reduce',colorScheme:'dark'})
      p.setDefaultTimeout(6500)
      const urls=[]
      p.on('pageerror',e=>erros.push(e.message))
      p.on('request',r=>urls.push(r.url()))
      await p.route('**/*',limitarOrigem(base))
      const clicar=nome=>p.getByRole('button',{name:nome,exact:true}).click()
      const tamanho=async()=>assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'overflow '+width)
      await p.goto(base)
      await p.locator('#calcular').waitFor()
      assert.equal(await p.locator('html').getAttribute('data-tema'),'claro')
      assert(!urls.some(s=>/worker|firebase|relatorio|compartilhar|simulador/.test(s)))
      await tamanho()
      assert(await p.locator('.foto img').evaluate(n=>n.naturalWidth>0))
      assert.equal(urls.filter(x=>/praia-.*\.(avif|webp)$/.test(x)).length,1)
      await p.screenshot({path:dir+'/hero'+width+'.png'})
      if(!fixture){
        await clicar('Usar tema escuro');await p.reload()
        assert.equal(await p.locator('html').getAttribute('data-tema'),'escuro')
        await p.getByText(/E se o rendimento mudar/).waitFor()
        assert.equal(await p.getByRole('button',{name:/Google|Verificar assinatura/}).count(),0)
        await clicar('Escolher rede social')
        for(const id of ['instagram','tiktok','linkedin','threads','facebook','x']){
          await p.locator('#divulgar select').first().selectOption(id)
          for(const f of ['feed','vertical','previa']){
            await p.locator('#divulgar select').last().selectOption(f)
            await p.locator('#divulgar img').evaluate(n=>n.decode())
            await tamanho()
          }
        }
        assert(!urls.some(s=>/worker|firebase|relatorio/.test(s)))
      }
      for(const [j,rota] of ['xmf','nmo','pm','xai','pa','na','nma','full'].entries()){
        await p.locator('#mapa a[href="#'+rota+'"]').click()
        await p.waitForFunction(n=>document.querySelector('form select')?.value===n,String(j))
        await tamanho()
      }
      await p.locator('nav a[href="#calcular"]').click()
      await p.locator('form select').first().waitFor()
      for(let i=7;i>=0;i--){
        await p.locator('form select').first().selectOption(String(i))
        await tamanho()
      }
      await p.screenshot({path:dir+'/form'+width+'.png'})
      await p.locator('#ajustes-plano>summary').click()
      const ajuda=p.getByRole('button',{name:/Ajuda sobre Capital inicial/}).first()
      await ajuda.click()
      assert.equal(await ajuda.getAttribute('aria-expanded'),'true')
      await ajuda.press('Escape')
      assert.equal(await ajuda.getAttribute('aria-expanded'),'false')
      await p.setViewportSize({width:Math.max(820,width),height:Math.min(820,width)})
      await tamanho()
      await p.evaluate(()=>document.documentElement.style.fontSize='200%')
      await tamanho()
      await p.evaluate(()=>document.documentElement.style.fontSize='')
      await p.setViewportSize({width,height:820})
      if(fixture){
        await clicar('Preparar acesso Google')
        await clicar('Entrar com Google')
        await p.getByText(/Disponíveis agora/).waitFor()
        if(fixture)await p.getByLabel('Usar neste cálculo').selectOption('gratuito')
        const preencher=async obj=>{for(const [k,v] of Object.entries(obj))await p.fill('input[name="'+k+'"]',v)}
        await p.locator('#rentabilidade').click()
        await p.locator('#taxa-manual').click()
        await p.locator('#inflacao>summary').click()
        await p.getByLabel('Origem da inflação').selectOption('manual')
        await preencher({nm:'12',pm:'100',i:'0',pi:'0'})
        await p.locator('#opcoes>summary').click()
        await preencher({comparar:'1'})
        await clicar('Calcular meu plano')
        await p.getByRole('heading',{name:'Comparação'}).waitFor()
        assert.match(await p.locator('#calcular strong').first().innerText(),/1\.200,00/)
        assert(!urls.some(s=>s.includes('relatorio')))
        assert(!urls.some(s=>s.includes('locais-')))
        const painel=p.locator('#resposta').first()
        assert.equal(await painel.locator('[aria-label="Extrato mensal"] tbody tr').count(),0)
        await painel.getByText('Conferir extrato mensal em reais').first().click()
        await painel.locator('[aria-label="Extrato mensal"] tbody tr').nth(12).waitFor()
        await painel.getByText('Conferir extrato mensal em reais').first().click()
        await painel.getByText('Conferir extrato anual').first().click()
        await painel.locator('[aria-label="Extrato anual"] tbody tr').first().waitFor()
        await painel.getByText('Fechar extrato anual').first().click()
        await clicar('Premissas neste aparelho')
        await clicar('Permitir gravação')
        await clicar('Salvar premissas neste aparelho')
        await p.getByRole('button',{name:'Reabrir premissas 1'}).waitFor()
        await clicar('Fechar armazenamento')
        await clicar('Premissas neste aparelho')
        await p.getByRole('button',{name:'Reabrir premissas 1'}).waitFor()
        await clicar('Recusar e apagar')
        await p.getByText('Premissas apagadas. Gravação recusada.').waitFor()
        await clicar('Fechar armazenamento')
        await clicar('Guardar nesta aba')
        await p.getByText('Minha reserva já paga o preço real?').first().click()
        await p.getByLabel('Data da consulta').first().fill('2025-01-01')
        await p.getByLabel('Preço observado').first().fill('6600')
        await p.getByLabel('Saldo disponível').first().fill('6300')
        await clicar('Conferir valores')
        await p.getByText(/Faltam R.\s?300,00/).first().waitFor()
        await p.locator('form select').first().selectOption('4')
        await preencher({nm:'240',pm:'800',na:'240',i:'0,6',pi:'0,25',comparar:''})
        await clicar('Calcular meu plano')
        await p.getByText(/Primeira retirada bruta/).waitFor()
        await p.locator('#calcular strong').scrollIntoViewIfNeeded()
        await p.screenshot({path:dir+'/resultado.png'})
        await tamanho()
        for(const v of ['fluxo','juros','precos','saldo']){
          await p.getByLabel('Ver evolução').selectOption(v)
          assert(!/NaN|Infinity/.test(await p.locator('polyline').first().getAttribute('points')))
        }
        for(const tipo of ['anual','mensal']){
          await p.getByLabel('Extrato do relatório').selectOption(tipo)
          const [pdf]=await Promise.all([p.waitForEvent('download'),clicar('Baixar PDF A4')])
          await pdf.saveAs(dir+'/'+tipo+'.pdf')
        }
        await clicar('Abrir plano 1')
        assert.match(await p.locator('#calcular strong').first().innerText(),/1\.200,00/)
        await p.getByLabel('Unidade de tempo').selectOption('anos')
        assert.equal(await p.inputValue('input[name=nm]'),'1')
        await p.getByLabel('Período da taxa customizada').selectOption('anual')
        await p.evaluate(()=>window.dispatchEvent(new Event('offline')))
        await p.getByText(/Sessão local sem revalidação/).waitFor()
        assert.equal(await p.getByLabel('Usar neste cálculo').inputValue(),'gratuito')
        await preencher({pm:'500',i:'0',pi:'5',comparar:'',reforco:'1300',adversa:'0,9'})
        await clicar('Jan');await clicar('Fev')
        await clicar('Calcular meu plano')
        await p.getByRole('heading',{name:'Outra hipótese de inflação'}).waitFor()
        assert.match(await p.locator('#calcular strong').first().innerText(),/6\.300,00/)
        await tamanho()
        const [arquivo]=await Promise.all([p.waitForEvent('download'),p.getByRole('button',{name:'Exportar premissas'}).first().click()])
        const caminho=await arquivo.path()
        assert(!readFileSync(caminho,'utf8').includes('sessao-fixture'))
        await p.locator('input[type=file]').setInputFiles(caminho)
        await p.getByText(/Premissas importadas/).waitFor()
        assert.equal(await p.inputValue('input[name=nm]'),'12')
        assert.equal(await p.inputValue('input[name=reforco]'),'1300')
        await clicar('Sair')
        assert.equal(await p.getByText('Planos desta sessão').count(),0)
        assert.equal(await p.locator('#calcular strong').count(),0)
      }
      assert(urls.filter(s=>s.startsWith('https://')&&!s.startsWith(base)).every(s=>['api.bcb.gov.br','servicodados.ibge.gov.br'].includes(new URL(s).hostname)))
      await p.close()
      console.log(width,fixture?'sessão isolada':'distribuição',urls.length,'pedidos observados')
    }
  }finally{await servidor?.close()}
}
// Uma conta e armazenamento sintéticos isolados por pergunta. Prova dois modos por pergunta.
async function jornadas(base,fixture){
  const casos=[
    ['xmf','mf',{pm:'100',nm:'12'},/1\.200,00/],
    ['nmo','nm',{pm:'100',mf:'1200'},/^12 meses/],
    ['pm','pm',{nm:'12',mf:'1200'},/100,00/],
    ['xai','mi',{na:'12',pa:'100',mf:'0'},/1\.200,00/],
    ['pa','pa',{pm:'100',nm:'12',na:'12'},/100,00/],
    ['na','na',{pm:'100',nm:'12',pa:'100'},/^12 meses/],
    ['nma','nm',{pm:'100',pa:'100',na:'12'},/^12 meses/],
    ['full','pm',{pa:'100',na:'12',nm:'12'},/100,00/]
  ]
  for(const [rota,alvo,valores,esperado] of casos){
    const p=await browser.newPage({viewport:{width:610,height:900}})
    p.setDefaultTimeout(8000)
    p.on('pageerror',e=>erros.push(e.message))
    await p.route('**/*',limitarOrigem(base))
    let recebido=0
    if(fixture&&rota==='xmf')await p.route('https://api.example.test/**',async route=>{
      recebido++
      const req=route.request()
      assert.equal(req.headers().authorization,'Bearer demonstracao')
      assert.equal(req.headers().referer,undefined)
      const headers={'cache-control':'no-store','access-control-allow-origin':'*'}
      if(recebido===2)return route.fulfill({status:429,headers})
      await route.fulfill({status:200,headers,json:{requisicao:req.headers()['x-request-id'],versao:1,revisao:2,produto:'livrame',
        verificadoEm:'2026-12-01T12:00:00Z',validoAte:'2026-12-01T12:04:00Z',bonus:{estado:'ausente'},
        assinatura:{estado:'ativo',plano:'anual',inicio:'2026-12-01T12:00:00Z',fim:'2027-12-01T12:00:00Z'}}})
    })
    await p.goto(base+'#'+rota)
    const clicar=nome=>p.getByRole('button',{name:nome,exact:true}).click()
    if(fixture){
    await clicar('Preparar acesso Google');await clicar('Entrar com Google')
    await p.getByText(/Disponíveis agora/).waitFor()
    }else assert.equal(await p.getByText('Entrar para calcular').count(),0)
    const escolher=p.locator('select').filter({has:p.locator('option[value=auto]')})
    await p.waitForFunction(a=>document.querySelector('select:has(option[value=auto])')?.value===a,alvo)
    assert.equal(await escolher.inputValue(),alvo)
    await p.locator('#ajustes-plano>summary').click()
    await p.locator('#rentabilidade').click()
    await p.locator('#taxa-manual').click()
    await p.locator('#inflacao>summary').click()
    await p.getByLabel('Origem da inflação').selectOption('manual')
    for(const [k,v] of Object.entries({...valores,i:'0',pi:'0'}))await p.fill('input[name="'+k+'"]',v)
    if(fixture&&rota==='xmf'){
      await clicar('Calcular meu plano')
      await p.getByText(/Assinatura anual ativa até/).waitFor()
      assert.match(await p.locator('#calcular strong').first().innerText(),esperado)
      await clicar('Calcular meu plano')
      await p.locator('#erro-formulario').waitFor()
      assert.equal(await p.locator('#resposta').count(),0)
      await p.getByText(/Disponíveis agora · 3/).waitFor()
      assert.equal(recebido,2)
    }
    if(fixture)await p.getByLabel('Usar neste cálculo').selectOption('gratuito')
    if(rota==='pm'){
      await p.getByLabel('Quando vale a meta?').selectOption('futura')
      await p.locator('#opcoes>summary').click()
      await p.getByLabel('Referência da taxa informada').selectOption('CDI')
    }
    for(const modo of ['guiado','auto']){
      if(modo==='auto'){
        await escolher.selectOption('auto')
        await p.fill('input[name="'+alvo+'"]','')
      }
      await clicar('Calcular meu plano')
      const texto=await p.locator('#calcular strong').first().innerText()
      assert.match(texto,esperado,rota+' '+modo)
      if(rota==='pm'&&modo==='guiado'){
        await p.getByText(/CDI · taxa informada por você/).waitFor()
        const [pdf]=await Promise.all([p.waitForEvent('download'),clicar('Baixar PDF A4')])
        await pdf.saveAs(dir+'/sonho.pdf')
      }
    }
    if(fixture)await p.getByText(/Disponíveis agora · 1/).waitFor()
    if(rota==='pm'){
      const painel=p.locator('#resposta details').filter({hasText:'Minha reserva já paga'})
      await painel.locator('summary').first().click()
      for(const [j,v] of ['2026-12-01','6600','6300'].entries())await painel.locator('input').nth(j).fill(v)
      await clicar('Conferir valores')
      await painel.getByText(/Faltam.*300,00/).waitFor()
      await painel.getByText('Saldo menos preço').waitFor()
      assert.match(await painel.locator('dd').last().innerText(),/-R.\s?300,00/)
      await clicar('Rever prazo')
      assert.equal(await p.inputValue('input[name=mf]'),'6600')
      assert.equal(await p.inputValue('input[name=mi]'),'6300')
      assert.equal(await escolher.inputValue(),'nm')
      assert.equal(await p.getByLabel('Quando vale a meta?').inputValue(),'hoje')
      await p.locator('#meus-planos').waitFor()
      if(fixture)await p.getByText(/Disponíveis agora · 1/).waitFor()
    }
    if(!fixture){
      assert.deepEqual(await p.evaluate(registrosPrivados),[[],0,''])
      if(rota==='xmf'){
        for(let j=0;j<6;j++){
          await p.fill('input[name=pm]',String(j+1))
          await clicar('Calcular meu plano')
          await p.locator('#resposta strong').first().waitFor()
        }
        assert.match(await p.locator('#resposta strong').first().innerText(),/72,00/)
      }
    }
    await p.close()
    console.log(rota,fixture?'protegido':'público','ok · escolha direta e omissão')
  }
}
/** FT-012 · O controle focado deve permanecer entre as barras em paisagem. */
async function conferirHistorico(p){
  await p.setViewportSize({width:568,height:320})
  const seletor=p.locator('#rentabilidade')
  const original=await seletor.getAttribute('data-valor')
  const focoVisivel=async()=>assert(await seletor.evaluate(el=>{
    const r=el.getBoundingClientRect()
    return document.activeElement===el&&r.top>=document.querySelector('header').getBoundingClientRect().bottom&&
      r.bottom<=document.querySelector('nav').getBoundingClientRect().top
  }),'Seletor fora da área útil após fechar a lista')
  await p.fill('#valor-pm','100')
  await p.fill('#valor-nm','12')
  await seletor.tap()
  await p.keyboard.press('End')
  await p.keyboard.press('Escape')
  await p.locator('#rentabilidade[aria-expanded=false]').waitFor()
  await focoVisivel()
  assert.equal(await seletor.getAttribute('data-valor'),original)
  await seletor.tap()
  await p.locator('#taxa-poupanca').tap()
  await focoVisivel()
  assert.equal(await seletor.getAttribute('data-valor'),'poupanca')
  const historico=p.locator('#dados-publicos>summary')
  await historico.tap()
  const meses=p.getByLabel('Meses de histórico')
  await meses.fill('121')
  await historico.tap()
  await p.getByRole('button',{name:'Calcular meu plano'}).tap()
  await p.locator('#dados-publicos[open] input[aria-invalid=true]:focus').waitFor()
  assert.equal(await meses.getAttribute('aria-describedby'),'erro-meses')
  await meses.fill('12')
  await meses.press('Enter')
  const resposta=p.locator('#resposta')
  await resposta.waitFor()
  const origem=/SGS 433 · [^·]+ · 12 meses ·/
  assert.match(await resposta.innerText(),origem)
  await p.locator('#editar progress').waitFor({state:'hidden'})
  assert.match(await resposta.innerText(),origem)
  await p.setViewportSize({width:390,height:844})
  await historico.tap()
}
/** FT-012 · Retorno, descoberta, recuperação e leitura mensal no cliente público. */
async function experiencia(base){
  const p=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,reducedMotion:'reduce'})
  p.setDefaultTimeout(8000)
  p.on('pageerror',e=>erros.push(e.message))
  await p.route('**/*',limitarOrigem(base))
  try{
    await p.goto(base+'#mapa')
    const caminho=p.locator('#mapa a[href="#sonho"]')
    await caminho.press('Enter')
    await p.locator('.guia[open] h2:focus').waitFor()
    await p.keyboard.press('Escape')
    await p.locator('#mapa a[href="#sonho"]:focus').waitFor()
    await p.locator('#abrir-menu').tap()
    await p.locator('#mais a[href="#site"]').tap()
    const busca=p.getByRole('searchbox',{name:'Buscar na ajuda'})
    await busca.fill('inexistente000')
    await p.getByText(/Nenhum tópico encontrado/).waitFor()
    await busca.fill('inflacao')
    await p.locator('.guia details[open] li a').first().waitFor()
    await p.getByRole('button',{name:'Fechar',exact:true}).tap()
    await p.locator('#mapa a[href="#xmf"]').tap()
    await p.locator('nav a[href="#calcular"][aria-current]').waitFor()
    await p.locator('#calcular h2:focus').waitFor()
    await conferirHistorico(p)
    await p.locator('#rentabilidade').tap()
    await p.locator('#taxa-manual').tap()
    await p.locator('#inflacao>summary').tap()
    await p.getByLabel('Origem da inflação').selectOption('manual')
    for(const [k,v] of Object.entries({pm:'100',nm:'12',pi:'0',i:'0'}))await p.fill('[name='+k+']',v)
    const ajustes=p.locator('#ajustes-plano>summary')
    await ajustes.tap()
    await p.fill('#valor-mi','abc')
    await ajustes.tap()
    const calcular=p.getByRole('button',{name:'Calcular meu plano'})
    await calcular.tap()
    await p.locator('#ajustes-plano[open] #valor-mi[aria-invalid=true]:focus').waitFor()
    assert.equal(await p.inputValue('#valor-pm'),'100')
    await p.fill('#valor-mi','0')
    await calcular.tap()
    const grafico=p.getByRole('slider',{name:'Mês da evolução'})
    await grafico.press('Home')
    assert.match(await p.locator('#resposta output').innerText(),/0,00/)
    await grafico.press('ArrowRight')
    const valor=await p.locator('#resposta output b').first().innerText()
    assert.match(valor,/100,00/)
    await p.locator('#resposta a[href="#extrato"]').tap()
    await p.locator('[data-alvo=extrato][open]>summary:focus').waitFor()
    const extrato=p.getByRole('region',{name:'Extrato mensal'})
    assert.equal(await extrato.locator('tbody tr').nth(1).locator('td').nth(5).innerText(),valor)
    await p.goBack()
    await p.locator('#calcular h2:focus').waitFor()
    assert.equal(new URL(p.url()).hash,'#xmf')
    assert.equal(await grafico.inputValue(),'1','Voltar do extrato preserva o resultado e o mês consultado')
    assert.equal(await p.inputValue('#valor-pm'),'100')
    await grafico.press('End')
    assert.match(await p.locator('#resposta output').innerText(),/1\.200,00/)
    await p.screenshot({path:dir+'/resultado-390.png'})
    await p.locator('#resposta a[href="#guardar"]').tap()
    await p.locator('#guardar input:focus').waitFor()
    await p.fill('#guardar input','Plano '.repeat(11))
    await p.getByRole('button',{name:'Guardar nesta aba'}).tap()
    await p.getByText('Ver planos guardados',{exact:true}).tap()
    await p.getByRole('button',{name:'Abrir plano 1'}).waitFor()
    await p.setViewportSize({width:844,height:390})
    await p.locator('#abrir-menu').tap()
    await p.locator('#mais a[href="#dados-publicos"]').tap()
    await p.locator('#dados-publicos[open]>summary:focus').waitFor()
    assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
    assert.equal(await p.evaluate(()=>document.getAnimations().filter(a=>a instanceof CSSAnimation).length),0)
    console.log('Ajuda, foco, toque, recuperação, gráfico, extrato e rotação OK')
  }finally{await p.close()}
}
try{
  if(!process.argv.includes('--sessao'))await rodada(false)
  if(!online)await rodada(true)
  assert.deepEqual(erros,[])
}
finally{await browser.close()}
