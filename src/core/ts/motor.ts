/*! Livra.me · JeanCarloEM.com · https://github.com/livra-me/core · MPL-2.0 · FT-016 N12 */
import {fase} from './calculos'
import {resolver} from './index'
import {iniciarMotor as iniciarTS} from './puro'
import {criarWasm} from './wasm'
export {fase,resolver,criarWasm}
export {argumentos,fases,executarCompatibilidade,type Operacao} from './compatibilidade'

declare const __HASH_MOTOR__:string
declare const __BYTES_MOTOR__:number

/** Carrega somente o WASM da mesma entrega, antes de iniciar qualquer operação v2. */
export async function iniciarMotor(){
  try{
    const url=new URL('motor.wasm',import.meta.url)
    const r=await fetch(url,{credentials:'omit',redirect:'error',referrerPolicy:'no-referrer',
      signal:AbortSignal.timeout(5000)})
    if(r.status!==200||!r.body)throw Error('Módulo indisponível')
    const leitor=r.body.getReader(),bytes=new Uint8Array(__BYTES_MOTOR__)
    let n=0
    for(;;){
      const {done,value}=await leitor.read()
      if(done)break
      if(n+value.length>bytes.length){await leitor.cancel();throw Error('Módulo excedente')}
      bytes.set(value,n)
      n+=value.length
    }
    const hash=await crypto.subtle.digest('SHA-256',bytes)
    if(n!==bytes.length||Array.from(new Uint8Array(hash),b=>b.toString(16).padStart(2,'0')).join('')!==__HASH_MOTOR__)
      throw Error('Módulo divergente')
    return {...criarWasm(await WebAssembly.compile(bytes)),motor:'rust-wasm-v2' as const}
  }catch{
    // A escolha antecede a emissão de linhas. Nenhum callback de cliente é repetido.
    return iniciarTS()
  }
}
