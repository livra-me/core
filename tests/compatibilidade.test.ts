/*! Livra.me · JeanCarloEM.com · https://github.com/livra-me/core · MPL-2.0 · RCF.md FT-005 */
import {test,expect} from 'vitest'
import {execFileSync} from 'node:child_process'
import {createRequire} from 'node:module'
import {argumentos,executarCompatibilidade,fases,type Operacao} from '../src/core/ts/compatibilidade'
import {projetar} from '../src/core/ts/projecao'

const legado=createRequire(import.meta.url)('../legado/backend/calc.js')
const nomes={fv:'__fv',pm:'__pm',pa:'__pa',na:'__na',xai:'__xai',nmflex:'__nmFlex',nmx:'__nmX'}
const p={mi:0,i:.01,cm:0,ca:0,pm:100,pa:100,nm:12,na:12,mf:0,x0:0,idade:480,corrigir:0}
const casos={
 fv:{...p,mi:100},pm:{...p,na:0,pa:0,mf:1200},pa:p,na:p,xai:p,nmflex:{...p,na:24},nmx:{...p,mf:1200}
}
const motor:Parameters<typeof executarCompatibilidade>[3]=(nome,args)=>new Promise((resolve,reject)=>{
  const r=legado[nomes[nome]](...args,null,resolve)
  if(r)reject(Error())
})
test.each(Object.keys(casos) as Operacao[])('N3 · congelar todos os campos de %s sem banco ou servidor',async nome=>{
 const r=await executarCompatibilidade(nome,casos[nome],{i:.012},motor)
 if(nome==='na'){
   await expect(motor(nome,argumentos(nome,p))).rejects.toThrow('toFixed')
   expect(r).toHaveProperty('ERRO')
   const novo=projetar({versao:2,perfil:'2.2',data:'2026-12',base:'hoje',relacao:'renda',criterio:'ultimo',aporte:'fixo',
      inflacaoMensal:'0',dados:{mi:'0',pm:'100',pa:'100',i:'0.01',cm:'0',ca:'0',nm:12}})
   expect(novo.valor).toBe(13)
 }else{
   if(!Array.isArray(r))throw Error(nome)
   const f=fases(nome,r[0])
   expect((f.acumulacao??f.retirada)!.saldo.length).toBe((f.acumulacao??f.retirada)!.movimentos.length+1)
   if(nome==='xai')expect(f.retirada!.movimentos[0]).toBe(-100)
   expect(r[2]).toEqual({i:.012})
 }
 // O legado arquivado usa Math.pow. Rodar a referência histórica sem alterar
 // o processo de teste e conferir também cada campo devolvido pelo runtime atual.
 let referencia=r
 if((nome==='pm'||nome==='pa')&&Math.pow(1.012,12)!==1.1538946241825863){
   expect(Math.pow(1.012,12)).toBe(1.153894624182586)
   const original:typeof motor=async(op,args)=>JSON.parse(execFileSync(process.execPath,[
     '--no-use-std-math-pow','-e',
     "const m=require('./legado/backend/calc.js');m[process.argv[1]](...JSON.parse(process.argv[2]),null,x=>process.stdout.write(JSON.stringify(x)))",
     nomes[op],JSON.stringify(args)
   ],{encoding:'utf8',timeout:10000}))
   referencia=await executarCompatibilidade(nome,casos[nome],{i:.012},original)
   if(!Array.isArray(referencia))throw Error(nome)
   const moderno=structuredClone(referencia)
   const fluxo=moderno[1][nome]
   if(!Array.isArray(fluxo))throw Error(nome)
   // Vencimento zero da segunda simulação. Bases 1.200 e −1.282, i=1,2%, n=12.
   const parcela=(q:number)=>(nome==='pm'?1200:-1282)*(.012*q/(q-1))
   expect(fluxo[0]).toBe(parcela(1.1538946241825863))
   fluxo[0]=parcela(1.153894624182586)
   expect(JSON.stringify(r)).toBe(JSON.stringify(moderno))
 }
 expect(JSON.stringify(referencia)).toMatchSnapshot()
})
test('N3 · idade, correção, x0 e limites sem inferir mi',()=>{
 expect(argumentos('nmflex',{...p,mi:500})).toEqual([480,0,.01,0,100,0,100,12,true,0])
 expect(argumentos('nmx',{...p,corrigir:1,mf:500})).toEqual([0,500,.01,0,100,480,500])
 expect(()=>argumentos('pa',{})).toThrow()
})
