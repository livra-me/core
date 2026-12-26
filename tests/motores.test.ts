// Livra.me · JeanCarloEM.com · https://github.com/livra-me/core · Proprietário · RCF.md FT-005
import {test,expect} from 'vitest'
import {readFileSync} from 'node:fs'
import {fase,par} from '../src/core/ts/calculos'
import {resolver} from '../src/core/ts'
import {criarWasm} from '../src/core/ts/wasm'
import {base,vetores} from './vetores'
import {oraculo} from './oraculo'
import type {Entrada} from '../src/core/ts/contrato'

const wasm=criarWasm(new WebAssembly.Module(readFileSync('dist/core/motor.wasm')))
test('N12 · cálculo aninhado e falha de observador não afetam os demais meses',()=>{
  const saldos:number[]=[]
  wasm.fase(0,100,3,0,0,s=>{
    saldos.push(s)
    expect(wasm.fase(1,1,1,0,0)).toBe(2)
    expect(()=>wasm.fase(0,0,1,0,0,()=>{throw Error('interromper')})).toThrow('interromper')
  })
  expect(saldos).toEqual([100,200,300])
  expect(wasm.fase(0,100,1,0,0)).toBe(100)
  expect(saldos).toHaveLength(3)
})
test('N4 · vetores e 128 fluxos reproduzíveis nas duas linguagens',()=>{
  let seed=1947
  const inteiro=(max:number)=>{seed=seed*16807%2147483647;return seed%max}
  const lista=[...vetores.map(v=>v.slice(0,5) as [number,number,number,number,number])]
  for(let t=0;t<128;t++) lista.push([inteiro(1e5),inteiro(2000)-1000,inteiro(180),
    (inteiro(40)-20)/1000,(inteiro(30)-15)/100])
  for(const a of lista){
    const valor=fase(...a)
    expect(wasm.fase(...a)).toBe(valor)
    expect(par(valor)).toBe(oraculo(...a))
  }
})
test('C4 · empate para o par',()=>{
  expect([1.005,1.015,-1.015].map(v=>par(v))).toEqual([1,1.02,-1.02])
})
const casos:[Partial<Entrada>,string,number?][]=[
  [{serie:true},'unico',122.11],
  [{dados:{mi:'1',pm:'0',nm:1,i:'0.015',cm:'0'}},'unico',1.02],
  [{dados:{mi:'100',pm:'10',nm:2,mf:'122.11',cm:'0'},alvo:'i'},'unico',0.01],
  [{dados:{mi:'0',mf:'1200',nm:12,i:'0',cm:'0.1'},alvo:'pm'},'unico',100],
  [{relacao:'retirada',alvo:'mi',dados:{pa:'100',na:12,ca:'0',i:'0',mf:'0'}},'unico',1200],
  [{relacao:'renda',alvo:'pa',dados:{mi:'0',pm:'100',nm:12,na:12,i:'0',cm:'0',ca:'0'},serie:true},'unico',100],
  [{alvo:'nm',base:'hoje',dados:{mi:'1200',pm:'100',i:'0',cm:'1',mf:'1200'},horizonteMeses:24},'multiplo'],
  [{alvo:'nm',dados:{mi:'100',pm:'0',i:'0',cm:'0',mf:'90'}},'nenhum'],
  [{alvo:'nm',dados:{mi:'100',pm:'0',i:'0',cm:'0',mf:'100'}},'indeterminado'],
  [{dados:{...base.dados,nm:1441}},'invalido'],
  [{dados:{...base.dados,i:'-1'}},'invalido'],
  [{dados:{...base.dados,i:'-0.1',nm:1}},'unico',100],
  [{dados:{...base.dados,mi:'100',nm:0,ir:'0.15'},liquido:true},'unico',85],
  [{dados:{...base.dados,mi:'1000000000000',nm:1440,i:'1'}},'inconclusivo']
]
test.each(casos)('C2 a C6 · %j',async(extra,estado,valor)=>{
  const entrada={...base,...extra}
  const r=await resolver(entrada)
  expect(r.estado).toBe(estado)
  expect(r.valor).toBe(valor)
  expect(await wasm.resolver(entrada)).toEqual({...r,motor:'rust-wasm-v2'})
  if(estado==='multiplo') expect(r.candidatos).toEqual([0,12,24])
  if(extra.serie) expect(r.serie?.length).toBe(extra.relacao==='renda'?25:3)
})
test('cancelamento',async()=>expect((await resolver(base,AbortSignal.abort())).estado).toBe('cancelado'))
