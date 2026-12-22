/*! Livra.me · JeanCarloEM.com · https://github.com/livra-me/core · Proprietário · RCF.md FT-005 */
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
import {b,series,nomes,valores,intervalo,mes,origens,decadas,moeda,media,preco,cdi,pi,
  preparar,prever,minimo,metodos,reais,precos,regime,estresses,saldo,fixa} from './comparar.mjs'
import {decimal,acumular} from './trajetorias.mjs'

const mediana=lista=>{
  const a=lista.slice().sort((x,y)=>x-y),m=Math.floor(a.length/2)
  return (a[m]+a[a.length-1-m])/2
}
const log=x=>{
  assert(Number.isFinite(x)&&x> -1&&x<=1)
  return Math.log1p(x)
}
const soma=a=>a.reduce((x,y)=>x+y,0)
// Cada bloco termina em uma competência anterior à origem. Nunca completar com o futuro.
export function detectar(logs){
  assert(logs.every(Number.isFinite))
  const n=Math.min(10,Math.floor(logs.length/12))
  if(n<5)return {n,delta:0}
  const anos=intervalo(n).map(j=>soma(logs.slice(logs.length-(n-j)*12,logs.length-(n-j-1)*12)))
  const base=anos.slice(0,-2),recentes=anos.slice(-2)
  const centro=mediana(base)
  const limite=mediana(base.map(v=>Math.abs(v-centro)))/.67448975
  const excesso=media(recentes)-media(anos)
  const confirma=limite>1e-12&&recentes.every(v=>(v-centro)*Math.sign(excesso)>limite)
  const delta=confirma?Math.sign(excesso)*Math.min(Math.abs(excesso)/2,limite):0
  return {n,centro,limite,recentes,delta}
}
export function deslocar(taxas,delta){
  assert(Number.isFinite(delta)&&taxas.length>0&&taxas.length<=1440)
  return taxas.map((x,j)=>{
    const y=log(Number(x))+delta/12*2**(-Math.max(0,j+1-36)/36)
    const taxa=decimal(Math.expm1(y))
    log(+taxa)
    return taxa
  })
}
export function sinais(r,p){
  assert.equal(r.length,p.length)
  const ipc=p.map(log)
  return detectar(r.map((x,i)=>log(x)-ipc[i]))
}
const janela=(k,d,n=120)=>valores(k).slice(0,series[k].a.length-d).slice(-n)
const todos=[...metodos,'persistente']
export function cenarios(perfis,k,d,n,mais=false){
  const p=precos(perfis,d,n),r=k===preco&&!mais?p:prever(perfis,k,d,n,mais)
  const ipca=detectar(janela(preco,d).map(log))
  const v=janela(k,d)
  const real=sinais(v,janela(preco,d,v.length))
  p.persistente=deslocar(p.novo,ipca.delta)
  // O retorno do adendo 31 já contém o nível nominal. Reaplicar apenas os dois incrementos.
  r.persistente=deslocar(r.novo,ipca.delta+real.delta)
  return {p,r,ipca,real}
}

function anual(perfis,k,d){
  const {r,p,ipca,real}=cenarios(perfis,k,d,12)
  const observado=reais(k,d,12)
  function medir(v,f){
    const fim=saldo(v,f),taxa=acumular(v),inflacao=acumular(f)
    return {taxa,inflacao,juro:(1+taxa)/(1+inflacao)-1,nominal:fim.fim/100,real:fim.real,
      erroMensal:media(v.map((x,i)=>Math.abs(+x-observado[i])))}
  }
  return {inicio:mes(d),ipca,real,observado:medir(observado,p.real),
    ...Object.fromEntries(todos.map(m=>[m,medir(r[m],p[m])]))}
}

function longo(perfis,k){
  const {r,p,ipca,real}=cenarios(perfis,k,0,240,k===preco)
  const descrever=(v,f)=>{
    const s=saldo(v,f,0,500)
    return {nominal:s.fim/100,real:s.real,meses:v.slice(0,12).map(Number),
      unico:[1,3,6,9,12,240].map(n=>saldo(v.slice(0,n),f.slice(0,n),10000,0).fim/100)}
  }
  return {ipca,real,...Object.fromEntries(todos.map(m=>[m,descrever(r[m],p.constante)])),
    conjunto:descrever(r.persistente,p.persistente)}
}

