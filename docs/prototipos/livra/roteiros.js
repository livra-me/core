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
    ['12 depósitos de R$ 78,85','R$ 946,20 guardados.'],['Rendimento bruto','R$ 53,82 em 12 meses.']],
  viagem:['Quanto guardar para viajar?',{meta:'R$ 6.000',prazo:'12 meses'},
    'R$ 500 por mês','Em um ano, você tem os R$ 6 mil da viagem. Se R$ 500 apertar, compare com uma parcela de R$ 400.',
    ['12 depósitos de R$ 500','R$ 6.000 para viajar.'],['Com R$ 400 por mês','Você viaja três meses depois.']],
  prazo:['Quando alcanço a meta?',{meta:'R$ 6.000',deposito:'R$ 400'},
    'Em 15 meses','Com R$ 400 por mês, a reserva alcança R$ 6 mil no 15º depósito.',
    ['No mês 14','R$ 5.600, ainda faltam R$ 400.'],['No mês 15','R$ 6.000, meta atingida.']],
  saldo:['Quanto vou acumular?',{deposito:'R$ 400',prazo:'12 meses'},
    'R$ 4.800','Ao fim de um ano, você terá o equivalente a 12 depósitos de R$ 400.',
    ['Primeiro semestre','Seis depósitos somam R$ 2.400.'],['Segundo semestre','Mais R$ 2.400 completam a reserva.']],
  capital:['Quanto preciso ter para viver de renda?',{renda:'R$ 3.000',duracao:'120 meses'},
    'R$ 360 mil','Esse patrimônio financia R$ 3 mil por mês durante dez anos.',
    ['Por ano','12 retiradas de R$ 3 mil totalizam R$ 36 mil.'],['Depois de 120 retiradas','A reserva chega a zero.']],
  aporte:['Quanto guardar para viver de renda?',{prazo:'240 meses',renda:'R$ 3.000',duracao:'120 meses'},
    'R$ 1.500 por mês','Para parar em 20 anos, faltam R$ 500 por mês além dos R$ 1 mil do plano inicial.',
    ['Durante 20 anos','240 depósitos de R$ 1.500 formam R$ 360 mil.'],['Durante os 10 anos seguintes','120 retiradas de R$ 3 mil usam a reserva.']],
  tempo:['Quando posso parar de trabalhar?',{deposito:'R$ 1.000',renda:'R$ 3.000',duracao:'120 meses'},
    'Em 30 anos','Com R$ 1 mil por mês, são dez anos a mais de depósitos para manter a renda desejada.',
    ['No mês 359','R$ 359 mil ainda não cobrem as 120 retiradas.'],['No mês 360','R$ 360 mil pagam R$ 3 mil por mês por 10 anos.']],
  renda:['Quanto posso retirar por mês?',{deposito:'R$ 1.000',prazo:'240 meses',duracao:'120 meses'},
    'R$ 2 mil por mês','Se guardar R$ 1 mil por mês por 20 anos, sua reserva paga R$ 2 mil por mês por dez anos.',
    ['Primeira fase','240 depósitos de R$ 1 mil somam R$ 240 mil.'],['Segunda fase','120 retiradas de R$ 2 mil usam toda a reserva.']],
  duracao:['Quanto tempo dura a renda?',{deposito:'R$ 1.000',prazo:'240 meses',renda:'R$ 3.000'},
    '6 anos e 8 meses','Com retiradas mensais de R$ 3 mil, os R$ 240 mil guardados duram 80 meses.',
    ['Acumulação','240 depósitos de R$ 1 mil.'],['Retiradas','O saldo zera no mês 80. A 81ª retirada não é financiável.']]
};
const opcoes = {
  aporte:['Guardar mais','R$ 1.500','por mês','Mantém os 20 anos e os R$ 3 mil de renda. Você precisa guardar mais R$ 500 por mês.','Planejar meus depósitos'],
  tempo:['Adiar a saída','30 anos','até parar','Mantém os R$ 1 mil de depósito e os R$ 3 mil de renda. A espera aumenta dez anos.','Planejar meu prazo'],
  renda:['Ajustar a renda','R$ 2 mil','por mês','Mantém os 20 anos e o depósito de R$ 1 mil. Você recebe R$ 1 mil a menos por mês.','Planejar minha renda']
};
const rascunhos = {};
let plano='meta', opcao='aporte', acesso=false, aguardandoEntrada=false;
const premissas = () => plano==='meta'
  ? 'Saldo inicial zero, 1% ao mês, sem reajuste, inflação ou imposto. Depósitos no fim do mês.'
  : 'Exemplo sem juros, inflação, reajuste ou imposto. Saldo inicial zero na acumulação e movimentos no fim de cada mês.';
const listaCampos=()=>Object.entries(planos[plano][1]).map(([id,valor])=>[...campos[id],valor]);
function rascunho(){ return rascunhos[plano] ??= listaCampos().map(c=>c[3]); }
function alterado(){ return listaCampos().some((c,i)=>c[3]!==rascunho()[i]); }
