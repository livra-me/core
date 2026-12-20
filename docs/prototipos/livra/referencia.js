/* Livra.me · FT-009 · I10–11 e X8 · github.com/livra-me/core.
 * Estudo local. Sem licença global declarada. Apenas o IPCA Brasil sai da origem do estudo.
 */
const politicaRenda=Object.freeze({
  base:202612, reais:3000, limite:2, passos:[10000,5000,1000,500,100,1],
  url:'https://servicodados.ibge.gov.br/api/v3/agregados/1737/periodos/all/variaveis/2266?localidades=N1%5Ball%5D',
  zona:'America/Sao_Paulo', versao:'IPCA-1737/2266 · v1', futuro:1.05
});
const moeda=(v,casas=2)=>v.toLocaleString('pt-BR',{minimumFractionDigits:casas,maximumFractionDigits:casas,roundingMode:'halfEven'});
const cheio=v=>moeda(v,Number.isInteger(v)?0:2);
const competencia=k=>String(k).slice(4)+'/'+String(k).slice(0,4);
const anteriorMes=k=>k%100===1?k-89:k-1;
const hojeSP=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:politicaRenda.zona,year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date()).replaceAll('-','');
const baseRenda=Object.freeze({mes:politicaRenda.base,valor:politicaRenda.reais,centavos:politicaRenda.reais*100});
let referenciaAtual=baseRenda,pendenteRenda,consultaRenda,instanteRenda=0,diaConsulta='',esperarAte=0;
let situacaoRenda='Referência de partida. A primeira correção depende da publicação do IPCA de janeiro de 2027.';

