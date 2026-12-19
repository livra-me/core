/* FT-009 · somente navegação e estados de demonstração. */
const quadro = document.querySelector('#quadro');
const dica = document.querySelector('#dica');
const estado = document.querySelector('#estado');
const raiz = document.documentElement;
const historico = [];
const ajuda = {
  inicio:'Volte à apresentação e ao mapa de objetivos.',
  mapa:'Escolha entre projeto, sonho e aposentadoria.',
  escolha:'Compare as perguntas e escolha o que descobrir.',
  tema:'Alterne a aparência. O padrão é o tema do dispositivo.',
  menu:'Acesse planos, custos, autoria e preferências.',
  ajustes:'Escolha a aparência e revise o que guardar nesta sessão.',
  voltar:'Retome a tela anterior com os dados do exemplo.',
  consulta:'Ative a ajuda e toque em um controle para ler sua dica.',
  login:'Veja o roteiro de entrada. Este protótipo não acessa o Google.',
  pausa:'Pause ou retome o movimento da abertura.',
  porque:'Compare dois depósitos e veja qual alcança a meta.',
  conta:'Consulte as opções de entrada e privacidade.',
  processando:'Veja a espera e o resultado fixo do exemplo original.',
  avancado:'Ajuste, inflação e imposto são hipóteses independentes.',
  boot:'Veja as etapas de abertura em uma rede lenta.',
  preferencias:'Escolha se o tema pode ser guardado nesta sessão.'
};
const explicacoes = [
  'Valor que você deseja ter no fim do prazo, em reais futuros.',
  'Quanto você já tem guardado hoje, antes dos depósitos.',
  'Quantidade de meses para alcançar seu objetivo.',
  'Quanto a reserva rende a cada mês, em porcentagem.'
];
const rascunho = TELAS.cenario[3].map(item => item[2]);
let tela, timer, modoAjuda = false, origemDica, escolhaTema, carregando;
raiz.dataset.tema = matchMedia('(prefers-color-scheme: dark)').matches ? 'escuro' : 'claro';