// Reprodução de caixa. O solver do núcleo define o mínimo. Valores negativos nunca financiam saques.
export function pagar(pm,r,p,desconto=0){
  assert.equal(r.length,p.length)
  assert(r.length>60&&[0,.15].includes(desconto)&&Number.isFinite(pm)&&pm>=0)
  let caixa=0,f=1,correcao=1,primeira=null,ultima=0,pago=0,parcial=null
  for(let j=0;j<r.length;j++){
    if(j%12===0)correcao=f
    f*=1+Number(p[j])
    caixa*=1+Number(r[j])*(+r[j]>0?1-desconto:1)
    if(j<60)caixa+=pm*correcao
    else{
      ultima=Math.min(3000,caixa/f)
      if(ultima<3000-1e-7&&!primeira){
        primeira=j-59
        parcial=moeda(ultima)
      }
      pago+=ultima
      caixa=Math.max(0,caixa-3000*f)
    }
  }
  return {pm,primeira,parcial,ultima:moeda(ultima),pago:moeda(pago),sobra:moeda(caixa/f)}
}
function dimensionar(perfis,d,n,desconto){
  const {r,p,ipca,real}=cenarios(perfis,cdi,d,n)
  const solver=(v,f)=>minimo(v,f,60,String(desconto)).valor
  const planos=Object.fromEntries(todos.map(m=>[m,solver(r[m],p[m])]))
  const amostras=r.grupo.amostras.map((v,j)=>solver(v,p.grupo.amostras[(j+2)%5]))
  planos.reserva=Math.max(planos.novo,...amostras)
  const anterior=regime(d,p.constante)
  planos.estresse=Math.max(planos.reserva,solver(anterior.taxas,p.constante))
  // Paridade bruta com o IPCA. O desconto continua incidindo nos ganhos nominais positivos.
  const paridade=solver(p.persistente,p.persistente)
  planos.protecao=Math.max(planos.persistente,planos.estresse,paridade)
  return {planos,ipca,real,paridade,piso:anterior.realAnual}
}
function avaliar(planos,exigido,v,f,desconto){
  return Object.fromEntries(Object.entries(planos).map(([m,pm])=>{
    const fluxo=pagar(pm,v,f,desconto)
    assert.equal(fluxo.primeira===null,pm>=exigido)
    return [m,{...fluxo,diferenca:moeda(pm-exigido)}]
  }))
}
function planoHistorico(perfis,d,n,desconto){
  const v=reais(cdi,d,n),f=reais(preco,d,n)
  assert.equal(v.length,n)
  const exigido=minimo(v,f,60,String(desconto)).valor
  const {planos,...perfil}=dimensionar(perfis,d,n,desconto)
  return {inicio:mes(d),saques:n-60,desconto,exigido,...perfil,
    juroObservado:((1+acumular(v))/(1+acumular(f)))**(12/n)-1,
    ...avaliar(planos,exigido,v,f,desconto)}
}

export function choques(perfis,registrar){
  const casos={},perfil=dimensionar(perfis,0,120,0)
  function medir(nome,v,f,alvo=minimo(v,f)){
    registrar?.(nome,v,f)
    const exigido=alvo.valor
    casos[nome]={exigido,saques:v.length-60,...avaliar(perfil.planos,exigido,v,f,0)}
  }
  estresses(perfis,medir)
  for(const [nome,inicio,duracao,real] of [['perdaAcumulacao',0,60,-.03],['perdaSaques',60,60,-.03],
    ['paridade',0,120,0],['recuperacao',60,36,-.03],['ganhoSaques',60,60,.03]]){
    const p=fixa(pi,120),r=fixa(series[cdi].j[120][0],120)
    r.splice(inicio,duracao,...fixa(Math.expm1(Math.log1p(pi)+Math.log1p(real)/12),duracao))
    medir(nome,r,p)
  }
  return {perfil,casos}
}
function viradas(){
  const casos={}
  for(const sentido of [-1,1]){
    const v=[.02,.03,.04,.05,.02,.03,.04,.05,.035+sentido*.04,.035+sentido*.04]
    const logs=v.flatMap(x=>Array(12).fill(Math.log1p(x)/12))
    const sinal=detectar(logs),base=Math.expm1(12*media(logs))
    const persistente=acumular(deslocar(fixa(Math.expm1(media(logs)),12),sinal.delta))
    for(const [nome,real] of [['continua',v[9]],['reverte',.035-sentido*.04],['normaliza',.035]]){
      casos[(sentido<0?'queda_':'alta_')+nome]={sinal,base,persistente,real}
    }
  }
  return casos
}
export function estudarRegimes(){
  const extras=intervalo(18).map(i=>263-12*i)
  const perfis=preparar(extras),historico={},planos={},anteriores={}
  for(const k of Object.keys(nomes)){
    historico[k]=origens.map(d=>anual(perfis,k,d))
    anteriores[k]=extras.filter(d=>series[k].a.length-d>=60).map(d=>anual(perfis,k,d))
    planos[k]=longo(perfis,k)
  }
  const renda=[]
  for(const d of decadas)for(const n of [120,180,240])if(d>=n){
    for(const desconto of [0,.15])renda.push(planoHistorico(perfis,d,n,desconto))
  }
  const {r,p}=cenarios(perfis,cdi,23,12)
  return {hash:b.h,nomes,historico,anteriores,planos,cdi2025:{meses:r.persistente.map(Number),
    saldo:saldo(r.persistente,p.persistente).fim/100},renda,choques:choques(perfis),viradas:viradas()}
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const t=performance.now()
  const resultado=estudarRegimes()
  console.error('Estudo de regimes em',Math.round(performance.now()-t),'ms')
  console.log(JSON.stringify(resultado))
}
