// Livra.me · JeanCarloEM.com · https://github.com/livra-me/core · MPL-2.0 · FT-025 N5
// Ensaio local exploratório. Não substitui os aparelhos e a jornada exigidos por A9.
import {suite,conferir} from '../tests/gabarito.mjs'
import {readFileSync,writeFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {cpus,release} from 'node:os'
import {execFileSync} from 'node:child_process'
import * as ts from '../dist/core/ts/livra.js'
import {criarWasm} from '../dist/core/browser/motor.js'
const bytes=readFileSync('dist/core/browser/motor.wasm')
const wasm=criarWasm(new WebAssembly.Module(bytes))
const motores=[['ts',ts],['wasm',wasm]]
const casos=suite()
const resultados=[]
const sha=b=>createHash('sha256').update(b).digest('hex')
for(const id of ['prazo-0001','prazo-0012','prazo-0360','prazo-0840','prazo-1440',
  'inverter-i','poder-de-compra','vinculado-1440','direto','omissoes']){
  const c=casos.find(v=>v.id===id)
  if(!c||!['projetar','evoluir'].includes(c.operacao))throw Error(id)
  const amostras={ts:[],wasm:[]}
  for(let t=0;t<110;t++){
    for(const [nome,api] of motores.reverse()){
      const inicio=performance.now()
      const r=api[c.operacao](c.entrada)
      const ms=performance.now()-inicio
      conferir(c,r)
      if(r.motor!==(nome==='ts'?'ts-decimal':'rust-wasm-decimal'))throw Error('Contingência')
      if(t>=10)amostras[nome].push(ms)
    }
  }
  for(const [nome,tempos] of Object.entries(amostras)){
    const v=[...tempos].sort((x,y)=>x-y)
    resultados.push({id,nome,tempos,p95:v[94],mediana:(v[49]+v[50])/2})
    console.log(id,nome,'p95',v[94].toFixed(3),'ms')
  }
}
writeFileSync('dist/core/desempenho-local.json',JSON.stringify({cpu:cpus()[0].model,
  plataforma:process.platform,so:release(),node:process.version,wasm:sha(bytes),
  revisao:execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim(),
  ts:sha(readFileSync('dist/core/ts.json')),suite:readFileSync('tests/suite-v3.sha256','utf8').trim(),
  resultados}))
