/* FT-009 · preços e fluxos editoriais fixos. Não recebe dados financeiros. */
function idadesDoExemplo(){
 const congelado=m=>rendaAtual()/fatorRenda(m-1);
 return [
  ['60 anos','Primeiro saque · 60 anos e 1 mês',saqueRenda(1),moeda(rendaAtual()),'No primeiro mês, as duas rendas pagam a mesma rotina. Escolha outra idade para ver o efeito da inflação.'],
  ['80 anos','240º saque · 80 anos',saqueRenda(240),moeda(congelado(240)),`Com o saque congelado, faltariam R$ ${moeda(rendaAtual()-congelado(240))} por mês em dinheiro de hoje para manter a mesma vida.`],
  ['105 anos','540º saque · 105 anos',saqueRenda(540),moeda(congelado(540)),'O último saque corrigido ainda paga o que o primeiro pagava. Com o valor congelado, cada R$ 100 de hoje virariam cerca de R$ 11 em poder de compra.']
 ];
}
function tabelaSaques(meses){
 return '<div class="linha amostra"><table><caption>Saques selecionados · valores em R$</caption><thead><tr><th>Saque</th><th>Na época</th><th>Em reais de hoje</th></tr></thead><tbody>'+
   meses.map(m=>'<tr><th scope="row">'+m+'º</th><td>'+saqueRenda(m)+'</td><td>'+moeda(rendaAtual())+'</td></tr>').join('')+'</tbody></table></div>';
}
const idadeInicial=1;
let idadeDemo=idadeInicial;
function compararIdade(){
  const [,quando,nominal,real,efeito]=idadesDoExemplo()[idadeDemo];
  return `<p class="instante">${quando}</p>
    <div class="faixa-renda corrigida"><span>Renda que acompanha a inflação</span><strong>R$ ${moeda(rendaAtual())}</strong><small>Saque de R$ ${nominal} na época</small></div>
    <div class="faixa-renda fixa"><span>Mesmo saque, sem correção</span><strong>R$ ${real}</strong><small>Saque de R$ ${saqueRenda(1)} na época</small></div>
    <p class="efeito">${efeito}</p>`;
}
const atalhosReais=[
  ['TreePalm','Quero trabalhar por escolha','Veja como financiar 45 anos de renda.','roteiroReal'],
  ['Plane','Quero fazer aquela viagem','Veja se o dinheiro ainda paga o mesmo pacote.','viagemReal'],
  ['BriefcaseBusiness','Quero tirar um tempo para mim','Por quantos meses a reserva pagaria suas contas?','reservaReal'],
  ['ChartNoAxesCombined','Quero entender a alta dos preços','Confira o histórico e o que pode mudar no seu plano.','inflacao']
];
// Seção, título, introdução, pares de evidências, próxima ação e alternativa.
function textosRenda(serie,modo){
 const quantia=(mes,col=1)=>moeda(serie?serie[mes-1][col]/100:0);
 const regra=modo===fixo?'A parcela fica fixa, por isso você começa guardando mais.':modo===mensal?'O valor muda todo mês para acompanhar os preços.':'O valor sobe 5% a cada 12 depósitos, a partir do 13º.';
 return {
  roteiroReal:['Renda · 1 de 6','Quanto custa viver no seu ritmo?',
    `Imagine ter 40 anos e querer trabalhar só se quiser a partir dos 60. Se a vida que escolheu custa R$ ${rendaTexto()} por mês hoje, o plano precisa manter esse poder de compra até os 105, no exemplo.`,
    [[`R$ ${rendaTexto()} de hoje`,'Essa é a renda mensal que queremos preservar. O valor do saque vai mudar com os preços.'],
     ['O plano deste exemplo','20 anos de depósitos e 45 anos de renda. A idade de 105 é uma hipótese para testar uma vida longa.'],
     ['Como ler os números','Inflação e retorno líquido de 5% ao ano, uniformes. Saldo inicial zero. Entradas e saídas no fim do mês. Sem desconto adicional.']],
    ['Ver quanto guardar','acumularReal'],['Entender o prazo','longevidade']],
  acumularReal:['Renda · 2 de 6','O que guardar nos próximos 20 anos?',
    `Para manter a renda de R$ ${rendaTexto()} em dinheiro de hoje, o primeiro depósito seria de R$ ${quantia(1,0)}. ${regra}`,
    [[`240 depósitos para 540 retiradas`,'Se o reajuste mudar, o valor inicial também muda para financiar a mesma renda.'],
     [`R$ ${quantia(13,0)} no mês 13`,`No último depósito, aos 60, seriam R$ ${quantia(240,0)}.`],
     ['O que muda com a inflação?', 'Compare com um depósito fixo menor para entender por que a renda pode acabar antes.']],
    ['Chegar à aposentadoria','viradaReal'],['Ver outro depósito fixo','aporteFixo']],
  aporteFixo:['Aportes · comparação',`E se o depósito ficar congelado?`,
    `Em outro cenário, são 240 depósitos de R$ ${cheio(aporteReal())}, sem reajuste, com o mesmo retorno de 5% ao ano.`,
    [['O 345º saque já não cabe',`O depósito fixo forma R$ ${moeda(fixoReal())} em dinheiro de hoje. Depois de 344 saques de R$ ${rendaTexto()}, restam só R$ ${moeda(fixoReal()-344*rendaAtual())} nessa mesma base.`],
     ['Por que a renda acaba antes?',`Aos 60, os R$ ${cheio(aporteReal())} do último depósito compram o equivalente a R$ ${moeda(aporteReal()/fatorRenda(240))} de hoje. A parcela perdeu força enquanto o custo de vida subia.`],
     ['O que você pode rever','Compare o esforço de corrigir os depósitos, fazer reforços ou adiar a saída. Nenhuma dessas mudanças é automática.']],
    ['Rever os depósitos','aportes'],['Voltar ao meu exemplo','acumularReal']],
  viradaReal:['Renda · 3 de 6','Chegou aos 60. E agora?',
    'O último depósito entra na reserva. Os aportes terminam, o saldo continua investido e a primeira retirada vence no mês seguinte.',
    [[`R$ ${quantia(240)} acumulados`,`Equivalem a R$ ${quantia(240,8)} de hoje, o suficiente para 540 retiradas no cenário adotado.`],
     [`R$ ${saqueRenda(0)} na data da aposentadoria`,'É o custo das contas nesse dia. Ainda não saiu dinheiro da reserva.'],
     [`R$ ${saqueRenda(1)} no mês seguinte`,'O primeiro saque já inclui mais um mês de inflação.']],
    ['Acompanhar as retiradas','saquesReais'],['Rever os 20 anos','acumularReal']],
  saquesReais:['Renda · 4 de 6','O que cada saque paga?',
    `A inflação continua depois dos 60. A tabela acompanha a mesma cesta de R$ ${rendaTexto()} desde o primeiro saque até o fim do plano.`,
    [['Por que o saldo pode enganar?','Mesmo com retiradas, o extrato pode subir em reais enquanto diminui o número de meses que a reserva ainda financia.']],
    ['Conferir quanto ainda resta','saldoReal'],['Comparar com saque congelado','porque']],
  saldoReal:['Renda · 5 de 6','O saldo aumentou. A renda dura mais?',
    'Aos 80, o extrato mostra mais dinheiro que aos 60. Só que os preços também subiram e você já usou 20 anos da reserva.',
    [[`R$ ${quantia(480)} no extrato aos 80`,`Em poder de compra da simulação, restam R$ ${quantia(480,8)}. São mais 300 saques, ou 25 anos de renda.`],
     ['Aos 100, faltam cinco anos',`Restam R$ ${quantia(720,8)} em dinheiro de hoje para as 60 retiradas finais.`],
     ['Com retornos irregulares','Uma queda logo nos primeiros resgates pode esgotar o saldo antes da hora. Confira essa hipótese separadamente.']],
    ['Ver o último saque','ultimoReal'],['Testar outra sequência','sequencia']],
  ultimoReal:['Renda · 6 de 6','A última retirada paga as mesmas contas.',
    `Neste exemplo, aos 105 anos, o saque de R$ ${saqueRenda(540)} equivale aos R$ ${rendaTexto()} escolhidos aos 40. Depois dele, restam R$ ${quantia(780)} na reserva.`,
    [['540 de 540 saques previstos','Primeiro, intermediários e último mantêm a mesma cesta nas condições do exemplo.'],
     ['E se a vida for mais longa?','O plano não cobre o mês 541. Rever o prazo, a renda e os aportes ajuda a avaliar esse risco. A idade final não é garantia.']],
    ['Escolher minha pergunta','escolha'],['Examinar a margem','longevidade']],
};}
const jornadas={...textosRenda(),
  viagemReal:['Sonho · 1 de 3','A viagem de R$ 6 mil ainda vai caber?',
    'Hoje o pacote custa R$ 6 mil. Com alta estimada de 5%, precisamos de R$ 6.300 em um ano. A viagem é a mesma.',
    [['R$ 525 por mês','Com 12 depósitos, sem saldo inicial, juros ou impostos, a reserva chega ao preço projetado.'],
     ['Cobertura projetada de 100%','O preço da passagem e do hotel pode variar mais que o índice geral. Só um orçamento comparável confirma o custo.']],
    ['Conferir a cotação no embarque','cotacaoMeta'],['Ver parcelas sazonais','sazonal']],
  cotacaoMeta:['Sonho · 2 de 3','O pacote ficou mais caro.',
    'No dia da compra, uma nova cotação para as mesmas datas, destino, hospedagem e taxas chegou a R$ 6.600. A reserva é de R$ 6.300.',
    [['Ainda faltam R$ 300','A reserva cobre 95,45% do preço cotado. O plano atingiu a projeção, mas o dinheiro ainda não paga a viagem.'],
     ['Comparação ilustrativa','O orçamento é fictício. Na falta de um preço comparável, a cobertura continua sendo uma estimativa.']],
    ['Rever o plano','reverMeta'],['Sem cotação comparável','semPrecoMeta']],
  semPrecoMeta:['Preço do sonho','Ainda não dá para confirmar a compra.',
    'A oferta encontrada exclui a bagagem do pacote original. Compare o mesmo serviço, nas mesmas datas e com todas as despesas.',
    [['R$ 6.300 de reserva','Cobre 100% da estimativa inicial. O custo efetivo segue em aberto.'],
     ['Quando o novo orçamento chegar','Confira moeda, taxas, data e itens incluídos antes de atualizar a diferença.']],
    ['Ver uma cotação comparável','cotacaoMeta'],['Rever o preço inicial','viagemReal']],
  reverMeta:['Sonho · 3 de 3','Como fechar a diferença?',
    'A conta original fica preservada. Com o novo preço de R$ 6.600, compare as alternativas antes de decidir.',
    [['Manter a data','Um reforço de R$ 300 cobriria o pacote enquanto a cotação estiver válida.'],
     ['Adiar a viagem','Com outro depósito de R$ 525, a reserva chegaria a R$ 6.825. Confira a nova cotação antes de reservar.'],
     ['Para o próximo plano','Se o preço de R$ 6.600 fosse conhecido no início, seriam R$ 550 por mês durante o ano.']],
    ['Escolher outra meta','mapa'],['Rever a projeção original','viagemReal']],
  reservaReal:['Projeto · reserva','Por quantos meses as contas estão cobertas?',
    'Com despesas de R$ 2 mil ao mês, R$ 12 mil pagam seis meses hoje. Se a reserva ficar parada e os preços subirem 5% em um ano, o que muda?',
    [['5,71 meses de despesas','O custo mensal sobe para R$ 2.100. A reserva sem rendimento já não cobre os seis meses inteiros.'],
     ['R$ 600 para recompor a reserva','Na nova data, manter seis meses de cobertura exige R$ 12.600. Exemplo sem novos aportes ou impostos.']],
    ['Planejar uma reserva','projeto'],['Ver a origem dos preços','inflacao']]
};
function registrarJornadas(){
  for(const [id,[grupo,titulo,sub,,acao,outra]] of Object.entries(jornadas))
    pagina(id,grupo,titulo,sub,[],acao,outra);
  for(const [id,indice] of Object.entries({aposentar:0,sonho:1,projeto:2,poder:0,custo:1,calendario:0,aportes:0,guia:0}))
    TELAS[id][3].unshift(atalhosReais[indice]);
  TELAS.aportes[3].push(destino('Depósito sem correção','O que muda na última parcela?','aporteFixo','PiggyBank'));
  TELAS.escolha[3].push(destino('Por que considerar a inflação?','Compare o que sua renda compra em cada idade.','porque','Eye'));
  TELAS.renda[3].push(atalhosReais[0]);
  TELAS.saldoReal[3].push(destino('Conferir as premissas','Rever o plano desde os 40 anos.','roteiroReal','BookOpen'));
  TELAS.site[3].unshift(destino('Por que usar o Livra.me?','Veja o que cada saque compra.','porque','Eye'));
}
const graficosReais={
  aporteFixo:['Retiradas completas em poder de compra de hoje',[
    ['Depósito fixo',344,'344 meses'],['Depósito corrigido',540,'540 meses']]],
  saldoReal:['Meses de renda ainda disponíveis',[
    ['Aos 60 anos',540,'540 meses'],['Aos 80 anos',300,'300 meses'],['Aos 100 anos',60,'60 meses'],['Aos 105 anos',0,'0 meses']]]
};
function barrasReais(k){
  if(!Object.hasOwn(graficosReais,k))return '';
  const [titulo,dados]=graficosReais[k];
  return '<div class="linha leitura"><b>'+titulo+'</b><table><caption class="leitor">'+titulo+'</caption><tbody>'+
    dados.map(([quando,n,valor])=>`<tr><th scope="row">${quando}</th><td>${valor}</td></tr>
    <tr aria-hidden="true"><td colspan="2"><meter min="0" max="540" value="${n}"></meter></td></tr>`).join('')+
    '</tbody></table></div>';
}
function painelDaJornada(k){
  if(!Object.hasOwn(jornadas,k))return '';
  const tabela=k==='saquesReais'?tabelaSaques([1,12,120,240,480,540]):'';
  const [primeira,...demais]=jornadas[k][3];
  return barrasReais(k)+tabela+'<div class="prova marco"><b>'+primeira[0]+'</b><p>'+primeira[1]+'</p></div>'+demais.map(([a,b])=>linha(a,b)).join('');
}
