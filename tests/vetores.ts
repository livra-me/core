// Livra.me · JeanCarloEM.com · https://github.com/livra-me/core · Proprietário · RCF.md FT-005
import type { Entrada } from '../src/core/ts/contrato'
export const base:Entrada={versao:2,relacao:'patrimonio',base:'futura',
  dados:{mi:'100',pm:'10',nm:2,i:'0.01',cm:'0'},alvo:'mf'}
export const vetores = [
  [100,10,2,0.01,0,122.11],
  [1200,-100,12,0,0,0],
  [0,100,12,0,0.1,1200],
  [0,100,13,0,0.1,1310],
  [0,100,24,0,-0.1,2280],
  [100,0,1,-0.1,0,90],
  [100,0,0,0.2,0,100],
  [0,1,1440,0,0,1440]
] as const
