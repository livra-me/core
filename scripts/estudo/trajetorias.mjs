/*! Livra.me · JeanCarloEM.com · https://github.com/livra-me/core · Proprietário · RCF.md FT-005 */
import assert from 'node:assert/strict'

// Hipóteses de bancada, sem leitura de produto ou influência no cliente.
const sementes=[48271,104729,15485863,32452843,49979687]
const tau=12
const limitar=(x,l)=>Math.max(-l,Math.min(l,x))
const mediana=a=>a.sort((a,b)=>a-b)[Math.floor(a.length/2)]
export const decimal=r=>r.toFixed(12)
export const acumular=taxas=>Math.expm1(taxas.reduce((s,r)=>s+Math.log1p(+r),0))

/** Cinco caminhos e a mediana dos desvios acumulados a cada vencimento.
 * A mediana é uma síntese. Não é a média dos saldos nem uma probabilidade.
 */
export function caminhos({i,perfil,pesos},n,peso=2){
  assert(Number.isInteger(n)&&n>0&&n<=1440&&[1,2,4].includes(peso))
  const [sd,mad,rho,sinal]=perfil
  assert(perfil.length===4&&perfil.every(Number.isFinite)&&sd>=0&&mad>=0&&Math.abs(rho)<1)
  assert(Number.isFinite(i)&&i>=-1+1e-12&&i<=1&&Math.abs(sinal)<=Math.min(sd,mad))
  const mu=Math.log1p(i),L=Math.min(sd,mad,Math.log(2)-mu,mu-Math.log(1e-12))
  const teto=L*Math.sqrt(tau),reversao=1-Math.exp(-1/tau)
  const escala=Math.sqrt(1-rho*rho)
  const estados=sementes.map(seed=>({seed,z:0,soma:0,serie:[]}))
  const central=[]
  let anterior=0
  for(let j=0;j<n;j++){
    const s=j<12&&pesos.includes(peso)?sinal*rho**j:0
    for(const e of estados){
      e.seed=e.seed*48271%2147483647
      e.z=rho*e.z+escala*(2*e.seed/2147483647-1)
      const d=limitar(L*Math.tanh(e.z)-reversao*e.soma+s,L)
      const alvo=limitar(e.soma+d,teto)
      e.serie.push(decimal(Math.expm1(mu+alvo-e.soma)))
      e.soma=alvo
    }
    const atual=mediana(estados.map(e=>e.soma))
    central.push(decimal(Math.expm1(mu+atual-anterior)))
    anterior=atual
  }
  return {central,amostras:estados.map(e=>e.serie),L,teto}
}

// IPC nacional INDEC e IPC Lima Metropolitana BCRP. Percentuais de jan–dez/2024.
// Apenas ensaios externos de estresse. Nunca concatenar com o histórico brasileiro.
export const formas={
  argentina:[20.6,13.2,11,8.8,4.2,4.6,4,4.2,3.5,2.7,2.4,2.7],
  lima:[.0192113272793558,.557510800936321,1.00938516188575,-.0516715997229469,
    -.0907064485030323,.121741927959431,.236268738691571,.284170528141876,
    -.237560474773851,-.0931035230159262,.0941530377317251,.105667996950954]
}

/** Isola a ordem. Mesmo crescimento do IPCA de referência ao fim do ano. */
export function adaptar(forma,centro,amplitude){
  assert(forma.length===12&&forma.every(Number.isFinite)&&amplitude>=0)
  const media=forma.reduce((a,b)=>a+b)/12
  const desvios=forma.map(x=>x-media)
  const escala=Math.max(...desvios.map(Math.abs))||1
  return desvios.map(x=>decimal(Math.expm1(Math.log1p(centro)+amplitude*x/escala)))
}
