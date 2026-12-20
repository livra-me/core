/*! Livra.me · JeanCarloEM.com · https://github.com/livra-me/core · Proprietário · RCF.md FT-005 */
import {test,expect} from 'vitest'
import {projetar,type Pedido} from '../src/core/ts/projecao'
import Decimal from 'decimal.js'
const base:Pedido={versao:2,perfil:'2.2',base:'hoje',data:'2026-12',serie:true,relacao:'patrimonio',aporte:'anual',
  criterio:'primeiro',inflacaoMensal:'0',dados:{mi:'0',mf:'1000',nm:12,i:'0.01',cm:'0'}}
test('T5 · confirma o centavo anterior sem retirar uma solução do arredondamento',()=>{
  const r=projetar(base)
  expect(r.valor).toBe(78.85)
  expect(r.pontos.map(v=>v.valor)).toEqual([78.84,78.85])
  expect(r.pontos[0]!.saldo).toBeLessThan(1000)
  expect(projetar({...base,criterio:'igual'}).estado).toBe('nenhum')
})
test('C4 · conversão única, extremos e precisão',()=>{
  const zero={mi:'100',nm:0,i:'0',pm:'0',cm:'0'}
  expect(projetar({...base,criterio:'igual',liquido:true,dados:{...zero,ir:'0.15'}}).valor).toBe(85)
  expect(projetar({...base,criterio:'igual',dados:{...zero,mi:'1',nm:1,i:'0.015'}}).valor).toBe(1.02)
  expect(projetar({...base,criterio:'igual',dados:{...zero,mi:'1',nm:1,i:'0.005'}}).valor).toBe(1)
  expect(projetar({...base,dados:{...zero,pm:'-1'}}).estado).toBe('invalido')
  expect(projetar({...base,dados:{...zero,mi:'1',nm:1440,i:'1'},criterio:'igual'}).estado).toBe('inconclusivo')
  expect(projetar(base,AbortSignal.abort()).estado).toBe('cancelado')
})
test('C6 · primeira e última retirada, série e reconciliação integral',()=>{
  const pi=(1.05**(1/12)-1).toFixed(12)
  const r=projetar({...base,relacao:'renda',inflacaoMensal:pi,
    dados:{mi:'0',nm:240,na:120,pa:'3000',ca:'0',i:'0.004',cm:'0'}})
  expect(r.estado).toBe('unico')
  expect(r.serie![241]!.mov).toBe(-799232)
  expect(r.serie![360]!.mov).toBe(-1296583)
  for(const [j,l] of r.serie!.entries()){
    expect(l.inicio+l.mov+l.juro+l.ajuste).toBe(l.fim)
    if(j>240)expect(l.parcelaReal).toBe(3000)
    if(j)expect(l.inicio).toBe(r.serie![j-1]!.fim)
  }
})
test.each(['anual','mensal','fixo','proprio'] as const)('C8 · histórico variável e calendário %s',aporte=>{
  const precos=Array.from({length:26},(_,j)=>j%3===0?'-0.005':'0.01')
  const retornos=precos.map((_,j)=>j%2?'0.01':'-0.01')
  const r=projetar({...base,aporte,precos,retornos,criterio:'igual',
    dados:{mi:'0',nm:26,pm:'100',i:'0',cm:aporte==='proprio'?'0.05':'0'}})
  let b=new Decimal(0)
  for(let n=0;n<26;n++){
    const m=aporte==='mensal'?n+1:aporte==='anual'?12*Math.floor(n/12):0
    const p=precos.slice(0,m).reduce((a,x)=>a.mul(new Decimal(1).plus(x)),new Decimal(100))
      .mul(new Decimal(aporte==='proprio'?'1.05':1).pow(Math.floor(n/12)))
    b=b.mul(new Decimal(1).plus(retornos[n]!)).plus(p)
    expect(r.serie![n+1]!.fim).toBe(+b.times(100).toFixed(0,6))
  }
})
test('C5 · prazos e limites de saque',()=>{
  const r=projetar({...base,relacao:'retirada',criterio:'ultimo',dados:{mi:'1200',pa:'100',ca:'0',i:'0',mf:'0'}})
  expect(r.valor).toBe(12)
  expect(r.pontos.find(p=>p.valor===13)?.viavel).toBe(false)
  expect(projetar({...base,criterio:'igual',horizonteMeses:24,dados:{mi:'100',pm:'0',mf:'100',cm:'0',i:'0'}}).estado).toBe('indeterminado')
})

test('C3 · leitura nominal e caminho linear para os prazos de uma fase',()=>{
  const r=projetar({...base,base:'futura',criterio:'igual',dados:{mi:'100',pm:'10',nm:2,i:'0.01',cm:'0'}})
  expect(r.valor).toBe(122.11)
  const alvo=projetar({...base,dados:{mi:'0',pm:'1',mf:'1440',i:'0',cm:'0'}})
  expect(alvo.valor).toBe(1440)
  expect(alvo.passos).toBeLessThan(4400)
})

test('C7 · calendário vinculado recalcula a duração em cada candidato',()=>{
  const r=projetar({...base,relacao:'renda',vincular:true,horizonteMeses:24,
    dados:{mi:'0',pm:'100',pa:'100',cm:'0',ca:'0',i:'0'}})
  expect(r.valor).toBe(12)
  expect(r.serie).toHaveLength(25)
  expect(r.pontos.find(p=>p.valor===11)?.viavel).toBe(false)
})
test('D6 · deflação e diferença entre o valor real teórico e o publicável',()=>{
  const r=projetar({...base,relacao:'retirada',criterio:'ultimo',inflacaoMensal:'-0.25',
    dados:{mi:'1',na:5,i:'0',ca:'0',mf:'0'}})
  expect(r.estado).toBe('unico')
  expect(r.serie!.slice(1).every(l=>l.parcelaReal===r.valor)).toBe(true)
  expect(r.serie!.slice(1).some(l=>l.publicadoReal!==r.valor)).toBe(true)
})
test('C1 · vigência do perfil, cobertura incompleta e ausência de inflação',()=>{
  for(const op of [{perfil:'2.1' as '2.2'},{precos:['0']},{inflacaoMensal:''},{inflacaoMensal:'-1'}])
    expect(projetar({...base,...op}).estado).toBe('invalido')
})
