/*! Livra.me · JeanCarloEM.com · https://github.com/livra-me/core · Proprietário · RCF.md FT-005 */
import Decimal from 'decimal.js'
const D=Decimal.clone({precision:60,rounding:Decimal.ROUND_HALF_EVEN})
/** C1. Os anos são efetivos, sem divisão linear por doze. */
export function mensal(anual:string){
  if(!/^-?(0|[1-9]\d*)(\.\d{1,12})?$/.test(anual)||anual.length>22)throw Error('Taxa anual inválida.')
  const a=new D(anual)
  if(a.lte(-1)||a.gt(4095))throw Error('Taxa anual fora da faixa.')
  const i=a.plus(1).pow(new D(1).div(12)).minus(1).toDecimalPlaces(12)
  if(i.lte(-1)||i.gt(1))throw Error('Conversão fora da grade.')
  return i.toFixed(12)
}
/** C2b/I8. Dados agregados, sem data pessoal. Limite aberto não é percentil. */
export type Tabua={origem:string;grupo:string;ano:number;revisao:string;aberta:number;
  linhas:{idade:number;vida:number;sobreviventes:number}[]}
export type Politica={margem:number;epsilon:number;versao:string;justificativa:string}
/** A origem condicional é o próximo aniversário. Nunca encurta o horizonte para caber no saldo. */
export function longevidade(a:number,tabua?:Tabua,politica?:Politica,extensao=0){
  if(!tabua||!politica||!politica.versao||!politica.justificativa||!tabua.origem||!tabua.revisao||!tabua.grupo||
    !Number.isInteger(tabua.ano)||!Number.isInteger(tabua.aberta)||!Number.isInteger(a)||a<0||a>=1440||
    !Number.isInteger(extensao)||extensao<0||!(politica.epsilon>0&&politica.epsilon<1)||
    !Number.isInteger(politica.margem)||politica.margem<=0)throw Error('longevidade')
  const idade=Math.ceil(a/12),l=tabua.linhas
  for(const [i,v] of l.entries()){
    if(!Number.isInteger(v.idade)||!(Number.isFinite(v.vida)&&v.vida>=0)||
      !Number.isFinite(v.sobreviventes)||v.sobreviventes<=0||
      i>0&&(l[i-1]!.idade+1!==v.idade||l[i-1]!.sobreviventes<v.sobreviventes))throw Error('longevidade')
  }
  const inicio=l.find(v=>v.idade===idade)
  if(!inicio)throw Error('longevidade')
  const limite=l.find(v=>v.idade>idade&&v.idade<tabua.aberta&&v.sobreviventes/inicio.sobreviventes<=politica.epsilon)
  if(!limite)throw Error('longevidade')
  const media=idade*12-a+Math.ceil(inicio.vida*12)
  const H=Math.max(1200,a+media+politica.margem,limite.idade*12,extensao)
  const fim=l.find(v=>v.idade===Math.floor(H/12))
  if(H>1440||!fim||Math.ceil(H/12)>=tabua.aberta||l.at(-1)!.idade<Math.ceil(H/12))throw Error('longevidade')
  return {H,na:H-a,media,margem:H-a-media,riscoMaximo:fim.sobreviventes/inicio.sobreviventes}
}
/** Sem tabela ou parâmetros aprovados a modalidade não concede um horizonte implícito. */
export function duracao(atual:number,final:number){
  if(!Number.isInteger(atual)||!Number.isInteger(final)||atual<0||final>1440||atual>=final)throw Error('Idades incompatíveis.')
  return final-atual
}
