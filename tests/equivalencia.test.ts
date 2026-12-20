/*! Livra.me · JeanCarloEM.com · https://github.com/livra-me/core · Proprietário · RCF.md FT-005 */
import {test,expect} from 'vitest'
import Decimal from 'decimal.js'
import {projetar,type Pedido} from '../src/core/ts/projecao'
import {longevidade,mensal} from '../src/core/ts/premissas'
import {arquivo,lerPlano} from '../src/web/arquivo'
import {extrato} from '../src/web/relatorio'

const base:Pedido={versao:2,perfil:'2.2',data:'2026-12',aporte:'anual',relacao:'patrimonio',criterio:'igual',
  base:'futura',serie:true,inflacaoMensal:'0',dados:{mi:'0',pm:'500',cm:'0',nm:12,i:'0'}}
test('C10 · pausas de janeiro e fevereiro e reforço nominal em dezembro',()=>{
  const sazonal={pausas:[1,2],mes:12,reforco:'1300'}
  const r=projetar({...base,sazonal})
  expect(r.valor).toBe(6300)
  expect(r.serie![1]!.mov).toBe(0)
  expect(r.serie![12]).toMatchObject({mov:180000,reforco:130000,correcao:0})
  expect(extrato(r).aportes).toBe(630000)
  const inv=projetar({...base,sazonal,criterio:'primeiro',base:'hoje',inflacaoMensal:mensal('0.05'),
    dados:{mi:'0',mf:'6000',cm:'0',nm:12,i:'0'}})
  expect(inv.valor).toBe(500)
  expect(inv.avaliacoes).toBeLessThan(12)
  expect(projetar({...base,sazonal:{...sazonal,pausas:[1,1]}}).estado).toBe('invalido')
})
test('C4 · sem tributação duplicada, prejuízo sem crédito',()=>{
  const p:Pedido={...base,impostoGanho:'0.15',retorno:'bruto',dados:{...base.dados,nm:2,pm:'0',mi:'1000'},retornos:['0.1','-0.1']}
  const r=projetar(p)
  expect(r.valor).toBe(976.5)
  expect(r.serie!.map(v=>v.desconto)).toEqual([0,1500,0])
  expect(projetar({...p,retorno:'liquido'}).codigo).toBe('imposto-duplicado')
  expect(projetar({...p,liquido:true,dados:{...p.dados,ir:'0.15'}}).codigo).toBe('imposto-duplicado')
})
test('C7 · recuperação independente de taxas, inflação e imposto',()=>{
  const i=projetar({...base,dados:{mi:'100',pm:'10',nm:2,mf:'122.11',cm:'0'}})
  expect(i.valor).toBe(.01)
  const pi=projetar({...base,base:'hoje',alvo:'pi',inflacaoMensal:undefined,dados:{mi:'121',pm:'0',nm:2,mf:'100',cm:'0',i:'0'}})
  expect(pi.valor).toBe(.1)
  expect(projetar({...base,liquido:true,dados:{mi:'100',pm:'0',nm:0,mf:'85',cm:'0',i:'0'}}).valor).toBe(.15)
  expect(projetar({...base,aporte:'proprio',dados:{mi:'0',pm:'100',nm:13,mf:'1310',i:'0'}}).valor).toBe(.1)
  expect(projetar({...base,relacao:'retirada',dados:{mi:'1310',pa:'100',na:13,mf:'0',i:'0'}}).valor).toBe(.1)
})
test('C2b · origem condicional, piso, extensão e grupo aberto sem extrapolação',()=>{
  const tabua={origem:'sintética',ano:2026,grupo:'teste',revisao:'a',aberta:120,
    linhas:Array.from({length:61},(_,i)=>({idade:i+60,vida:Math.max(1,28-i),sobreviventes:100000*.9**i}))}
  const politica={versao:'teste',justificativa:'apenas vetor',margem:180,epsilon:.02}
  expect(longevidade(721,tabua,politica)).toMatchObject({H:1236,media:335,margem:180})
  expect(longevidade(721,tabua,politica,1260).H).toBe(1260)
  expect(()=>longevidade(721,{...tabua,aberta:95},politica)).toThrow()
  expect(()=>longevidade(721,tabua)).toThrow()
  const r=projetar({...base,base:'hoje',relacao:'renda',idade:480,vincular:true,estimativa:{tabua,politica},criterio:'ultimo',
    dados:{mi:'0',pm:'500',nm:240,i:'0.005',cm:'0',ca:'0'}})
  expect(r.sobrevida!.H).toBe(1236)
  expect(r.serie).toHaveLength(757)
})
test('C2 · início tardio sem financiar um único saque não é aposentadoria',()=>{
  expect(projetar({...base,relacao:'renda',vincular:true,horizonteMeses:12,minimoRenda:1,criterio:'primeiro',
    dados:{mi:'0',pm:'1',pa:'100',cm:'0',ca:'0',i:'0'}}).estado).toBe('nenhum')
})
// Oráculo independente por soma de fluxos descontados, sem a recorrência do motor.
test('N11 · 780 vencimentos e fronteira do centavo por valor presente em 90 dígitos',()=>{
  const D=Decimal.clone({precision:90,rounding:Decimal.ROUND_HALF_EVEN})
  const pi=mensal('0.05')
  const e:Pedido={...base,base:'hoje',relacao:'renda',criterio:'primeiro',inflacaoMensal:pi,
    dados:{mi:'0',pa:'3000',nm:240,na:540,cm:'0',ca:'0',i:'0.006'}}
  const r=projetar(e)
  expect(r.estado).toBe('unico')
  const q=new D('1.006'),f=new D(1).plus(pi)
  let valor=new D(0)
  for(let g=1;g<=780;g++){
    const pagamento=g<=240?new D(r.valor!).times(f.pow(12*Math.floor((g-1)/12))):f.pow(g).times(-3000)
    valor=valor.plus(pagamento.div(q.pow(g)))
    const linha=r.serie![g]!
    expect(linha.fim).toBe(+valor.times(q.pow(g)).times(100).toFixed(0))
    expect(linha.mov).toBe(+pagamento.times(100).toFixed(0))
    if(g>240)expect(linha.parcelaReal).toBe(3000)
  }
  expect(valor.gte(0)).toBe(true)
  expect(r.pontos.find(p=>p.valor===+(r.valor!-.01).toFixed(2))!.viavel).toBe(false)
})

