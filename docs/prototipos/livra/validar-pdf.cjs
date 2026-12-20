/* Livra.me · FT-009 · capturar os arquivos efetivamente baixados no Chrome. */
const {chromium}=require('playwright-core'),path=require('path'),fs=require('fs'),assert=require('assert/strict');
(async()=>{
 const base=path.resolve('tmp/pdfs');
 fs.mkdirSync(base,{recursive:true});
 const b=await chromium.launch({channel:'chrome',downloadsPath:base});
 try{
 const p=await b.newPage({viewport:{width:390,height:844},reducedMotion:'reduce'});
 const erros=[];

 p.setDefaultTimeout(4000);
 p.on('pageerror',e=>{erros.push(e.message);console.log(e.message)});
 await p.route('https://**/*',r=>r.abort());
 await p.clock.setFixedTime(new Date('2026-12-20T12:00:00Z'));
 await p.goto(require('url').pathToFileURL(path.join(__dirname,'index.html')).href);
 assert.equal(await p.evaluate(()=>typeof gerarPDF),'undefined');
 await p.evaluate(()=>{history.replaceState({},'','#resultado');mostrar()});
 assert.equal(await p.evaluate(()=>typeof gerarPDF),'undefined');
 const baixar=async (id,sufixo='')=>{
   let doc,f;
   for(const tipo of ['mensal','anual']){
   await p.selectOption('#periodicidadePDF',tipo);
   assert.match(await p.locator('#ajudaExtrato').innerText(),tipo==='anual'?/ano civil/:/por mês/);
   const [save]=await Promise.all([p.waitForEvent('download',{timeout:12000}),p.locator('[data-ir=baixarPDF]').click()]);
   const atual=await p.evaluate(id=>extratoPDF(id),id);
   if(doc)assert.deepEqual(atual,doc);
   doc=atual;
   f=path.join(base,id+'-'+doc.modo+sufixo);
   await save.saveAs(f+(tipo==='anual'?'-resumo':'')+'.pdf');
   await save.delete();
   assert(save.suggestedFilename().includes(id)&&save.suggestedFilename().includes('extrato-'+tipo));
   }
   fs.writeFileSync(f+'.json',JSON.stringify(doc));
   console.log(id,doc.modo,doc.nm,doc.na,doc.linhas[0][2],doc.final,doc.ajustes);
 };
 for(const id of await p.evaluate(()=>Object.keys(planos))){
   await p.evaluate(id=>{plano=id;history.replaceState({},'','#resultado');mostrar()},id);
   if(id==='meta')assert.equal(await p.inputValue('#periodicidadePDF'),'mensal');
   await baixar(id);
 }
 await p.evaluate(()=>{history.replaceState({},'','#saquesReais');mostrar()});
 for(const i of [0,1,2]){
   if(i)await p.selectOption('#correcaoPDF',{index:i});
   assert.equal(await p.locator('#correcaoPDF').evaluate(n=>n.selectedIndex),i);
   assert.equal(await p.inputValue('#periodicidadePDF'),'anual');
   await baixar('roteiroReal');
 }
 // Base no meio do ano, primeiro e último anos parciais e transição em julho.
 await p.selectOption('#correcaoPDF',{index:0});
 await p.evaluate(()=>aplicarRenda({mes:202706,valor:3000,centavos:300000}));
 await baixar('roteiroReal','-junho');
 await p.evaluate(()=>{mesesIlustrados.roteiroReal[3][1]+=5});
 await p.locator('[data-ir=baixarPDF]').click();
 assert.match(await p.locator('.exportar [role=status]').innerText(),/Não foi possível/);
 assert.deepEqual(erros,[]);
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