function icone(id) {
  return (ICONES[id] || '').replace('<svg ', '<svg aria-hidden="true" ');
}
function botao(destino, nome, classe='', desenho='', texto='') {
  const ajudaLocal = texto || ajuda[destino] || TELAS[destino]?.[2] || nome;
  return `<button class="${classe}" data-ir="${destino}" data-dica="${ajudaLocal}"
    aria-label="${nome}" aria-describedby="dica">${desenho || nome}</button>`;
}
function topo() {
  const tema = raiz.dataset.tema === 'claro' ? 'Moon' : 'Sun';
  const home = tela === 'inicio';
  return `<header>${home ? '' : botao('voltar','Voltar','icone voltar',icone('ArrowLeft'))}
    ${botao('inicio','Livra.me · início','marca',icone('logo'))}
    <nav class="topo" aria-label="Principal">${[['inicio','Início'],['mapa','Caminhos'],['escolha','Calcular'],['precos','Planos']].map(a=>botao(...a)).join('')}</nav>
    <div class="controles">
    ${botao('login','Entrar','acesso',icone('User')+'Entrar')}
    ${home ? botao('pausa',document.body.classList.contains('pausa')?'Retomar movimento':'Pausar movimento','icone',document.body.classList.contains('pausa')?'▶':'Ⅱ') : ''}
    ${botao('consulta','Ajuda contextual','icone consulta',icone('CircleHelp'))}
    ${botao('tema','Mudar tema','icone',icone(tema))}
    ${botao('menu','Menu','icone',icone('Menu'))}</div></header>`;
}
function rodape() {
  const ativo = ['renda','livre','cenario','processando','resultado','detalhes','avancado'].includes(tela) ? 'escolha' : tela;
  return '<nav class="navegacao" aria-label="Principal">'+
    [['inicio','Início','House'],['mapa','Mapa','Route'],['escolha','Calcular','Calculator'],['conta','Conta','User']]
    .map(([k,nome,i])=>botao(k,nome,'',`<span>${icone(i)}</span>${nome}`).replace('<button ', k===ativo?'<button aria-current="page" ':'<button ')).join('')+'</nav>';
}
function capa() {
  const [,titulo,sub] = TELAS.inicio;
  return `<section class="capa"><div>
    <span class="chamada">Independência financeira</span><h1 tabindex="-1">${titulo}</h1>
    <p class="intro">${sub}</p>
    <div class="acoes">${botao('escolha','Calcular','principal')}${botao('mapa','Saiba mais','alternativa')}</div>
    ${botao('porque','Por que o Livra.me?','porque','Por que o Livra.me?'+icone('ArrowRight'))}
    </div></section>`;
}
function prova() {
  return `<aside class="prova" aria-label="Comparação ilustrativa">
    <span class="chamada">Meta · R$ 1.000 em 12 meses</span>
    <b>Um centavo decide.</b>
    <div class="entre falta"><span>R$ 78,84 / mês</span><strong>R$ 999,89</strong></div>
    <small>Faltam R$ 0,11</small>
    <div class="entre"><span>R$ 78,85 / mês</span><strong>R$ 1.000,02</strong></div>
    <div class="decisao">Meta atingida com o menor depósito em centavos.</div>
    <p class="nota">Exemplo fixo com saldo inicial zero, rendimento de 1% ao mês e depósito no fim do mês. Sem imposto, inflação ou reajuste.</p></aside>`;
}
function campo([id,nome],i) {
  return `<div class="campo"><span class="simbolo">${icone(id)}</span>
    <label>${nome}<input autocomplete="off" data-campo="${i}" inputmode="decimal" maxlength="22" data-dica="${explicacoes[i]}" aria-describedby="exp${i}"></label>
    <span class="leitor" id="exp${i}">${explicacoes[i]}</span>
    ${botao('exp'+i,'Ajuda sobre '+nome,'icone',icone('CircleHelp'),explicacoes[i])}</div>`;
}
function item([id,nome,sub,destino]) {
  const miolo = `<i class="simbolo">${icone(id)}</i><span>${nome}<small>${sub}</small></span>${icone('ChevronRight')}`;
  if(destino.startsWith('https://')) return `<a href="${destino}" class="item" rel="noopener noreferrer" target="_blank" data-dica="Abrir ${nome} em outra aba.">${miolo}</a>`;
  return botao(destino,nome+' · '+sub,'item',miolo,sub+' '+(ajuda[destino]||TELAS[destino][1]));
}
function grafico() {
  return `<div class="grafico" aria-hidden="true"><i></i><i></i><i></i><i></i></div>
  <table><caption>Saldo bruto por trimestre em R$</caption>
  <thead><tr><th>3 meses</th><th>6 meses</th><th>9 meses</th><th>12 meses</th></tr></thead>
  <tbody><tr><td>238,92</td><td>485,09</td><td>738,71</td><td>1.000,02</td></tr></tbody></table>`;
}
function bloco(k, nivel='h1') {
  let [etiqueta,titulo,sub,itens,acao,outra] = TELAS[k];
  const espera = ['processando','boot','skeleton'].includes(k);
  let extra = '', fim = '', lado = '';
  if(k==='porque') lado = prova();
  if(k==='resultado') { lado = grafico(); fim = botao('porque','Compare com um centavo a menos','alternativa'); }
  if(k==='menu') fim += botao('boot','Ver carregamento em etapas','alternativa');
  if(k==='mapa'||k==='precos'||k==='sobre') fim += botao('porque','Por que o Livra.me?','alternativa');
  if(k==='precos') lado = '<p class="nota">Exemplo sem data real · PTAX de venda fictícia de R$ 5,1234 por USD. O valor em reais varia com a data de referência.</p>';
  if(k==='login') {
    lado = '<p class="nota">Protótipo sem conexão com o Google. Todas as perguntas levam ao mesmo exemplo de depósito mensal.</p>';
    acao = ['Simular entrada com Google','cenario'];
  }
  if(k==='cenario') lado = '<p class="nota">Rascunho para testar a edição. A próxima tela sempre usa os valores originais. Nenhum cálculo será executado.</p>';
  if(k==='preferencias'){
    acao=['Revisar escolhas','revisar']; outra=['Voltar às configurações','ajustes'];
    lado='<p class="nota" id="situacao" role="status">Conferindo a preferência da sessão…</p>';
  }
  if(espera){
    extra = '<div role="status"><span class="leitor">'+sub+'</span><div class="espera"></div></div>';
    if(k!=='boot') extra += '<div class="esqueleto"></div>'.repeat(3);
  }
  return `<section class="bloco" aria-label="${etiqueta}">
    <div><span class="chamada">${etiqueta}</span><${nivel} tabindex="-1">${titulo}</${nivel}>
    <p class="intro">${sub}</p>${lado}</div>
    <div><div class="lista">${extra}${itens.map(k==='cenario'?campo:item).join('')}</div>
    <div class="acoes">${botao(acao[1],acao[0],'principal','',k==='processando'?'Cancelar mantém os valores e não consome sua franquia.':'')}
    ${outra?botao(outra[1],outra[0],'alternativa'):''}${fim}</div></div></section>`;
}
function mostrar() {
  clearTimeout(timer);
  esconder();
  const k = location.hash.slice(1);
  tela = Object.hasOwn(TELAS,k) ? k : 'inicio';
  document.title = 'Livra.me · '+TELAS[tela][0]+' · Protótipo';
  quadro.className = tela;
  quadro.innerHTML = topo()+'<main>'+(tela==='inicio'?capa()+bloco('mapa','h2')+bloco('porque','h2'):bloco(tela))+'</main>'+rodape();
  quadro.querySelectorAll('input').forEach((n,i)=>{ n.value=rascunho[i]; });
  quadro.querySelector('h1').focus({preventScroll:true});
  scrollTo(0,0);
  if(tela==='preferencias') preferencias();
  else if(window.CookieConsent){ CookieConsent.hide(); CookieConsent.hidePreferences(); }
  const proxima = {boot:'skeleton',skeleton:'inicio',processando:'resultado'}[tela];
  if(proxima) timer = setTimeout(()=>{if(!modoAjuda) ir(proxima,true);},tela==='processando'?4500:2600);
}
function ir(destino,substituir=false) {
  if(!substituir) historico.push({tela, y:scrollY, foco:[...quadro.querySelectorAll('[data-dica]')].indexOf(document.activeElement)});
  if(substituir) location.replace('#'+destino);
  else if(destino!==tela) location.hash=destino;
  else { historico.pop(); scrollTo(0,0); }
}
function esconder(){dica.hidden=true;origemDica=null;}
function explicar(n) {
  origemDica=n;
  dica.textContent=n.dataset.dica;
  dica.hidden=false;
  const r=n.getBoundingClientRect();
  dica.style.left=Math.max(6,Math.min(r.left,innerWidth-dica.offsetWidth-8))+'px';
  dica.style.top=(r.top>dica.offsetHeight+10?r.top-dica.offsetHeight-6:r.bottom+6)+'px';
}
function consultar(ativo) {
  modoAjuda=ativo;
  quadro.dataset.ajuda=ativo?'sim':'nao';
  estado.textContent=ativo?'Toque em um controle para ler a dica.':'Ajuda fechada.';
  esconder();
}
quadro.addEventListener('input',e=>{if(e.target.matches('input')) rascunho[e.target.dataset.campo]=e.target.value;});
quadro.addEventListener('click',e=>{
  const n=e.target.closest('[data-dica]');
  if(!n)return;
  const destino=n.dataset.ir;
  if(destino==='consulta'){consultar(!modoAjuda);if(modoAjuda)explicar(n);return;}
  if(modoAjuda||destino?.startsWith('exp')){e.preventDefault();consultar(false);explicar(n);return;}
  if(!destino)return;
  esconder();
  if(destino==='voltar'){
    const anterior=historico.pop();
    if(!anterior){ir('inicio',true);return;}
    location.replace('#'+anterior.tela);
    window.addEventListener('hashchange',()=>{
      quadro.querySelectorAll('[data-dica]')[anterior.foco]?.focus({preventScroll:true});
      scrollTo(0,anterior.y);
    },{once:true});
  }else if(destino==='tema'){
    raiz.dataset.tema = raiz.dataset.tema==='claro'?'escuro':'claro';
    quadro.querySelector('header [data-ir=tema]').innerHTML=icone(raiz.dataset.tema==='claro'?'Moon':'Sun');
    if(escolhaTema && tela!=='inicio')guardar();
    estado.textContent='Tema '+raiz.dataset.tema;
  }else if(destino==='pausa'){
    const pausada=document.body.classList.toggle('pausa');
    n.textContent=pausada?'▶':'Ⅱ';
    n.setAttribute('aria-label',pausada?'Retomar movimento':'Pausar movimento');
  }else if(destino==='revisar')preferencias(true);
  else ir(destino);
});
quadro.addEventListener('focusin',e=>{if(e.target.matches(':focus-visible[data-dica]'))explicar(e.target);});
quadro.addEventListener('focusout',esconder);
quadro.addEventListener('pointerover',e=>{
  const n=e.target.closest('[data-dica]');
  if(e.pointerType==='mouse'&&n&&n!==origemDica) setTimeout(()=>{if(n.isConnected&&n.matches(':hover'))explicar(n);},400);
});
quadro.addEventListener('pointerout',e=>{
  if(e.pointerType==='mouse'&&origemDica&&!origemDica.contains(e.relatedTarget))setTimeout(()=>{
    if(!dica.matches(':hover')&&!origemDica?.matches(':hover,:focus-visible')) esconder();
  },240);
});
dica.addEventListener('pointerleave',esconder);
window.addEventListener('keydown',e=>{if(e.key==='Escape')consultar(false);});
window.addEventListener('scroll',esconder);
window.addEventListener('hashchange',()=>{consultar(false);mostrar();});

