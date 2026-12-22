/*! Livra.me · JeanCarloEM.com · https://github.com/livra-me/core · Proprietário · RCF.md FT-005 */
import {test,expect,vi} from 'vitest'
import {projetar,evoluir,type Pedido,type Resposta} from '../src/core/ts/projecao'
import {comparar,copiarCapitalizacao} from '../src/web/comparar'
import type {Historico} from '../src/integracoes/rentabilidade'

const original:Pedido={versao:2,perfil:'2.2',data:'2026-12',relacao:'patrimonio',alvo:'mf',serie:true,base:'futura',criterio:'igual',
  dados:{mi:'1000',pm:'0',nm:24,i:'0.01',cm:'0'},aporte:'anual',inflacaoMensal:'0.003'}
const ctx={id:'cdi',janela:{fim:'2026-11',meses:60}}
const ler=async(k:string)=>({mensal:k==='433'?.003:.005,adicional:675,ipcaMais:.008,origem:'SGS '+k} as Historico)
const sinal=new AbortController().signal
async function rodar(e:Pedido){
  const r=evoluir(e)
  expect(r.estado,r.codigo).toBe('unico')
  expect(r.avaliacoes).toBe(1)
  expect(r.passos).toBe(e.dados.nm)
  expect(r.pontos).toEqual([])
  return r
}
async function conferir(r:Resposta){
  expect(r.estado,r.codigo).toBe('unico')
  const copia=structuredClone(r)
  const d=await comparar(r,ctx,sinal,rodar,ler)
  expect(r).toEqual(copia)
  expect(d.colunas[0]!.saldos).toEqual(r.serie!.slice(0,d.nm+1).map(x=>x.fim))
  for(const c of d.colunas)expect(c.final).toBe(d.inicial+d.aportes+c.juros+c.ajustes)
  return d
}
test('X16 · aporte único e alternativa com resultado menor em valores nominais e reais',async()=>{
  const d=await conferir(projetar(original))
  expect(d.colunas.map(c=>c.nome)).toEqual(['100% CDI','Poupança','100% SELIC','IPCA + 6,75% a.a.','Ibovespa','IFIX','IDIV','S&P 500 em reais','IPCA puro'])
  expect(d.colunas[1]!.final).toBe(Math.round(100000*1.005**24))
  expect(d.colunas.at(-1)!.real).toBeCloseTo(1000,8)
  expect(d.colunas[0]!.final).toBeGreaterThan(d.colunas[1]!.final)
})
test('X16 · aporte descoberto é fixo, sem inversão, mesmo com pausas, IR, reforço e vetor de inflação',async()=>{
  const r=projetar({...original,alvo:'pm',criterio:'primeiro',dados:{mi:'100',nm:30,i:'0',cm:'0',mf:'20000'},
    precos:Array.from({length:30},(_,i)=>i%2?'0.003':'0.002'),sazonal:{pausas:[2,4],mes:3,reforco:'300'},
    retorno:'bruto',impostoGanho:'0.15'})
  const d=await conferir(r)
  const e=copiarCapitalizacao(r,'0.005')
  expect(+e.dados.pm!).toBe(r.valor)
  expect(e.impostoGanho).toBe('0.15')
  expect(evoluir(e).serie!.map(x=>x.mov)).toEqual(r.serie!.map(x=>x.mov))
  expect(d.colunas[1]!.final).toBeGreaterThan(d.colunas[0]!.final)
})
test('X16 · prazo descoberto, taxa variável, saque excluído e mês único',async()=>{
  const r=projetar({...original,alvo:'nm',criterio:'primeiro',dados:{mi:'0',pm:'100',cm:'0',i:'0',mf:'1999'},aporte:'fixo'})
  expect((await conferir(r)).nm).toBe(20)
  const aposentadoria=projetar({...original,relacao:'renda',base:'hoje',alvo:'pa',criterio:'ultimo',retornos:['0.02','0','0'],
    dados:{mi:'1000',pm:'50',nm:1,na:2,i:'0.02',ca:'0',cm:'0'}})
  const d=await conferir(aposentadoria)
  expect(d.colunas[0]!.final).toBe(107000)
  expect(d.colunas[1]!.final).toBe(105500)
  expect(d.colunas[0]!.saldos).toHaveLength(2)
})
test('X16 · falha parcial, inconsistência, cancelamento e tempo zero',async()=>{
  const r=projetar(original),executar=vi.fn(rodar)
  const d=await comparar(r,ctx,sinal,executar,async k=>{if(k==='433')throw Error();return ler(k)})
  expect(d.ausentes).toEqual(['IPCA+','IPCA puro'])
  expect(executar).toHaveBeenCalledTimes(6)
  await expect(comparar(r,ctx,AbortSignal.abort(),executar,ler)).rejects.toThrow()
  expect(executar).toHaveBeenCalledTimes(6)
  await expect(comparar(r,ctx,sinal,async e=>{const v=evoluir(e);v.serie![1]!.mov++;return v},ler)).rejects.toThrow(/incompatíveis/)
  await expect(comparar(projetar({...original,dados:{...original.dados,nm:0}}),ctx,sinal,rodar,ler)).rejects.toThrow()
})

import {variacao,percentual} from '../src/web/formato'
test('X18 · arredondar em sentido conservador e preservar a base',async()=>{
  expect(variacao(1,0)).toBe('Sem base')
  expect(variacao(2,3)).toBe('-33,34%')
  expect(variacao(4,3)).toBe('+33,33%')
  expect(variacao(5001,5000)).toBe('+0,02%')
  expect(percentual(.009999)).toBe('0,99%')
  expect(percentual(.009999,true)).toBe('1,00%')
  expect(percentual(-.009999)).toBe('-1,00%')
  const d=await conferir(projetar(original))
  const a=d.colunas[1]!,b=d.colunas[0]!
  expect(a.variacao).toBe(variacao(a.final,b.final))
  expect(a.impacto).toBe((Math.floor(100*(a.real-b.real))/100).toFixed(2).replace('.',','))
})
