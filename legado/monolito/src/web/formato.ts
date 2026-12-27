/*! Livra.me · JeanCarloEM.com · https://github.com/livra-me/core · Proprietário · RCF.md FT-005 */
/** A precisão de exibição nunca volta ao motor nem altera os centavos do extrato. */
const porcentagem=(roundingMode:'ceil'|'floor')=>new Intl.NumberFormat('pt-BR',{
  style:'percent',minimumFractionDigits:2,maximumFractionDigits:2,roundingMode
})
const teto=porcentagem('ceil'),piso=porcentagem('floor')
export const percentual=(n:number,custo=false)=>(custo?teto:piso).format(n).replaceAll('\u00a0',' ')
export const reais=(n:number)=>n.toLocaleString('pt-BR',{minimumFractionDigits:2,maximumFractionDigits:2,roundingMode:'floor'})
export function variacao(final:number,base:number){
  if(!base)return 'Sem base'
  const divisor=BigInt(base),n=(BigInt(final)-divisor)*10000n
  const pontos=n/divisor-(n%divisor<0n?1n:0n)
  const absoluto=pontos<0n?-pontos:pontos
  return (pontos<0n?'-':pontos>0n?'+':'')+(absoluto/100n).toLocaleString('pt-BR')+','+String(absoluto%100n).padStart(2,'0')+'%'
}
