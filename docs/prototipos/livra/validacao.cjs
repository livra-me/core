/* Livra.me · FT-009 · verificação local de U1–U5, X1–X9, I10–I11, P2, P7 e P9.
 * github.com/livra-me/core · sem licença geral declarada.
 * Rodar na raiz com node docs/prototipos/livra/validacao.cjs
 * Chrome e playwright-core já instalados. Não envia dados, não grava arquivos.
 */
const {chromium}=require('playwright-core'),path=require('path'),assert=require('assert/strict');
const dir='docs/prototipos/livra/', file=require('url').pathToFileURL(path.resolve(dir+'index.html')).href;
(async()=>{const browser=await chromium.launch({channel:'chrome',headless:true});try{
const p=await browser.newPage({viewport:{width:390,height:844},reducedMotion:'reduce'}),errors=[];
p.on('pageerror',e=>errors.push(e.message));
p.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
const go=async id=>p.evaluate(id=>{history.replaceState({},'','#'+id);mostrar()},id);
// A data fica congelada até os ensaios com a API simulada.
await p.clock.install({time:new Date('2026-12-20T12:00:00Z')});
await p.route('https://**/*',r=>r.abort());
await p.goto(file);await p.waitForTimeout(120); const routes=await p.evaluate(()=>Object.keys(TELAS));

// A nova aba recebe uma página de teste interceptada, sem contato com o portal.
await go('precos');
const portal=await p.evaluate(()=>comercial.portal);
assert.equal(await p.locator('#plano1 strong').innerText(),'R$ 10,25');
assert.equal(await p.locator('#plano2 strong').innerText(),'R$ 61,48');
assert.match(await p.locator('#plano1').innerText(),/USD 2 \/ mês/);
assert.match(await p.locator('#plano2').innerText(),/USD 12 \/ ano/);
assert.deepEqual(await p.evaluate(()=>[50125,50175].map(t=>precoIlustrativo(2,t))),['R$ 10,02','R$ 10,04']);
assert(await p.evaluate(()=>['','http://example.org','javascript:alert(1)','https://nome@example.org/',
 'https://example.org/?id=1','https://example.org/#id','https://assinantes.livra.me/','https://'].every(v=>!destinoContratacao(v))
 &&destinoContratacao('https://example.org/planos').pathname==='/planos'));
const link=p.locator('.contratacao a');
assert.equal(await link.getAttribute('href'),portal);
let requisicoes=[];
await p.context().route(portal,async r=>{
 const req=r.request();
 requisicoes.push([req.method(),req.url(),req.headers().referer||'',req.postData()]);
 await r.fulfill({contentType:'text/html',body:'<title>Portal de teste</title>'});
});
const [aba]=await Promise.all([p.waitForEvent('popup',{timeout:5000}),link.click()]);
await aba.waitForLoadState();
assert.equal(await aba.title(),'Portal de teste');
assert(await aba.evaluate(()=>!window.opener&&!document.referrer));
assert.deepEqual(requisicoes,[['GET',portal,'',null]]);
await aba.close();
assert.equal(await p.evaluate(()=>tela),'precos');
console.log('Preços, empates e encaminhamento externo verificados com destino interceptado.');

// Cada botão do conteúdo recebe ajuda e é acionado a partir de uma tela limpa.
await p.setViewportSize({width:320,height:568});
const res=await p.evaluate((routes)=>{
 const out={links:0,actions:0,tips:0,fields:0,options:0,issues:[],coverage:{},modes:0,alvos:0,rows:0};
 const check=(yes,why)=>{if(!yes)out.issues.push(why)};
 const open=(id,modo='meta')=>{modoAjuda=false;plano=modo;acesso=false;aguardandoEntrada=false;origemLivre='';history.replaceState({},'','#'+id);mostrar();clearTimeout(timer)};
 const qs=s=>quadro.querySelector(s),all=s=>[...quadro.querySelectorAll(s)];
 const select=(n,i)=>{n.selectedIndex=i;for(const event of ['input','change'])n.dispatchEvent(new Event(event,{bubbles:true}));};
 const go=k=>{const n=qs('main [data-ir="'+k+'"]');if(!n)throw Error(tela+' > '+k);n.click();clearTimeout(timer)};
 const grafo={};
 // A conferência exige pergunta válida. Observar a transição antes do inventário.
 open('inversao');qs('#valor-livre_meta').value='';go('conferencia');
 check(tela==='conferencia','transição com campo vazio');
 const destinoValido=tela;
 for(const k of routes){
   limparVisita();open(k);const controles=all('main button,main a,main input,main select');
   grafo[k]=[];
   out.coverage[k]=[qs('h1').innerText.replace(/\n/g,' '),controles.filter(n=>n.offsetWidth).length];
   for(let i=0;i<controles.length;i++){
     limparVisita();open(k);const n=all('main button,main a,main input,main select')[i];
     if(!n.offsetWidth||n.disabled)continue;
     const dest=n.dataset.ir;
     const nome=n.ariaLabel||n.innerText||n.id;
     check(!!n.dataset.dica,k+' tip '+nome);
     consultar(true);n.click();check(!dica.hidden&&tela===k,k+' help '+nome);out.tips++;esconder();
     if(n.matches('select,input')){
       out.fields++;
       if(n.matches('select')){
         for(let j=0;j<n.options.length;j++){
           limparVisita();open(k);select(qs('#'+n.id),j);
           check(qs('#'+n.id).selectedIndex===j,k+' '+n.id+' '+j);
           out.options++;
         }
         if(k!=='inversao'&&n.id!=='anoSerie')select(qs('#'+n.id),0);
       }
       continue;
     }
     if(!dest)continue;
     n.click();clearTimeout(timer);
     if(Object.hasOwn(TELAS,dest)&&dest!=='conferencia'){
       check(tela===dest,k+' > '+dest+' actually '+tela);
       grafo[k].push(dest);out.links++;
     }else{check(tela===k,k+' '+dest);out.actions++;}
   }
 }
 const vistos=new Set(['inicio','menu','conta','login','escolha','mapa']);grafo.inversao.push(destinoValido);for(const r of vistos)grafo[r].forEach(k=>vistos.add(k));
 out.orfaos=routes.filter(r=>!vistos.has(r));out.grafo=grafo;
 for(const modo of Object.keys(planos)){
   open('cenario',modo);go('login');check(aguardandoEntrada,'login '+modo);go('processando');go('resultado');
   check(acesso&&qs('h1').innerText===planos[modo][2],'resultado '+modo);go('detalhes');
   check(qs('h1').innerText===planos[modo][0],'detalhes '+modo);go('series');
   for(let i=0;i<4;i++){select(qs('#valor-serie'),i);check(all('.serie meter').length===pontos[modo].length,'serie '+modo)}
   out.modes++;
   open('cenario',modo);go('inversao');check(qs('#valor-alvo').value===labels[alvos[modo]],'alvo '+modo);
   go('conferencia');check(tela==='conferencia','conferir '+modo);
 }
 for(const fase of Object.keys(familias))for(const poder of ['Valores de hoje','Valor futuro'])for(const liquido of ['Bruto','Líquido']){
   inversoes.clear();open('inversao');const d=abrirInversao();Object.assign(d,{fase,poder,liquido});open('inversao');
   for(const id of ativosLivres()){
     d.alvo=labels[id];open('inversao');check(qs('#valor-livre_'+id).disabled,'disabled '+id);go('conferencia');check(tela==='conferencia'&&d.pergunta===labels[id],'choose '+id);out.alvos++;
     delete d.alvo;open('inversao');qs('#valor-livre_'+id).value='';go('conferencia');check(tela==='conferencia'&&d.pergunta===labels[id],'omit '+id);out.alvos++;
   }
 }
 for(const [modo,dados] of Object.entries(mesesIlustrados)){
   open(modo==='roteiroReal'?'saquesReais':'series',modo==='roteiroReal'?'meta':modo);
   for(let ano=0;ano<Math.ceil(dados.length/12);ano++){
     select(qs('#anoSerie'),ano);
     if(ano===0||ano===Math.floor(dados.length/12)-1)for(let j=0;j<8;j++){
 select(qs('#medida'),j);check(qs('.tabela-mensal').scrollWidth<=qs('.tabela-mensal').clientWidth+1,'largura '+modo+' '+j);
 check(!qs('.mensal').innerText.includes('NaN'),'valor '+modo);
}
const tr=all('.mensal tbody tr');out.rows+=tr.length;
     check(tr.length===Math.min(12,dados.length-ano*12),'count '+modo);
     if(!tr.length)throw Error([tela,modo,paginaMensal,ano,qs('.mensal').outerHTML.slice(0,430)]);check(tr[0].cells[0].innerText===String(ano*12+1),'month '+modo);
     check(qs('.tabela-mensal').scrollWidth<=qs('.tabela-mensal').clientWidth+1,'overflow '+modo+ano);
   }
 }
 return out;
},routes);
const {grafo,coverage,...resumo}=res;
console.log(browser.version(),routes.length,resumo);
if(process.argv.includes('--inventario'))console.log(JSON.stringify({grafo,coverage}));
assert.deepEqual(res.orfaos,[]);assert.deepEqual(res.issues,[]);assert.deepEqual(errors,[]);
await p.evaluate(()=>{limparVisita();plano='meta';acesso=false;origemLivre='';});
// Dimensões CSS em retrato, paisagem e janela reduzida. Cabeçalho e destino de cada ação.
const matriz=[[320,568],[390,844],[610,856],[768,1024],[880,570],[1024,768],[1440,900],[844,390],[568,320],[640,400],[320,275]];let n=0,problems={},tt=0;
for(const [width,height] of matriz){
await p.setViewportSize({width,height});const report=await p.evaluate((routes)=>{
let problems={},total=0,tips=0;
function test(k,why){(problems[why]??=[]).push(k)}
for(const theme of ['claro','escuro'])for(const k of routes){
 history.replaceState({},'','#'+k);raiz.dataset.tema=theme;mostrar();clearTimeout(timer);
 const all=(selector)=>[...quadro.querySelectorAll(selector)];
 if(document.documentElement.scrollWidth>innerWidth+1)test(k,'overflow');
 if(all('h1').length!==1)test(k,'h1');
 if(all('[id]').length!==new Set(all('[id]').map(n=>n.id)).size)test(k,'duplicate');
 if(all('.tabela-mensal').some(n=>n.scrollWidth>n.clientWidth+1))test(k,'mensal');
 if(all('main').some(n=>getComputedStyle(n).opacity==='0'))test(k,'hidden');
 let controls=all('button,a,input,select,summary').filter(n=>n.offsetWidth&& !n.disabled);
 for(let e of controls){total++;let r=e.getBoundingClientRect(),id=e.dataset.ir||e.id;
 if(e.matches('button,a,select')&&!e.getAttribute('data-dica'))test(k,'no help '+id);
 if(!e.ariaLabel&&!e.innerText.trim()&&!e.labels?.length)test(k,'no name '+id);
 if(r.width<23.98||r.height<23.98)test(k,'tiny '+id);
 if(e.matches('button,a')&&r.width<40&&r.height>70)test(k,'squeeze '+id);
 if(r.left< -1||r.right>innerWidth+1)test(k,'cut '+id);
 if(e.matches('select')&&e.selectedIndex===-1)test(k,'empty '+id);
 if(e.matches('a[href^="#"]')&&!TELAS[e.hash.slice(1)])test(k,'broken '+id);
 if(e.matches('button')&&e.scrollWidth>e.clientWidth+2)test(k,'clip '+id);
 if(e.matches('.topo button,.marca,.voltar,header .icone,.acesso')&&controls.some(s=>{if(s===e||!s.closest('header'))return false;let b=s.getBoundingClientRect();return Math.min(r.right,b.right)>Math.max(r.left,b.left)+1&&Math.min(r.bottom,b.bottom)>Math.max(r.top,b.top)+1}))test(k,'overlap '+id);
 }
 if(all('i.simbolo,.campo .simbolo,.icone:not([data-ir=pausa])').some(e=>!e.children.length))test(k,'missing icon')
}
return {problems,total}},routes);n+=routes.length*2;tt+=report.total;for(const [key,arr] of Object.entries(report.problems))(problems[key]??=[]).push(width+' '+[...new Set(arr)].slice(0,3).join(','));}
console.log(n,tt,problems);assert.deepEqual(problems,{});
// O relógio avança apenas após configurar a interceptação. HTTP 503 é deliberado.
await p.evaluate(()=>{limparVisita();plano='meta';origemLivre='';});
await go('inicio');
const body=s=>JSON.stringify([{id:'2266',variavel:'IPCA - Número-índice (base: dezembro de 1993 = 100)',unidade:'Número-índice',resultados:[{series:[{localidade:{id:'1',nivel:{id:'N1'},nome:'Brasil'},serie:s}]}]}]);
const sample=last=>body({202612:"3000",202701:last});
for(const [v,arred] of [['3201.17',3200],['3475',3500],['3150',3200],['3250',3200],['2899',2900],['2050',2050],['3000',3000],['2645',2600]]){
 const r=await p.evaluate(s=>apurarRenda(s,202702),sample(v));assert.equal(r.valor,arred);assert(Math.abs(r.valor/v-1)<=.02);
}
for(const s of [sample('0'),sample('0.0'),sample('-2'),sample('NaN'),sample('101').replace('"2266"','"433"'),body({202612:'10',202702:'11'}),body({202701:'22'}),sample("110").replace('"202701"', '"202701":"111","202701"'),'{']){
 assert(await p.evaluate(s=>{try{apurarRenda(s,202702);return false}catch{return true}},s))
}
const real=await p.evaluate(()=>extratoCorrigido(mensal)[47][1]);assert.equal(real,39382402);
const now=await p.evaluate(()=>hojeSP());console.log('today',now);
const url='https://servicodados.ibge.gov.br/**';let calls=0,answer=sample('3201.17'),code=200;
await p.route(url,async r=>{calls++;assert.equal(r.request().method(),'GET');assert(!r.request().headers()['referer']);await r.fulfill({status:code,contentType:'application/json',headers:{'Access-Control-Allow-Origin':'*'},body:answer})});
await p.clock.setFixedTime(new Date('2027-02-12T12:00:00Z'));
await p.evaluate(()=>Promise.all(Array.from({length:20},()=>atualizarRenda())));
assert.equal(calls,1);assert.equal(await p.evaluate(()=>rendaAtual()),3200);
assert.match(await p.innerText('.custo-vida'),/3.200/);
await go('referencia');assert.match(await p.innerText('main'),/3.201,17/);
await go('poder');assert.match(await p.innerText('main'),/3.200/);
await go('saquesReais');assert.equal(await p.evaluate(()=>mesesIlustrados.roteiroReal[779][2]),-320000);
await go('escolha');await p.click('[data-plano=meta]');await p.fill('#guia-meta','1456');
answer=body({202612:"3000",202701:"3202",202702:"3482.51"});
await p.clock.setFixedTime(new Date('2027-03-15T12:00:00Z'));await p.evaluate(()=>atualizarRenda());
assert.equal(await p.evaluate(()=>pendenteRenda.valor),3500);
assert.equal(await p.inputValue('#guia-meta'),'1456');await go('referencia');await p.click('[data-ir=adotarRenda]');
assert.equal(await p.evaluate(()=>rendaAtual()),3500);await go('cenario');assert.equal(await p.inputValue('#guia-meta'),'1456');
await p.clock.setFixedTime(new Date('2027-04-16T12:00:00Z'));code=503;await p.evaluate(()=>atualizarRenda());assert.match(await p.evaluate(()=>situacaoRenda),/indisponível/);
assert.equal(await p.evaluate(()=>rendaAtual()),3500);
await p.clock.setFixedTime(new Date('2027-04-16T12:05:00Z'));code=200;answer=body({202612:"3000",202701:"3202",202702:"3482.51",202703:"2900"});
await p.evaluate(()=>atualizarRenda(true));await go('referencia');await p.click('[data-ir=adotarRenda]');assert.equal(await p.evaluate(()=>rendaAtual()),2900);
console.log('IPCA 8 rules,9 rejections, 20 consumers, deflation, 503, retry, protection',calls);
await p.setViewportSize({width:320,height:620});const result=await p.evaluate(routes=>{
 const issues=[];
 for(const v of [3000,3200,3500,2900,2050,4100]){
  limparVisita();aplicarRenda({mes:202703,valor:v,centavos:v*100});
  for(const k of routes){
   history.replaceState({},'','#'+k);mostrar();clearTimeout(timer);
   if(document.documentElement.scrollWidth>innerWidth+1||/NaN|undefined|\$\{/.test(quadro.innerText))issues.push([k,v]);
  }
  for(const id of ['capital','tempo','duracao','renda','aporte']){
   const serie=mesesIlustrados[id];
   if(serie.at(-1)[1]<0||serie.at(-1)[1]>=v*100)issues.push([id,v,'saldo']);
   for(const [m,s,f] of pontos[id])if(m&&(moeda(serie[m-1][0]/100)!==f[0]||moeda(serie[m-1][1]/100)!==s[0]))issues.push([id,v,'grafico']);
  }
  const real=mesesIlustrados.roteiroReal;
  if(real.length!==780||real.at(-1)[1]<0||real.at(-1)[1]>=Math.ceil(240*fatorRenda(780))||real.slice(240).some((r,i)=>r[2]!==-v*100||saqueRenda(i+1)!==moeda(-r[0]/100)))issues.push([v,'saques']);
 }
 return issues;
},routes);assert.deepEqual(result,[]);assert.equal(calls,4);assert.deepEqual(errors.filter(e=>!e.includes('503')),[]);console.log('Referência comercial e séries conferidas. HTTP 503 simulado.');
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1})
