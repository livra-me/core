/* Livra.me · FT-009 · X9 e C8–9 · github.com/livra-me/core
 * Exportação vetorial local dos quadros do estudo, sem serviço externo.
 * Sem licença global declarada na raiz.
 */
const dinheiroPDF=n=>moeda(n/100);
const nomesPDF={meta:'Depósito para a meta',viagem:'Viagem',prazo:'Prazo para viajar',saldo:'Reserva acumulada',
  capital:'Capital para a renda',aporte:'Depósito para a renda',tempo:'Prazo até a aposentadoria',
  renda:'Renda mensal disponível',duracao:'Duração da renda',roteiroReal:'Dos 40 aos 105 anos'};
const regrasPDF=()=>({[anual]:'Anual pela inflação',[fixo]:'Sem reajuste',[mensal]:'corrigidos mensalmente'});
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
function baixarPDF(n){
  const status=n.closest('.exportar').querySelector('[role=status]');
  n.disabled=true;
  status.textContent='Conferindo lançamentos…';
  try{
    const doc=extratoPDF(n.dataset.cenario),tipo=n.closest('.exportar').querySelector('#periodicidadePDF').value;
    const url=URL.createObjectURL(new Blob([gerarPDF(doc,tipo)],{type:'application/pdf'}));
    const a=document.createElement('a');
    a.href=url;
    a.download='livra-me-'+doc.id+'-'+doc.base.replace('/','-')+'-extrato-'+tipo+(doc.longo?'-aporte-'+doc.modo:'')+'.pdf';
    document.body.append(a);
    try{a.click()}finally{a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000)}
    status.textContent='PDF preparado. Se o navegador abrir uma prévia, escolha Salvar ou Imprimir em A4.';
  }catch{
    status.textContent='Não foi possível gerar o PDF completo. Reabra o exemplo e tente novamente.';
  }finally{n.disabled=false}
}
// Linha = mês civil, anterior, aporte, saque, correção incluída (informativa),
// juros, diferença de apresentação, saldo. Só as parcelas contabilizadas somam.
function extratoPDF(id){
  const longo=id==='roteiroReal',dados=mesesIlustrados[id];
  const base=longo?dataExemplo():referenciaExemplo(id);
  const [mes,ano]=base.split('/').map(Number);
  const inicial=id==='capital'?centavosUI(alvoInicial()):0;
  const modo=!longo?'guiado':modoDeposito()===fixo?'fixo':modoDeposito()===mensal?'mensal':'anual';
  const titulo=nomesPDF[id],primeira=dados.findIndex(d=>d[0]<0);
  const nm=primeira<0?dados.length:primeira,na=dados.length-nm;
  const total=[0,0,0,0,0];
  let anterior=inicial;
  const linhas=dados.map((d,i)=>{
    const [fluxo,saldo]=d,juros=d[longo?6:5],a=Math.max(0,fluxo),s=Math.max(0,-fluxo);
    const ajuste=saldo-anterior-fluxo-juros;
    const origem=!longo?Math.abs(fluxo):s?centavosUI(rendaAtual()):modo==='mensal'?centavosUI(aporteReal()):dados[0][0];
    const correcao=Math.abs(fluxo)-origem;
    const ordinal=ano*12+mes+i;
    const data=String(ordinal%12+1).padStart(2,'0')+'/'+Math.floor(ordinal/12);
    const linha=[data,anterior,a,s,correcao,juros,ajuste,saldo];
    if(!linha.slice(1).every(Number.isSafeInteger)||saldo<0||Math.abs(ajuste)>1||
       (i<nm?s:a)||!Number.isSafeInteger(ordinal))throw Error('Extrato divergente no mês '+(i+1));
    for(let j=0;j<total.length;j++)total[j]+=linha[j+2];
    anterior=saldo;
    return linha;
  });
  const [aportes,saques,,juros,ajustes]=total;
  const ultimo=dados.at(-1),col=longo?3:2;
  if(!ultimo||ultimo[col]!==inicial+aportes||ultimo[col+1]!==saques)throw Error('Movimentos divergentes');
  if(!titulo||!linhas.length||!total.every(Number.isSafeInteger)||inicial+aportes-saques+juros+ajustes!==anterior)throw Error('Totais divergentes');
  const meta=longo?'R$ '+rendaTexto()+' mensais em poder de compra de '+base:
    planos[id][0]+'   '+planos[id][2];
  return {id,titulo,meta,base,inicial,modo,nm,na,linhas,aportes,saques,juros,ajustes,final:anterior,longo};
}