test('C11 · idades vinculadas, duração até o último saque e portabilidade sem conta',()=>{
  const p:Pedido={...base,base:'hoje',relacao:'renda',retorno:'bruto',alvo:'na',minimoRenda:1,criterio:'ultimo',
    dados:{mi:'1200',pm:'100',nm:12,pa:'100',ca:'0',cm:'0',i:'0'}}
  const idades={atual:720,aposentadoria:732,final:756}
  for(const e of [{...p,calcularIdade:'atual' as const,horizonteMeses:756},{...p,calcularIdade:'final' as const,idade:720}]){
    expect(projetar(e).idades).toEqual(idades)
    const json=arquivo(e)
    expect(projetar(lerPlano(json).e).idades).toEqual(idades)
    expect(()=>lerPlano(JSON.stringify({...e,serie:undefined,uid:'conta'}))).toThrow()
  }
  expect(projetar({...p,alvo:'nm',criterio:'primeiro',calcularIdade:'aposentadoria',idade:720,
    dados:{...p.dados,nm:undefined,na:24}}).estado).toBe('invalido')
  expect(projetar({...p,alvo:'nm',criterio:'primeiro',calcularIdade:'aposentadoria',idade:720,
    dados:{mi:'1200',pm:'100',na:24,pa:'100',ca:'0',cm:'0',i:'0'}}).idades).toEqual(idades)
})
