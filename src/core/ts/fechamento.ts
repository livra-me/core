/*! Livra.me · JeanCarloEM.com · https://github.com/livra-me/core · Proprietário · RCF.md FT-005 */
import type {Evento} from './projecao'
/** C9. O resumo, o extrato e a capa somam os mesmos lançamentos publicados. */
export function fechar(serie:Evento[],nm:number){
  if(!serie.length||!Number.isInteger(nm)||nm<0||nm>=serie.length)throw Error('Prazo inválido')
  const abertura=serie[0]!,inicial=abertura.fim
  if(abertura.mes!==0||inicial!==abertura.inicio||!Number.isSafeInteger(inicial)||inicial<0||
    abertura.mov!==0||abertura.juro!==0||abertura.ajuste!==0)throw Error('Abertura inválida')
  let anterior=inicial,aportes=0,saques=0,juros=0,ajustes=0
  for(let i=1;i<serie.length;i++){
    const {mes,inicio,mov,juro,ajuste,fim,correcao,reforco,desconto}=serie[i]!
    if(mes!==i||inicio!==anterior||fim!==inicio+mov+juro+ajuste||Math.abs(ajuste)>2||
      ![inicio,mov,juro,ajuste,fim,correcao,reforco,desconto].every(Number.isSafeInteger)||fim<0||
      (i<=nm?mov<0:mov>0))throw Error('Lançamento inválido')
    aportes+=Math.max(0,mov);saques+=Math.max(0,-mov);juros+=juro;ajustes+=ajuste;anterior=fim
    if(![aportes,saques,juros,ajustes,inicial+aportes].every(Number.isSafeInteger))throw Error('Totais')
  }
  if(inicial+aportes-saques+juros+ajustes!==anterior)throw Error('Totais')
  return {inicial,aportes,saques,juros,ajustes,final:anterior}
}
