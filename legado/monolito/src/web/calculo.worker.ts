/*! Livra.me · JeanCarloEM.com · https://github.com/livra-me/core · Proprietário · RCF.md FT-005 */
import {mensal} from '../core/ts/premissas'
import {projetar,evoluir,type Pedido} from '../core/ts/projecao'
/** Cada comparação isola uma premissa. A referência não é alterada. */
self.onmessage=({data}:{data:{direto?:boolean;entrada:Pedido;anual:{i:boolean;pi:boolean};comparar?:string;adversa?:string;recente?:string}})=>{
  const e=data.entrada
  if(data.direto){self.postMessage({resultado:evoluir(e)});return}
  try{
    if(data.anual.i&&!e.retornos&&e.dados.i!==undefined)e.dados.i=mensal(String(e.dados.i))
    if(data.anual.pi&&!e.precos&&e.inflacaoMensal!==undefined)e.inflacaoMensal=mensal(e.inflacaoMensal)
  }catch{self.postMessage({erro:'Taxa anual fora da faixa de conversão mensal.'});return}
  const resultado=projetar(e)
  const ok=resultado.estado==='unico'
  const comparacao=ok&&data.comparar!==undefined&&resultado.alvo!=='i'?
    projetar({...e,origem:'Retorno alternativo manual',retornos:undefined,dados:{...e.dados,i:data.comparar}}):undefined
  const inflacao=(origem:string,i?:string)=>ok&&i!==undefined&&resultado.alvo!=='pi'?
    projetar({...e,origem,precos:undefined,inflacaoMensal:i}):undefined
  self.postMessage({resultado,comparacao,adversa:inflacao('Inflação alternativa manual',data.adversa),recente:inflacao('Inflação equivalente dos últimos 12 meses consultados',data.recente)})
}
