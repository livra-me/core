/*! Livra.me · JeanCarloEM.com · https://github.com/livra-me/core · Proprietário · RCF.md FT-005 */
import {test,expect} from 'vitest'
import {projetar,type Pedido} from '../src/core/ts/projecao'

const saque:Pedido={versao:2,perfil:'2.2',data:'2026-12',relacao:'retirada',criterio:'ultimo',base:'hoje',
 serie:true,aporte:'anual',inflacaoMensal:'-0.25',dados:{mi:'1',na:5,i:'0',ca:'0',mf:'0'}}
test('C4 · explicita a diferença entre centavos publicados e poder previsto sob deflação',()=>{
 const r=projetar(saque)
 expect(r.unidade).toBe('BRL')
 expect(r.valor).toBe(0.43)
 const l=r.serie![5]!
 expect(l.mov).toBe(-10)
 expect(l.conferencia).toEqual({diferenca:-1,inferior:38,superior:46})
})
test('C4 · saldo final impossível mantém o primeiro déficit sem sugerir zero',()=>{
 const r=projetar({...saque,criterio:'igual',inflacaoMensal:'0',dados:{mi:'1',na:5,i:'0',ca:'0',pa:'0.51'}})
 expect(r).toMatchObject({estado:'nenhum',diagnostico:{campo:'mf',motivo:'deficit'}})
 expect(r.valor).toBeUndefined()
 expect(r.pontos[0]!.deficit?.mes).toBe(2)
})
test('C3 · não aceita dados em lista nem inflação dada como alvo e premissa',()=>{
 expect(projetar({...saque,dados:[] as unknown as Pedido['dados']}).codigo).toBe('contrato')
 expect(projetar({...saque,alvo:'pi',inflacaoMensal:undefined,dados:{...saque.dados,pa:'1',pi:'0'}}).codigo).toBe('conflito')
})
