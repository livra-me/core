// Livra.me · JeanCarloEM.com · https://github.com/livra-me/core · Proprietário · RCF.md FT-005
import Decimal from 'decimal.js'
// Referência independente por valor futuro de cada pagamento na data final.
const D = Decimal.clone({precision:60,rounding:Decimal.ROUND_HALF_EVEN})
export function oraculo(b:number,p:number,n:number,i:number,c:number){
  const q = new D(i).plus(1)
  let total = q.pow(n).mul(b)
  for(let t=1;t<=n;t++)
    total=total.plus(new D(p).mul(new D(c).plus(1).pow(Math.floor((t-1)/12))).mul(q.pow(n-t)))
  return total.toDecimalPlaces(2).toNumber()
}
