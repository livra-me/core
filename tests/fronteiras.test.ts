/*! Livra.me · JeanCarloEM.com · https://github.com/livra-me/core · Proprietário · RCF.md FT-005 */
import {test,expect} from 'vitest'
import Decimal from 'decimal.js'
import {projetar,type Pedido} from '../src/core/ts/projecao'
import {fechar} from '../src/core/ts/fechamento'

const D=Decimal.clone({precision:96,rounding:Decimal.ROUND_HALF_EVEN})
const centavos=(x:Decimal)=>x.times(100).toDecimalPlaces(0).toNumber()
const fator=(serie:string[],n:number)=>serie.slice(0,n).reduce((s,x)=>s.mul(new D(1).plus(x)),new D(1))

// C3–C10. Com todos os saques posteriores aos depósitos, o valor presente dos
// fluxos determina o menor capital inicial. Não itera sobre candidatos do motor.
test.each([['-0.013','0.021'],['0.021','-0.013'],['0','0']])('N11 · transição com inflação %s para %s',(ultimo,primeiro)=>{
  const nm=25,na=26
  const precos=Array.from({length:nm+na},(_,j)=>j===nm-1?ultimo!:j===nm?primeiro!:['0.004','0','-0.002'][j%3]!)
  const retornos=precos.map((_,j)=>['0.01','-0.007','0.005','0.002'][j%4]!)
  const pedido:Pedido={versao:2,perfil:'2.2',relacao:'renda',base:'hoje',data:'2026-12',serie:true,
    aporte:'anual',criterio:'primeiro',alvo:'mi',liquido:true,precos,retornos,inflacaoMensal:'0',
    dados:{nm,na,i:'0',cm:'0',ca:'0',pm:'200',pa:'850',ir:'0.15'},
    sazonal:{pausas:[2,12],mes:12,reforco:'300'}}
  const fluxos=precos.map((_,j)=>{
    if(j>=nm)return fator(precos,j+1).mul(-1000) // 850 líquidos
    if(j%12===11)return new D(300)
    if(j%12===1)return new D(0)
    return fator(precos,j-j%12).mul(200)
  })
  const vp=fluxos.map((f,j)=>f.div(fator(retornos,j+1)))
  const inicial=vp.reduce((s,x)=>s.minus(x),new D(0)).times(100).ceil().div(100)
  const r=projetar(pedido)
  expect(r.estado).toBe('unico')
  expect(r.valor).toBe(+inicial)
  expect(r.pontos.find(p=>p.valor===+inicial.minus('0.01'))?.viavel).toBe(false)
  const serie=r.serie!
  expect(serie).toHaveLength(52)
  for(let m=1;m<=51;m++){
    const linha=serie[m]!
    const saldo=vp.slice(0,m).reduce((s,x)=>s.plus(x),inicial).mul(fator(retornos,m))
    expect(linha.fim).toBe(centavos(saldo))
    expect(linha.mov).toBe(centavos(fluxos[m-1]!))
    expect(linha.inicio).toBe(serie[m-1]!.fim)
    expect(linha.inicio+linha.mov+linha.juro+linha.ajuste).toBe(linha.fim)
    if(m>nm){
      expect(linha.parcelaReal).toBe(850)
      expect(linha.publicadoReal).toBe(centavos(new D(-linha.mov).div(100).mul('0.85').div(fator(precos,m)))/100)
    }
  }
  expect(fechar(serie,nm).final).toBe(serie[51]!.fim)
})
