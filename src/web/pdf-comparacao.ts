/*! Livra.me · JeanCarloEM.com · https://github.com/livra-me/core · Proprietário · RCF.md FT-005 */
import {reais} from './formato'
import type {Comparativo} from './comparar'
import {empacotarPDF,salvarPDF} from './relatorio'

/** A4 horizontal. O gráfico percorre todos os saldos reconciliados, sem amostragem. */
export function pdfComparacao(d:Comparativo){
  if(d.colunas.length<2)throw Error('Comparativo incompleto.')
  const total=Math.ceil((d.colunas.length-1)/5)
  const paginas=Array.from({length:total},(_,i)=>pagina({...d,
    colunas:[d.colunas[0]!,...d.colunas.slice(i*5+1,i*5+6)]},i+1,total))
  return empacotarPDF(paginas,841.89,595.28)
}
function pagina(d:Comparativo,numero:number,total:number){
  const h=595.28,mar='0.055 0.157 0.278',leve='0.943 0.966 0.992',areia='0.67451 0.62745 0.59608'
  const cores=[mar,'0.105 0.275 0.655','0.02 0.39 0.32','0.57 0.21 0.08','0.45 0.17 0.5','0.32 0.32 0.32']
  const estilo=['','10 3','2 3','7 2 2 2','5 4','12 3 3 3']
  const f=(n:number)=>n.toFixed(2)
  const num=(n:number)=>reais(n/100)
  const base=d.colunas[0]!
  let s=''
  const rect=(x:number,y:number,a:number,b:number,tinta:string)=>{s+=tinta+' rg '+[x,h-y-b,a,b].map(f).join(' ')+' re f\n'}
  const txt=(x:number,y:number,t:string,tam=10,fonte=1,cor=mar,max=770)=>{
    const valor=t.replace(/[^\x20-\x7e\xa0-\xff]/g,'?')
    const size=Math.min(tam,max/(valor.length*.6))
    if(size<7)throw Error('Texto excede a margem.')
    s+='BT /F'+fonte+' '+f(size)+' Tf '+cor+' rg '+f(x)+' '+f(h-y)+' Td ('+valor.replace(/[\\()]/g,'\\$&')+') Tj ET\n'
  }
  const dir=(x:number,y:number,t:string,max=106)=>{
    const tam=Math.min(10,max/(.6*t.length))
    txt(x-.6*t.length*tam,y,t,tam,3,mar,max)
  }
  if(d.colunas.length<2||d.colunas.length>6||d.nm<1)throw Error('Comparativo incompleto.')
  rect(32,25,83,29,mar)
  s+='q '+areia+' rg 68.4 0 0 24.3 39 543 cm /Marca Do Q\n'
  txt(128,44,'COMPARAÇÃO DE RENTABILIDADES',10,2)
  dir(807,44,d.data+'   /   R$   /   '+numero+' de '+total,190)
  rect(32,61,777,1,areia)
  txt(32,91,'O efeito da rentabilidade em '+d.nm+(d.nm===1?' mês':' meses'),22,2)
  txt(32,110,'Capital inicial de R$ '+num(d.inicial)+' e depósitos de R$ '+num(d.aportes)+' no mesmo calendário, com '+d.regra.replace('sem reajuste','valor fixo')+'. Inflação '+d.inflacao+(d.inflacao.endsWith('.')?'':'.'))
  txt(32,125,'Diferença e variação sobre o saldo do seu plano (linha 1), antes de sacar. '+d.fiscal,9)
  const fins=[226,318,414,510,592,693,799]
  rect(32,139,777,23,mar)
  txt(43,154,'RENTABILIDADE',9,2,'1 1 1')
  ;['REF./MÊS','JUROS','SALDO FINAL','DIFERENÇA','VARIAÇÃO','R$ DA BASE','IMPACTO REAL'].forEach((nome,i)=>txt(fins[i]!-nome.length*5.4,154,nome,9,3,'1 1 1'))
  const pico=Math.max(1,...d.colunas.map(c=>Math.max(...c.saldos)))
  const x=(i:number)=>140+654*i/d.nm,y=(v:number)=>481-v/pico*136
  txt(32,326,'Evolução do saldo nominal a cada mês',14,2)
  for(let i=0;i<=4;i++){
    const n=pico*i/4
    rect(140,y(n),654,.5,'0.75 0.80 0.85')
    dir(131,y(n)+3,num(Math.round(n)),97)
  }
  for(const mes of new Set([0,Math.round(d.nm/2),d.nm]))dir(x(mes)+10,496,'Mês '+mes,60)
  d.colunas.forEach((c,i)=>{
    if(c.saldos.length!==d.nm+1||c.saldos[0]!==d.inicial||c.saldos.at(-1)!==c.final||
      d.inicial+d.aportes+c.juros+c.ajustes!==c.final||!c.saldos.every(Number.isSafeInteger))throw Error('Saldos inconsistentes.')
    const a=177+i*21,cor=cores[i]!
    if(i%2===0)rect(32,a-14,777,21,leve)
    const linha=cor+' RG '+(i?1.5:2.3)+' w ['+estilo[i]+'] 0 d '
    s+=linha+'42 '+f(h-a+3)+' m 63 '+f(h-a+3)+' l S\n'
    txt(70,a,(i+1)+'. '+(c.nome.length>18?c.nome.slice(0,15)+'...':c.nome),10,2,cor,100)
    const dif=c.final-base.final
    ;[c.taxa,num(c.juros),num(c.final),i?(dif>0?'+':'')+num(dif) :'Referência',
      i?c.variacao:'-',reais(c.real),i?c.impacto:'-'].forEach((v,j)=>dir(fins[j]!,a,v,fins[j]!-(fins[j-1]??169)-5))
    s+=linha+c.saldos.map((v,m)=>f(x(m))+' '+f(h-y(v))+(m?' l':' m')).join('\n')+'\nS\n'
  })
  txt(32,302,'Saldo = capital + depósitos + juros + ajustes de centavos. Ajustes por linha em R$   '+d.colunas.map((c,i)=>(i+1)+': '+num(c.ajustes)).join('   /   '),9)
  txt(32,517,'Impacto real = diferença de poder de compra em '+d.data+', antes de arredondar os saldos reais. Sem base = saldo original zero.',9)
  const fontes=[...new Set(d.colunas.flatMap(c=>[...c.origem.matchAll(/(?:SGS|CVM) ([A-Z0-9]+) · \d{4}-\d\d a (\d{4}-\d\d)/g)].map(m=>m[1]+' até '+m[2])))]
  txt(32,531,'BCB / SGS e CVM (ODbL) · BRL · '+d.janela.meses+' meses · '+fontes.join(' · '),9)
  const referencia=base.origem.match(/Oscilação [^·/]+/)?.[0].trim()
  txt(32,545,(referencia?referencia+' na base. ':'')+(d.cenario??'Taxa constante')+' · Cenário ilustrativo. '+(d.ausentes.length?'Sem resultado para '+d.ausentes.join(', ')+'.':''),9)
  rect(32,555,777,.7,areia)
  txt(32,571,'Simulação pessoal. Resultados passados e estimativas estatísticas não garantem retornos futuros.',9,2)
  return s
}
export function baixarComparacao(d:Comparativo){
  salvarPDF(pdfComparacao(d),'livra-me-'+d.data+'-comparacao.pdf')
}
