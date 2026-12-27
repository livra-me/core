/*! Livra.me · JeanCarloEM.com · https://github.com/livra-me/core · MPL-2.0 · FT-016 N12 */
import assert from 'node:assert/strict'
import {readFileSync,readdirSync} from 'node:fs'
import {createHash} from 'node:crypto'
import ts from 'typescript'
import {chromium} from 'playwright-core'

// Consumidor isolado do repositório. Os tipos devem resolver até sem vite/client.
const dir='dist/core/browser/'
const manifesto=JSON.parse(readFileSync('dist/core/browser.json'))
assert.deepEqual(readdirSync(dir).sort(),Object.keys(manifesto))
for(const [nome,item] of Object.entries(manifesto)){
  const bytes=readFileSync(dir+nome)
  assert.equal(bytes.length,item.bytes)
  assert.equal(createHash('sha256').update(bytes).digest('hex'),item.sha256)
}
const opcoes={strict:true,noEmit:true,types:[],target:ts.ScriptTarget.ES2022,
  module:ts.ModuleKind.ESNext,moduleResolution:ts.ModuleResolutionKind.Bundler}
const programa=ts.createProgram(['livra','motor'].map(n=>dir+n+'.d.ts'),opcoes)
const erros=ts.getPreEmitDiagnostics(programa)
assert.equal(erros.length,0,ts.formatDiagnostics(erros,ts.createCompilerHost(opcoes)))

/** O ensaio isolado injeta falhas. O ensaio público confere todos os bytes e CORS. */
const online=process.argv.includes('--online')
const versao=JSON.parse(readFileSync('package.json')).version
const cdn=online?'https://cdn.livra.me/v'+versao+'/':'https://cdn.invalid/v1/',ui='https://site.invalid/'
const sufixo=online&&process.argv.includes('--pin')?'?sha256='+manifesto['livra.js'].sha256:''
if(online){
  for(const nome of Object.keys(manifesto)){
    const r=await fetch(cdn+nome+(nome==='livra.js'?sufixo:''),{redirect:'error',credentials:'omit',signal:AbortSignal.timeout(12000)})
    assert.equal(r.status,200,nome)
    assert.equal(r.headers.get('access-control-allow-origin'),'*',nome)
    if(nome.endsWith('.wasm'))assert.match(r.headers.get('content-type'),/^application\/wasm/)
    assert(readFileSync(dir+nome).equals(Buffer.from(await r.arrayBuffer())),nome)
  }
  for(const nome of ['index.html','livra.h','livra-x64-windows.dll','release.json']){
    assert.equal((await fetch(cdn+nome,{method:'HEAD',redirect:'error'})).status,404,nome)
  }
}
const browser=await chromium.launch({channel:'chrome'})
try{
  const p=await browser.newPage()
  const vistos=[],indevidos=[]
  let falha=''
  await p.route('**/*',async rota=>{
    const req=rota.request(),url=req.url()
    if(url===ui)return rota.fulfill({contentType:'text/html',body:'<!doctype html><title>Cliente</title>'})
    const nome=url.slice(cdn.length).split('?')[0]
    if(!url.startsWith(cdn)||!Object.hasOwn(manifesto,nome)||req.method()!=='GET'){
      indevidos.push(url)
      return rota.abort()
    }
    vistos.push(nome)
    const wasm=nome==='motor.wasm'
    let body=readFileSync(dir+nome)
    if(wasm){
      const h=await req.allHeaders()
      if(h.cookie||h.authorization||h.referer)indevidos.push('credenciais')
      if(falha==='rede')return rota.abort()
      if(falha==='curto')body=body.subarray(1)
      if(falha==='longo')body=Buffer.concat([body,Buffer.alloc(1)])
      if(falha==='integridade')body[body.length-1]^=1
    }
    if(online&&!falha)return rota.continue()
    return rota.fulfill({body,headers:{'access-control-allow-origin':'*'},
      contentType:wasm?'application/wasm':'text/javascript'})
  })
  await p.goto(ui)
  const decimal=await p.evaluate(async url=>{
    const {projetar,fechar}=await import(url)
    const r=projetar({versao:2,perfil:'2.2',base:'hoje',data:'2026-12',serie:true,relacao:'patrimonio',
      aporte:'anual',criterio:'primeiro',inflacaoMensal:'0',dados:{mi:'0',mf:'1000',nm:12,i:'0.01',cm:'0'}})
    return [r.valor,r.pontos.map(p=>p.valor),r.serie.length,fechar(r.serie,12).final===r.serie[12].fim]
  },cdn+'livra.js'+sufixo)
  assert.deepEqual(decimal,[78.85,[78.84,78.85],13,true])
  assert(!vistos.some(x=>/motor|precisao/.test(x)))
  const gzip=vistos.reduce((n,p)=>n+manifesto[p].gzip,0)
  assert(gzip<=15000)
  for(falha of ['','rede','curto','longo','integridade']){
    const r=await p.evaluate(async url=>{
      const {iniciarMotor,resolver}=await import(url+'motor.js')
      const m=await iniciarMotor()
      const e={versao:2,base:'futura',relacao:'patrimonio',alvo:'mf',serie:true,
        dados:{mi:'1',pm:'0',nm:1,i:'0.015',cm:'0'}}
      const serie=[]
      m.fase(0,100,13,0,.1,s=>serie.push(s))
      return [m.motor,await m.resolver(e),await resolver(e),serie]
    },cdn)
    assert.equal(r[0],falha?'ts-v2':'rust-wasm-v2')
    assert.equal(r[1].valor,1.02)
    assert.deepEqual(r[1],{...r[2],motor:r[0]})
    assert.deepEqual(r[3],Array.from({length:13},(_,i)=>i===12?1310:100*(i+1)))
  }
  assert.deepEqual(indevidos,[])
  assert.equal(vistos.filter(x=>x==='motor.wasm').length,5)
  assert(vistos.some(x=>x.startsWith('precisao-')))
  console.log('Tipos, manifesto, cálculo decimal, JS, WASM, precisão tardia e quatro falhas OK.',gzip,'bytes gzip no perfil 2.2.')
}finally{await browser.close()}
