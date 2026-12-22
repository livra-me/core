/*! Livra.me · JeanCarloEM.com · https://github.com/livra-me/core · Proprietário · RCF.md FT-005 */
import Decimal from 'decimal.js'
import {pathToFileURL} from 'node:url'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {b,preparar,valores,cdi,preco,mes,decadas} from './comparar.mjs'
import {choques} from './regimes.mjs'
import {decimal} from './trajetorias.mjs'

const D=Decimal.clone({precision:72})
const dinheiro=x=>+x.toFixed(2)
const zero=new D(0)
const fator=(x,ir=0)=>{
  const v=new D(x)
  assert(v.isFinite()&&v.gt(-1)&&v.lte(1),'Taxa inválida')
  return v.plus(1).minus(D.max(0,v).times(ir))
}
const globalAnterior=JSON.parse(readFileSync('docs/estudo-regimes-evidencias.json'))
assert.equal(globalAnterior.hash,b.h)
export const controles=['constante','atual','novo','persistente','reserva','estresse','protecao']
export const politicas={
  anual:{intervalo:12},limitada:{intervalo:12,teto:true},
  parFixa:{intervalo:60,par:true},parBienal:{intervalo:24,par:true},parAnual:{intervalo:12,par:true}
}

function geometrica(a){
  assert.equal(a.length,120)
  const soma=a.reduce((s,x)=>{
    assert(Number.isFinite(+x)&&+x> -1&&+x<=1)
    return s+Math.log1p(+x)
  },0)
  return decimal(Math.expm1(soma/120))
}
// 1 + q + ... + q^(n-1), sem cancelamento no caso de paridade exata.
const soma=(q,n)=>q.eq(1)?new D(n):q.pow(n).minus(1).div(q.minus(1))

/** Fluxos vencidos descontados à data de revisão. O poder aquisitivo
 * continua referido à mesma origem, mesmo após revisões anteriores. */
export function calcular({saldo,indice,restam,saques,r,p,ir}){
  assert(Number.isInteger(restam)&&restam>0&&restam<=60&&restam%12===0)
  assert([0,60,120,180].includes(saques)&&[0,.15].includes(ir))
  const caixa=new D(saldo),f=new D(indice)
  assert(caixa.isFinite()&&caixa.gte(0)&&f.isFinite()&&f.gt(0))
  const retorno=fator(r,ir),precos=fator(p),q=precos.div(retorno)
  const valor=f.times(q.pow(restam)).times(saques? q.times(soma(q,saques)).times(3000):180000)
  const porReal=soma(new D(1).div(retorno),12).div(retorno).times(soma(q.pow(12),restam/12))
  const minimo=D.max(0,valor.minus(caixa).div(porReal)).toDecimalPlaces(2,D.ROUND_CEIL)
  assert(minimo.isFinite()&&minimo.times(100).lte(Number.MAX_SAFE_INTEGER))
  return minimo
}

