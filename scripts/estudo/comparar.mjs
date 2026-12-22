/*! Livra.me · JeanCarloEM.com · https://github.com/livra-me/core · Proprietário · RCF.md FT-005 */
import {readFileSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
import {buildSync} from 'esbuild'
import {acumular,caminhos,decimal,adaptar,formas} from './trajetorias.mjs'

// Executa as fontes TS do motor sem servir ou escrever o site.
const bundle=buildSync({stdin:{contents:`
  export {trajetoria} from './src/integracoes/trajetoria'
  export {evoluir,projetar} from './src/core/ts/projecao'
  export {conferir,escala} from './src/integracoes/consolidado'
`,resolveDir:process.cwd()},bundle:true,write:false,platform:'node',format:'esm'})
const motor=await import('data:text/javascript;base64,'+Buffer.from(bundle.outputFiles[0].contents).toString('base64'))
const boletim='src/web/public/indicadores.json'
const arquivo=JSON.parse(readFileSync(boletim))
const hashBase='a7fe2d7742ad61fe6effdcf7120c4dc511355044d92be185f0e2fedcf752e4c2'
const b=await motor.conferir(arquivo.h===hashBase?arquivo:
  JSON.parse(execFileSync('git',['show','c8ff586771819677a68dffeaaec8b846356ba144:'+boletim])))
assert.equal(b.h,hashBase,'Usar o boletim congelado do estudo')
const series={...b.d,...b.b}, nomes={'195':'Poupança','4391':'CDI','4390':'Selic','433':'IPCA',ibov:'Ibovespa',idiv:'IDIV',sp500:'S&P 500 BRL'}
const valores=k=>series[k].a.map(v=>v/motor.escala(k))
const intervalo=n=>Array.from({length:n},(_,i)=>i)
const mes=offset=>new Date(Date.UTC(2026,11-offset,1)).toISOString().slice(0,7)
const origens=intervalo(36).map(i=>47-i)
const decadas=intervalo(12).map(i=>263-12*i) // jan/05 a jan/16
const fixa=(i,n)=>Array(n).fill(decimal(i))
const moeda=x=>Math.round(100*x)/100
const media=a=>a.reduce((s,x)=>s+x,0)/a.length
const preco='433',cdi='4391'
const base={versao:2,perfil:'2.2',data:'2026-12',serie:true,aporte:'anual',retorno:'bruto',inflacaoMensal:'0'}
const pi=series[preco].j[120][0]

/** Lote fechado. A data t é a primeira observação NÃO usada. */
export function preparar(adicionais=[]){
  const entrada={}
  for(const [k,x] of Object.entries(series)){
    assert.equal(x.m,'2026-11')
    const offsets=[0,...origens,...adicionais.filter(d=>x.a.length-d>=60),...([preco,cdi].includes(k)?decadas:[])]
    entrada[k]={natureza:k===preco?'inflacao':'retorno',valores:valores(k),datas:offsets.map(d=>x.a.length-d)}
    if(k===preco)entrada.ipcaMais={...entrada[k],natureza:'retorno'}
  }
  return JSON.parse(execFileSync(process.platform==='win32'?'python':'python3',['-I','-B','scripts/estudo/perfis.py'],
    {input:JSON.stringify(entrada),timeout:15000,windowsHide:true,encoding:'utf8'}))
}

/** Projeções concorrentes recebem os mesmos cortes e a mesma precisão de entrada. */
function prever(perfis,k,d,n,composto=false){
  const x=series[k],t=x.a.length-d
  const f=perfis[composto?'ipcaMais':k][t]
  const i=composto?b.s[120][1]:f.i
  const p=[...f.perfil]
  if(!f.legado)p[3]=0
  if(!d)assert.deepEqual(p,b.o[k][120])
  const constante=fixa(i,n)
  const atual=motor.trajetoria(i,p,n,'central')??constante
  const grupo=caminhos({...f,i},n)
  return {constante,atual,novo:grupo.central,grupo,f}
}
function conferir(r){
  assert.equal(r.estado,'unico',r.codigo)
  for(const l of r.serie)assert.equal(l.inicio+l.mov+l.juro+l.ajuste,l.fim)
  return r
}
export function saldo(retornos,precos,mi=10000,pm=500){
  const r=conferir(motor.evoluir({...base,base:'futura',relacao:'patrimonio',alvo:'mf',criterio:'igual',
    dados:{mi:String(mi),pm:String(pm),cm:'0',nm:retornos.length,i:'0'},retornos,precos}))
  return r.serie.at(-1)
}
function minimo(retornos,precos,nm=60,impostoGanho){
  return conferir(motor.projetar({...base,impostoGanho,base:'hoje',relacao:'renda',alvo:'pm',criterio:'primeiro',
    dados:{mi:'0',nm,na:retornos.length-nm,ca:'0',pa:'3000',cm:'0',i:'0'},retornos,precos}))
}

/** Reconstrói o fluxo linear sem tributos a partir da solução real do motor.
 * Os reforços por real de aporte seguem a mesma correção anual. O saque
 * alcançável é limitado ao saldo, inclusive quando a última parcela é parcial.
 */
function executarRenda(r,retornos,pm){
  let extra=0,primeira=null,ultima=0
  const nm=r.entrada.dados.nm
  for(const l of r.serie.slice(1)){
    const m=l.mes
    extra*=1+Number(retornos[m-1])
    if(m<=nm)extra+=(pm-r.valor)*r.serie[12*Math.floor((m-1)/12)].fator
    else{
      const caixa=l.saldo+extra
      ultima=Math.min(3000,Math.max(0,3000+caixa/l.fator))
      if(caixa< -1e-7){
        primeira=m-nm
        if(m<retornos.length)ultima=0
        break
      }
    }
  }
  assert.equal(primeira!==null,pm<r.valor)
  return {pm,diferenca:moeda(pm-r.valor),primeira,ultima:moeda(ultima)}
}
const metodos=['constante','atual','novo']
const reais=(k,d,n)=>valores(k).slice(-d).slice(0,n).map(decimal)

/** A inflação explícita na versão publicada é constante no plano padrão. */
function precos(perfis,d,n){
  const p=prever(perfis,preco,d,n)
  return {...p,atual:p.constante,real:reais(preco,d,n)}
}
/** Sensibilidade posterior ao primeiro ensaio. Pior juro real em 36 meses
 * completos dentre os 120 anteriores. Sem consultar o período de teste.
 */
function regime(d,precos){
  const janela=k=>valores(k).slice(-d-120,d?-d:undefined)
  const a=janela(cdi),b=janela(preco)
  assert.equal(a.length,120)
  const y=a.map((v,i)=>Math.log1p(v)-Math.log1p(b[i]))
  const piso=Math.min(...intervalo(85).map(j=>media(y.slice(j,j+36))))
  return {realAnual:Math.expm1(12*piso),taxas:precos.map(x=>decimal(Math.expm1(Math.log1p(+x)+piso)))}
}
function aposentadoria(perfis,d){
  const p=precos(perfis,d,120),r=prever(perfis,cdi,d,120),observado=reais(cdi,d,120)
  const real=minimo(observado,p.real)
  const aplicar=pm=>executarRenda(real,observado,pm)
  const planos=Object.fromEntries(metodos.map(m=>[m,aplicar(minimo(r[m],p[m]).valor)]))
  const amostras=r.grupo.amostras.map((v,j)=>minimo(v,p.grupo.amostras[(j+2)%5]).valor)
  const opcao=regime(d,p.constante)
  const reserva=aplicar(Math.max(planos.novo.pm,...amostras))
  const estresse=aplicar(Math.max(reserva.pm,minimo(opcao.taxas,p.constante).valor))
  return {inicio:mes(d),exigido:real.valor,...planos,amostras,reserva,estresse,realAnual:opcao.realAnual}
}

function retrospectiva(perfis,k,d){
  const p=precos(perfis,d,12),r=k===preco?p:prever(perfis,k,d,12)
  const obs=reais(k,d,12),taxa=acumular(obs)
  const ref=saldo(obs,p.real)
  const dispor=(tx,prec)=>{
    const v=saldo(tx,prec)
    return {taxa:acumular(tx),nominal:v.fim/100,real:v.real}
  }
  const ensaios=Object.fromEntries(metodos.map(m=>[m,dispor(r[m],p[m])]))
  const semSinal=caminhos({...r.f,pesos:[]},12).central
  const alternativas=[1,2,4].map(w=>acumular(caminhos(r.f,12,w).central))
  return {inicio:mes(d),treino:Math.min(120,series[k].a.length-d),taxa,nominal:ref.fim/100,real:ref.real,
    ...ensaios,legado:r.f.legado,bruto:r.f.bruto,pesos:r.f.pesos,semSinal:acumular(semSinal),alternativas,
    amostras:r.grupo.amostras.map(acumular),erroMensal:metodos.map(m=>media(obs.map((x,j)=>Math.abs(+x-r[m][j]))))}
}

/** Replica a hipótese de 20 anos, mantendo o deflator original para isolar o retorno. */
function futuro(perfis,k){
  const p=fixa(pi,240),r=prever(perfis,k,0,240,k===preco)
  const resultados=Object.fromEntries(metodos.map(m=>{
    const v=saldo(r[m],p,0,500)
    return [m,{meses:r[m].slice(0,12).map(Number),nominal:v.fim/100,real:v.real,
      unico:[1,3,6,9,12,240].map(n=>saldo(r[m].slice(0,n),p.slice(0,n),10000,0).fim/100)}]
  }))
  const amostras=r.grupo.amostras.map(x=>saldo(x,p,0,500).fim/100)
  return {...resultados,amostras,perfil:r.f}
}

function ano2025(perfis){
  const r=prever(perfis,cdi,23,12),p=precos(perfis,23,12)
  const grupos={...r,real:reais(cdi,23,12)}
  return Object.fromEntries([...metodos,'real'].map(m=>[m,{taxa:acumular(grupos[m]),meses:grupos[m].map(Number),
    saldo:saldo(grupos[m],p[m]).fim/100,erro:media(grupos[m].map((x,j)=>Math.abs(+x-grupos.real[j])))}]))
}

/** Ensaios de ordem com mesma composição, separados dos cortes de avaliação. */
function estresses(perfis,registrar){
  const ipca=perfis[preco][series[preco].a.length],i=series[cdi].j[120][0]
  const tx=fixa(i,120),p=fixa(pi,120),base=minimo(tx,p).valor
  const casos={}
  function medir(nome,r,precos){
    const alvo=minimo(r,precos)
    registrar?.(nome,r,precos,alvo)
    casos[nome]={exigido:alvo.valor,...executarRenda(alvo,r,base),r:acumular(r),pi:acumular(precos)}
  }
  medir('constante',tx,p)
  medir('retornoZero',fixa(0,120),p)
  medir('inflacaoDobrada',tx,fixa(pi*2,120))
  medir('deflacao',tx,fixa(-.002,120))
  medir('maisDozeSaques',fixa(i,132),fixa(pi,132))
  for(const [k,d] of [['quedaInicial',60],['quedaFinal',108]]){
    const r=tx.slice()
    r.splice(d,12,...fixa(-.02,12))
    medir(k,r,p)
  }
  for(const [k,forma] of Object.entries(formas)){
    const ano=adaptar(forma,pi,Math.min(...ipca.perfil.slice(0,2)))
    for(const ordem of ['direta','inversa']){
      const lista=p.slice()
      lista.splice(60,12,...(ordem==='direta'?ano:ano.slice().reverse()))
      medir(k+'_'+ordem,tx,lista)
    }
  }
  return casos
}

// Componentes comuns das réplicas. O controle permanece executável isoladamente.
export {b,series,nomes,valores,intervalo,mes,origens,decadas,fixa,moeda,media,preco,cdi,pi,
        prever,minimo,metodos,reais,precos,regime,estresses}

export function estudar(){
  const perfis=preparar(),historico={},planos={}
  for(const k of Object.keys(nomes)){
    historico[k]=origens.map(d=>retrospectiva(perfis,k,d))
    planos[k]=futuro(perfis,k)
  }
  return {hash:b.h,nomes,historico,planos,cdi2025:ano2025(perfis),renda:decadas.map(d=>aposentadoria(perfis,d)),estresses:estresses(perfis)}
}

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const t=performance.now()
  const resultado=estudar()
  console.error('Estudo offline completo em',Math.round(performance.now()-t),'ms')
  console.log(JSON.stringify(resultado))
}
