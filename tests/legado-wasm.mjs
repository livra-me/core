// Livra.me · JeanCarloEM.com · https://github.com/livra-me/core · MPL-2.0 · FT-025 N3
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {criarWasm,argumentos,fases} from '../dist/core/browser/motor.js'
const api=criarWasm(new WebAssembly.Module(readFileSync('dist/core/browser/motor.wasm')))
const p={mi:0,i:.01,cm:0,ca:0,pm:100,pa:100,nm:12,na:12,mf:0,x0:0,idade:480,corrigir:0}
const casos={fv:{...p,mi:100},pm:{...p,na:0,pa:0,mf:1200},pa:p,na:p,xai:p,nmflex:{...p,na:24},nmx:{...p,mf:1200}}
const snapshots=readFileSync('tests/__snapshots__/compatibilidade.test.ts.snap','utf8')
const falhas=[]
function comparar(a,b,caminho){
  if(a===b)return
  if(a&&b&&typeof a==='object'&&typeof b==='object'&&Array.isArray(a)===Array.isArray(b)){
    for(const k of new Set([...Object.keys(a),...Object.keys(b)]))comparar(a[k],b[k],caminho+'.'+k)
  }else falhas.push([caminho,a,b])
}
for(const [nome,parametros] of Object.entries(casos)){
  const executar=(op,params)=>api.executar(op,{nome,parametros,...params})
  const esperado=JSON.parse(snapshots.split('de '+nome+' sem banco ou servidor 1')[1].split('= `"')[1].split('"`;')[0])
  assert.deepEqual(executar('argumentos',{}),argumentos(nome,parametros))
  const r=executar('executarCompatibilidade',{sugestao:{i:.012}})
  comparar(r,esperado,nome)
  if(Array.isArray(r))assert.deepEqual(executar('fases',{resultado:r[0]}),JSON.parse(JSON.stringify(fases(nome,r[0]))))
}
assert.equal(falhas.length,0,JSON.stringify(falhas.slice(0,8)))
console.log('N3 · sete regressões históricas WASM sem executor externo')