export function simular({treinoR,treinoP,r,p,ir,saques},regra){
  assert.equal(treinoR.length,120)
  assert.equal(treinoP.length,120)
  assert.equal(r.length,p.length)
  assert([0,60,120,180].includes(saques)&&[0,.15].includes(ir))
  assert(r.length===60+saques||(saques===60&&r.length===132))
  const original=typeof regra==='number'
  if(original)assert(Number.isFinite(regra)&&regra>=0)
  else assert(Object.hasOwn(politicas,regra))
  const plano=politicas[regra]
  let saldo=zero,indice=new D(1),total=zero,pico=zero,pago=zero,ultima=zero
  let mensal=zero,real=zero,primeira=null,parcial=null
  const decisoes=[]
  for(let j=0;j<r.length;j++){
    if(j<60&&j%12===0){
      const anterior=real
      const rever=!original&&j%plano.intervalo===0
      let revisao
      if(rever){
        // Só o prefixo encerrado chega ao estimador. A duração surpresa não entra.
        const ipca=geometrica(treinoP.slice(j).concat(p.slice(0,j)))
        const taxa=plano.par?ipca:geometrica(treinoR.slice(j).concat(r.slice(0,j)))
        const minimo=calcular({saldo,indice,restam:60-j,saques,r:taxa,p:ipca,ir})
        mensal=minimo
        if(j&&plano.teto){
          const limite=anterior.times(indice).times('1.10').toDecimalPlaces(2,D.ROUND_FLOOR)
          mensal=D.min(limite,minimo)
        }
        real=mensal.div(indice)
        revisao={r:taxa,p:ipca,minimo:+minimo,falta:dinheiro(minimo.minus(mensal))}
      }else{
        if(!j)real=new D(regra)
        // Manter precisão no reajuste automático, como no motor de controle.
        mensal=real.times(indice)
      }
      pico=D.max(pico,real)
      if(!original)decisoes.push({mes:j+1,saldo:dinheiro(saldo),indice:+indice,mensal:dinheiro(mensal),
        real:dinheiro(real),mudanca:j?dinheiro(real.minus(anterior)):0,...revisao})
    }
    saldo=saldo.times(fator(r[j],ir))
    indice=indice.times(fator(p[j]))
    if(j<60){
      saldo=saldo.plus(mensal)
      total=total.plus(mensal.div(indice))
      if(saques)continue
      if(j!==59)continue
    }
    const meta=saques?3000:180000
    const pedido=indice.times(meta)
    ultima=D.min(pedido,saldo).div(indice)
    if(saldo.lt(pedido)&&primeira===null){
      primeira=saques?j-59:1
      parcial=dinheiro(ultima)
    }
    pago=pago.plus(ultima)
    saldo=D.max(0,saldo.minus(pedido))
  }
  return {total:dinheiro(total),pico:dinheiro(pico),primeira,parcial,pago:dinheiro(pago),
    ultima:dinheiro(ultima),sobra:dinheiro(saldo.div(indice)),...(!original?{decisoes}:{})}
}

export function historico(d,saques,ir){
  assert(d>=60+saques)
  const serie=k=>valores(k).slice(-d-120).map(decimal)
  const [r,p]=[cdi,preco].map(serie)
  return {treinoR:r.slice(0,120),treinoP:p.slice(0,120),r:r.slice(120,180+saques),p:p.slice(120,180+saques),saques,ir}
}
function avaliar(dados,base){
  const referencias={}
  if(base)for(const nome of controles){
    const v=base[nome]
    const y=simular(dados,v.pm)
    for(const campo of ['primeira','parcial','pago','ultima','sobra'])assert.equal(y[campo],v[campo],nome+' '+campo)
    referencias[nome]=y
  }
  const planos=Object.fromEntries(Object.keys(politicas).map(k=>[k,simular(dados,k)]))
  if(base)assert.equal(base.constante.pm,planos.anual.decisoes[0].mensal)
  else referencias.constante=simular(dados,planos.anual.decisoes[0].mensal)
  return {...referencias,...planos}
}
export function estudarAportes(){
  const renda=globalAnterior.renda.map(base=>{
    const {inicio,saques,desconto}=base
    const d=decadas.find(x=>mes(x)===inicio)
    return {inicio,saques,desconto,...avaliar(historico(d,saques,desconto),base)}
  })
  const sonhos=decadas.map(d=>({inicio:mes(d),...avaliar(historico(d,0,0))}))
  const casos={}
  const anterior=choques(preparar(),(nome,r,p)=>{
    const dados={treinoR:valores(cdi).slice(-120),treinoP:valores(preco).slice(-120),r,p,saques:60,ir:0}
    casos[nome]=avaliar(dados,globalAnterior.choques.casos[nome])
  })
  assert.deepEqual(Object.keys(anterior.casos),Object.keys(casos))
  return {hash:b.h,renda,sonhos,casos}
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const t=performance.now()
  const resultado=estudarAportes()
  console.error('Estudo de aportes em',Math.round(performance.now()-t),'ms')
  console.log(JSON.stringify(resultado))
}
