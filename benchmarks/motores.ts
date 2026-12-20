// Livra.me · JeanCarloEM.com · https://github.com/livra-me/core · Proprietário · RCF.md FT-005
import {writeFileSync,readFileSync} from 'node:fs'
import {cpus,release} from 'node:os'
import {createHash} from 'node:crypto'
import {fase} from '../src/core/ts/calculos'
import {criarWasm} from '../src/core/ts/wasm'
import {test,expect} from 'vitest'

test('N5 · ensaio exploratório de saldo, lote de 100',()=>{
  const bytes=readFileSync('dist/core/motor.wasm')
  const wasm=criarWasm(new WebAssembly.Module(bytes))
  const amostras:Record<string,number[]>={}
  for(const n of [1,12,360,840,1320,1440]){
    const motores=[fase,wasm.fase]
    for(let t=0;t<110;t++){
      motores.reverse()
      for(const f of motores){
        const id=(f===fase?'ts':'wasm')+n
        let soma=0
        const inicio=performance.now()
        for(let j=0;j<100;j++) soma+=f(j,100,n,0.005,0.03)
        const ms=performance.now()-inicio
        expect(soma).toBeGreaterThan(0)
        if(t>=10) (amostras[id]??=[]).push(ms)
      }
    }
  }
  for(const [id,a] of Object.entries(amostras)){
    const ordem=a.slice().sort((a,b)=>a-b)
    console.log(id,ordem[49]!.toFixed(4),ordem[94]!.toFixed(4))
  }
  writeFileSync('dist/core/amostras.json',JSON.stringify({cpu:cpus()[0]?.model,so:release(),
    node:process.version,sha256:createHash('sha256').update(bytes).digest('hex'),amostras}))
})
