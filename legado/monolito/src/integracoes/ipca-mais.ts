/*! Livra.me · JeanCarloEM.com · https://github.com/livra-me/core · Proprietário · RCF.md FT-005 */
import config from '../../config/rentabilidade.json' with {type:'json'}
import type {Indicador} from './consolidado.ts'
import {deslocar} from './mercado.ts'
import {equivalente} from './indices.ts'

const {percentualSelic,passoPontosBase}=config.ipcaMais
export type Composicao=[adicionalPontosBase:number,mensal:number]
const grade=1e12

/** Uma fração de 0,15 representa 15% a.a. O adicional é um número inteiro de pontos-base. */
export function adicionalSelic(anual:number){
  const unidades=Math.round(anual*grade)
  if(!Number.isSafeInteger(unidades)||unidades<0||!Number.isInteger(passoPontosBase)||passoPontosBase<1||
    !Number.isInteger(percentualSelic)||percentualSelic<=0||percentualSelic>100)throw Error('Selic ou regra de composição inválida.')
  return Number(BigInt(unidades)*BigInt(percentualSelic*100)/BigInt(grade)/BigInt(passoPontosBase))*passoPontosBase
}
/** A Selic pode ter um fechamento mais recente que o IPCA. Nunca deslocar só uma janela. */
export function compor(ipca:number,selic:Indicador,fim:string,meses:number):Composicao|undefined{
  const ord=(m:string)=>+m.slice(0,4)*12+Number(m.slice(5))
  const fimSerie=selic.a.length+ord(fim)-ord(selic.m)
  if(fimSerie>selic.a.length||fimSerie<meses)return
  const anual=(fim===selic.m?selic.j[meses]?.[1]:undefined)??Math.expm1(12*Math.log1p(equivalente(
    selic.a.slice(fimSerie-meses,fimSerie).map((n,i)=>({mes:deslocar(fim,i+1-meses),taxa:n/10000})),
    {serie:'4390',fim,meses})))
  if(anual<0)return
  const pontos=adicionalSelic(anual)
  const mensal=Math.expm1(Math.log1p(ipca)+Math.log1p(pontos/10000)/12)
  if(!Number.isFinite(mensal)||mensal<=-1||mensal>1)return
  return [pontos,Number(mensal.toFixed(12))]
}
export function nomeIPCA(pontos?:number){
  return pontos===undefined?'IPCA+':'IPCA + '+(pontos/100).toFixed(2).replace('.',',')+'% a.a.'
}
