/* FT-009 · somente navegação e estados de demonstração. */
const tituloInicial=document.title;
const quadro = document.querySelector('#quadro');
const dica = document.querySelector('#dica');
const estado = document.querySelector('#estado');
const raiz = document.documentElement;
const ajuda = {
  inicio:'Volte à apresentação e ao mapa de objetivos.',
  mapa:'Escolha entre projeto, sonho e aposentadoria.',
  escolha:'Compare as perguntas e escolha o que descobrir.',
  tema:'Troque e lembre o tema neste navegador. O padrão é claro.',
  menu:'Acesse planos, custos, autoria e preferências.',
  ajustes:'Troque o tema ou apague a preferência salva.',
  voltar:'Retome a tela anterior com os dados do exemplo.',
  consulta:'Ative a ajuda e toque em um controle para ler sua dica.',
  login:'Veja o roteiro de entrada. Este protótipo não acessa o Google.',
  pausa:'Pause ou retome o movimento da abertura.',
  porque:'Descubra o que sua renda poderá comprar no primeiro e no último saque.',
  conta:'Consulte as opções de entrada e privacidade.',
  processando:'Confira a resposta do exemplo escolhido.',
  avancado:'Ajuste, inflação e imposto são hipóteses independentes.',
  boot:'Veja as etapas de abertura em uma rede lenta.',
  preferencias:'Gerencie a aparência nas próximas visitas.'
};
let tela, timer, modoAjuda = false, origemDica, escolhaTema, carregando;

