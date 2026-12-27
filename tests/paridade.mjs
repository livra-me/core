// Livra.me · JeanCarloEM.com · https://github.com/livra-me/core · MPL-2.0 · FT-025 N2
/** Compara relatórios nativos já validados com os mesmos pedidos web, sem gerar expectativas. */
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdtempSync,readFileSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import {comparar,suite,validar} from './gabarito.mjs'

const alvos=process.argv.slice(2)
assert(alvos.length>0&&new Set(alvos).size===alvos.length,'Informe os destinos nativos sem repetição')
const matriz=JSON.parse(readFileSync('config/alvos-core.json'))
const casos=suite(),assinatura=readFileSync('tests/suite-v5.sha256','utf8').trim()
const dir=mkdtempSync('dist/core/web-')
execFileSync(process.env.PYTHON||'python',['-B','-m','zipfile','-e','dist/core/livra-wasm32-browser.zip',dir])
const ts=await validar(dir)
comparar(casos,ts,await validar(dir,true))
for(const alvo of alvos){
  assert(Object.hasOwn(matriz,alvo),alvo)
  const rel=JSON.parse(readFileSync('dist/provas/'+alvo+'.json'))
  assert.equal(rel.target,matriz[alvo])
  assert.equal(rel.fallback,false)
  assert.equal(rel.suite,assinatura)
  const bytes=readFileSync('dist/core/livra-'+alvo+'.zip')
  assert.equal(rel.sha256,createHash('sha256').update(bytes).digest('hex'))
  assert.equal(Object.keys(rel.casos).length,casos.length)
  assert(Number.isSafeInteger(rel.memoria)&&rel.memoria>0)
  if(process.env.REVISAO_PROVA)assert.equal(rel.commit,process.env.REVISAO_PROVA)
  const nativo=casos.map(({id,operacao})=>{
    const item=rel.casos[id]
    assert.equal(item.estado,'aprovado',id)
    assert.equal(item.operacao,operacao,id)
    assert.match(item.observado.motor,/^rust-nativo-/,id)
    return item.observado
  })
  console.log(alvo,rel.sha256)
  comparar(casos,ts,nativo)
}
