/* Exemplos editoriais fixos. Nenhum motor financeiro é acionado. */
const campos = {
  meta:['Target','Meta em reais de hoje','Quanto custa hoje o que você quer comprar.'],
  reserva:['Wallet','Reserva inicial','Quanto já está guardado hoje.'],
  prazo:['CalendarDays','Tempo para guardar','Meses de depósitos antes de usar a reserva.'],
  deposito:['PiggyBank','Depósito mensal','Quanto guardar no fim de cada mês.'],
  taxa:['ChartNoAxesCombined','Rendimento ao mês','Percentual hipotético, sem garantia de retorno.'],
  renda:['TreePalm','Renda mensal','O que cada retirada deve comprar em dinheiro de hoje.'],
  duracao:['Clock','Duração da renda','Por quantos meses quer receber essa renda.']
};
const planos = {
  meta:['Quanto guardar por mês?', {meta:'R$ 1.000',reserva:'R$ 0',prazo:'12 meses',taxa:'1%'},
    'R$ 78,85 por mês','Você chega a R$ 1.000,02. Com um centavo a menos por mês, faltariam R$ 0,11.',
    ['12 depósitos de R$ 78,85','R$ 946,20 guardados.'],['Rendimento bruto','R$ 53,82 no período. No extrato, R$ 53,81 em juros e R$ 0,01 de ajuste de centavos.']],
  viagem:['Quanto guardar para viajar?',{meta:'R$ 6.000',prazo:'12 meses'},
    'R$ 500 por mês','Em um ano, você tem os R$ 6 mil da viagem. Se R$ 500 apertar, compare com uma parcela de R$ 400.',
    ['12 depósitos de R$ 500','R$ 6.000 para viajar.'],['Com R$ 400 por mês','Você viaja três meses depois.']],
  prazo:['Quando alcanço a meta?',{meta:'R$ 6.000',deposito:'R$ 400'},
    'Em 15 meses','Com R$ 400 por mês, a reserva alcança R$ 6 mil no 15º depósito.',
    ['No mês 14','R$ 5.600, ainda faltam R$ 400.'],['No mês 15','R$ 6.000, meta atingida.']],
  saldo:['Quanto vou acumular?',{deposito:'R$ 400',prazo:'12 meses'},
    'R$ 4.800','Ao fim de um ano, você terá o equivalente a 12 depósitos de R$ 400.',
    ['Primeiro semestre','Seis depósitos somam R$ 2.400.'],['Segundo semestre','Mais R$ 2.400 completam a reserva.']],
};
const opcoes = {};
const rascunhos = {};
let plano='meta', opcao='aporte', acesso=false, aguardandoEntrada=false;
const premissas = () => plano==='meta'
  ? 'Saldo inicial zero, 1% ao mês, sem reajuste, inflação ou imposto. Depósitos no fim do mês.'
  : 'Exemplo sem juros, inflação, reajuste ou imposto. Saldo inicial zero na acumulação e movimentos no fim de cada mês.';
const listaCampos=()=>Object.entries(planos[plano][1]).map(([id,valor])=>[...campos[id],valor]);
function rascunho(){ return rascunhos[plano] ??= listaCampos().map(c=>c[3]); }
function alterado(){ return listaCampos().some((c,i)=>c[3]!==rascunho()[i]); }
