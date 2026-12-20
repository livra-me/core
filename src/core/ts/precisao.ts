// Livra.me · JeanCarloEM.com · https://github.com/livra-me/core · Proprietário · RCF.md FT-005
import Decimal from 'decimal.js'
import type {Dados,Entrada,Campo} from './contrato'

// C4a. Reavaliar o ponto sensível, mantendo o fluxo rápido em f64.
export function confirmar(e:Entrada,d:Dados,k:Campo){
  const D=Decimal.clone({precision:60,rounding:Decimal.ROUND_HALF_EVEN})
  const fator=(c:number)=>new D(1).plus(c).pow(e.base==='hoje'?new D(d.nm).div(12):0).div(new D(1).minus(d.ir))
  const q=new D(1).plus(d.i)
  const total=(n:number,c:number)=>{
    let a=new D(0),p=new D(1)
    for(let t=0;t<n;t++){
      if(t&&t%12===0) p=p.times(new D(1).plus(c))
      a=a.times(q).plus(p)
    }
    return a
  }
  const coef={
    mi:q.pow(d.nm+d.na),
    pm:total(d.nm,d.cm).times(q.pow(d.na)),
    pa:total(d.na,d.ca).neg().times(e.relacao==='renda'?fator(d.ca):1),
    mf:fator(d.cm).neg()
  }
  const alvo=k as keyof typeof coef
  let b=new D(0)
  for(const chave of Object.keys(coef) as (keyof typeof coef)[])
    if(chave!==alvo) b=b.plus(coef[chave].times(d[chave]))
  return b.neg().div(coef[alvo]).toDecimalPlaces(2).toNumber()
}
