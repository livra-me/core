/*! Livra.me · JeanCarloEM.com · https://github.com/livra-me/core · Proprietário · FT-014 I30 */
import assert from 'node:assert/strict'
import {chromium} from 'playwright-core'
import {createHash} from 'node:crypto'
import {compararPacotes} from './compatibilidade.mjs'

const site='https://livra.me/',controle=site+'indicadores.json'
const destino='https://indices.jcem.pro/indicadores.json'
const inicio=Date.now(),dia=86400000
const browser=await chromium.launch({channel:'chrome'})
const hash=b=>createHash('sha256').update(b).digest('hex')

/** Lê apenas os identificadores públicos do cache, sem qualquer chave ou premissa. */
async function registro(p){
  return p.evaluate(()=>new Promise((resolve,reject)=>{
    const abrir=indexedDB.open('livra-v2')
    abrir.onerror=()=>reject(abrir.error)
    abrir.onsuccess=()=>{
      const db=abrir.result
      const consulta=db.transaction('indices').objectStore('indices').get('indicadores-v3')
      consulta.onerror=()=>reject(consulta.error)
      consulta.onsuccess=()=>{
        const s=consulta.result
        db.close()
        resolve(s?{t:s.t,h:s.b.h}:null)
      }
    }
  }))
}

/** Mantém a página, o leitor, o Worker e as regras HTTP reais. Somente o endereço varia no teste. */
async function visitar(ctx,url,modo='xmf',dias=0,falha=null,cache=false,anterior){
  const p=await ctx.newPage(),pedidos=[],respostas=[],erros=[]
  const agora=inicio+dias*dia
  p.setDefaultTimeout(20000)
  try{
    await p.clock.setFixedTime(agora)
    await p.addInitScript(alvo=>{
      const ler=window.fetch.bind(window)
      window.fetch=(entrada,opcoes)=>ler(entrada==='/indicadores.json'?alvo:entrada,opcoes)
      window.addEventListener('securitypolicyviolation',e=>console.error('CSP '+e.blockedURI))
    },url)
    p.on('pageerror',e=>erros.push(e.message))
    p.on('console',m=>{if(m.text().startsWith('CSP '))erros.push(m.text())})
    p.on('request',r=>{
      if(r.url().includes('/indicadores.json'))pedidos.push(r)
      else if(!r.url().startsWith(site)&&r.url().startsWith('http'))erros.push(r.url())
    })
    p.on('response',r=>{if(r.url()===url)respostas.push(r)})
    if(falha)await p.route(url,r=>r.fulfill({contentType:'application/json',
      headers:{'access-control-allow-origin':'*'},...falha}))
    const raiz=await p.goto(site+'#'+modo)
    assert.equal(raiz.status(),200)
    assert.equal(new URL(p.url()).origin,'https://livra.me')
    const meta=await p.locator('meta[http-equiv="Content-Security-Policy" i]').count()
    await p.locator('#rentabilidade').waitFor()
    await p.waitForFunction(()=>!document.querySelector('#editar progress'))
    const salvo=await registro(p)
    assert.deepEqual(pedidos.map(r=>r.url()),cache?[]:[url])
    assert.deepEqual(erros,[])
    let boletim
    if(!cache){
      const req=pedidos[0],h=await req.allHeaders()
      assert.equal(req.method(),'GET')
      assert(!h.cookie&&!h.authorization&&!h.referer)
      if(url===destino)assert.equal(h.origin,'https://livra.me')
      assert.equal(respostas.length,1)
      const r=respostas[0]
      assert.equal(r.status(),falha?.status??200)
      if(!falha){
        const bytes=await r.body()
        assert(bytes.length<=32768)
        assert.match(r.headers()['content-type'],/^application\/json(?:;|$)/)
        if(url===destino)assert(['*','https://livra.me'].includes(r.headers()['access-control-allow-origin']))
        boletim=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes))
        // Na reversão, I30 proíbe retroceder a coleta de qualquer série salva.
        const atual={...boletim.d,...boletim.b}
        const reter=anterior&&Object.entries({...anterior.boletim.d,...anterior.boletim.b})
          .some(([id,s])=>!atual[id]||atual[id].t<s.t)
        assert.deepEqual(salvo,reter?anterior.salvo:{h:boletim.h,t:agora})
        if(reter)boletim=anterior.boletim
        console.log(url,bytes.length,hash(bytes),'CSP',raiz.headers()['content-security-policy']??'sem cabeçalho','meta',meta)
      }
    }
    if(!salvo){
      assert(falha)
      await manual(p)
      assert.deepEqual(erros,[])
      assert.equal(await registro(p),null)
      return {salvo}
    }
    const valor=await plano(p,modo,()=>pedidos.length)
    // Verifica cada fonte antes de abstrair apenas a coleta e o hash que variam entre produtores.
    const pacote=boletim??anterior?.boletim
    for(const id of ['433','4391']){
      const origem=new Date(pacote.d[id].t).toISOString()+' · '+pacote.h.slice(0,10)
      const campo=new RegExp('(SGS '+id+' · [^/\\n]*? · )'+origem.replace('.','\\.'))
      assert.match(valor.resultado,campo)
      valor.resultado=valor.resultado.replace(campo,'$1[coleta validada]')
    }
    assert.deepEqual(erros,[])
    if(falha||anterior&&!cache&&salvo.t===anterior.salvo.t){
      // Sem renovar a data do registro, o cálculo e a comparação voltam a pedir atualização.
      assert.deepEqual(await registro(p),salvo)
      assert.equal(respostas.length,pedidos.length)
      for(const req of pedidos){
        const h=await req.allHeaders()
        assert(req.url()===url&&req.method()==='GET'&&!h.cookie&&!h.authorization&&!h.referer)
      }
      assert.deepEqual(valor.tentativas,[1,2,3])
      console.log(falha?'Falha':'Reversão sem retrocesso',url,falha?.status??200,falha?.body.length,valor.tentativas)
    }else assert.equal(pedidos.length,cache?0:1)
    return {boletim,salvo,valor}
  }finally{await p.close()}
}