function icone(id) {
  return (ICONES[id] || '').replace('<svg ', '<svg aria-hidden="true" ');
}
function botao(destino, nome, classe='', desenho='', texto='') {
  const ajudaLocal = texto || ajuda[destino] || TELAS[destino]?.[2] || nome;
  return `<button class="${classe}" data-ir="${destino}" data-dica="${ajudaLocal}"
    aria-label="${nome}">${desenho || nome}</button>`;
}
// O destino destacado acompanha as páginas internas da mesma jornada.
function destinoPrincipal(){
  if(['projeto','sonho','aposentar',...Object.keys(jornadas)].includes(tela))return 'mapa';
  if(['login','perfil','salvos','acesso','assinatura','retornoPlano','validandoPlano','planoPendente','retornoSocial','checandoPost','pendenteSocial','franquia','limite','prova','verificar','desafio','bonus','exclusao','recuperar'].includes(tela))return 'conta';
  if(['renda','livre','inversao','conferencia','cenario','processando','resultado','detalhes','series','comparacao',...Object.keys(configuracoes)].includes(tela))return 'escolha';
  return tela;
}
function topo() {
  const home = tela === 'inicio';
  return `<header>${home ? '' : botao('voltar','Voltar','icone voltar',icone('ArrowLeft'))}
    ${botao('inicio','Livra.me · início','marca',icone('logo'))}
    <nav class="topo" aria-label="Principal">${[['inicio','Início'],['mapa','Objetivos'],['escolha','Calcular'],['precos','Planos']].map(a=>botao(...a).replace('<button ',a[0]===destinoPrincipal()?'<button aria-current="page" ':'<button ')).join('')}</nav>
    <div class="controles">
    ${botao(acesso?'conta':'login',acesso?'Conta':'Entrar','acesso',icone('User')+(acesso?'Conta':'Entrar'))}
    ${home ? botao('pausa',document.body.classList.contains('pausa')?'Retomar movimento':'Pausar movimento','icone',document.body.classList.contains('pausa')?'▶':'Ⅱ') : ''}
    ${botao('consulta','Ajuda contextual','icone consulta',icone('CircleHelp'))}
    ${botao('tema','Mudar tema','icone',icone('Moon'))}
    ${botao('menu','Menu','icone',icone('Menu'))}</div></header>`;
}
function rodape() {
  const ativo = destinoPrincipal();
  return '<nav class="navegacao" aria-label="Principal">'+
    [['inicio','Início','House'],['mapa','Objetivos','Route'],['escolha','Calcular','Calculator'],['conta','Conta','User']]
    .map(([k,nome,i])=>botao(k,nome,'',`<span>${icone(i)}</span>${nome}`).replace('<button ', k===ativo?'<button aria-current="page" ':'<button ')).join('')+'</nav>';
}
function capa() {
  return `<section class="capa"><div class="abertura">
    <span class="chamada">Independência financeira</span>
    <h1 tabindex="-1">E se toda<br>segunda-feira<br><em>fosse sua?<svg aria-hidden="true" viewBox="0 0 340 19" preserveAspectRatio="none"><path fill="currentColor" d="M1 16Q99 -5 269 4Q355 9 335 13Q128 6 6 19Z"/></svg></em></h1>
    <p class="intro">Tomar café sem pressa. Viajar sem contar os dias de férias.</p>
    <p class="promessa">${TELAS.inicio[2]}</p>
    <div class="acoes">${botao('escolha','Calcular','principal',icone('Calculator')+'Calcular')}${botao('mapa','Saiba mais','alternativa')}</div>
    ${atalho('porque','Por que usar o Livra.me?')}
    </div>
    <aside class="custo-vida" aria-label="Exemplo de poder de compra">
      <span class="chamada">A mesma vida, em dois momentos</span>
      <div class="equivalencia"><span>Base · ${dataExemplo()}<b>R$ ${rendaTexto()}</b></span><span>Em 20 anos<b>R$ ${saqueRenda(0)}</b></span></div>
      <p>Exemplo com inflação de 5% ao ano. ${referencia('referencia','Ver referência')}</p>
      <p class="situacao-ipca" data-situacao-renda role="status">${resumoIndice()}</p>
    </aside></section>`;
}
function comparar(nivel) {
  const [etiqueta,titulo,sub]=TELAS.porque;
  const [pergunta,convite]=titulo.split('? ');
  const [,valor,unidade,explica,acao]=opcoes[opcao];
  return `<section class="bloco motivo">
    <div><span class="chamada">${etiqueta}</span><${nivel} tabindex="-1">${pergunta}?<br><em>${convite}</em></${nivel}>
      <p class="intro">${sub}</p>
      <p class="diferenca">Se a vida que você quer custa <strong>R$ ${rendaTexto()} por mês hoje</strong>, quanto vai custar aos 80? O Livra.me estima quanto guardar antes de parar de trabalhar e quanto sacar depois para que a última retirada pague as mesmas contas que a primeira.</p>
      ${atalho('roteiroReal','Ver como planejar essa liberdade','Acompanhe os depósitos dos 40 aos 60 e os saques até os 105 anos.')}
    </div>
    <div class="prova vitrine">
      <span class="chamada">Seu poder de compra em reais de hoje</span>
      <div class="idades" role="group" aria-label="Escolher idade no exemplo">${idadesDoExemplo().map(([rotulo,quando],i)=>botao('idadeDemo',rotulo,'','',quando).replace('<button ',`<button data-idade="${i}" aria-pressed="${i===idadeDemo}" `)).join('')}</div>
      <div class="painel-idade" aria-live="polite" aria-atomic="true">${compararIdade()}</div>
      <p class="nota">Exemplo em ${dataExemplo()}, a partir dos 40 anos, com inflação de 5% ao ano e primeiro saque um mês após os 60. A projeção depende do saldo e dos preços futuros.</p>
    </div>
    </section>
    <section class="bloco trilhas">
    <div><span class="chamada">A sua segunda-feira</span><h2>O que você faria se o tempo fosse seu?</h2>
    <p class="intro">Marcar a próxima viagem, buscar os filhos na escola ou se dar um tempo para mudar de carreira. Escolha um sonho e veja quanto ele pede da sua reserva.</p>
    <p class="nota">Explore os exemplos sem cadastro. Para calcular seu plano, entre na sua conta. Os cálculos ficam no aparelho. O acesso e os benefícios exigem verificação online.</p></div>
    <div class="lista">${atalhosReais.map(entrada=>item(entrada)).join('')}</div></section>
    <section class="bloco argumento">
    <div><span class="chamada">Outra decisão · exemplo sem inflação</span><h2>E se o plano ainda não couber no bolso?</h2>
    <p class="intro">Você guarda R$ ${cheio(depositoInicial())} por mês e quer parar em 20 anos. Para receber R$ ${rendaTexto()} mensais por dez anos, ainda faltariam R$ ${cheio(alvoInicial()-totalInicial())}.</p>
    <div class="reservas" aria-label="Comparação sem rendimento">
    <div><span>Você juntaria</span><b>R$ ${cheio(totalInicial())}</b></div>
    <div><span>Para viver de renda</span><b>R$ ${cheio(alvoInicial())}</b></div></div>
    <p class="diferenca">Você prefere preservar a data de saída ou a renda que imaginou?</p>${atalho('poder','Compare o primeiro e o último saque','Veja o que sua renda compra depois da aposentadoria.')}</div>
    <div><div class="prova">
    <b>O que você mudaria?</b>
    <div class="opcoes" role="group" aria-label="Compare alternativas">${Object.entries(opcoes).map(([id,[nome,,,texto]])=>botao('comparar',nome,'','',texto).replace('<button ',`<button data-opcao="${id}" aria-pressed="${opcao===id}" `)).join('')}</div>
    <div aria-live="polite" class="resposta"><strong>${valor}</strong> ${unidade}<p>${explica}</p></div>
    ${botao('cenario',acao,'principal',acao+icone('ArrowRight'),planos[opcao][0]).replace('<button ',`<button data-plano="${opcao}" `)}
    </div><p class="nota">Exemplo com saldo inicial zero, sem juros, inflação ou impostos. Não é previsão de retorno.</p>${botao('mapa','Tenho outro objetivo','alternativa')}</div></section>
    <section class="bloco precisao"><div><span class="chamada">Por dentro do cálculo</span><h2>Por que guardar R$ 78,85 se R$ 78,84 parece suficiente?</h2>
    <p class="intro">Em vez de tentar um depósito por vez, diga quanto quer ter e quando. Veja o menor depósito que alcançaria a meta e confira por que um centavo a menos não bastaria.</p></div>
    <div class="prova"><span class="chamada">Meta · R$ 1.000 em 12 meses</span>
    <div class="entre falta"><span>R$ 78,84 por mês</span><strong>R$ 999,89</strong></div><small>Faltam R$ 0,11</small>
    <div class="entre"><span>R$ 78,85 por mês</span><strong>R$ 1.000,02</strong></div><small>Sobram R$ 0,02</small>
    <p class="nota">Saldo inicial zero, rendimento de 1% ao mês e depósitos no fim do mês. Sem imposto, inflação ou reajuste.</p>
    ${botao('cenario','Ver este exemplo','alternativa').replace('<button ','<button data-plano="meta" ')}</div></section>`;
}
function campo([id,nome,explicacao],i) {
  const chave=Object.keys(planos[plano][1])[i];
  const unidade=['prazo','duracao'].includes(chave)?'meses':chave==='taxa'?'%':'R$';
  return `<div class="campo"><span class="simbolo">${icone(id)}</span>
    <label>${nome} (${unidade})<input id="guia-${chave}" autocomplete="off" data-campo="${i}" inputmode="${unidade==='meses'?'numeric':'decimal'}" maxlength="22" data-dica="${explicacao}" aria-describedby="exp${i} erro-guia-${chave}"><span class="erro" id="erro-guia-${chave}" role="alert"></span></label>
    <span class="leitor" id="exp${i}">${explicacao}</span>
    ${botao('exp'+i,'Ajuda sobre '+nome,'icone',icone('CircleHelp'),explicacao)}</div>`;
}
// Apenas escolhas de cenário, comandos e abertura de ferramentas recebem botões.
const destinosOperacionais=new Set([
  'tema','sair','login','escolha','cenario','correcao','aportes','imposto','calendario',
  'indices','janela','ajustes','padroes','inversao','limpar','reautenticar','desvincular',
  'exclusao','salvos','conta','preferencias','armazenamento','mapa','projeto','sonho',
  'aposentar','renda','livre','desafio','verificar'
]);
function item([id,nome,sub,destino,modo],apenasLink=false) {
  const miolo = `<i class="simbolo">${icone(id)}</i><span>${nome}<small>${sub}</small></span>${icone('ChevronRight')}`;
  if(destino.startsWith('https://')) return `<p class="remissao"><a href="${destino}" rel="noopener noreferrer" target="_blank" data-dica="Abrir ${nome} em outra aba.">${nome}</a><span>${sub}</span></p>`;
  if(apenasLink || (!modo && !destinosOperacionais.has(destino)))
    return `<p class="remissao">${referencia(destino,nome,sub)}<span>${sub}</span></p>`;
  const controle=botao(destino,nome+' · '+sub,'item',miolo,modo?planos[modo][0]+' '+sub:sub);
  return modo?controle.replace('<button ','<button data-plano="'+modo+'" '):controle;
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
  if(k==='porque')return comparar(nivel);
  if(k==='mapa')fim=referencia('porque','Veja por que o mesmo dinheiro pode comprar menos');
  if(k==='menu')itens=[...itens].sort((a,b)=>Number(destinosOperacionais.has(b[3]))-Number(destinosOperacionais.has(a[3])));
  if(k==='escolha'||k==='renda'){
    const grupos=k==='renda'?[['Quando parar ou até quando receber?',['tempo','duracao']],['Quanto ter, guardar ou retirar?',['capital','aporte','renda']]]:
      [['Quanto e quando acumular?',['meta','prazo','saldo']]];
    extra=grupos.map(([rotulo,modos])=>'<fieldset class="atalhos-grupo"><legend>'+rotulo+'</legend>'+modos.map(m=>item(itens.find(a=>a[4]===m))).join('')+'</fieldset>').join('');
    itens=itens.filter(a=>!a[4]);
  }
  if(k==='compartilhar'&&history.state?.anterior==='desafio')outra=['Voltar ao desafio','desafio'];
  if(k==='invalida'){acao=null;outra=null;}
  if(k==='saquesReais')lado=referencia('ultimoReal','Ir direto ao último saque');
  if(k==='processando')outra=['Ver resposta ilustrativa','resultado'];
  if(k==='indices')lado=referencia('comparacao','Compare duas taxas em um exemplo fixo');
  if(k==='aportes')fim+=botao('cenario','Voltar ao cenário','alternativa');
  if(k==='perfil')lado='<p class="nota">Sem nome disponível, o perfil mostra “Usuário”. No aplicativo, o acesso usaria o navegador do sistema ou a entrada nativa autorizada.</p>';
  if(k==='precos')return tabelaPlanos();
  if(k==='custos'||k==='historico')return transparencia(k);
  const [pergunta,,resposta,resumo,passo1,passo2]=planos[plano];
  const perguntaAtual = '<p class="pergunta">'+pergunta+'</p>';
  if(k==='cenario'){
    etiqueta='Seu cenário · 1 de 3';titulo=pergunta;sub=premissas();
    itens=listaCampos();
    if(acesso)etiqueta='Seu cenário · acesso já simulado';
    acao=[acesso?'Calcular · ver exemplo':'Entrar para calcular',acesso?'processando':'login'];
    lado='<p class="nota">Experimente os campos. A resposta é um exemplo fixo. Suas edições ficam como rascunho.</p><p class="aviso" id="rascunho" role="status" hidden></p>';
    fim=botao('escolha','Trocar pergunta','alternativa')+botao('restaurar','Restaurar valores do exemplo','alternativa','','Descartar as alterações destes campos e usar o exemplo original.').replace('<button ','<button hidden ');
  }
  if(k==='login'){
    if(aguardandoEntrada){
      etiqueta='Seu acesso · 2 de 3';
      sub='Para calcular, entre com o Google em qualquer plano. A primeira entrada exige internet.';
      lado=perguntaAtual;
      acao=['Simular entrada com Google','processando'];
      outra=['Rever valores','cenario'];
      fim=referencia('offline','Estou sem internet');
    }else{
      titulo='Entrar no Livra.me';sub='Escolha uma pergunta depois de entrar. A primeira entrada precisa de internet.';
      acao=['Simular entrada com Google','escolha'];
    }
    lado+='<p class="nota">Acesso ilustrativo. Nenhuma conexão com o Google.</p>';
  }
  if(k==='falhaLogin'&&aguardandoEntrada)lado=perguntaAtual;
  if(k==='processando')lado=perguntaAtual+'<p class="nota">Espera ilustrativa. Editar o cenário descarta esta resposta.</p>';
  if(k==='processando')fim=referencia('offline','Ver o que acontece se a conexão cair');
  if(k==='resultado'||k==='detalhes'){
    etiqueta=k==='resultado'?'Sua resposta · 3 de 3':'Como chegamos lá';
    titulo=k==='resultado'?resposta:pergunta;
    sub=k==='resultado'?resumo:resposta;
    lado=(plano==='meta'?grafico():'')+'<p class="nota">Exemplo fixo · valores brutos em '+referenciaExemplo(plano)+'. Taxa manual. '+premissas()+'</p>';
    if(alterado()||Object.keys(dadosDemo).some(id=>!['serie','medida','periodicidadePDF','nota','curtida'].includes(id)))lado+='<p class="aviso"><strong>Há edições no rascunho</strong>Esta resposta usa os valores originais. '+referencia('cenario','Rever meus dados')+'</p>';
    if(k==='resultado'){
      itens=[['CircleCheck','Conferir os números',pergunta,'detalhes']];
      if(['tempo','renda','aporte','capital','duracao'].includes(plano))itens.push(destino('Renda por dez anos','Compare os saques em um exemplo de prazo fixo.','poder','Eye'));
      else itens.push(destino('E se o preço mudar?', 'Compare a sua reserva com o preço da viagem.', 'custo','Plane'));
      if(opcoes[plano])itens.push(['Route','Comparar as três alternativas','Depósito, prazo ou renda.','porque']);
      if(plano==='viagem'||plano==='prazo') itens.push(['Plane',plano==='viagem'?'E com R$ 400 por mês?':'E se eu quiser viajar em um ano?','Compare o prazo com o depósito.','cenario',plano==='viagem'?'prazo':'viagem']);
      if(plano==='meta')itens[0]=['Info','Por que um centavo importa?','Conferir depósitos e rendimentos.','detalhes'];
      acao=['Rever meus valores','cenario'];outra=['Fazer outra pergunta','escolha'];
    }else{
      itens=[];
      extra=[passo1,passo2].map(([nome,desc])=>'<div class="linha"><b>'+nome+'</b><p>'+desc+'</p></div>').join('');
      if(plano==='meta')extra+='<div class="linha"><b>Um centavo a menos</b><p>Com R$ 78,84 por mês, o saldo seria R$ 999,89.</p></div>';
      acao=['Voltar à resposta','resultado'];outra=['Rever valores','cenario'];
    }
  }
  if(k==='avancado'){
    lado=perguntaAtual+referencia('glossario','Entenda os termos do cálculo');
    itens=[destino('Taxa de rendimento','Manual ou vinculada a um índice.','indices','ChartNoAxesCombined'),
      destino('Calendário de depósitos','Pausas, reforços e correção opcional.','aportes','CalendarDays'),
      destino('Inflação e reajustes','Valor de hoje, depósito e renda.','correcao','SlidersHorizontal'),
      destino('Imposto','Valor bruto ou líquido.','imposto','ReceiptText'),
      destino('Idade e prazo','Calendário de acumulação e retiradas.','calendario','CalendarDays'),
      destino('Padrões','Rever o conjunto de hipóteses.','padroes','Settings')];
  }
  if(['projeto','sonho','aposentar'].includes(k)){
    extra=botao(acao[1],acao[0],'principal','',planos[acao[2]][0]).replace('<button ',`<button data-plano="${acao[2]}" `);
    outra=null;
    fim=botao('mapa','Trocar objetivo','alternativa');acao=null;
  }
  if(k==='conta'){
    itens=itens.map(a=>a.slice());
    itens[0]=acesso?['User','Sair da demonstração','Encerrar o acesso ilustrativo e descartar os rascunhos desta visita.','sair']:['User','Entrar','Simular o acesso com Google.','login'];
    if(acesso)itens.push(['Clock','Minha franquia','Ver um exemplo de limite atingido.','limite']);
  }
  if(k==='livre'){
    extra=botao('inversao','Montar minha pergunta','principal');
    acao=null;
    fim=botao('escolha','Ver todas as perguntas','alternativa');
  }
  if(k==='series'){
    sub=pergunta+' '+premissas()+' Valores brutos, com início ilustrativo em '+referenciaExemplo(plano)+'. Fluxos negativos indicam retiradas.';
    acao=plano==='meta'?['Comparar taxas','comparacao']:['Rever premissas','avancado'];
  }
  if(k==='resultado'){
    const renda=['tempo','renda','aporte','capital','duracao'].includes(plano);
    lado+='<p class="decisao">Neste exemplo a inflação é zero. Os valores da época e de hoje coincidem.</p>';
    itens.splice(1,0,destino('Evolução no tempo','Saldo, movimentos, juros e inflação.','series','ChartNoAxesCombined'));
    itens.push(renda?atalhosReais[0]:['saldo','meta'].includes(plano)?atalhosReais[2]:atalhosReais[1]);
    lado+=referencia('franquia','Como a cota é contada')+' · '+referencia('doacao','Apoiar o projeto');
    if(renda)lado+='<p class="nota">Prazo fixo, sem margem de longevidade. O saldo final pode não cobrir outro saque. '+referencia('longevidade','E se eu viver mais?')+'</p>';
    fim=botao('salvar',marcados.has(plano)?'Remover dos guardados':'Guardar nesta visita','alternativa','','Alternar o exemplo na lista desta página.')+
      botao('avaliar','Avaliar o Livra.me','alternativa')+botao('compartilhar','Compartilhar o projeto','alternativa');
  }
  if(k==='detalhes'){
    itens=[destino('Evolução mês a mês','Confira a reserva e os movimentos do exemplo.','series','ChartNoAxesCombined'),
      destino('Como conferir a resposta?', 'Veja como testar se a reserva cobre cada saque.','hipoteses','Eye')];
    if(plano==='meta')itens.unshift(destino('Comparar taxas','Mantenha o depósito e mude apenas o rendimento.','comparacao'));
  }
  if(k==='invalida')fim+=botao('corrigirPrazo','Conferir prazo','principal','','Use meses inteiros. Este teste não altera o cenário.')+referencia('cenario','Voltar ao cenário')+referencia('excecoes','Ver outros casos');
  if(k==='ajuda') fim+=referencia('site','Ver o mapa do site');
  if(k==='conta') fim+=botao('salvos','Minhas simulações','alternativa');
  if(k==='calendario')lado='<p class="aviso" id="alertaIdade" role="status" hidden></p>';
  if(k==='indices')lado+='<p class="aviso" id="alertaSerie" role="status" hidden></p>';
  if(k==='cenario') fim+=botao('inversao','Escolher outro campo como alvo','alternativa');
  if(k==='login') fim+=referencia('falhaLogin','Ajuda para entrar');
  if(k==='conferencia'&&abrirInversao().pergunta){
    const d=abrirInversao();
    const corresponde=m=>familia(m)===(d.fase||'Acumular')&&labels[alvos[m]]===d.pergunta;
    const modo=origemLivre&&corresponde(origemLivre)?origemLivre:Object.keys(alvos).find(corresponde);
    if(modo)fim=botao('cenario','Ver exemplo fixo · '+planos[modo][0],'alternativa','',planos[modo][0]).replace('<button ','<button data-plano="'+modo+'" ');
    else lado='<p class="aviso">Esta pergunta ainda não tem resposta ilustrada. Seu rascunho continua disponível para edição.</p>';
  }
  if(k==='inversao'&&origemLivre)fim=botao('cenario','Voltar à pergunta original','alternativa');
  if(k==='correcao'||k==='imposto'||k==='calendario'||k==='indices'){
    fim+=botao('avancado','Voltar às opções avançadas','alternativa');
  }
  extra+=painelDaJornada(k)+painelPDF(k)+recursos(k);
  if(k==='sobre') fim+=referencia('porque','Por que usar o Livra.me?');
  if(['menu','sobre','site','doacao'].includes(k))fim+=referencia('custos','Transparência e custos de manutenção');
  if(k==='preferencias'){
    acao=['Revisar escolhas','revisar']; outra=['Voltar às configurações','ajustes'];
    lado='<p class="nota" id="situacao" role="status">Conferindo a preferência do tema…</p>';
  }
  if(espera){
    extra = '<div role="status"><span class="leitor">'+sub+'</span><div class="espera"></div></div>';
    if(k!=='boot') extra += '<div class="esqueleto"></div>'.repeat(3);
  }
  if(paginasDeTexto.has(k)){
    extra+=textoInformativo(k,itens,[acao?.[1],outra?.[1]]);
    itens=[];
  }
  const leitura=['ajuda','avisos','termos','licenca','sobre','creditos','glossario','privacidade','direitos','doacao','cotacao','fontes','site','menu','offline','assinatura','estados','excecoes'].includes(k);
  const principal=acao?(leitura||paginasDeLeitura.has(acao[1])?referencia(acao[1],acao[0]):botao(acao[1],acao[0],'principal','',k==='processando'?'Cancelar mantém os valores e não consome sua franquia.':'')):'';
  const secundaria=outra?(leitura||paginasDeLeitura.has(outra[1])?referencia(outra[1],outra[0]):botao(outra[1],outra[0],'alternativa')):'';
  return `<section class="bloco" aria-label="${etiqueta}">
    <div>${['cenario','resultado'].includes(k)||k==='login'&&aguardandoEntrada?'<div class="etapas" aria-hidden="true">'+[1,2,3].map(i=>'<i class="'+(i<=({cenario:1,login:2,resultado:3})[k]?'feito':'')+'"></i>').join('')+'</div>':''}<span class="chamada">${etiqueta}</span><${nivel} tabindex="-1">${titulo}</${nivel}>
    <p class="intro">${sub}</p>${lado}</div>
    <div><div class="lista">${extra}${itens.map(k==='cenario'?campo:entrada=>item(entrada,k==='guia')).join('')}</div>
    <div class="acoes">${principal}${secundaria}${fim}</div></div></section>`;
}
const modulos=new Map();
function carregarModulo(nome){
  if(!modulos.has(nome))modulos.set(nome,new Promise((resolve,reject)=>{
    const script=document.createElement('script');
    script.src=nome+'.js';
    script.onload=()=>resolve();
    script.onerror=()=>{script.remove();modulos.delete(nome);reject(Error('Recurso indisponível'))};
    document.head.append(script);
  }));
  return modulos.get(nome);
}
let encerrarMaterial;
function mostrar() {
  encerrarMaterial?.();
  encerrarMaterial=undefined;
  clearTimeout(timer);
  estado.classList.add('leitor');
  esconder();
  const k = location.hash.slice(1);
  paginaMensal=history.state?.paginaMensal??(k==='saquesReais'?20:0);
  tela = !k?'inicio':Object.hasOwn(TELAS,k)?k:'naoEncontrada';
  if(['acumularReal','viradaReal','saquesReais','saldoReal','ultimoReal'].includes(tela))void mesesIlustrados.roteiroReal;
  quadro.className = tela==='prova'?'prova-social':tela;
  const rendaVisivel=telasDeRenda.has(tela)||
    (deRenda(plano)&&['cenario','resultado','detalhes','series','avancado'].includes(tela));
  const nota=rendaVisivel?'<footer class="referencia-renda">'+referencia('referencia',rotuloRenda())+'<span data-situacao-renda role="status">'+situacaoRenda+'</span></footer>':'';
  quadro.innerHTML = topo()+'<main>'+(tela==='inicio'?capa()+bloco('porque','h2')+bloco('mapa','h2'):bloco(tela))+nota+'</main>'+rodape();
  quadro.querySelector('.consulta').setAttribute('aria-pressed',String(modoAjuda));
  document.title = tela==='inicio'?tituloInicial:quadro.querySelector('h1').innerText.replace(/\n/g,' ')+' · Livra.me · Protótipo';
  atualizarSeletor();
  ajustarControles();
  quadro.querySelectorAll('input[data-campo]').forEach((n,i)=>{ n.value=rascunho()[i];if(alterado())sinalizar(n,erroDeExemplo(n,n.id.slice(5))); });
  atualizarAcao();
  quadro.querySelector('h1').focus({preventScroll:true});
  scrollTo(0,0);
  if(tela==='preferencias') preferencias();
  else if(window.CookieConsent){ CookieConsent.hide(); CookieConsent.hidePreferences(); }
  const social=document.getElementById('painelSocial'),consulta=document.getElementById('consultaDireito');
  if(social||consulta){
    const alvo=social||consulta;
    carregarModulo(social?'redes':'validar').then(()=>{
      if(!alvo.isConnected)return;
      if(social)encerrarMaterial=prepararRede(alvo);
      else consultarDireito(alvo,tela);
    }).catch(()=>{
      alvo.removeAttribute('aria-busy');
      alvo.textContent='Recurso indisponível. Confira a conexão e reabra esta tela para tentar de novo.';
    });
  }
  const proxima = {boot:'skeleton',skeleton:'inicio',processando:'resultado'}[tela];
  if(proxima) timer = setTimeout(()=>{if(!modoAjuda) ir(proxima,true);else estado.textContent='Exemplo pausado. Use a ação de continuar quando quiser.';},tela==='processando'?1700:1800);
}
function atualizarAcao() {
  const n=quadro.querySelector('main .principal');
  if(tela!=='cenario'||!n)return;
  const editado=alterado();
  const aviso=document.getElementById('rascunho');
  aviso.hidden=!editado;
  aviso.textContent=editado?'O exemplo não reflete suas edições. Confira o rascunho ou restaure os valores originais.':'';
  quadro.querySelector('[data-ir=restaurar]').hidden=!editado;
  const nome=editado?'Conferir meu rascunho':acesso?'Calcular · ver exemplo':'Entrar para calcular';
  n.dataset.ir=editado?'inversao':acesso?'processando':'login';
  n.dataset.dica=editado?'Revise a pergunta e os dados, sem perder as edições.':ajuda[n.dataset.ir];
  n.setAttribute('aria-label',nome);
  n.textContent=nome;
}
function posicao(){
  return {plano,opcao,idadeDemo,origemLivre,paginaMensal,aguardandoEntrada,anterior:history.state?.anterior,indice:history.state?.indice||0,
    y:scrollY,foco:[...quadro.querySelectorAll('[data-dica]')].indexOf(document.activeElement)};
}
function ir(destino,substituir=false,novoPlano){
  if(destino===tela&&!novoPlano){scrollTo(0,0);return;}
  const anterior=posicao();
  history.replaceState(anterior,'');
  if(novoPlano)plano=novoPlano;
  if(opcoes[plano]&&destino==='cenario')opcao=plano;
  if(destino==='login'&&!['offline','falhaLogin'].includes(tela))aguardandoEntrada=tela==='cenario'&&!alterado();
  if(tela==='processando')substituir=true;
  if(tela==='comparacao'&&destino==='series')plano='meta';
  if(destino==='login'&&tela==='falhaLogin'&&anterior.anterior==='login'){voltar();return;}
  if(tela==='offline'&&destino==='login'&&anterior.anterior==='login'){voltar();return;}
  if(destino==='cenario'||destino==='resultado')aguardandoEntrada=false;
  if(destino==='inversao'&&tela!=='conferencia')origemLivre=tela==='cenario'?plano:'';
  const estadoNovo={plano,opcao,idadeDemo,origemLivre,aguardandoEntrada,anterior:substituir?anterior.anterior:tela,indice:anterior.indice+(substituir?0:1)};
  if(substituir)history.replaceState(estadoNovo,'','#'+destino);
  else history.pushState(estadoNovo,'','#'+destino);
  consultar(false);
  mostrar();
}
function voltar(){
  if(history.state?.indice)history.back();
  else ir('inicio',true);
}
history.scrollRestoration='manual';
window.addEventListener('popstate',e=>{
  plano=e.state?.plano||'meta';
  origemLivre=e.state?.origemLivre||'';
  opcao=e.state?.opcao||'aporte';
  idadeDemo=e.state?.idadeDemo??idadeInicial;
  aguardandoEntrada=!!e.state?.aguardandoEntrada;
  consultar(false);
  mostrar();
  quadro.querySelectorAll('[data-dica]')[e.state?.foco]?.focus({preventScroll:true});
  scrollTo(0,e.state?.y||0);
});
function esconder(){
  if(origemDica?.getAttribute('aria-describedby')==='dica')origemDica.removeAttribute('aria-describedby');
  dica.hidden=true;
  origemDica=null;
}
function explicar(n) {
  esconder();
  origemDica=n;
  if(!n.hasAttribute('aria-describedby'))n.setAttribute('aria-describedby','dica');
  dica.textContent=n.dataset.dica;
  dica.hidden=false;
  const r=n.getBoundingClientRect();
  dica.style.left=Math.max(6,Math.min(r.left,innerWidth-dica.offsetWidth-8))+'px';
  const altura=window.visualViewport?.height||innerHeight;
  const y=r.top>dica.offsetHeight+10?r.top-dica.offsetHeight-6:r.bottom+6;
  dica.style.top=Math.max(4,Math.min(y,altura-dica.offsetHeight-6))+'px';
}
function consultar(ativo) {
  modoAjuda=ativo;
  quadro.querySelector('.consulta')?.setAttribute('aria-pressed',String(ativo));
  quadro.dataset.ajuda=ativo?'sim':'nao';
  estado.textContent=ativo?'Toque em um controle para ler a dica.':'Ajuda fechada.';
  esconder();
}
quadro.addEventListener('input',e=>{
  const n=e.target;
  if(!n.matches('input[data-campo]'))return;
  rascunho()[n.dataset.campo]=n.value;
  sinalizar(n,n.value?erroDeExemplo(n,n.id.slice(5)):'Escolha o valor a descobrir para deixar este campo vazio.');
  atualizarAcao();
});
quadro.addEventListener('click',e=>{
  const n=e.target.closest('[data-dica]');
  if(!n)return;
  const destino=n.dataset.ir;
  if(destino==='consulta'){consultar(!modoAjuda);if(modoAjuda)explicar(n);return;}
  if(modoAjuda||/^exp[0-9]+$/.test(destino)){e.preventDefault();consultar(false);explicar(n);return;}
  if(!destino)return;
  if(n.matches('a[href]')){
    if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
    e.preventDefault();
  }
  esconder();
  if(destino==='baixarPDF'){baixarPDF(n);return;}
  if(destino==='idadeDemo'){
    idadeDemo=Number(n.dataset.idade);
    const caixa=n.closest('.vitrine');
    caixa.querySelectorAll('[data-idade]').forEach(b=>b.setAttribute('aria-pressed',String(b===n)));
    caixa.querySelector('.painel-idade').innerHTML=compararIdade();
    return;
  }
  if(tela==='cenario'&&destino==='inversao'&&n.matches('.principal')){
    const erro=quadro.querySelector('[aria-invalid=true]');
    if(erro){erro.focus();return;}
  }
  if(destino==='corrigirPrazo'){
    const campo=quadro.querySelector('#erroPrazo');
    const erro=erroDeExemplo(campo,'prazo');
    campo.setAttribute('aria-invalid',String(!!erro));
    quadro.querySelector('#notaErro').textContent=erro||'Prazo em meses inteiros. Exemplo corrigido sem alterar seu rascunho.';
    if(erro)campo.focus();
    return;
  }
  if(destino==='adotarRenda'&&pendenteRenda){
    situacaoRenda='Referência adotada · '+competencia(pendenteRenda.mes)+'. Os campos editados foram mantidos.';
    aplicarRenda(pendenteRenda);return;
  }
  if(destino==='reverRenda'){atualizarRenda(true);return;}
  if(acaoLocal(n,destino))return;
  if(destino==='voltar')voltar();
  else if(destino==='tema')alternarTema();
  else if(destino==='comparar'){
    opcao=n.dataset.opcao;
    const painel=n.closest('.prova');
    painel.querySelectorAll('[data-opcao]').forEach(b=>b.setAttribute('aria-pressed',String(b===n)));
    const [,valor,unidade,explica,acao]=opcoes[opcao];
    painel.querySelector('.resposta').innerHTML='<strong>'+valor+'</strong> '+unidade+'<p>'+explica+'</p>';
    const seguir=painel.querySelector('.principal');
    seguir.dataset.plano=opcao;
    seguir.innerHTML=acao+icone('ArrowRight');
    seguir.setAttribute('aria-label',acao);
    seguir.dataset.dica=planos[opcao][0];
    esconder();
  }else if(destino==='restaurar'){
    delete rascunhos[plano];
    inversoes.delete(plano);
    mostrar();
    quadro.querySelector('input').focus();
  }else if(destino==='sair'||destino==='excluida'){
    limparVisita();
    acesso=false;
    aguardandoEntrada=false;
    ir(destino==='sair'?'inicio':'excluida',true);
  }else if(tela==='login'&&n.matches('main .principal')&&(destino==='processando'||destino==='escolha')){
    acesso=true;
    ir(destino,true);
  }else if(tela==='processando'&&destino==='resultado')ir(destino,true);
  else if(destino==='cenario'&&tela==='resultado'&&!n.dataset.plano&&history.state?.anterior==='cenario')voltar();
  else if((destino==='cenario'&&['processando','avancado','login'].includes(tela))||
          (destino==='resultado'&&tela==='detalhes')) {
    if(history.state?.anterior===destino)voltar();else ir(destino,true);
  }else if(destino==='pausa'){
    const pausada=document.body.classList.toggle('pausa');
    n.textContent=pausada?'▶':'Ⅱ';
    n.setAttribute('aria-label',pausada?'Retomar movimento':'Pausar movimento');
  }else if(destino==='revisar')preferencias(true);
  else if(destino===history.state?.anterior&&!n.dataset.plano&&destino!=='login')voltar();
  else ir(destino,['boot','skeleton'].includes(tela),n.dataset.plano);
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
window.addEventListener('keydown',e=>{
  if(e.key!=='Escape')return;
  if(modoAjuda||!dica.hidden)consultar(false);
  else if(tela==='menu')voltar();
});
window.addEventListener('scroll',esconder);
/* A abertura usa apenas a chave do tema. Controles de privacidade sob demanda. */
let avisoTema;
function informar(texto) {
  const alvo=document.querySelector('#situacao');
  clearTimeout(avisoTema);
  if(alvo) alvo.textContent=texto;
  else {
    estado.classList.remove('leitor');
    avisoTema=setTimeout(()=>estado.classList.add('leitor'),3500);
  }
  estado.textContent=texto;
}
function guardar() {
  try {
    localStorage.setItem(chaveTema,raiz.dataset.tema);
    informar('Tema '+raiz.dataset.tema+' salvo neste navegador.');
  }catch{
    informar('Armazenamento indisponível. O tema ficará apenas nesta página.');
  }
}
function decisao(atualizar=false) {
  escolhaTema=CookieConsent.acceptedCategory('tema');
  if(escolhaTema){
    if(atualizar)guardar();
    return;
  }
  try{
    localStorage.removeItem(chaveTema);
    informar('Tema salvo removido. As trocas nesta sessão serão temporárias.');
  }catch{
    informar('Não foi possível apagar a preferência. Verifique o armazenamento do navegador.');
  }
}
async function alternarTema() {
  raiz.dataset.tema = raiz.dataset.tema==='claro'?'escuro':'claro';
  atualizarSeletor();
  try{
    if(escolhaTema===undefined && document.cookie.split(';').some(c=>c.trim().startsWith('livra_demo='))){
      await (carregando ??= preparar());
    }
    if(escolhaTema!==false) guardar();
    else informar('Tema temporário. Use Preferências para voltar a salvar.');
  }catch{informar('Tema aplicado apenas nesta página.');}
}
function atualizarSeletor(){
  const proximo=raiz.dataset.tema==='claro'?'escuro':'claro';
  const rotulo='Usar tema '+proximo;
  const n=quadro.querySelector('header [data-ir=tema]');
  n.setAttribute('aria-label',rotulo);
  n.dataset.dica=rotulo+(escolhaTema===false?' somente nesta página.':' e lembrar neste navegador. Altere em Preferências.');
  n.innerHTML=icone(proximo==='escuro'?'Moon':'Sun');
  const descricao=quadro.querySelector('.item[data-ir=tema] small');
  if(descricao){
    descricao.textContent='Tema atual · '+raiz.dataset.tema+'. '+rotulo+'.';
    const controle=descricao.closest('button');
    controle.dataset.dica=n.dataset.dica;
    controle.setAttribute('aria-label',controle.innerText);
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
    categories:{necessary:{enabled:true,readOnly:true},tema:{enabled:!!temaSalvo()}},
    language:{default:'pt',translations:{pt:{
      consentModal:{title:'Lembrar o tema?',description:'Permita lembrar o tema neste navegador ou apague a escolha salva e use o tema só nesta sessão. Um cookie registra a decisão até a sessão terminar.',...botoes,showPreferencesBtn:'Revisar escolhas'},
      preferencesModal:{title:'Preferências de aparência',...botoes,savePreferencesBtn:'Salvar escolhas',closeIconLabel:'Fechar',sections:[
        {title:'Decisão necessária',description:'O cookie livra_demo registra sua decisão, data e identificador aleatório de consentimento durante a sessão. Não identifica uma conta.',linkedCategory:'necessary'},
        {title:'Aparência opcional',description:'A chave livra_demo_tema guarda claro ou escuro neste navegador até a remoção. Desative para apagar e suspender a gravação nesta sessão.',linkedCategory:'tema'}
      ]}
    }}},
    onConsent:()=>decisao(),onFirstConsent:()=>decisao(true),onChange:()=>decisao(true)
  });
}
async function preferencias(revisar=false){
  try{
    carregando ??= preparar();
    await carregando;
    if(tela!=='preferencias') return;
    if(revisar)CookieConsent.showPreferences();
    else if(!temaSalvo() && escolhaTema===undefined && !CookieConsent.validConsent()) {
      informar('Escolha se deseja guardar a aparência.');
      CookieConsent.show(true);
    }else informar(temaSalvo()?'Tema salvo neste navegador.':'Tema apenas em memória.');
  }catch{
    escolhaTema=false;
    informar('Preferências indisponíveis. As próximas trocas valerão apenas nesta página.');
  }
}
const telasDeRenda=new Set(['porque','poder','longevidade','inflacao','inversao','conferencia','salvos',...Object.keys(textosRenda())]);
montarExemplos();
origemLivre=Object.hasOwn(planos,history.state?.origemLivre)?history.state.origemLivre:'';
idadeDemo=history.state?.idadeDemo??idadeInicial;
if(Object.hasOwn(planos,history.state?.plano))plano=history.state.plano;
if(Object.hasOwn(opcoes,history.state?.opcao))opcao=history.state.opcao;
aguardandoEntrada=!!history.state?.aguardandoEntrada;
mostrar();

atualizarRenda();
window.addEventListener('pageshow',()=>atualizarRenda());
document.addEventListener('visibilitychange',()=>{if(!document.hidden)atualizarRenda();});
setInterval(()=>{if(!document.hidden)atualizarRenda();},60000);