// A projeção permanece mensal. Um ano civil pode conter depósitos e saques.
function consolidarAnos(d){
  const anos=[],somas=[0,0,0,0,0];
  let anterior=d.inicial,ordem=Number(d.base.slice(3))*12+Number(d.base.slice(0,2));
  for(const [data,inicio,a,s,c,j,ajuste,saldo] of d.linhas){
    const mes=data.slice(0,2),ano=data.slice(3);
    const valores=[a,s,c,j,ajuste];
    if(data!==String(ordem%12+1).padStart(2,'0')+'/'+Math.floor(ordem/12)||
       inicio!==anterior||inicio+a-s+j+ajuste!==saldo)throw Error('Mês fora de sequência');
    ordem++;
    if(anos.at(-1)?.ano!==ano)anos.push({ano,de:mes,abertura:inicio,totais:[0,0,0,0,0]});
    const linha=anos.at(-1);
    linha.ate=mes;
    linha.saldo=anterior=saldo;
    valores.forEach((v,i)=>{
      linha.totais[i]+=v;
      somas[i]+=v;
      if(!Number.isSafeInteger(linha.totais[i])||!Number.isSafeInteger(somas[i]))throw Error('Soma fora do limite');
    });
  }
  if(!anos.length||anterior!==d.final||somas[0]!==d.aportes||somas[1]!==d.saques||
     somas[3]!==d.juros||somas[4]!==d.ajustes)throw Error('Fechamento anual divergente');
  return anos.map(({ano,de,ate,abertura,totais,saldo})=>{
    const [a,s,,j,ajuste]=totais;
    if(abertura+a-s+j+ajuste!==saldo)throw Error('Saldo divergente em '+ano);
    return [ano+'  '+de+'-'+ate,abertura,...totais,saldo];
  });
}

