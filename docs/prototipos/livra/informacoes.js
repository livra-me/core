/* FT-009 · informações editoriais e navegação de leitura do protótipo. */
const paginasDeTexto=new Set(['login','creditos','preferencias','limite','offline','cotacao',
  'semcotacao','prova','termos','direitos','licenca','franquia','acesso','assinatura','verificar','excecoes']);
const paginasDeLeitura=new Set(['sobre','creditos','termos','privacidade','licenca','avisos','glossario',
  'fontes','precos','cotacao','porque','custos','historico','ajuda']);
const titulosDeLeitura={
  privacidade:'Política de privacidade',perfil:'Ver perfil',franquia:'Entender a franquia',
  prova:'Regras de compartilhamento',licenca:'Licenças',assinatura:'Consulta de assinatura',
  sobre:'Sobre o projeto',offline:'Acesso sem internet',limite:'Limites de uso',
  verificar:'Verificação da postagem',desafio:'Exemplo de publicação',semcotacao:'Exemplo sem cotação',
  escolha:'Escolher um cálculo',recuperar:'Recuperar acesso',armazenamento:'Gerenciar dados locais'
};
function textoInformativo(k,itens,acoes){
  const links=new Set();
  const exemplos=['assinatura','verificar','excecoes'].includes(k);
  const leitura=itens.map(([,nome,sub,id])=>{
    if(!exemplos&&!acoes.includes(id))links.add(id);
    return `<div class="informe"><strong>${nome}</strong><p>${sub}</p>${exemplos?referencia(id,'Ver exemplo<span class="leitor"> — '+nome+'</span>',sub):''}</div>`;
  }).join('');
  return leitura+(links.size?'<div class="links-leitura">'+[...links].map(id=>referencia(id,titulosDeLeitura[id]||TELAS[id][1])).join('')+'</div>':'');
}
function referencia(id,rotulo,descricao){
  const dicaLocal=descricao||TELAS[id][2]||rotulo;
  return `<a class="referencia" href="#${id}" data-ir="${id}" data-dica="${dicaLocal}">${rotulo}</a>`;
}
function atalho(id,rotulo,descricao){
  return `<a class="porque" href="#${id}" data-ir="${id}" data-dica="${descricao||ajuda[id]||TELAS[id][2]}">${rotulo}${icone('ArrowRight')}</a>`;
}
function inicioDeLeitura(k){
  const [secao,titulo,descricao]=TELAS[k];
  return `<span class="chamada">${secao}</span><h1 tabindex="-1">${titulo}</h1><p class="intro">${descricao}</p>`;
}
function transparencia(k){
  const arquivo=k==='historico';
  const texto=arquivo?`
    <h2>Períodos de referência</h2>
    <p>O servidor era estimado em R$ 74,99 por mês. Para chegar à despesa anual, o orçamento multiplicava a mensalidade por doze. Os registros dos domínios tinham preços anuais.</p>
    <h2>Margem e serviços de terceiros</h2>
    <p>A previsão reservava 20% do total para imprevistos e 10% para terceiros. Por isso, dividia o subtotal por 0,70. Esses percentuais eram hipóteses do orçamento de 2020.</p>
    <h2>Limites do registro</h2>
    <p>Um dos preços de domínio está registrado de forma ambígua. Sem os documentos da época, não é possível confirmar o total. A infraestrutura e os preços também podem ter mudado desde então.</p>`:`
    <h2>Despesas atuais</h2>
    <p>Ainda não há comprovantes suficientes para informar o custo mensal ou anual do serviço. O total permanece em aberto.</p>
    <table><caption>Estimativas de 2020</caption>
      <thead role="rowgroup"><tr role="row"><th role="columnheader" scope="col">Despesa</th><th role="columnheader" scope="col">Período</th><th role="columnheader" scope="col">Valor</th></tr></thead>
      <tbody role="rowgroup"><tr role="row"><th scope="row">Servidor virtual</th><td>Mensal</td><td>R$ 74,99</td></tr>
      <tr role="row"><th scope="row">Domínio livra.me</th><td>Anual</td><td>R$ 79,99</td></tr></tbody>
    </table>
    <p>Estas são duas referências do orçamento original. A estimativa também incluía outros domínios, uma margem para imprevistos e serviços de terceiros. Os valores não comprovam pagamentos nem representam a despesa atual.</p>`;
  return `<article class="relatorio">${inicioDeLeitura(k)}${texto}
    <footer><p><strong>Fontes</strong> · Página “Conheça nossos custos” e lista de domínios do Livra.me, edição de 2020.</p>
    ${arquivo?referencia('custos','Custos de manutenção'):referencia('historico','Como a estimativa de 2020 foi feita')}</footer>
    </article>`;
}
const ofertas=[
  ['Gratuito','R$ 0','Sem cobrança',''],
  ['Mensal',precoIlustrativo(comercial.mensalUSD),'por mês','USD '+comercial.mensalUSD+' / mês'],
  ['Anual',precoIlustrativo(comercial.anualUSD),'por ano','USD '+comercial.anualUSD+' / ano']
];
const beneficios=[
  ['Cálculos sem compartilhar','3 por hora e 7 em 24 h','Ilimitados','Ilimitados'],
  ['Uso ilimitado sem publicação','Não','Sim','Sim'],
  ['Bônus de 10 dias','Indisponível','Dispensado','Dispensado'],
  ['Simulações de metas e renda','Sim','Sim','Sim'],
  ['Projeção do poder de compra','Sim','Sim','Sim'],
  ['Comparação de cenários','Sim','Sim','Sim'],
  ['Sem anúncios','Sim','Sim','Sim'],
  ['Login com Google','Obrigatório','Obrigatório','Obrigatório']
];
function linkContratacao(){
  const url=destinoContratacao();
  if(!url)return '<p class="fonte">O endereço de contratação está indisponível. Você pode continuar no plano gratuito.</p>';
  const link=document.createElement('a');
  link.className='principal';
  link.href=url.href;
  link.target='_blank';
  link.rel='noopener noreferrer';
  link.referrerPolicy='no-referrer';
  link.dataset.dica='Escolha o plano no site externo. Este link não inicia uma cobrança.';
  link.setAttribute('aria-describedby','destino-contratacao');
  link.innerHTML='Ir para contratação <span aria-hidden="true">↗</span>';
  return '<section class="contratacao"><div><h2>Quer calcular sem limites?</h2>'+
    '<p id="destino-contratacao">A contratação mensal ou anual será feita em <strong>'+url.host+
    '</strong>. O site está em preparação e abre em nova aba.</p></div>'+link.outerHTML+'</section>';
}
function tabelaPlanos(){
  const v=vantagemAnual();
  const destaque=v?'<aside class="vantagem"><strong>'+v.reais+' por mês no anual</strong> <b>'+v.economia+'% de economia</b>'+
    '<p>Pagamento anual único. Equivale a USD '+v.usd+'/mês, comparado com 12 mensalidades de USD '+comercial.mensalUSD+'. Câmbio ilustrativo.</p></aside>':'';
  const colunas=ofertas.map(([nome,valor,periodo,base],i)=>`<th role="columnheader" scope="col" id="plano${i}">
    <span>${nome}</span><strong>${valor}</strong><small>${periodo}</small><small>${base}</small></th>`).join('');
  const linhas=beneficios.map(([nome,...opcoes],i)=>`<tr role="row"><th role="rowheader" id="recurso${i}" scope="row">${nome}</th>
    ${opcoes.map((valor,j)=>`<td role="cell" headers="recurso${i} plano${j}">${valor==='Sim'||valor==='Não'?'<span class="'+(valor==='Sim'?'incluido':'ausente')+'"><span aria-hidden="true">'+(valor==='Sim'?'✓':'×')+'</span> '+valor+'</span>':valor}</td>`).join('')}</tr>`).join('');
  return `<section class="ofertas">${inicioDeLeitura('precos')}
    ${destaque}
    <table role="table" class="matriz" aria-describedby="referenciaPTAX"><caption class="leitor">Preços e benefícios por plano</caption>
      <thead role="rowgroup"><tr role="row"><th role="columnheader" scope="col">O que está incluído</th>${colunas}</tr></thead><tbody role="rowgroup">${linhas}</tbody>
    </table>
    <p class="fonte" id="referenciaPTAX">Preços ilustrativos. PTAX de venda fictícia de R$ ${taxaIlustrativa} por USD, fechamento simulado de 02/06/2026. O preço em reais varia com o fechamento do Banco Central do último dia útil anterior. ${referencia('cotacao','Entenda o câmbio')}</p>
    ${linkContratacao()}
    <div class="condicoes">
      <section><h2>No gratuito</h2><p>Os limites da última hora e das últimas 24 horas valem ao mesmo tempo. Aguarde a renovação da cota. Nenhuma rede está habilitada para o bônus de dez dias.</p>${referencia('prova','Como funciona a comprovação')}</section>
      <section><h2>Na assinatura</h2><p>O uso ilimitado vale durante a vigência confirmada online a cada cálculo. Login não comprova pagamento.</p>${referencia('retornoPlano','Voltei do portal de assinatura')}${referencia('assinatura','Como consultar a assinatura')}</section>
    </div>
    <footer>${referencia('porque','Por que usar o Livra.me?')}${referencia('custos','Transparência e custos de manutenção')}</footer>
  </section>`;
}
