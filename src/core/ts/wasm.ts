// Livra.me · JeanCarloEM.com · https://github.com/livra-me/core · Proprietário · RCF.md FT-005
import type {Fase,Observar} from './contrato'
import {motor} from './index'

export function criarWasm(modulo:WebAssembly.Module){
  let observar:Observar|undefined
  const instancia=new WebAssembly.Instance(modulo,{env:{
    linha:(s:number,j:number,p:number)=>observar?.(s,j,p)
  }})
  const calcular=instancia.exports.fase
  if(typeof calcular!=='function') throw Error('WASM incompatível')
  const fase:Fase=(b,p,n,i,c,emitir)=>{
    // Um observador pode iniciar outra simulação na mesma instância.
    const anterior=observar
    observar=emitir
    try { return calcular(b,p,n,i,c,Number(!!observar)) }
    finally { observar=anterior }
  }
  return {fase,resolver:motor(fase,'rust-wasm-v2')}
}