// PDF 1.4, pontos a partir do canto superior esquerdo. Conteúdo limitado ao
// vocabulário do estudo, codificado em WinAnsi, com fontes padrão de impressão.
function gerarPDF(d,tipo='mensal'){
  const largura=595.28,altura=841.89,porFolha=52;
  const anos=tipo==='anual'?consolidarAnos(d):null;
  const naCapa=14,curto=d.linhas.length<=15;
  const corpo=8.8,fins=[84,128,172,198,255];
  const larguraNumero=t=>[...t].reduce((a,c)=>a+('.,'.includes(c)?.278:c==='-'?.333:c==='+'?.584:.556),0);
  const celulas=([,,a,s,c,j,dif,saldo])=>[(a?'+':'')+dinheiroPDF(a-s),...[c,j,dif,saldo].map(dinheiroPDF)];
  // Se os dígitos excederem a largura útil, conservar a tabela de página inteira.
  const dupla=!anos&&d.na>0&&d.linhas.length>porFolha&&d.linhas.every(linha=>
    celulas(linha).every((v,i)=>larguraNumero(v)*corpo<=fins[i]-(i?fins[i-1]:35)-4));
  const folhas=anos?1+Math.ceil(Math.max(0,anos.length-naCapa)/porFolha):curto?1:1+Math.ceil(d.linhas.length/(dupla?112:porFolha));
  const paginas=[],num=dinheiroPDF,brl=x=>'R$ '+num(x);
  const mar='0.055 0.157 0.278',azul='0.105 0.275 0.655',
    leve='0.943 0.966 0.992',cinza='0.265 0.328 0.400',areia='0.67451 0.62745 0.59608',branco='1 1 1';
  let comandos='';
  const f=v=>v.toFixed(2);
  const texto=(x,y,t,tam=10,fonte=1,cor=mar,limite=528)=>{
    const valor=String(t);
    if(/[^\x20-\x7e\xa0-\xff]/.test(valor))throw Error('Caractere ausente');
    const seguro=valor.replace(/[\\()]/g,'\\$&');
    const espaco=fonte===3?.6:0.54;
    const tamanho=Math.min(tam,limite/(valor.length*espaco));
    if(tamanho<7)throw Error('Texto sem espaço');
    comandos+='BT /F'+fonte+' '+f(tamanho)+' Tf '+cor+' rg '+f(x)+' '+f(altura-y)+' Td ('+seguro+') Tj ET\n';
  };
  const direita=(x,y,t,tam=9,cor=mar,max=178)=>{
    if(/^[+0-9.,-]+$/.test(t)){
      const em=larguraNumero(t);
      const sz=Math.min(tam,max/em);
      texto(x-em*sz,y,t,sz,1,cor);
    }else{
      const sz=Math.min(tam,max/(.6*t.length));
      texto(x-.6*sz*t.length,y,t,sz,3,cor,max);
    }
  };
  const rect=(x,y,w,h,cor)=>{comandos+=cor+' rg '+[x,altura-y-h,w,h].map(f).join(' ')+' re f\n'};
  const topo=(p)=>{
    rect(32,28,83,29,mar);
    comandos+='q '+areia+' rg 68.4 0 0 24.3 39 787.24 cm /Marca Do Q\n';
    texto(124,46,'PLANEJAMENTO FINANCEIRO',8,2,cinza);
    direita(563,46,(anos?'EXTRATO ANUAL':'EXEMPLO')+'   /   '+d.base+'   /   R$',9);
    rect(32,61,531,1,areia);
    rect(32,790,531,.7,areia);
    texto(32,806,d.titulo+'   /   '+(anos&&d.longo?'Reajuste '+(d.modo==='fixo'?'desligado':d.modo):d.modo)+'   /   Simulação ilustrativa',8.5,1,cinza,390);
    direita(563,806,'Página '+p+' de '+folhas,9);
  };
  const terminar=()=>{paginas.push(comandos);comandos=''};
  topo(1);
  texto(32,100,d.titulo,24,2);
  texto(32,123,d.meta,12,1,azul);
  const taxa=d.longo?'5% ao ano, líquido':d.id==='meta'?'1% ao mês, bruto':'0% ao mês, bruto';
  const regra={fixo:'fixos',anual:'com reajuste anual desde o mês 13',mensal:'corrigidos mensalmente',guiado:'com reajuste anual de 0%'}[d.modo];
  const dados=[['PRAZO',d.nm+' depósitos  /  '+d.na+' saques'],['RETORNO',taxa],['INFLAÇÃO',d.longo?'5% ao ano':'0% ao ano'],
    ['CAPITAL INICIAL',brl(d.inicial)],['PRIMEIRO DEPÓSITO',d.nm?brl(d.linhas[0][2]):'Sem depósitos'],['PRIMEIRO SAQUE',d.na?brl(d.linhas[d.nm][3]):'Sem retiradas']];
  rect(32,143,531,99,leve);
  dados.forEach(([nome,valor],i)=>{
    const x=44+(i%3)*176,y=163+45*Math.floor(i/3);
    texto(x,y,nome,8,2,cinza);
    texto(x,y+17,valor,11,2,mar,155);
  });
  texto(32,270,'Evolução do saldo nominal',15,2);
  direita(563,269,'R$   /   fim de cada mês',9,cinza);
  const saldos=[d.inicial,...d.linhas.map(l=>l[7])];
  const pico=Math.max(...saldos,1),n=saldos.length-1;
  const x=i=>133+422*i/n,y=v=>433-136*v/pico;
  if(d.na)rect(x(d.nm),297,555-x(d.nm),136,'0.989 0.952 0.958');
  for(let j=0;j<=4;j++){
    const nivel=Math.round(pico*j/4);
    rect(133,y(nivel),422,.55,'0.754 0.802 0.854');
    direita(124,y(nivel)+3,num(nivel),9,cinza,92);
  }
  if(d.nm&&d.na)rect(x(d.nm)-.45,297,.9,136,cinza);
  comandos+=azul+' RG 1.65 w 1 j\n'+saldos.map((v,i)=>f(x(i))+' '+f(altura-y(v))+(i?' l':' m')).join('\n')+'\nS\n';
  for(const i of new Set([0,d.nm,n]))rect(x(i)-2.3,y(saldos[i])-2.3,4.6,4.6,mar);
  texto(133,450,d.base,9,1,cinza);
  if(d.na&&d.nm)texto(x(d.nm)-17,450,d.linhas[d.nm-1][0],9,2,mar);
  direita(555,450,d.linhas.at(-1)[0],9,cinza);
  texto(32,475,d.na?(d.nm?'Último depósito em '+d.linhas[d.nm-1][0]+'   /   '+brl(saldos[d.nm])+'      ·      ':'')+'Saques de '+d.linhas[d.nm][0]+' a '+d.linhas.at(-1)[0]:
    'Acumulação até '+d.linhas.at(-1)[0]+'   /   '+(d.id==='saldo'?'Sem meta mínima.':'Meta de '+(d.id==='meta'?'R$ 1.000,00':'R$ 6.000,00')+'.'),10,2);
  if(curto||anos){
    rect(32,486,531,42,mar);
    const resumo=[['Depósitos',d.aportes],['Saques',d.saques],['Juros',d.juros],['Ajustes',d.ajustes],['Saldo final',d.final]];
    resumo.forEach(([nome,v],i)=>{
      texto(43+105*i,502,nome,8,2,branco);
      texto(43+105*i,518,brl(v),10,2,branco,96);
    });
  }else{
  texto(32,511,'Fechamento do plano',15,2);
  [['Capital inicial',d.inicial],['(+) Depósitos',d.aportes],['(-) Retiradas',d.saques],['(+) Rendimentos',d.juros],['(+) Ajustes de centavos',d.ajustes]].forEach(([t,v],i)=>{
    texto(34,534+i*19,t);
    direita(338,534+i*19,num(v),10);
  });
  rect(357,520,206,99,mar);
  texto(371,541,'SALDO FINAL',9,2,branco);
  direita(549,570,brl(d.final),15,branco,179);
  texto(371,601,'Após '+n+' meses',9,1,branco);
  texto(32,650,'Como ler o extrato',14,2);
  const notas=[
    'Movimentos no fim do mês. O retorno incide sobre o saldo anterior. Sem imposto adicional.',
    d.nm?'Depósitos '+regra+'. '+(d.longo?'O plano prevê 540 retiradas.':'A inflação não altera a parcela.'):'Os saques começam com o capital indicado. Não há novos depósitos.',
    d.na?'Saques - base reajustada a cada 12 meses, com inflação até cada vencimento, uma só vez.':'O saldo final representa a reserva antes da compra. O preço futuro pode mudar.',
    d.longo?'Último saque de '+brl(d.linhas.at(-1)[3])+'. '+(d.final?'A sobra decorre do depósito inicial em centavos.':'O saldo termina em zero.'):'As taxas deste exemplo são hipóteses. Os valores reais e nominais coincidem.',
    'Correção mostra a inflação incluída na parcela sobre seu valor-base. Não a some ao saldo.',
    'Os totais somam as linhas impressas. Cada ajuste concilia o arredondamento ao centavo mais próximo,',
    'com empate para o par. A projeção usa precisão interna. Os resultados não são garantidos.'
  ];
  notas.forEach((t,i)=>texto(32,671+i*16,t,9.8,1,cinza));
  terminar();
  }
  if(anos){
    // Reservar 14 períodos na capa e até 52 em cada folha seguinte.
    let inicio=0;
    for(let pagina=1;pagina<=folhas;pagina++){
      const capa=pagina===1;
      const bloco=anos.slice(inicio,inicio+(capa?naCapa:porFolha));
      const fim=inicio+bloco.length,ultimo=fim===anos.length;
      if(capa){
        const aportes=d.nm?'Depósitos '+regra+'. ':'Sem depósitos. ';
        texto(32,543,aportes+(d.na?'Saques com base anual e inflação até cada vencimento.':'A reserva é medida antes da compra.'),9,1,cinza);
        texto(32,555,'Juros antes do movimento mensal. Sem imposto adicional. Projeção ilustrativa, sem garantia de retorno.',9,1,cinza);
      }else{
        topo(pagina);
        texto(32,86,'Extrato anual',16,2);
        direita(563,85,'Abertura   '+brl(bloco[0][1]),10,mar,245);
        texto(32,104,d.titulo+'   /   '+(d.nm?'Depósitos '+regra:'Sem depósitos')+'   /   Valores em reais',9,1,cinza);
      }
      const y=capa?562:115,passo=Math.min(16,(735-y-18)/bloco.length);
      const pos=[37,160,226,292,358,425,484,558];
      rect(32,y,531,18,mar);
      texto(37,y+12,'Ano / meses',8.5,2,branco);
      ['Abertura','Depósitos','Saques','Correção*','Juros','Ajustes','Saldo'].forEach((t,i)=>
        direita(pos[i+1],y+12,t,8.7,branco));
      bloco.forEach((linha,i)=>{
        const topoLinha=y+18+passo*i,base=topoLinha+passo/2+3;
        if(i%2===0)rect(32,topoLinha,531,passo,leve);
        if(linha[3]&&!(anos[inicio+i-1]?.[3]))rect(32,topoLinha,531,.8,mar);
        texto(37,base,linha[0],8.9,1);
        for(let j=1;j<8;j++)direita(pos[j],base,num(linha[j]),9.1,j===7?azul:mar,j===1?64:pos[j]-pos[j-1]-6);
      });
      const fimY=y+18+passo*bloco.length;
      rect(32,fimY,531,.7,mar);
      texto(32,fimY+13,ultimo?'Fechamento do plano':'Continua na página '+(pagina+1),9,2);
      direita(562,fimY+13,(ultimo?'Saldo final   ':'A transportar   ')+brl(bloco.at(-1)[7]),9.5,mar,250);
      texto(32,fimY+29,'Abertura + depósitos - saques + juros + ajustes = saldo. Os ajustes somam as diferenças de centavos de cada mês.',9,1,cinza);
      texto(32,fimY+43,'* Correção já incluída nos depósitos e saques. Cada ano civil soma apenas os meses indicados. O gráfico é mensal.',9,1,cinza);
      terminar();
      inicio=fim;
    }
    return empacotarPDF(paginas,largura,altura);
  }

  // C9. Cada saldo publicado também é o anterior da próxima linha.
  // A abertura repete o transporte ao mudar de coluna ou de folha.
  function coluna(inicio,fim,lado,passo){
    const x=32+272*lado,abertura=d.linhas[inicio][1],fecho=d.linhas[fim-1][7];
    texto(x+2,97,'Meses '+(inicio+1)+' a '+fim,9,2);
    direita(x+257,97,'Abertura  '+brl(abertura),9,mar,160);
    rect(x,102,259,16,mar);
    texto(x+3,113,'Mês',8.6,2,branco);
    ['Fluxo','Correção*','Juros','Ajuste','Saldo'].forEach((t,i)=>{
      texto(x+[54,90,145,174,227][i],113,t,8.4,2,branco);
    });
    for(let m=inicio;m<fim;m++){
      const linha=d.linhas[m],y=118+(m-inicio)*passo;
      if((m-inicio)%2===0)rect(x,y,259,passo,leve);
      if(m===d.nm||m%12===0)rect(x,y,259,m===d.nm?1:.5,m===d.nm?mar:areia);
      const base=y+passo/2+3;
      texto(x+3,base,linha[0],8.7,1,mar);
      celulas(linha).forEach((valor,j)=>direita(x+fins[j],base,valor,corpo,j===4?azul:mar));
    }
    const y=119+(fim-inicio)*passo;
    rect(x,y,259,.7,mar);
    texto(x+2,y+12,fim===n?'Saldo final':lado?'Para a próxima página':'Para a coluna à direita',9,2);
    direita(x+255,y+12,brl(fecho),9.5);
  }
  if(dupla){
    // Balancear a última folha sem reduzir a entrelinha mínima.
    for(let pag=0;pag<folhas-1;pag++){
      const inicio=Math.ceil(n*pag/(folhas-1)),fim=Math.ceil(n*(pag+1)/(folhas-1));
      const meio=Math.ceil((inicio+fim)/2),passo=Math.min(15,620/(meio-inicio));
      topo(pag+2);
      texto(32,81,'Extrato mensal',15,2);
      direita(563,80,'R$   /   Leia cada coluna de cima para baixo, da esquerda para a direita',9,cinza,395);
      rect(297,92,.6,Math.min(660,43+(meio-inicio)*passo),areia);
      coluna(inicio,meio,0,passo);
      coluna(meio,fim,1,passo);
      texto(32,767,'Saldo anterior + fluxo + juros + ajuste = saldo. Use a abertura na primeira linha e depois o saldo da linha anterior.',9.3);
      texto(32,781,'Depósito (+) ou saque (-).  * A correção já faz parte do fluxo. O ajuste concilia o arredondamento em centavos.',9.3);
      terminar();
    }
    return empacotarPDF(paginas,largura,altura);
  }
  for(let a=0;a<n;a+=porFolha){
    const bloco=d.linhas.slice(a,a+porFolha),fim=a+bloco.length;
    if(curto){
      comandos+='q 1 0 0 1 0 -422 cm\n';
    }else{
    topo(paginas.length+1);
    texto(32,88,'Extrato mensal',17,2);
    direita(563,87,'Meses '+(a+1)+' a '+fim+' de '+n,10);
    texto(32,108,d.titulo+'   /   '+(d.nm?'Depósitos '+regra.toLowerCase():'Sem depósitos')+'   /   Valores em reais',9,1,cinza);
    }
    rect(32,119,531,21,mar);
    const pos=[0,155,224,292,358,426,483,558];
    texto(37,133,'Mês',8.5,2,branco);
    ['Anterior','Depósito','Saque','Correção*','Juros','Ajuste','Saldo'].forEach((t,i)=>direita(pos[i+1],133,t,8.6,branco));
    bloco.forEach((linha,i)=>{
      const yy=151+i*11.04;
      if(i%2===0)rect(32,yy-8.7,531,11.04,leve);
      if((a+i)%12===0||a+i===d.nm)rect(32,yy-9.1,531,.55,areia);
      texto(37,yy,linha[0],8.6,1);
      for(let j=1;j<8;j++)direita(pos[j],yy,num(linha[j]),8.7,j===7?azul:mar,j===1?74:pos[j]-pos[j-1]-4);
    });
    const yfim=154+bloco.length*11.04;
    rect(32,yfim-2,531,.65,mar);
    if(curto){
      texto(32,yfim+11,'Anterior + depósito - saque + juros + ajuste = saldo. Correção* já inclusa. Reajuste anual de 0%.',9,1,cinza);
      texto(32,yfim+24,'Juros sobre a abertura, antes do depósito. Sem imposto adicional. A projeção não garante resultados.',9,1,cinza);
      texto(32,yfim+37,'O ajuste concilia o arredondamento ao centavo com empate para o par, sem alterar a projeção.',9,1,cinza);
      comandos+='Q\n';
    }else{
    texto(32,yfim+13,'Abertura   '+brl(bloco[0][1]),9.5,2);
    direita(562,yfim+13,(fim===n?'Saldo final   ':'A transportar   ')+brl(bloco.at(-1)[7]),9.5,mar,270);
    texto(32,yfim+33,'Anterior + depósito - saque + juros + ajuste = saldo. O ajuste concilia os centavos exibidos.',9,1,cinza);
    texto(32,yfim+47,'* Correção já incluída na parcela. A linha marca o início de cada ano do plano ou a mudança de fase.',9,1,cinza);
    }
    terminar();
  }
  return empacotarPDF(paginas,largura,altura);
}
// Uma matriz de impressão da própria marca do cabeçalho, reutilizada em todas as folhas.
function matrizMarca(){
  const c=document.createElement('canvas');
  c.width=608;c.height=216;
  const ctx=c.getContext('2d'),box=document.createElement('template');
  box.innerHTML=icone('logo');
  ctx.scale(.2,.2);
  for(const path of box.content.querySelectorAll('path')){
    ctx.save();
    const grupo=path.closest('g[transform]');
    if(grupo)ctx.transform(...grupo.getAttribute('transform').slice(7,-1).split(',').map(Number));
    const forma=new Path2D(path.getAttribute('d'));
    if(path.getAttribute('fill')!=='none')ctx.fill(forma,path.getAttribute('fill-rule')||'nonzero');
    if(path.hasAttribute('stroke')){
      ctx.lineWidth=Number(path.getAttribute('stroke-width'));
      ctx.stroke(forma);
    }
    ctx.restore();
  }
  const pixels=ctx.getImageData(0,0,c.width,c.height).data;
  let corpo='';
  for(let i=3;i<pixels.length;i+=32){
    let byte=0;
    for(let j=0;j<8;j++)byte=(byte<<1)|Number(pixels[i+4*j]<128);
    corpo+=String.fromCharCode(byte);
  }
  return '<< /Type /XObject /Subtype /Image /ImageMask true /Width 608 /Height 216 /BitsPerComponent 1 /Length '+corpo.length+' >>\nstream\n'+corpo+'\nendstream';
}

