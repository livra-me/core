/*! Livra.me · JeanCarloEM.com · https://github.com/livra-me/core · MPL-2.0 · FT-025 N12 */
import {fase} from './calculos'
import {resolver} from './index'
export {fase,resolver}
export {argumentos,fases,executarCompatibilidade,type Operacao} from './compatibilidade'

/** Motor integral da distribuição TS pura. Nenhuma sondagem de rede ou de WebAssembly. */
export async function iniciarMotor(){
  return {...await import('./livra'),fase,resolver,motor:'ts-v2' as const}
}