/** Sem base vigente, uma hipótese explícita mantém o cálculo aberto e independe da API. */
async function manual(p){
  await p.locator('#rentabilidade').click()
  assert.equal(await p.locator('#taxa-cdi').getAttribute('aria-disabled'),'true')
  await p.locator('#taxa-manual').click()
  await p.locator('#inflacao>summary').click()
  await p.getByLabel('Origem da inflação').selectOption('manual')
  for(const [campo,v] of Object.entries({pm:100,nm:12,i:0,pi:0}))await p.fill('input[name='+campo+']',String(v))
  await p.getByRole('button',{name:'Calcular meu plano',exact:true}).click()
  assert.match(await p.locator('#resposta strong').first().innerText(),/1\.200,00/)
  console.log('Sem base ativa, CDI indisponível e hipótese manual confirmada')
}

/** Confere o texto inteiro do resultado, as alternativas e todas as células da comparação. */
async function plano(p,modo,contar){
  const tentativas=[contar()]
  const escolha=p.locator('#rentabilidade')
  await escolha.click()
  const opcoes=await p.locator('#lista-taxas [role=option]').allInnerTexts()
  assert(opcoes.length>=8)
  await escolha.press('Escape')
  await p.fill('[name=pm]','500')
  await p.fill('[name=nm]','240')
  if(modo==='pa')await p.fill('[name=na]','240')
  const botao=nome=>p.getByRole('button',{name:nome,exact:true}).first()
  await botao('Calcular meu plano').click()
  const saldo=await p.locator('#resposta strong').first().innerText()
  const resultado=await p.locator('#resposta').innerText()
  tentativas.push(contar())
  await botao('Comparar rentabilidades').click()
  const tabela=await p.locator('#comparar-taxas table').innerText()
  assert(tabela.length>100)
  tentativas.push(contar())
  return {saldo,resultado,tabela,opcoes,tentativas}
}

/** Cada comparação começa com duas sessões vazias. A sequência de falhas usa a sessão candidata. */
async function comparar(modo){
  const novo=()=>browser.newContext({viewport:{width:modo==='pa'?1280:390,height:900},reducedMotion:'reduce'})
  const a=await novo(),b=await novo()
  try{
    const x=await visitar(a,controle,modo)
    const y=await visitar(b,destino,modo)
    await compararPacotes(x.boletim,y.boletim,inicio)
    assert.deepEqual(y.valor,x.valor)
    console.log(modo,x.valor.saldo,hash(JSON.stringify(x.valor)))
    if(modo!=='xmf')return
    const quente=await visitar(b,destino,modo,0,null,true,y)
    assert.deepEqual(quente.valor,{...x.valor,tentativas:[0,0,0]})
    assert.deepEqual(quente.salvo,y.salvo)
    const avaria={...y.boletim}
    avaria.d=structuredClone(avaria.d)
    avaria.d['433'].a[0]++
    const indisponivel={status:503,body:'{}'}
    for(const falha of [indisponivel,{body:JSON.stringify(avaria)},{body:'{"v":'},{body:' '.repeat(32769)}]){
      const [ref,r]=await Promise.all([visitar(a,controle,modo,1,falha,false,x),visitar(b,destino,modo,1,falha,false,y)])
      assert.deepEqual(ref.salvo,x.salvo)
      assert.deepEqual(r.valor,ref.valor)
      assert.deepEqual(r.salvo,y.salvo)
      assert.equal(r.valor.saldo,x.valor.saldo)
    }
    const renovado=await visitar(b,destino,modo,1)
    assert(renovado.salvo.t>y.salvo.t)
    assert.equal(renovado.valor.saldo,x.valor.saldo)
    const volta=await visitar(b,controle,modo,2,null,false,renovado)
    assert.deepEqual(volta.valor,{...x.valor,tentativas:volta.valor.tentativas})
    assert(volta.salvo.t>=renovado.salvo.t)
    const vencido=await visitar(b,destino,modo,32,indisponivel)
    assert.equal(vencido.salvo,null)
    console.log('Cache, 503, corrupção, corte, excesso, renovação, reversão e expiração OK')
  }finally{await a.close();await b.close()}
}
try{
  const frio=await browser.newContext()
  try{await visitar(frio,destino,'xmf',0,{status:503,body:'{}'})}finally{await frio.close()}
  await comparar('pa')
  await comparar('xmf')
}finally{await browser.close()}