function empacotarPDF(paginas,w,h){
  const fontes=['Helvetica','Helvetica-Bold','Courier'].map(nome=>'<< /Type /Font /Subtype /Type1 /BaseFont /'+nome+' /Encoding /WinAnsiEncoding >>');
  const objetos=['<< /Type /Catalog /Pages 2 0 R /Lang (pt-BR) >>',
    '<< /Type /Pages /Count '+paginas.length+' /Kids ['+paginas.map((_,i)=>(7+2*i)+' 0 R').join(' ')+'] >>',...fontes,matrizMarca()];
  paginas.forEach((p,i)=>{
    objetos.push('<< /Type /Page /Parent 2 0 R /MediaBox [0 0 '+w+' '+h+'] /Resources << /XObject << /Marca 6 0 R >> /Font << /F1 3 0 R /F2 4 0 R /F3 5 0 R >> >> /Contents '+(8+i*2)+' 0 R >>',
      '<< /Length '+p.length+' >>\nstream\n'+p+'endstream');
  });
  let pdf='%PDF-1.4\n%âãÏÓ\n',xref='0000000000 65535 f \n';
  objetos.forEach((obj,i)=>{
    xref+=String(pdf.length).padStart(10,'0')+' 00000 n \n';
    pdf+=(i+1)+' 0 obj\n'+obj+'\nendobj\n';
  });
  const offset=pdf.length;
  pdf+='xref\n0 '+(objetos.length+1)+'\n'+xref+'trailer\n<< /Size '+(objetos.length+1)+' /Root 1 0 R >>\nstartxref\n'+offset+'\n%%EOF\n';
  return Uint8Array.from(pdf,c=>c.charCodeAt(0));
}
