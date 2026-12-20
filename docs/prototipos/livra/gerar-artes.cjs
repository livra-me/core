/* Livra.me · FT-009 · D3.11 · composição vetorial original, Roboto e marca do estudo. */
const {chromium}=require('playwright-core'),fs=require('fs'),path=require('path'),vm=require('vm');
const ler=nome=>fs.readFileSync(path.join(__dirname,nome),'utf8');
const {redesLivra,sitePublico,caminhoArte}=vm.runInNewContext(ler('redes.js')+';({redesLivra,sitePublico,caminhoArte})');
const logo=vm.runInNewContext(ler('conteudo.js')+';ICONES.logo',{taxaIlustrativa:'',comercial:{},precoIlustrativo:()=>''});
const fonte=fs.readFileSync(path.join(__dirname,'terceiros/roboto-latin-wght-normal.woff2')).toString('base64');
const escape=s=>s.replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;');
function cartaz(r,w,h,i){
 const paisagem=w>h,alto=h/w>1.45,x=paisagem?920:730-i*43;
 const largura=paisagem?.52:.85;
 const texto=r.id==='tiktok'?'PODER DE COMPRA':logo;
 return `<!doctype html><meta charset="utf-8"><style>
 @font-face{font-family:Roboto;src:url(data:font/woff2;base64,${fonte});font-weight:100 900}
 body{height:100vh;margin:0;color:#17375f;font:700 3vw Roboto;background:linear-gradient(#fffdf8 15%,#ffe8d6 65%,#ffd5b8);overflow:hidden}
 main{position:absolute;left:7vw;top:${alto?15:7}%;width:${largura*100}vw}
 header{height:${paisagem?7:10}vw;letter-spacing:.1em;display:flex;align-items:center}
 header svg{color:#aca098;height:100%;width:auto}
 h1{font:800 ${paisagem?5.2:8.6}vw/1.04 Roboto;letter-spacing:-.045em;margin:.42em 0 0;text-wrap:balance}
 p{font:450 4.2vw/1.32 Roboto;max-width:82%;text-wrap:pretty}
 .mar{position:absolute;width:${alto?146:100}vw;bottom:0;left:${alto?-23:0}vw}
 </style><svg class="mar" viewBox="0 0 1200 775">
 <defs><linearGradient id="sol" x2="0" y2="1"><stop stop-color="${r.sol}"/><stop offset="1" stop-color="#ed7081"/></linearGradient>
 <linearGradient id="mar" x2="0" y2="1"><stop stop-color="#2b92db"/><stop offset="1" stop-color="#17375f"/></linearGradient></defs>
 <g transform="translate(${x},484)"><circle r="220" fill="url(#sol)"/><circle r="242" fill="none" stroke="#fff" stroke-width="2"/>
 <path d="M-116 -164q21 -8 32 6q5 -18 33 -22 M-50 -121q15 -5 28 7q5 -15 24 -18" fill="none" stroke="#17375f" stroke-width="4" stroke-linecap="round"/></g>
 <path fill="#87b4c6" d="M0 475Q180 528 445 493T780 486T1200 402V570H0Z"/>
 <path fill="#497c9d" d="M0 520Q300 470 590 531T1200 469V598H0Z"/>
 <path fill="url(#mar)" d="M0 530H1200V775H0Z"/>
 ${Array.from({length:22},(_,j)=>`<rect x="${x+Math.sin(74*j)*39-118+j*3}" y="${531+j*8}" width="${220-j*9}" height="4" rx="2" fill="#fff" opacity="${.68-j*.028}"/>`).join('')}
 <g transform="translate(${x-64},589)"><path fill="#fffdf8" d="M0 -8V-170L-108 -8Z M10 -8V-142Q74 -80 81 -8Z"/>
 <path fill="#17375f" d="M-124 0H96L68 23H-101Z"/><path fill="#d36484" d="M0 -175V-201L-54 -175Z"/></g>
 <path fill="#17375f" d="M0 620Q342 777 721 689T1200 620V775H0Z"/>
 <path fill="none" stroke="#2b92db" stroke-width="3" d="M0 648Q370 798 726 708T1200 661"/>
 </svg><main><header>${texto}</header><h1>${escape(r.titulo)}</h1>${alto?'<p>'+escape(r.frase)+'</p>':''}</main>`;
}
(async()=>{
 const browser=await chromium.launch({channel:'chrome'});
 try{
 const p=await browser.newPage();
 for(const [i,r] of redesLivra.entries()){
   const dir=path.join(__dirname,'compartilhar',r.id),url=sitePublico+'compartilhar/'+r.id+'/';
   fs.mkdirSync(dir,{recursive:true});
   for(const [tipo,[width,height]] of Object.entries(r.formatos)){
     await p.setViewportSize({width,height});
     await p.setContent(cartaz(r,width,height,i));
     await p.evaluate(()=>document.fonts.ready);
     const limite=await p.evaluate(()=>document.querySelector('h1').getBoundingClientRect().bottom);
     if(limite>height-width*.225)throw Error(r.id+' '+tipo+' título sem margem');
     await p.screenshot({path:path.join(__dirname,caminhoArte(r,tipo)),type:'jpeg',quality:94});
   }
   fs.writeFileSync(path.join(dir,'index.html'),`<!doctype html>
<html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${escape(r.titulo)} · Livra.me</title>
<meta property="og:locale" content="pt_BR">
<meta property="og:type" content="website">
<meta property="og:title" content="${escape(r.titulo)}">
<meta property="og:description" content="${escape(r.frase)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${url}previa.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${escape(r.titulo)} Um veleiro ao pôr do sol.">
<meta name="twitter:card" content="summary_large_image">
<style>body{margin:5vh auto;max-width:42rem;padding:1rem;font:1.15rem/1.5 system-ui;color:#17375f}img{width:100%}a{color:#2348b3}</style></head>
<body><main><img src="previa.jpg" alt="${escape(r.titulo)}"><p>Divulgação do Livra.me · ${escape(r.frase)}</p>
<a href="${sitePublico}" rel="noreferrer">Conheça o Livra.me</a></main></body></html>
`);
 }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
