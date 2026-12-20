/* FT-009 · X12–13. HTML bruto, dimensões, associação, cortes e hidratação. */
const assert=require('node:assert/strict'),fs=require('node:fs'),crypto=require('node:crypto');
const {execFileSync}=require('node:child_process'),path=require('node:path'),{pathToFileURL}=require('node:url');
const vm=require('node:vm'),sharp=require('sharp'),{chromium}=require('playwright-core');
const local=nome=>path.join(__dirname,nome),ler=nome=>fs.readFileSync(local(nome),'utf8');
const {sitePublico,redesLivra,descoberta,arquivoArte,descricaoArte}=vm.runInNewContext(
  ler('redes.js')+';({sitePublico,redesLivra,descoberta,arquivoArte,descricaoArte})');
const publico=execFileSync(process.execPath,[local('gerar-artes.cjs'),'--cabecalho-publico'],{encoding:'utf8'});
const arte=dim=>sitePublico+arquivoArte(dim);
const f=descoberta.formatos,manifesto=JSON.parse(ler('compartilhar/artes/manifesto.json'));
async function conferir(){
 assert.equal(sitePublico,'https://livra.me/');
 assert.equal(manifesto.length,6);
 assert.equal(new Set(manifesto.map(m=>m.width/m.height)).size,manifesto.length);
 assert.equal(new Set(manifesto.map(m=>m.sha256)).size,manifesto.length);
 for(const m of manifesto){
   const bytes=fs.readFileSync(local(m.arquivo)),meta=await sharp(bytes).metadata();
   assert.equal(m.arquivo,arquivoArte(f[m.id]));
   assert.equal(m.sha256,crypto.createHash('sha256').update(bytes).digest('hex'));
   assert.deepEqual([meta.width,meta.height,meta.format,bytes.length],[...f[m.id],'jpeg',m.bytes]);
   assert(m.bytes<400000);
   for(const corte of m.id==='ampla'?[[1200,627],[1200,600],[630,630]]:[[m.width,m.height]]){
     const [x,y,r,b]=m.caixa,dx=(m.width-corte[0])/2,dy=(m.height-corte[1])/2;
     assert(x>=dx&&y>=dy&&r<=m.width-dx&&b<=m.height-dy,'Corte de conteúdo em '+m.id);
   }
 }
 assert.match(ler('catalogo.html'),/name="robots" content="noindex,follow"/);
 const browser=await chromium.launch({channel:'chrome'});
 try{
  const p=await browser.newPage({javaScriptEnabled:false,viewport:{width:320,height:568}});
  const externos=[];
  await p.route(/^https?:/,r=>{externos.push(r.request().url());return r.abort()});
  const inspecionar=async(rede,publicavel)=>{
    const arquivo=rede?'compartilhar/'+rede.id+'/index.html':'index.html';
    const url=rede?sitePublico+'compartilhar/'+rede.id+'/':sitePublico;
    if(publicavel)await p.setContent('<!doctype html><html lang="pt-BR"><head>'+publico+'</head></html>');
    else await p.goto(pathToFileURL(local(arquivo)).href);
    const valor=async(seletor,prop)=>{
      const n=p.locator('head '+seletor);
      assert.equal(await n.count(),1,seletor);
      const v=await n.getAttribute(prop);
      assert(v&&v.trim()===v&&!v.includes('undefined'));
      return v;
    };
    const tag=k=>valor('meta['+(k.startsWith('og:')?'property':'name')+'="'+k+'"]','content');
    const titulo=rede?rede.titulo+' · '+descoberta.marca:descoberta.titulo;
    assert.equal(await p.title(),titulo);
    assert.equal(await p.locator('head title').count(),1);
    assert.equal(await valor('link[rel=canonical]','href'),url);
    assert.equal(await tag('robots'),publicavel?'index,follow,max-image-preview:large':'noindex,follow');
    assert.equal(await tag('og:url'),url);
    assert.equal(await tag('og:locale'),'pt_BR');
    assert.equal(await tag('og:site_name'),descoberta.marca);
    assert.equal(await tag('og:type'),'website');
    assert.equal(await tag('description'),rede?rede.frase:descoberta.descricao);
    for(const prefixo of ['twitter:','og:']){
      assert.equal(await tag(prefixo+'title'),titulo);
      assert.equal(await tag(prefixo+'description'),await tag('description'));
    }
    const grupo=await p.locator('head meta[property^="og:image"]').evaluateAll(
      elementos=>elementos.map(n=>[n.getAttribute('property'),n.content]));
    assert.deepEqual(grupo,[f.ampla,f.quadrada].flatMap(dim=>[
      ['og:image',arte(dim)],['og:image:type','image/jpeg'],['og:image:width',String(dim[0])],
      ['og:image:height',String(dim[1])],['og:image:alt',descricaoArte]
    ]));
    assert.equal(await tag('twitter:card'),'summary_large_image');
    assert.equal(await tag('twitter:image'),arte(f.cartaoX));
    assert.equal(await tag('twitter:image:alt'),descricaoArte);
    if(!rede){
      const ld=JSON.parse(await p.locator('head script[type="application/ld+json"]').textContent());
      assert.deepEqual(ld,{'@context':'https://schema.org','@type':'WebSite',name:descoberta.marca,url,inLanguage:'pt-BR'});
    }else{
      assert.equal(await p.locator('main img').evaluate(n=>n.naturalWidth),f.ampla[0]);
      assert.equal(await p.locator('h1').innerText(),rede.titulo);
      assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    }
  };
  await inspecionar(null,false);
  for(const rede of redesLivra)await inspecionar(rede,false);
  await inspecionar(null,true);
  assert.deepEqual(externos,[]);
  const app=await browser.newPage({reducedMotion:'reduce'});
  const requisicoes=[];
  app.on('request',r=>requisicoes.push(r.url()));
  await app.route(/^https?:/,r=>r.abort());
  await app.clock.setFixedTime(new Date('2026-12-20T12:00:00Z'));
  await app.goto(pathToFileURL(local('index.html')).href+'?ref=privado#inicio');
  await app.waitForSelector('.capa');
  assert.equal(await app.title(),descoberta.titulo);
  assert.equal(await app.locator('link[rel=canonical]').getAttribute('href'),sitePublico);
  assert(!requisicoes.some(u=>u.includes('/compartilhar/')||u.endsWith('/redes.js')));
  assert.equal(await app.locator('.capa h1').innerText().then(t=>t.replace(/\s+/g,' ')),descoberta.chamada.join(' '));
  console.log('SEO OK · 7 páginas sem JS, cabeçalho público, catálogo, hidratação, imagens e recortes.');
 }finally{await browser.close()}
}
conferir().catch(e=>{console.error(e);process.exitCode=1});
