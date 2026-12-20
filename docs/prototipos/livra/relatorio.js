/* Livra.me · FT-009 · X9 e C8–9 · github.com/livra-me/core
 * Exportação vetorial local dos quadros do estudo, sem serviço externo.
 * Sem licença global declarada na raiz.
 */
const dinheiroPDF=n=>moeda(n/100);
const nomesPDF={meta:'Depósito para a meta',viagem:'Viagem',prazo:'Prazo para viajar',saldo:'Reserva acumulada',
  capital:'Capital para a renda',aporte:'Depósito para a renda',tempo:'Prazo até a aposentadoria',
  renda:'Renda mensal disponível',duracao:'Duração da renda',roteiroReal:'Dos 40 aos 105 anos'};
const regrasPDF=()=>({[anual]:'Anual pela inflação',[fixo]:'Sem reajuste',[mensal]:'Correção mensal'});
function ajudaExtrato(tipo){
  return tipo==='anual'?'Uma linha por ano civil. O gráfico mantém todos os meses.':'Uma linha por mês para conferir cada lançamento. O gráfico também é mensal.';
}
function painelPDF(k){
  const longo=['acumularReal','saquesReais','ultimoReal','viradaReal','saldoReal'].includes(k);
  if(!longo&&!['resultado','detalhes','series'].includes(k))return '';
  const id=longo?'roteiroReal':plano;
  if(!Object.hasOwn(nomesPDF,id))return '';
  const dados=mesesIlustrados[id];
  const opcao=longo?'<div class="controle"><label for="correcaoPDF">Reajuste dos depósitos</label>'+
    '<select id="correcaoPDF" data-dica="Recalcule o depósito inicial para manter a renda dos 45 anos.">'+
    Object.entries(regrasPDF()).map(([v,n])=>'<option '+(v===modoDeposito()?'selected ':'')+'value="'+v+'">'+n+'</option>').join('')+
    '</select><small>A primeira parcela muda com a escolha. A base dos saques é reajustada a cada ano. Entre aniversários, cada saque acompanha os preços do mês.</small></div>':'';
  const aviso=longo&&dadosDemo.regraAporte==='Reajuste anual próprio'?
    '<p>A taxa própria permanece no rascunho. O exemplo abaixo usa a inflação anual.</p>':'';
  const tipo=dadosDemo.periodicidadePDF||'mensal';
  const formato='<div class="controle"><label for="periodicidadePDF">Extrato do relatório</label>'+
    '<select id="periodicidadePDF" aria-describedby="ajudaExtrato" data-dica="Escolha o nível de detalhe do PDF sem alterar o cálculo.">'+
    '<option value="mensal">Mensal detalhado</option><option value="anual"'+(tipo==='anual'?' selected':'')+'>Anual sintético</option></select>'+
    '<small id="ajudaExtrato" aria-live="polite">'+ajudaExtrato(tipo)+'</small></div>';
  return '<section class="linha exportar"><b>Relatório financeiro · A4</b>'+aviso+opcao+
    '<p>'+nomesPDF[id]+' · '+dados.length+' meses. '+(longo?'Primeiro depósito de R$ '+dinheiroPDF(dados[0][0])+'. ':'Exemplo exibido, sem as edições do rascunho. ')+
    'Saldo final de R$ '+dinheiroPDF(dados.at(-1)[1])+'.</p>'+formato+
    botao('baixarPDF','Baixar extrato e gráfico em PDF','alternativa','','Salve o relatório completo deste exemplo no seu aparelho.').replace('<button ','<button data-cenario="'+id+'" ')+
    '<p role="status"></p></section>';
}
document.getElementById('quadro').addEventListener('change',e=>{
  if(e.target.id==='periodicidadePDF'){
    dadosDemo.periodicidadePDF=e.target.value;
    document.getElementById('ajudaExtrato').textContent=ajudaExtrato(e.target.value);
    e.target.closest('.exportar').querySelector('[role=status]').textContent='';
    return;
  }
  if(e.target.id!=='correcaoPDF')return;
  const y=scrollY;
  dadosDemo.regraAporte=e.target.value;
  montarExemplos();
  mostrar();
  document.getElementById('correcaoPDF').focus({preventScroll:true});
  scrollTo(0,y);
  estado.textContent='Exemplo atualizado. Primeiro depósito de R$ '+dinheiroPDF(mesesIlustrados.roteiroReal[0][0])+'.';
});
async function baixarPDF(n){
  const status=n.closest('.exportar').querySelector('[role=status]');
  const seletores=n.closest('.exportar').querySelectorAll('select');
  seletores.forEach(c=>c.disabled=true);
  n.disabled=true;
  status.textContent='Conferindo lançamentos…';
  try{
    await carregarModulo('pdf');
    if(!n.isConnected)return;
    const doc=extratoPDF(n.dataset.cenario),tipo=n.closest('.exportar').querySelector('#periodicidadePDF').value;
    const url=URL.createObjectURL(new Blob([gerarPDF(doc,tipo)],{type:'application/pdf'}));
    const a=document.createElement('a');
    a.href=url;
    a.download='livra-me-'+doc.id+'-'+doc.base.replace('/','-')+'-extrato-'+tipo+(doc.longo?'-aporte-'+doc.modo:'')+'.pdf';
    document.body.append(a);
    try{a.click()}finally{a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000)}
    status.textContent='PDF preparado. Se o navegador abrir uma prévia, escolha Salvar ou Imprimir em A4.';
  }catch{
    status.textContent='Não foi possível gerar o PDF completo. Confira a conexão e tente de novo.';
  }finally{n.disabled=false;seletores.forEach(c=>c.disabled=false)}
}