/* Somente a rota de preferências carrega a biblioteca. */
function informar(texto) {
  const alvo=document.querySelector('#situacao');
  if(alvo) alvo.textContent=texto;
}
function guardar(){
  try {
    if(!CookieConsent.validCookie('livra_demo'))throw Error();
    sessionStorage.setItem('livra_demo_tema',raiz.dataset.tema);
    informar('Tema permitido nesta sessão. Você pode mudar de ideia.');
  }catch{
    escolhaTema=false;
    informar('Armazenamento indisponível. O tema ficará apenas nesta página.');
  }
}
function decisao(restaurar=false){
  escolhaTema=CookieConsent.acceptedCategory('tema');
  try{
    if(escolhaTema){
      const antigo=restaurar && sessionStorage.getItem('livra_demo_tema');
      if(['claro','escuro'].includes(antigo))raiz.dataset.tema=antigo;
      guardar();
    }else{
      sessionStorage.removeItem('livra_demo_tema');
      informar('Somente a decisão é mantida nesta sessão, quando possível.');
    }
  }catch{
    escolhaTema=false;
    informar('Não foi possível acessar o armazenamento. Preferência desativada.');
  }
}
function recurso(tipo, arquivo){
  return new Promise((ok,falha)=>{
    const n=document.createElement(tipo);
    n.onload=ok;
    n.onerror=falha;
    if(tipo==='script')n.src='terceiros/'+arquivo;
    else {n.rel='stylesheet';n.href='terceiros/'+arquivo;}
    document.head.insertBefore(n,document.querySelector('[href="estudo.css"]'));
  });
}
async function preparar(){
  await Promise.all([recurso('link','cookieconsent.css'),recurso('script','cookieconsent.umd.js')]);
  const botoes={acceptAllBtn:'Permitir tema',acceptNecessaryBtn:'Só o necessário'};
  await CookieConsent.run({
    autoShow:false,hideFromBots:false,manageScriptTags:false,autoClearCookies:false,
    mode:'opt-in',cookie:{name:'livra_demo',expiresAfterDays:0,domain:'',
      path:location.pathname.slice(0,location.pathname.lastIndexOf('/')+1),sameSite:'Strict',secure:true},
    categories:{necessary:{enabled:true,readOnly:true},tema:{}},
    language:{default:'pt',translations:{pt:{
      consentModal:{title:'Lembrar o tema?',description:'Um cookie registra sua escolha nesta sessão. Se permitir, esta aba também guarda a aparência. Recusar mantém as mesmas opções de uso.',...botoes,showPreferencesBtn:'Revisar escolhas'},
      preferencesModal:{title:'Preferências da sessão',...botoes,savePreferencesBtn:'Salvar escolhas',closeIconLabel:'Fechar',sections:[
        {title:'Decisão necessária',description:'O cookie livra_demo registra sua decisão, data e identificador aleatório de consentimento durante a sessão. Não identifica uma conta.',linkedCategory:'necessary'},
        {title:'Aparência opcional',description:'A chave livra_demo_tema guarda apenas claro ou escuro nesta aba. Você pode revogar aqui.',linkedCategory:'tema'}
      ]}
    }}},
    onConsent:()=>decisao(true),onChange:()=>decisao()
  });
}
async function preferencias(revisar=false){
  try{
    carregando ??= preparar();
    await carregando;
    if(tela!=='preferencias') return;
    if(revisar)CookieConsent.showPreferences();
    else if(escolhaTema===undefined && !CookieConsent.validConsent()) {
      informar('Escolha se deseja guardar a aparência.');
      CookieConsent.show(true);
    }else informar(escolhaTema?'Tema permitido nesta sessão.':'Tema apenas em memória.');
  }catch{
    informar('Preferências indisponíveis. Nenhum armazenamento opcional será iniciado.');
  }
}
mostrar();
