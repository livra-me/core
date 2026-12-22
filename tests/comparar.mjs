/*! Livra.me · JeanCarloEM.com · https://github.com/livra-me/core · Proprietário · RCF.md FT-005 */
import {chromium} from 'playwright-core'
import {preview} from 'vite'
import {readFileSync,mkdirSync} from 'node:fs'
import assert from 'node:assert/strict'
import {paridade} from './paridade.mjs'

const dir='tmp/campanha'
mkdirSync(dir,{recursive:true})
const online=process.argv.includes('--online')
const server=online?null:await preview({preview:{port:4198,host:'127.0.0.1',strictPort:true}})
const base=server?.resolvedUrls.local[0]??'https://livra.me/'
const browser=await chromium.launch({channel:'chrome'})
try{
  for(const [modo,width] of [['xmf',390],['pa',1280]]){
    const p=await browser.newPage({viewport:{width,height:900},acceptDownloads:true})
    const pedidos=[],erros=[]
    p.setDefaultTimeout(16000)
    p.on('pageerror',e=>erros.push(e.message))
    p.on('request',r=>pedidos.push(r.url()))
    const consolidado=p.waitForResponse(r=>r.url().endsWith('/indicadores.json')).then(r=>r.json())
    await p.goto(base+'#'+modo)
    const botao=nome=>p.getByRole('button',{name:nome,exact:true}).first()
    const menu=p.locator('#rentabilidade')
    await menu.waitFor()
    await p.waitForFunction(()=>!document.querySelector('#editar progress'))
    await menu.click()
    await paridade(p,await menu.getAttribute('data-valor'))
    const boletim=await consolidado
    const rotulo=n=>'IPCA + '+(boletim.s[n][0]/100).toFixed(2).replace('.',',')+'% a.a.'
    assert((await p.locator('#taxa-ipca').innerText()).includes(rotulo(120)))
    const seletor=p.locator('div:has(>#titulo-rentabilidade)')
    if(modo==='xmf'){
      await seletor.screenshot({path:dir+'/menu-aberto.png'})
      await menu.press('Escape')
      await menu.blur()
      await seletor.screenshot({path:dir+'/menu-fechado.png'})
    }else{
      await p.locator('#taxa-manual').click()
      await p.fill('input[name=i]','0,8')
      await p.fill('input[name=na]','240')
    }
    await p.fill('input[name=pm]','500')
    await p.fill('input[name=nm]','240')
    await botao('Calcular meu plano').click()
    const resultado=p.locator('#resposta strong').first()
    const antes=await resultado.innerText()
    assert(!pedidos.some(u=>u.includes('comparacao-')))
    const baixar=async(nome,arquivo)=>{
      const salva=p.waitForEvent('download')
      await botao(nome).click()
      const d=await salva
      await d.saveAs(dir+'/'+arquivo)
      return readFileSync(dir+'/'+arquivo)
    }
    const pdf=await baixar('Baixar PDF A4','original-'+modo+'.pdf')
    if(modo==='xmf')assert(pdf.toString('latin1').includes('Oscilações moderadas'))
    await botao('Comparar rentabilidades').click()
    const painel=p.locator('#comparar-taxas')
    const tabela=painel.locator('table')
    await tabela.waitFor()
    const n=modo==='xmf'?8:9
    assert.equal(await tabela.locator('thead th').count(),n+1)
    assert.equal(await painel.locator('polyline').count(),n)
    assert.equal(await painel.locator('input[type=range]').inputValue(),'240')
    assert(!pedidos.some(u=>u.includes('pdf-comparacao-')))
    assert.equal(await resultado.innerText(),antes)
    assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
    await painel.screenshot({path:dir+'/comparacao-'+modo+'.png'})
    const valores=await tabela.locator('tbody tr:nth-child(2) td').allTextContents()
    const arquivo=await baixar('Baixar comparação em PDF','comparacao-'+modo+'.pdf')
    const texto=arquivo.toString('latin1')
    assert(texto.includes('/MediaBox [0 0 841.89 595.28]'))
    assert(texto.includes(rotulo(120)))
    assert(texto.includes('1 de 2')&&texto.includes('2 de 2'))
    for(const linha of [4,5]){
      const col=await tabela.locator('tbody tr:nth-child('+linha+') td').allTextContents()
      for(const v of col.slice(1))assert(texto.includes('('+v+')'),v)
    }
    for(const v of valores)assert(texto.includes('('+v.replace(/[^0-9.,-]/g,'')+')'),v)
    await painel.locator('input[type=range]').press('Home')
    assert.equal(await painel.locator('input[type=range]').inputValue(),'0')
    await botao('Fechar comparação').click()
    assert.deepEqual(pdf,await baixar('Baixar PDF A4','depois-'+modo+'.pdf'))
    assert.equal(await resultado.innerText(),antes)
    if(modo==='xmf'){
      await menu.click()
      await p.locator('#taxa-ipca').click()
      await p.locator('#oscilacoes summary').click()
      await p.locator('#oscilacoes select').selectOption('constante')
      await p.locator('#dados-publicos>summary').click()
      await p.getByLabel('Meses de histórico').fill('12')
      await p.waitForFunction(rotulo=>document.querySelector('#rentabilidade').textContent.includes(rotulo)&&
        document.querySelector('#editar').textContent.includes('12 meses')&&!document.querySelector('#editar progress'),rotulo(12))
      await p.locator('#dados-publicos>summary').click()
      await p.fill('input[name=nm]','12')
      await botao('Calcular meu plano').click()
      await p.locator('#resposta').getByText(rotulo(12),{exact:false}).first().waitFor()
      const [pontos,taxa]=boletim.s[12]
      const selic=boletim.d[4390].a.slice(-12).reduce((s,v)=>s*(1+v/10000),1)-1
      const ipca=boletim.d[433].a.slice(-12).reduce((s,v)=>s*(1+v/10000),1)
      assert.equal(pontos,Math.floor(selic*180)*25)
      assert(Math.abs((1+taxa)**12-ipca*(1+pontos/10000))<1e-10)
      const previsto=Math.round(500*((1+taxa)**12-1)/taxa*100)
      assert.equal(Number((await resultado.innerText()).replace(/[^0-9]/g,'')),previsto)
      const rel=await baixar('Baixar PDF A4','ipca.pdf')
      assert(rel.toString('latin1').includes(rotulo(12)))
      await botao('Comparar rentabilidades').click()
      await tabela.waitFor()
      assert((await tabela.locator('thead th').nth(1).innerText()).includes(rotulo(12)))
      const comp=await baixar('Baixar comparação em PDF','ipca-comparado.pdf')
      assert(comp.toString('latin1').includes(rotulo(12)))
      console.log(rotulo(12),taxa,previsto,'centavos · motor, menu e dois PDFs')
    }
    assert.equal(pedidos.filter(u=>u.endsWith('/indicadores.json')).length,1)
    assert.deepEqual(erros,[])
    console.log(modo,width,antes,valores,'· PDF original idêntico, PDF A4 comparativo reconciliado')
    await p.close()
  }
}finally{await browser.close();await server?.close()}
