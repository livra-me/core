/* Livra.me · FT-009 · D3.11 · gerador local do hero, cartões e HTML estático. */
const {chromium}=require('playwright-core'),fs=require('fs'),path=require('path'),vm=require('vm');
const ler=nome=>fs.readFileSync(path.join(__dirname,nome),'utf8');
const {redesLivra,sitePublico,arquivoArte,descoberta,descricaoArte}=vm.runInNewContext(ler('redes.js')+';({redesLivra,sitePublico,arquivoArte,descoberta,descricaoArte})');
const logo=vm.runInNewContext(ler('conteudo.js')+';ICONES.logo',{taxaIlustrativa:'',comercial:{},precoIlustrativo:()=>''});
const fonte=fs.readFileSync(path.join(__dirname,'terceiros/roboto-latin-wght-normal.woff2')).toString('base64');
const escape=s=>s.replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;');

const sharp=require('sharp'),crypto=require('node:crypto');
const praia=fs.readFileSync(path.join(__dirname,'recursos/praia.webp')).toString('base64');
const {marca,formatos,chamada,apoio}=descoberta;
function cabecalho(rede,publico=false){
 const url=rede?sitePublico+'compartilhar/'+rede.id+'/':sitePublico;
 const titulo=escape(rede?rede.titulo+' · '+marca:descoberta.titulo);
 const descricao=escape(rede?rede.frase:descoberta.descricao);
 const imagem=dim=>sitePublico+arquivoArte(dim);
 const og=(k,v)=>`<meta property="og:${k}" content="${v}">`;
 const meta=(k,v)=>`<meta name="${k}" content="${v}">`;
 const foto=dim=>[og('image',imagem(dim)),og('image:type','image/jpeg'),og('image:width',dim[0]),
    og('image:height',dim[1]),og('image:alt',escape(descricaoArte))];
 const site={'@context':'https://schema.org','@type':'WebSite',name:marca,url:sitePublico,inLanguage:'pt-BR'};
 return [
   `<title>${titulo}</title>`,meta('description',descricao),meta('application-name',marca),
   meta('robots',publico&&!rede?'index,follow,max-image-preview:large':'noindex,follow'),
   `<link rel="canonical" href="${url}">`,
   og('site_name',marca),og('locale','pt_BR'),og('type','website'),og('url',url),og('title',titulo),og('description',descricao),
   ...foto(formatos.ampla),...foto(formatos.quadrada),
   meta('twitter:card','summary_large_image'),meta('twitter:title',titulo),meta('twitter:description',descricao),
   meta('twitter:image',imagem(formatos.cartaoX)),meta('twitter:image:alt',escape(descricaoArte)),
   ...(!rede?[`<script type="application/ld+json">${JSON.stringify(site).replaceAll('<','\\u003c')}</script>`]:[])
 ].join('\n  ');
}
function campanha(rede){
 return `<!doctype html>
<html lang="pt-BR">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <meta name="referrer" content="no-referrer">
  ${cabecalho(rede)}
  <style>body{margin:5vh auto;max-width:42rem;padding:1rem;font:1.15rem/1.5 system-ui;color:#342922;background:#fffdfa}img{width:100%;height:auto}h1{line-height:1.08}a{color:#63432f}</style>
</head>
<body><main>
  <img src="../../${arquivoArte(formatos.ampla)}" width="${formatos.ampla[0]}" height="${formatos.ampla[1]}" alt="${escape(descricaoArte)}">
  <h1>${escape(rede.titulo)}</h1><p>Divulgação do Livra.me · ${escape(rede.frase)}</p>
  <a href="${sitePublico}" rel="noreferrer">Conheça o Livra.me</a>
</main></body></html>
`;
}
function cartaz(w,h){
 const alto=h/w>1.5;
 return `<!doctype html><html lang="pt-BR"><meta charset="utf-8"><style>
 ${ler('cores.css')}
 @font-face{font-family:Roboto;src:url(data:font/woff2;base64,${fonte});font-weight:100 900}
 body{height:100vh;margin:0;background:linear-gradient(107deg,var(--m-bisque) -24%,var(--m-marfim) 35%);color:var(--m-cacau);font:500 2.25vw/1.22 Roboto}
 .praia{position:absolute;inset:0 0 0 46%;background:linear-gradient(90deg,var(--m-marfim),#fffdfaef 21%,transparent 64%),url(data:image/webp;base64,${praia}) center/cover}
 main{position:absolute;top:50%;left:27.3%;transform:translateY(-50%);width:45%}
 header{color:var(--m-areia);height:5.6vw}
 header svg{height:100%;width:auto}
 small{display:flex;align-items:center;gap:.85em;text-transform:uppercase;color:var(--m-taupe);font-size:1.14vw;letter-spacing:.14em;font-weight:750;margin-top:1.8em}
 small:before{content:'';background:var(--m-azul);height:.27em;width:2.8em}
 h1{font:820 6.5vw/.99 Roboto;letter-spacing:-.05em;margin:.27em 0 .52em}
 em{color:var(--m-terracota);font-style:normal;position:relative}
 em svg{color:var(--m-rosa);position:absolute;bottom:-.17em;left:0;width:97%}
 p{max-width:18.7em;text-wrap:balance;margin:0}
 @media(max-aspect-ratio:1/1){
 .praia{inset:0 0 ${w===h?65:53}% 0;background-image:linear-gradient(0deg,var(--m-marfim),transparent 58%),url(data:image/webp;base64,${praia})}
 main{left:10%;width:80%;top:auto;bottom:${alto?18:6}%;transform:none}
 header{height:8vw}small{font-size:1.92vw;margin-top:1.3em}
 h1{font-size:${alto?11:10}vw}p{font-size:3.85vw}
 }
 </style><body><div class="praia"></div><main>
 <header>${logo}</header><small>Independência financeira</small>
 <h1>${escape(chamada[0])}<br>${escape(chamada[1])}<br><em>${escape(chamada[2])}<svg viewBox="0 0 340 19"><path fill="currentColor" d="M1 16Q99 -5 269 4Q355 9 335 13Q128 6 6 19Z"/></svg></em></h1>
 <p>${escape(apoio)}</p></main></body></html>`;
}
const gravar=(arquivo,dados)=>fs.writeFileSync(path.join(__dirname,arquivo),dados);
async function gerar(){
 if(process.argv.includes('--cabecalho-publico')){
   process.stdout.write(cabecalho(null,true)+'\n');
   return;
 }
 const browser=await chromium.launch({channel:'chrome'});
 const manifesto=[];
 try{
   const p=await browser.newPage();
   fs.mkdirSync(path.join(__dirname,'compartilhar/artes'),{recursive:true});
   for(const [id,dim] of Object.entries(formatos)){
     const [width,height]=dim,arquivo=arquivoArte(dim);
     if(manifesto.some(x=>x.width*height===x.height*width))throw Error('Proporção repetida');
     await p.setViewportSize({width,height});
     await p.setContent(cartaz(width,height));
     await p.evaluate(()=>document.fonts.ready);
     const caixa=await p.evaluate(()=>{
       const r=document.querySelector('main').getBoundingClientRect();
       return [Math.round(r.left),Math.round(r.top),Math.round(r.right),Math.round(r.bottom)];
     });
     const margem=Math.max(0,(width-height)/2);
     if(caixa[1]<16||caixa[3]>height-16||caixa[0]<margem||caixa[2]>width-margem)throw Error('Corte em '+id+' '+caixa);
     const jpg=await sharp(await p.screenshot()).jpeg({quality:87,mozjpeg:true,chromaSubsampling:'4:4:4'}).toBuffer();
     if(jpg.length>400000)throw Error('Orçamento de imagem excedido em '+id);
     gravar(arquivo,jpg);
     manifesto.push({id,arquivo,width,height,caixa,bytes:jpg.length,sha256:crypto.createHash('sha256').update(jpg).digest('hex')});
   }
   const inicio=ler('index.html'),bloco=/<!-- SEO:inicio -->[\s\S]*?<!-- SEO:fim -->/g;
   if(inicio.match(bloco)?.length!==1)throw Error('Bloco SEO ausente ou repetido');
   gravar('index.html',inicio.replace(bloco,()=>'<!-- SEO:inicio -->\n  '+cabecalho()+'\n  <!-- SEO:fim -->'));
   for(const r of redesLivra)gravar('compartilhar/'+r.id+'/index.html',campanha(r));
   gravar('compartilhar/artes/manifesto.json',JSON.stringify(manifesto,null,2)+'\n');
   console.log(manifesto.map(x=>x.id+' '+x.bytes+' B').join(', '));
 }finally{await browser.close()}
}
gerar().catch(e=>{console.error(e);process.exitCode=1});
