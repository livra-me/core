// Livra.me · JeanCarloEM.com · https://github.com/livra-me/core · Proprietário · RCF.md FT-005
import { expect, test } from 'vitest'
import { vetores } from './vetores'
import { oraculo } from './oraculo'
test('C6 · vetores conferidos independentemente',()=>{
  for(const [b,p,n,i,c,esperado] of vetores) expect(oraculo(b,p,n,i,c)).toBe(esperado)
})
