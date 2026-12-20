/* Livra.me · FT-009 · X10–11, P11, D3.11–13 e V2–8.
 * Chrome local. Intercepta todas as requisições de rede e simula a folha nativa.
 */
const {chromium}=require('playwright-core'),vm=require('vm'),path=require('path'),fs=require('fs');
const assert=require('assert/strict'),sharp=require('sharp');
const ler=f=>fs.readFileSync(path.join(__dirname,f),'utf8');
const {arquivoArte,formatos}=vm.runInNewContext(ler('redes.js')+';({arquivoArte,formatos:descoberta.formatos})');
const {analisarPublicacao:post,analisarPlano:plano,conferirExemplo:ex,janelaBonus}=vm.runInNewContext(
  ler('validar.js')+';({analisarPublicacao,analisarPlano,conferirExemplo,janelaBonus})');
const t=Date.parse('2026-12-20T12:00:00Z'),sessao='s',sujeito='p';
const d={titular:sujeito,sessao,emissao:t,autor:'a',objeto:'o',codigo:'c',rede:'teste',url:'u',
  midia:'i',texto:'m',formato:'f',permalink:'l'};
const p={...d,publica:true,original:true,criacao:t,divulgacao:true};
const h={titular:sujeito,sessao,desafioAtual:'c',objetoUsado:false,desafioUsado:false,ultimaNaRede:null,ultimaGlobal:null};
const candidato='aguarda consumo único';
assert.equal(post(d,p,h,t),candidato);
assert.equal(post(d,p,h,t+1800000-1),candidato);
assert.equal(post(d,p,h,t+1800000),'fora do prazo');
for(const k of ['autor','objeto','codigo','rede','url','midia','texto','formato','sessao','permalink','publica','divulgacao','original'])
  assert.notEqual(post(d,{...p,[k]:false},h,t),candidato,k);
for(const k of ['desafioUsado','objetoUsado','desafioAtual','titular','sessao'])
  assert.notEqual(post(d,p,{...h,[k]:true},t),candidato,k);
for(const k of ['ultimaNaRede','ultimaGlobal']){
  assert.equal(post(d,p,{...h,[k]:t-janelaBonus+1},t),'intervalo ativo');
  assert.equal(post(d,p,{...h,[k]:t-janelaBonus},t),candidato);
  assert.notEqual(post(d,p,{...h,[k]:undefined},t),candidato);
}
for(const k of ['vigente','expirada','futura','ausente','revogada'])assert(ex(k).endsWith(k));
const ctx={sessao,sujeito,agora:t,limiteMs:300000,edicaoMinima:3};
const r={sujeito,plataforma:'teste',evento:'e',assinadoEm:t-10,efetivadoEm:t-5,inicio:t,fim:t+1000,modalidade:'mensal'};
const a={sessao,sujeito,tipo:'inclusão',publicacao:t,expira:t+310000,edicao:3,registro:r};
assert.equal(plano(a,ctx),'vigente');
assert.equal(plano(a,{...ctx,agora:r.fim}),'expirada');
for(const invalida of [null,{sucesso:true},{...a,edicao:2},{...a,sessao:'troca'},{...a,expira:t},
  {...a,registro:{...r,sujeito:'outro'}},{...a,registro:{...r,efetivadoEm:t+1}},{...a,registro:{...r,fim:t}}])
  assert.equal(plano(invalida,ctx),'não confirmado');
assert.equal(plano(a,{...ctx,agora:t+300000}),'não confirmado');

