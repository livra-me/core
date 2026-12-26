/*! Livra.me · JeanCarloEM.com · https://github.com/livra-me/core · Proprietário · RCF.md FT-005 */
import {paridade} from './paridade.mjs'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {chromium} from 'playwright-core'
import {build,preview} from 'vite'

/** Integração com catálogo isolado. Nenhuma marca de teste na distribuição. */
const outDir=resolve('tmp/campanha/produtos')
const comercial={id:'produto',nome:'Produto de teste',logo:'/produtos/teste.png',url:'https://example.org/',aviso:'**Aviso editorial** e *condições*.',modalidade:'selic'}
await build({logLevel:'error',build:{outDir},plugins:[{name:'cadastro-isolado',enforce:'pre',load(id){
  if(!id.endsWith('/config/rentabilidade.json'))return
  const c=JSON.parse(readFileSync(id))
  const {logo,...semIcone}=comercial
  c.produtos=[comercial,{...comercial,logo:'/produtos/marca.png',oscilacao:'cdi',id:'segundo',padrao:true,nome:'Segundo produto',modalidade:'poupanca',aviso:'Outro aviso.'},{...semIcone,id:'terceiro',nome:'Sem ícone',aviso:'Terceiro aviso.'}]
  return JSON.stringify(c)
}}]})
const server=await preview({build:{outDir},preview:{host:'127.0.0.1',port:4179,strictPort:true}})
const base=server.resolvedUrls.local[0]
const browser=await chromium.launch({channel:'chrome'})
try{
  const p=await browser.newPage({viewport:{width:320,height:740},reducedMotion:'reduce'})
  p.setDefaultTimeout(8000)
  const erros=[],externos=[]
  p.on('pageerror',e=>erros.push(e.message))
  let liberar
  const espera=new Promise(r=>{liberar=r})
  let pedidos=0;const logos=new Set()
  await p.route('**/*',async r=>{
    const url=r.request().url()
    if(!url.startsWith(base)){externos.push(url);return r.abort()}
    if(url.endsWith('/indicadores.json')){pedidos++;await espera}
    if(url.startsWith(base+'produtos/')){logos.add(url);return r.fulfill({path:'src/web/public/recursos/marca.png'})}
    return r.continue()
  })
  await p.goto(base)
  assert.equal(pedidos,0)
  await p.evaluate(()=>location.hash='xmf')
  const escolha=p.locator('#rentabilidade')
  assert.equal(logos.size,0)
  assert.equal(await escolha.getAttribute('data-valor'),'segundo')
  assert(await p.getByText('Outro aviso.').count())
  assert(await p.getByText(/Participação comercial · Opção inicial/).count())
  await p.locator('#editar progress').waitFor()
  await p.fill('[name=pm]','100');await p.fill('[name=nm]','12')
  const enviar=p.locator('button[type=submit]').first()
  assert(await enviar.isEnabled())
  await enviar.click()
  await p.getByText('Aguardando índices…').waitFor()
  assert.equal(await p.locator('#resposta').count(),0)
  liberar()
  await p.locator('#resposta').waitFor()
  assert.match(await p.locator('#resposta').innerText(),/Oscilação 100% CDI · Oscilações moderadas/)
  assert.equal(pedidos,1)
  const imagem=p.locator('#editar img[src^="/produtos/"]')
  await imagem.evaluate(img=>img.decode())
  assert.equal(await imagem.getAttribute('src'),'/produtos/marca.png')
  assert.equal(logos.size,1)
  assert.match(await p.locator('#resposta').innerText(),/Poupança · SGS 195/)
  await escolha.click()
  const lista=p.getByRole('listbox',{name:'Rentabilidade'})
  assert.equal(await lista.getByRole('option').count(),12)
  const painel=lista.locator('..')
  const convite=painel.getByRole('link',{name:'Seu produto aqui'})
  assert(await convite.evaluate(a=>a===a.parentElement.firstElementChild&&a.nextElementSibling.id==='lista-taxas'))
  assert.deepEqual(await lista.getByRole('option').evaluateAll(itens=>itens.map(i=>i.id.slice(5))),
    ['produto','segundo','terceiro','cdi','poupanca','selic','ipca','ibov','ifix','idiv','sp500','manual'])
  assert.equal(await escolha.getAttribute('aria-activedescendant'),'taxa-segundo')
  assert(await painel.evaluate(el=>el.nextElementSibling.id==='ajuda-taxas'&&
    el.nextElementSibling.getBoundingClientRect().top>=el.getBoundingClientRect().bottom))
  await lista.locator('#taxa-produto img').evaluate(img=>img.decode())
  assert.equal(await lista.locator('img').count(),2)
  await paridade(p,'segundo')
  assert.equal(await lista.locator('svg').count(),10)
  assert.equal(logos.size,2)
  await painel.screenshot({path:'tmp/campanha/lista.png'})
  assert.equal(await lista.locator('#taxa-ifix').getAttribute('aria-disabled'),'true')
  await lista.locator('#taxa-ifix').evaluate(el=>el.click())
  assert.equal(await escolha.getAttribute('data-valor'),'segundo')
  await escolha.press('Home')
  assert.equal(await escolha.getAttribute('aria-activedescendant'),'taxa-produto')
  await escolha.press('ArrowDown')
  assert.equal(await escolha.getAttribute('aria-activedescendant'),'taxa-segundo')
  await escolha.press('Escape')
  assert.equal(await escolha.getAttribute('data-valor'),'segundo')
  await escolha.press('End')
  assert.equal(await escolha.getAttribute('aria-activedescendant'),'taxa-manual')
  await escolha.press('Home')
  await escolha.press('ArrowDown')
  await escolha.press('ArrowDown')
  await escolha.press('Enter')
  assert.equal(await escolha.getAttribute('data-valor'),'terceiro')
  assert.equal(await imagem.count(),0)
  assert(await p.locator('#editar b').getByText('Sem ícone').count())
  assert.equal(logos.size,2)
  assert(!await p.getByText('Aviso editorial').count())
  for(const id of ['cdi','selic','poupanca','ipca','ibov','idiv','sp500','produto','segundo']){
    await escolha.click()
    await p.locator('#taxa-'+id).click()
    await escolha.click()
    await paridade(p,id)
    await escolha.press('Escape')
    await enviar.click()
    await p.locator('#resposta').waitFor()
    assert.equal(await escolha.getAttribute('data-valor'),id)
    if(id==='cdi')assert.equal(await p.locator('a[rel~=sponsored]').count(),0)
    if(id==='produto'){
      await imagem.evaluate(img=>img.decode())
      assert.equal(logos.size,2)
      await p.locator('#editar strong').getByText('Aviso editorial').waitFor()
      assert.equal(await p.locator('a[rel~=sponsored]').getAttribute('href'),comercial.url)
    }
  }
  assert(!await p.getByText('Aviso editorial').count())
  assert(await p.getByText('Outro aviso.').count())
  await p.getByText('Divulgue seu produto nesta seleção').click()
  await p.getByText(/O anunciante não fornece/).waitFor()
  await p.getByRole('button',{name:'Fechar',exact:true}).click()
  await escolha.press('c')
  await escolha.press('Enter')
  await p.getByLabel('Período da taxa customizada').selectOption('anual')
  await p.fill('[name=i]','12')
  await enviar.click()
  await p.locator('#resposta').waitFor()
  // A inflação automática deve permanecer mensal mesmo com juro manual anual.
  assert.match(await p.locator('#resposta').innerText(),/IPCA · SGS 433/)
  await p.locator('#inflacao>summary').click()
  await p.getByLabel('Origem da inflação').selectOption('manual')
  await p.fill('[name=pi]','0')
  await enviar.click()
  const nominal=100*(1.12-1)/(1.12**(1/12)-1)
  const saida=await p.locator('#resposta strong').first().innerText()
  assert(Math.abs(Number(saida.replace(/[^\d,]/g,'').replace(',','.'))-nominal)<.1,saida)
  assert.deepEqual(externos,[])
  assert.deepEqual(erros,[])
  assert.equal(pedidos,1)
  assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
  console.log('CDI, poupança, SELIC, IPCA+, Ibovespa, IDIV, S&P 500, IFIX indisponível, três produtos, padrão e ícones sob demanda, aviso Markdown, taxa anual, envio em espera, sem fuga de dados.')
}finally{await browser.close();await server.close()}
