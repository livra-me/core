/*! Livra.me · JeanCarloEM.com · github.com/livra-me/core · Proprietário · FT-014 U6 A14 */
import assert from 'node:assert/strict'

/** Exercita as duas entradas de participação depois de um cálculo real na mesma aba. */
async function participacao(p,saldo){
  const escolha=p.locator('#rentabilidade')
  const convite=p.getByRole('link',{name:'Seu produto aqui'})
  const anterior=p.getByRole('link',{name:'Divulgue seu produto nesta seleção'})
  const original=await escolha.innerText()
  await escolha.click()
  assert.equal(await convite.getAttribute('href'),await anterior.getAttribute('href'))
  assert.equal(await p.locator('#lista-taxas a').count(),0)
  assert(await convite.evaluate(a=>a.parentElement.firstElementChild===a&&a.nextElementSibling.id==='lista-taxas'))
  assert.equal(await p.locator('#lista-taxas [role=option]').first().getAttribute('id'),'taxa-cdi')
  assert.equal(await p.locator('#taxa-ifix').getAttribute('aria-disabled'),'true')
  await escolha.press('Tab')
  await p.locator('a[href="#participar"]:focus').waitFor()
  await p.keyboard.press('Escape')
  await p.locator('#rentabilidade:focus[aria-expanded=false]').waitFor()
  for(const modo of ['teclado','clique','original']){
    if(modo==='original')await anterior.click()
    else{
      await escolha.press('Enter')
      if(modo==='teclado'){
        await escolha.press('Tab')
        await p.keyboard.press('Enter')
      }else await convite.click()
    }
    await p.locator('dialog[open][data-tela=participar]').waitFor()
    await p.keyboard.press('Escape')
    await p.locator('dialog[open][data-tela=participar]').waitFor({state:'hidden'})
    if(modo!=='original')await p.locator('#rentabilidade:focus').waitFor()
    assert.equal(await escolha.innerText(),original)
    assert.equal(await escolha.getAttribute('data-valor'),'manual')
    assert.equal(await p.locator('[name=i]').inputValue(),'0')
    assert.equal(await p.locator('#resposta strong').first().innerText(),saldo)
  }
}

/** Amostra a animação CSS real nos extremos e na inversão. Não depende da velocidade da máquina. */
async function capa(p){
  await p.emulateMedia({reducedMotion:'no-preference'})
  const [inicio,meio,fim,volta,proximo]=await p.locator('.foto img').evaluate(img=>{
    const anim=img.getAnimations().find(a=>a.animationName==='ondas')
    if(!anim||anim.playState!=='running'||anim.effect.getTiming().iterations!==Infinity)throw Error('Loop ausente')
    anim.pause()
    return [0,.5,1,1.5,2].map(t=>{
      anim.currentTime=t*anim.effect.getTiming().duration
      return new DOMMatrix(getComputedStyle(img).transform).a
    })
  })
  assert(inicio>meio&&meio>fim&&fim>=1&&inicio<=1.05)
  assert.equal(meio,volta)
  assert.equal(inicio,proximo)
  await p.emulateMedia({reducedMotion:'reduce'})
  assert.equal(await p.locator('.foto img').evaluate(i=>i.getAnimations().length),0)
}

/** Verifica a saída servida pelo Pages ou pelo preview local, inclusive links e foco nativos. */
export async function experienciaPublica(p,base,saldo){
  await participacao(p,saldo)
  // O acesso pelo menu preserva até um rascunho sem persistência.
  await p.locator('#abrir-menu').click()
  const [aba]=await Promise.all([
    p.waitForEvent('popup'),
    p.getByRole('link',{name:'Artigos e guias (nova aba)'}).click()
  ])
  try{
    await aba.waitForURL(base+'leituras/',{timeout:15000})
    assert.equal(await aba.evaluate(()=>window.opener===null),true)
    assert.equal(await p.locator('#resposta strong').first().innerText(),saldo)
    await leitura(aba)
  }finally{await aba.close()}
  await p.goto(base)
  for(const width of [320,1440]){
    await p.setViewportSize({width,height:820})
    await capa(p)
  }
}

/** A página de leitura tem links nativos e reutiliza a preferência da origem. */
async function leitura(p){
  p.setDefaultTimeout(12000)
  await p.locator('article a[href="/artigos/poder-de-compra/"]').click()
  await p.locator('article h1').waitFor()
  assert.equal(await p.locator('[rel=canonical]').getAttribute('href'),'https://livra.me/artigos/poder-de-compra/')
  assert.deepEqual(await p.locator('sup a').allTextContents(),['[1]','[2]','[1]'])
  assert.equal(await p.locator('#app,script[src*="/assets/index-"]').count(),0)
  for(const width of [320,390,610,768,880,1024,1440]){
    await p.setViewportSize({width,height:820})
    assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
    for(const id of ['1-1','2-1','1-2']){
      const origem='#ref'+id,nota='#fn'+id[0]
      await p.locator(origem).press('Enter')
      await p.locator(nota+':focus').waitFor()
      await p.locator(nota+' a[href="'+origem+'"]').click()
      await p.locator(origem+':focus').waitFor()
    }
  }
  await p.locator('#tema-rapido').click()
  await p.locator('article a[href="/ajuda/primeira-meta/"]').click()
  await p.locator('html[data-tema=escuro] article').waitFor()
  await p.locator('header a[href="/#mapa"]').click()
  await p.locator('html[data-tema=escuro] #mapa h2').waitFor()
  console.log('CTA, retorno, Hero, publicação, notas, navegação e tema OK')
}