(async()=>{
 const b=await chromium.launch({channel:'chrome'});
 try{
 const pagina=await b.newPage({reducedMotion:'reduce',viewport:{width:320,height:568}});
 const origem='https://estudo.invalid/',erros=[],pedidos=[],externos=[];
 pagina.setDefaultTimeout(5000);
 pagina.on('pageerror',e=>erros.push(e.message));
 let recusar='';
 await pagina.route('**/*',route=>{
   const u=route.request().url();
   if(u.startsWith('file:'))return route.continue();
   if(!u.startsWith(origem)){externos.push(u);return route.abort()}
   const recurso=new URL(u).pathname.slice(1);
   pedidos.push(recurso);
   if(recusar===recurso)return route.abort();
   const arquivo=path.resolve(__dirname,recurso);
   assert(arquivo.startsWith(__dirname+path.sep));
   return route.fulfill({path:arquivo});
 });
 await pagina.addInitScript(()=>{
   Object.defineProperty(navigator,'canShare',{value:d=>d.files?.length===1});
   Object.defineProperty(navigator,'share',{value:async d=>{
     window.ultimoEnvio=[d.files[0].name,d.text];
     if(window.cancelar)throw new DOMException('','AbortError');
   }});
   Object.defineProperty(navigator,'clipboard',{value:{writeText:async texto=>{window.copia=texto}}});
 });
 await pagina.clock.setFixedTime(new Date(t));
 await pagina.goto(origem+'index.html?success=true&plano=anual&ref=ignorado#inicio');
 const abrir=id=>pagina.evaluate(id=>{history.replaceState({},'','#'+id);mostrar()},id);
 assert(!pedidos.some(x=>/compartilhar|pdf.js|redes.js|validar.js|cookieconsent/.test(x)));
 assert(await pagina.evaluate(()=>!serieLonga&&typeof gerarPDF==='undefined'&&!acesso));
 await abrir('precos');
 assert.deepEqual(await pagina.evaluate(()=>vantagemAnual()),{reais:'R$ 5,12',usd:1,economia:50});
 assert(await pagina.evaluate(()=>precoIlustrativo(2,NaN)==='Indisponível'&&!vantagemAnual({...comercial,ptax:0})));
 assert(await pagina.evaluate(()=>[0,11,24,36,NaN].every(n=>!vantagemAnual({...comercial,anualUSD:n}))));
 await abrir('resultado');
 assert(!pedidos.includes('pdf.js'));
 recusar='pdf.js';
 await pagina.click('[data-ir=baixarPDF]');
 await pagina.waitForFunction(()=>document.querySelector('.exportar [role=status]').textContent.includes('Não foi possível'));
 recusar='';
 await pagina.evaluate(()=>{document.querySelector('[data-ir=baixarPDF]').click();ir('compartilhar')});
 await pagina.waitForFunction(()=>typeof gerarPDF==='function');
 await pagina.waitForSelector('#rede');
 assert(!pedidos.some(x=>x.includes('compartilhar/')));
 const redes=await pagina.evaluate(()=>redesLivra);
 assert.equal(redes.length,6);
 for(const r of redes){
   const html=ler('compartilhar/'+r.id+'/index.html');
   assert(html.includes('og:image" content="https://livra.me/'+arquivoArte(formatos.ampla)));
   assert(html.includes(r.titulo)&&html.includes(r.frase));
   await pagina.selectOption('#rede',r.id);
   for(const [tipo,[w,h]] of Object.entries(r.formatos)){
     if(tipo!=='feed')await pagina.selectOption('#formato',tipo);
     await pagina.waitForSelector('#enviarArte:visible');
     assert.equal(await pagina.isVisible('.cartao-link'),tipo==='previa');
     const meta=await sharp(path.join(__dirname,arquivoArte([w,h]))).metadata();
     assert.deepEqual([meta.width,meta.height],[w,h]);
     const nome='livra-me-'+r.id+'-'+tipo+'.jpg';
     assert.equal(await pagina.getAttribute('#salvarArte','download'),nome);
     assert.equal(pedidos.at(-1),arquivoArte([w,h]));
     await pagina.click('#copiarTexto');
     assert.equal(await pagina.evaluate(()=>window.copia),r.legenda);
     await pagina.click('#enviarArte');
     assert.deepEqual(await pagina.evaluate(()=>window.ultimoEnvio),[nome,r.legenda]);
     assert.match(await pagina.innerText('#peca [role=status]'),/não foi confirmada/);
     assert(await pagina.evaluate(()=>!acesso&&document.documentElement.scrollWidth<=innerWidth&&
       [...document.querySelectorAll('#painelSocial :is(select,button,a)')].every(e=>e.dataset.dica)));
   }
 }
 assert.equal(pedidos.filter(x=>x.startsWith('compartilhar/')).length,18);
 await pagina.evaluate(()=>window.cancelar=true);
 await pagina.click('#enviarArte');
 assert.match(await pagina.innerText('#peca [role=status]'),/cancelado/);
 recusar=arquivoArte(formatos.paisagem);
 await pagina.selectOption('#formato','feed');
 await pagina.waitForFunction(()=>document.querySelector('#peca [role=status]').textContent.includes('indisponível'));
 assert(await pagina.isHidden('#salvarArte')&&await pagina.isHidden('#enviarArte'));
 await pagina.click('[data-ir=retornoSocial]');
 await pagina.click('main [data-ir=verificar]');
 await pagina.click('main [data-ir=checandoPost]');
 await pagina.waitForFunction(()=>document.querySelector('#consultaDireito').textContent.includes('Nenhum bônus'));
 await pagina.goto(origem+'index.html?success=true&plano=anual#retornoPlano');
 await pagina.click('main [data-ir=validandoPlano]');
 await pagina.waitForFunction(()=>document.querySelector('#consultaDireito').textContent.includes('Direito não confirmado'));
 await pagina.click('main [data-ir=planoPendente]');
 await pagina.context().setOffline(true);
 await pagina.click('main [data-ir=validandoPlano]');
 assert.match(await pagina.innerText('#consultaDireito'),/Sem conexão/);
 await pagina.context().setOffline(false);
 assert(await pagina.evaluate(()=>!acesso&&!localStorage.length));
 await pagina.goto(require('url').pathToFileURL(path.join(__dirname,'index.html')).href+'#compartilhar');
 await pagina.selectOption('#rede','facebook');
 await pagina.waitForSelector('#salvarArte:visible');
 assert(await pagina.isHidden('#enviarArte'));
 assert.deepEqual(erros,[]);assert.deepEqual(externos,[]);
 console.log('6 redes, 18 escolhas, 6 arquivos, 6 OG, cancelamento, falhas, file, offline, fronteiras e preços OK. Nenhuma requisição externa.');
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