/** Divisão inteira positiva com desempate no múltiplo par, sem ponto flutuante. */
function par(n,d){
  const q=n/d,r=2n*(n%d);
  return q+BigInt(r>d||(r===d&&q%2n===1n));
}
/** Extrai números-índices decimais nacionais e compara cada passo com a fração original. */
function apurarRenda(texto,mesCivil){
  const dados=JSON.parse(texto);
  const v=dados?.[0],grupo=v?.resultados?.[0],br=grupo?.series?.[0];
  if(!Array.isArray(dados)||dados.length!==1||v.id!=='2266'||v.unidade!=='Número-índice'||
     !v.variavel?.startsWith('IPCA - Número-índice')||v.resultados.length!==1||grupo.series.length!==1||
     br.localidade.id!=='1'||br.localidade.nivel.id!=='N1'||br.localidade.nome!=='Brasil')throw Error('Fonte incompatível');
  const chaves=[...texto.matchAll(/"(\d{6})"\s*:/g)].map(m=>m[1]);
  if(chaves.length!==Object.keys(br.serie).length||new Set(chaves).size!==chaves.length)throw Error('Competências repetidas');
  if(!chaves.length||chaves.some((k,i)=>!/^\d{4}(0[1-9]|1[0-2])$/.test(k)||(i&&k<=chaves[i-1])))throw Error('Calendário inválido');
  const meses=chaves.filter(k=>Number(k)>=politicaRenda.base);
  if(meses[0]!==String(politicaRenda.base))throw Error('Base ainda indisponível');
  const valores=meses.map((k,i)=>{
    const raw=br.serie[k];
    if(!/^(19|20|21)\d\d(0[1-9]|1[0-2])$/.test(k)||+k>=mesCivil||(i&&anteriorMes(+k)!==+meses[i-1])||
       typeof raw!=='string'||!/^\d{1,10}(\.\d{1,16})?$/.test(raw)||Number(raw)<=0)throw Error('Série incompleta ou inválida');
    const [inteiro,fracao='']=raw.split('.');
    return BigInt(inteiro+fracao.padEnd(16,'0'));
  });
  const mes=Number(meses.at(-1)),d=valores[0],n=BigInt(baseRenda.centavos)*valores.at(-1);
  for(const passo of politicaRenda.passos){
    const p=BigInt(passo),c=par(n,d*p)*p;
    const erro=c*d>n?c*d-n:n-c*d;
    if(c>0&&100n*erro<=BigInt(politicaRenda.limite)*n){
      if(c>100000000n)throw Error('Fora da escala deste estudo');
      return {mes,valor:Number(c)/100,centavos:Number(par(n,d)),passo:passo/100,
        inicial:br.serie[politicaRenda.base],final:br.serie[mes],instante:new Date().toISOString()};
    }
  }
  throw Error('Sem referência comercial compatível');
}
/** Atualização de uma única edição editorial. Em edição privada aguarda ação do leitor. */
function aplicarRenda(nova){
  const semEdicao=Object.keys(rascunhos).filter(id=>planos[id]&&rascunhos[id].every((v,i)=>v===Object.values(planos[id][1])[i]));
  referenciaAtual=nova;
  pendenteRenda=null;
  montarExemplos();
  for(const modo of semEdicao)delete rascunhos[modo];
  if(typeof tela!=='undefined'&&tela){
    const pos=posicao();
    history.replaceState(pos,'');
    mostrar();
    quadro.querySelectorAll('[data-dica]')[pos.foco]?.focus({preventScroll:true});
    scrollTo(0,pos.y);
  }
}
/** Linha curta para caber com a imagem e as ações em celulares. */
function resumoIndice(){
  if(pendenteRenda)return 'Nova referência disponível.';
  if(situacaoRenda.includes('histórica'))return 'IPCA indisponível · base histórica.';
  if(situacaoRenda.startsWith('Consultando'))return 'Consultando o IPCA…';
  if(!referenciaAtual.instante)return '';
  return 'IPCA · IBGE até '+dataExemplo();
}
/** Texto simples e acessível para o rodapé, inclusive durante uma falha de rede. */
function rotuloRenda(){
  const r=referenciaAtual;
  return 'Renda do exemplo · R$ '+cheio(r.valor)+' · '+competencia(r.mes);
}
function avisarRenda(){
  if(typeof quadro==='undefined')return;
  for(const el of quadro.querySelectorAll('[data-situacao-renda]'))el.textContent=el.classList.contains('situacao-ipca')?resumoIndice():situacaoRenda;
  if(tela==='referencia'){
    const area=quadro.querySelector('#origemRenda');
    if(area){
      const foco=area.contains(document.activeElement);
      area.innerHTML=detalheRenda();
      if(foco)(area.querySelector('button')||quadro.querySelector('h1')).focus({preventScroll:true});
    }
  }
}
/** Rede sem dados pessoais. Resposta limitada durante a leitura, inclusive sem Content-Length. */
async function baixarIndice(){
  const r=await fetch(politicaRenda.url,{cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer',redirect:'error',signal:AbortSignal.timeout(10000)});
  if(!r.ok){
    const prazo=r.headers.get('Retry-After');
    if(prazo)esperarAte=/^\d+$/.test(prazo)?Date.now()+Number(prazo)*1000:Date.parse(prazo)||0;
    throw Error('Consulta indisponível');
  }
  if(!/^application\/json\b/i.test(r.headers.get('content-type')||''))throw Error('Formato inesperado');
  const leitor=r.body.getReader(),decoder=new TextDecoder('utf-8',{fatal:true});
  let bytes=0,conteudo='';
  for(;;){
    const {done,value}=await leitor.read();
    if(done)break;
    bytes+=value.byteLength;
    if(bytes>131072){await leitor.cancel();throw Error('Resposta excessiva');}
    conteudo+=decoder.decode(value,{stream:true});
  }
  return conteudo+decoder.decode();
}
/** Consulta no mês elegível, com trava em memória e descarte de resposta fora do mês. */
function atualizarRenda(manual=false){
  const dia=hojeSP(),mes=Number(dia.slice(0,6)),agora=Date.now();
  if(consultaRenda)return consultaRenda;
  if(agora<instanteRenda||mes<=referenciaAtual.mes&&referenciaAtual.instante){
    situacaoRenda='Data incerta. Referência histórica. Confira o relógio do aparelho.';
    avisarRenda();return;
  }
  if(anteriorMes(mes)<=politicaRenda.base)return;
  if(agora<esperarAte){
    if(manual){situacaoRenda='Referência histórica. Aguarde até '+new Date(esperarAte).toLocaleString('pt-BR',{timeZone:politicaRenda.zona})+' (Brasília) para nova consulta.';avisarRenda();}
    return;
  }
  if(diaConsulta===dia&&!manual&&agora-instanteRenda<86400000)return;
  if(diaConsulta.slice(0,6)===dia.slice(0,6)&&referenciaAtual.mes===anteriorMes(mes)&&!pendenteRenda&&!situacaoRenda.includes('histórica'))return;
  diaConsulta=dia;instanteRenda=agora;
  situacaoRenda='Consultando o IPCA do IBGE…';
  avisarRenda();
  consultaRenda=baixarIndice().then(texto=>{
    if(hojeSP().slice(0,6)!==dia.slice(0,6)||Date.now()<agora)throw Error('Relógio mudou');
    const nova=apurarRenda(texto,mes);
    if(nova.mes<referenciaAtual.mes)throw Error('Consulta anterior à referência');
    situacaoRenda=nova.mes===anteriorMes(mes)?'IPCA conferido até '+competencia(nova.mes)+'.':
      'Última competência publicada na consulta · '+competencia(nova.mes)+'. Falta o mês anterior à consulta.';
    const proteger=!!document.activeElement?.matches('input,select')||['preferencias','login','processando','compartilhar','validandoPlano','checandoPost'].includes(tela)||
      Object.keys(rascunhos).some(id=>rascunhos[id].some((valor,i)=>valor!==Object.values(planos[id][1])[i]))||
      inversoes.size||marcados.size||Object.keys(dadosDemo).some(id=>!['serie','medida','periodicidadePDF','nota','curtida'].includes(id));
    if(proteger&&(nova.valor!==referenciaAtual.valor||nova.mes!==referenciaAtual.mes)){
      pendenteRenda=nova;
      situacaoRenda='Nova referência disponível. A versão em uso foi mantida.';
    }else if(nova.mes!==referenciaAtual.mes||nova.valor!==referenciaAtual.valor)aplicarRenda(nova);
    else {pendenteRenda=null;referenciaAtual=nova;}
  }).catch(()=>{
    pendenteRenda=null;
    situacaoRenda='IPCA indisponível. Exibindo a referência histórica de '+competencia(referenciaAtual.mes)+'.';
    esperarAte=Math.max(esperarAte,Date.now()+60000);
  }).finally(()=>{consultaRenda=null;avisarRenda();});
  return consultaRenda;
}
/** Proveniência fixa e hora da última confirmação. Os únicos dados interpolados são números validados. */
function detalheRenda(){
 const r=referenciaAtual;
 const origem=r.instante?linha('Índices de partida e chegada',r.inicial+' e '+r.final+'. Consulta em '+new Date(r.instante).toLocaleString('pt-BR',{timeZone:politicaRenda.zona})+' (Brasília).'):'';
 const acao=pendenteRenda?botao('adotarRenda','Atualizar exemplos para R$ '+cheio(pendenteRenda.valor),'principal','','Atualiza os exemplos ilustrativos. Você mantém os valores digitados.'):
  !consultaRenda&&anteriorMes(+hojeSP().slice(0,6))>politicaRenda.base&&r.mes!==anteriorMes(+hojeSP().slice(0,6))?botao('reverRenda','Conferir referência','alternativa','','Consulta o IBGE se não houver uma leitura válida.'):'';
 return linha('Poder de compra · '+competencia(r.mes),r.instante?'R$ '+moeda(r.centavos/100)+' equivalem à referência inicial de R$ '+moeda(politicaRenda.reais)+' em '+competencia(politicaRenda.base)+'.':'R$ '+moeda(politicaRenda.reais)+' em dezembro de 2026. Esta é a base, ainda sem correção.')+
 linha('Renda escolhida para os exemplos','R$ '+cheio(r.valor)+' por mês. Diferença de R$ '+moeda((centavosUI(r.valor)-r.centavos)/100)+' em relação ao valor corrigido. Usamos esta renda redonda como meta nos exemplos, sem alterar seu plano.')+
 linha('Como atualizamos','Dividimos o número-índice do mês pelo da base e multiplicamos pelo valor inicial. Preferimos a centena mais próxima, com diferença máxima de 2%. A inflação futura de 5% ao ano é apenas uma hipótese.')+
 origem+'<p role="status" class="aviso" data-situacao-renda>'+situacaoRenda+'</p>'+acao+
 linha('IBGE · IPCA Brasil',politicaRenda.versao+' · Número-índice mensal. A consulta não envia valores ou dados da conta.');
}

// Cenários ilustrativos fechados. Nenhum parâmetro de formulário chega a estas funções.
const deRenda=id=>['capital','renda','tempo','aporte','duracao'].includes(id);
const dataExemplo=()=>competencia(referenciaAtual.mes);
const rendaAtual=()=>referenciaAtual.valor;
const fatorRenda=m=>politicaRenda.futuro**(m/12);
let serieLonga;
const saqueRenda=m=>moeda(m&&serieLonga?-serieLonga[239+m][0]/100:rendaAtual()*fatorRenda(240+m));
const rendaTexto=()=>cheio(rendaAtual());
const aporteReal=()=>rendaAtual()*540/240;
const fixoReal=()=>aporteReal()*(1-1/fatorRenda(240))/(fatorRenda(1)-1);
const depositoInicial=()=>rendaAtual()>2000&&rendaAtual()<=8000?1000:Math.max(.01,Math.floor(rendaAtual()*100/3)/100);
const totalInicial=()=>depositoInicial()*240;
const alvoInicial=()=>rendaAtual()*120;
const duracaoTexto=n=>[n>=12?Math.floor(n/12)+(n<24?' ano':' anos'):'',n%12?(n%12)+(n%12===1?' mês':' meses'):''].filter(Boolean).join(' e ');
const centavosUI=n=>Math.round(n*100);
/** FT-009 · C8 · O único cenário com inflação futura tem preços e retorno
 * de 5% a.a. Guardamos 60 casas, sem reinvestir o arredondamento de exibição.
 */
const anual='Inflação anual',fixo='Valor nominal fixo',mensal='Acompanhar a inflação';
function modoDeposito(){
  const escolha=dadosDemo.regraAporte;
  return [mensal,fixo].includes(escolha)?escolha:anual;
}
function extratoCorrigido(modo=modoDeposito()){
  const u=10n**60n,q=1004074123783648301605419602672107163586579529409794109869327n;
  const f=[u],r=BigInt(centavosUI(rendaAtual()));
  const cent=n=>Number(n<0n?-par(-n,u):par(n,u));
  for(let i=1;i<=780;i++){
    const ano=BigInt(i/12|0);
    f.push(i%12?par(f[i-1]*q,u):par(u*21n**ano,20n**ano));
  }
  const aniversario=i=>12*Math.floor((i-1)/12);
  const indice=i=>modo===fixo?u:modo===mensal?f[i]:f[aniversario(i)];
  // Valor presente dos 240 aportes de uma unidade. Menor parcela inteira
  // em centavos que financia os 540 saques. A variante mensal é analítica.
  let peso=0n;
  for(let i=1;i<=240;i++)peso+=par(indice(i)*u,f[i]);
  const deposito=(540n*r*u+peso-1n)/peso;
  let entradas=0n,saidas=0n,real=0n,saldo=0n;
  let somaA=0,somaR=0,somaJ=0;
  return Array.from({length:780},(_,i)=>{
    const m=i+1,antes=saldo;
    let fluxo,parcela;
    if(m<=240){
      fluxo=modo===mensal?par(9n*r*f[m],4n):deposito*indice(m);
      parcela=modo===mensal?9n*r*u/4n:par(fluxo*u,f[m]);
      entradas+=fluxo;
    }else{
      // Base renovada anualmente. A razão residual corrige só até o vencimento.
      const k=240+aniversario(m-240),base=r*f[k];
      fluxo=-par(base*f[m],f[k]);
      parcela=-r*u;
      saidas-=fluxo;
      if(m===241)somaJ=0;
    }
    real+=parcela;
    saldo=par(real*f[m],u);
    const j=saldo-antes-fluxo;
    // As colunas de totais somam exatamente os centavos publicados no PDF.
    somaA+=Math.max(0,cent(fluxo));
    somaR+=Math.max(0,-cent(fluxo));
    somaJ+=cent(j);
    const liquido=entradas>saidas?entradas-saidas:0n;
    return [cent(fluxo),cent(saldo),cent(parcela),somaA,somaR,cent(liquido<saldo?liquido:saldo),cent(j),somaJ,cent(real),cent(saldo-real)];
  });
}
const referenciaExemplo=id=>deRenda(id)?dataExemplo():'12/2025';

/** Substitui os cinco quadros de renda em conjunto com suas respostas e fluxos. */
function sobDemanda(objeto,chave,produzir){
 let valor;
 Object.defineProperty(objeto,chave,{configurable:true,enumerable:true,get:()=>valor??=produzir()});
}
function montarExemplos(){
 const r=rendaAtual(),d=depositoInicial(),capital=alvoInicial(),total=totalInicial(),parcela=capital/240;
 const prazo=Math.ceil(centavosUI(capital)/centavosUI(d)),meses=Math.floor(centavosUI(total)/centavosUI(r));
 const valor=x=>'R$ '+cheio(x),alvo=valor(r),dep=valor(d),meta=valor(capital),reserva=valor(total);
 const tempo=duracaoTexto(prazo),alternativa=valor(d*2);
 Object.assign(planos,{
   capital:['Quanto preciso ter para viver de renda?',{renda:alvo,duracao:'120 meses'},meta,
     'Esse patrimônio financia '+alvo+' por mês durante dez anos.',
     ['Por ano','12 retiradas de '+alvo+' somam '+valor(r*12)+'.'],['Depois de 120 retiradas','A reserva chega a zero.']],
   aporte:['Quanto guardar para viver de renda?',{prazo:'240 meses',renda:alvo,duracao:'120 meses'},valor(parcela)+' por mês',
     'Para parar em 20 anos, guarde mais '+valor(parcela-d)+' por mês além dos '+dep+' do plano inicial.',
     ['Durante 20 anos','240 depósitos de '+valor(parcela)+' formam '+meta+'.'],['Durante os 10 anos seguintes','120 retiradas de '+alvo+' usam a reserva.']],
   tempo:['Quando posso parar de trabalhar?',{deposito:dep,renda:alvo,duracao:'120 meses'},'Em '+tempo,
     'Com '+dep+' por mês, são '+duracaoTexto(prazo-240)+' a mais de depósitos para manter a renda desejada.',
     ['No mês '+(prazo-1),valor((prazo-1)*d)+' ainda não cobrem as 120 retiradas.'],['No mês '+prazo,valor(prazo*d)+' pagam '+alvo+' por mês por 10 anos.']],
   renda:['Quanto posso retirar por mês?',{deposito:dep,prazo:'240 meses',duracao:'120 meses'},alternativa+' por mês',
     'Guardando '+dep+' por mês por 20 anos, você poderia retirar '+alternativa+' ao mês por dez anos.',
     ['Primeira fase','240 depósitos de '+dep+' somam '+reserva+'.'],['Segunda fase','120 retiradas de '+alternativa+' usam toda a reserva.']],
   duracao:['Quanto tempo dura a renda?',{deposito:dep,prazo:'240 meses',renda:alvo},duracaoTexto(meses),
     'Com retiradas mensais de '+alvo+', os '+reserva+' guardados duram '+meses+' meses.',
     ['Acumulação','240 depósitos de '+dep+'.'],['Retiradas','Após '+meses+' saques restam '+valor(total-r*meses)+'. Não há saldo para o próximo saque.']]
 });
 Object.assign(opcoes,{
   aporte:['Guardar mais',valor(parcela),'por mês','Mantém os 20 anos e os '+alvo+' de renda. Guarde mais '+valor(parcela-d)+' por mês.','Planejar meus depósitos'],
   tempo:['Adiar a saída',tempo,'até parar','Mantém os '+dep+' de depósito e os '+alvo+' de renda. A espera aumenta '+duracaoTexto(prazo-240)+'.','Planejar meu prazo'],
   renda:['Ajustar a renda',alternativa,'por mês','Mantém os 20 anos e o depósito de '+dep+'. Você recebe '+valor(r-2*d)+' a menos por mês.','Planejar minha renda']
 });
 exemplosLivres.renda=String(r).replace('.',',');
 Object.assign(respostas,{capital:String(capital),aporte:String(parcela),tempo:String(prazo),renda:String(2*d),duracao:String(meses)});
 for(const id of Object.keys(respostas))respostas[id]=respostas[id].replace('.',',');
 for(const [id,antes,depois,entrada,saida] of [['capital',0,120,0,r],['aporte',240,120,parcela,r],['tempo',prazo,120,d,r],['renda',240,120,d,d*2],['duracao',240,meses,d,r]]){
   const inicial=id==='capital'?capital:0,maximo=inicial+antes*entrada;
   sobDemanda(mesesIlustrados,id,()=>Array.from({length:antes+depois},(_,i)=>{
     const m=i+1,a=inicial+Math.min(m,antes)*entrada,b=Math.max(0,m-antes)*saida;
     return [m<=antes?entrada:-saida,a-b,a,b,a-b,0,0,a-b,0].map(centavosUI);
   }));
   const marcos=n=>[1,2,3,4].map(i=>Math.ceil(i*n/4));
   sobDemanda(pontos,id,()=>[...new Set([...(antes?marcos(antes):[0]),...marcos(depois).map(m=>m+antes)])].map(m=>{
     const [mov,saldo]=m?mesesIlustrados[id][m-1]:[0,centavosUI(inicial)];
     return [m,[moeda(saldo/100),Math.round(saldo/maximo)],[moeda(mov/100),Math.round(Math.abs(mov)/Math.max(entrada,saida))],['0,00',0],['0,00',0]];
   }));
 }
 // Painel de 45 anos. Os fluxos reais constantes permitem calcular cada saldo
 // diretamente na data, sem carregar arredondamentos do mês anterior.
 serieLonga=undefined;
 sobDemanda(mesesIlustrados,'roteiroReal',()=>{
   serieLonga=extratoCorrigido();
   atualizarJornadas();
   return serieLonga;
 });
 atualizarJornadas();
}
function atualizarJornadas(){
 for(const [id,conteudo] of Object.entries(textosRenda(serieLonga,modoDeposito()))){
   const itens=TELAS[id]?.[3]||[];
   jornadas[id]=conteudo;
   const [secao,titulo,sub,,acao,outra]=conteudo;
   TELAS[id]=[secao,titulo,sub,itens,acao,outra];
 }
}
