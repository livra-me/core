/*! Livra.me · JeanCarloEM.com · https://github.com/livra-me/core · Proprietário · RCF.md FT-005 */
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {combinar,executar,resumir} from '../scripts/indicadores.mjs'
const anterior=JSON.parse(readFileSync('src/web/public/indicadores.json'))
test('reprodução integral com fontes preservadas',async()=>executar(true))
test('falha parcial de fonte e divergência numérica preservam as versões individuais',async()=>{
  const atualizar=async k=>{
    if(k==='433')throw Error('falha simulada')
    const x=structuredClone(anterior.d[k])
    x.t++
    if(k==='195')x.j[60][2]=9
    return {x,bruto:[]}
  }
  const {dados,falhas}=await combinar(anterior,atualizar)
  assert.deepEqual(falhas.sort(),['195','433'])
  assert.deepEqual(dados.d['195'],anterior.d['195'])
  assert.deepEqual(dados.d['433'],anterior.d['433'])
  assert.deepEqual(dados.d['4390'].j,resumir('4390',dados.d['4390']))
  await assert.rejects(combinar(null,atualizar))
})
test('sem mudanças e sem fontes válidas, nada pode avançar',async()=>{
  const r=await combinar(anterior,async()=>{throw Error('offline simulado')})
  assert.equal(r.falhas.length,4)
  assert.deepEqual(r.dados.d,anterior.d)
  assert.deepEqual(r.origens,{})
})
