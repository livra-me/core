/*! Livra.me · JeanCarloEM.com · https://github.com/livra-me/core · Proprietário · RCF.md FT-005 */
import {projetar,type Pedido} from '../core/ts/projecao'
/** A comparação varia somente o retorno e integra o mesmo pedido. */
self.onmessage=({data}:{data:{entrada:Pedido;comparar?:string}})=>{
  const resultado=projetar(data.entrada)
  const comparacao=resultado.estado==='unico'&&data.comparar!==undefined&&resultado.alvo!=='i'?
    projetar({...data.entrada,dados:{...data.entrada.dados,i:data.comparar}}):undefined
  self.postMessage({resultado,comparacao})
}
