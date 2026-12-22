/*! Livra.me · JeanCarloEM.com · https://github.com/livra-me/core · Proprietário · RCF.md FT-005 */
import {test,expect} from 'vitest'
import {readFileSync} from 'node:fs'
import {descritivo,trajetoria,valido,type PerfilMensal} from '../src/integracoes/trajetoria'
import {validarCatalogo} from '../src/integracoes/rentabilidade'
import {type Consolidado,escala} from '../src/integracoes/consolidado'
import {projetar,type Pedido} from '../src/core/ts/projecao'
import {arquivo,lerPlano} from '../src/web/arquivo'

const dados:Consolidado=JSON.parse(readFileSync('src/web/public/indicadores.json','utf8'))
test('I20–22 · 28 perfis, 120 anos, prefixos invariáveis, choques limitados e sem deriva',()=>{
  let n=0
  for(const [k,x] of Object.entries({...dados.d,...dados.b})){
    for(const [meses,v] of Object.entries(x.j)){
      const p=dados.o![k]![+meses]!,centro=v[0]
      const [sd,mad,rho,sinal]=p,limite=Math.min(sd,mad)
      const medidas=descritivo(x.a.slice(-Number(meses)).map(v=>v/escala(k)))
      expect(sd).toBeCloseTo(medidas[0],9)
      expect(mad).toBeCloseTo(medidas[1],9)
      const taxas=trajetoria(centro,p,1440,'central')!
      expect(trajetoria(centro,p,17,'central')).toEqual(taxas.slice(0,17))
      let soma=0
      for(const [i,v] of taxas.entries()){
        const delta=Math.log1p(+v)-Math.log1p(centro)
        soma+=delta-(i<12?sinal*rho**i:0)
        if(!Number.isFinite(soma)||Math.abs(delta)>limite+1e-12||Math.abs(soma)>limite+1e-9)
          throw Error(k+' / '+meses+' / '+i)
        if(i%12===11&&Math.abs(soma)>1e-9)throw Error('Deriva acumulada em '+k)
      }
      n++
    }
  }
  expect(n).toBe(28)
})
test('I22 · início fraco e forte diferem apenas no primeiro ano',()=>{
  const p:PerfilMensal=[.07,.03,-.4,.004]
  const gerar=(modo:'fraco'|'central'|'forte')=>trajetoria(.01,p,33,modo)!.map(Number)
  const f=gerar('fraco'),m=gerar('central'),a=gerar('forte')
  expect(m.every((v,i)=>v>=f[i]!&&v<=a[i]!)).toBe(true)
  expect(f.slice(12)).toEqual(a.slice(12))
  expect(f.some(v=>v<0)).toBe(true)
  expect(a.some(v=>v>0)).toBe(true)
  expect(trajetoria(.01,p,12,'constante')).toBeUndefined()
})
test('I21 · sem dispersão, cobertura, cadastro ou estabilidade',()=>{
  expect(trajetoria(.01,descritivo([...Array(24).fill(.01),.9]),12,'central')).toBeUndefined()
  expect(descritivo([.4,.3,.7])).toEqual([0,0,0,0])
  expect(valido([1,1,1,0])).toBe(false)
  expect(valido([.01,.02,0,.03])).toBe(false)
  expect(()=>trajetoria(.1,[NaN,.1,.3,0],30,'central')).toThrow()
  expect(()=>validarCatalogo([{nome:'Exemplo',aviso:'Exemplo',id:'ex',url:'https://example.org',modalidade:'cdi',oscilacao:'ausente'}])).toThrow()
})
test('X19 · sequência única durante aportes e saques, inclusive após importar',()=>{
  const retornos=trajetoria(.01,[.03,.02,.5,0],36,'central')!
  const e:Pedido={versao:2,perfil:'2.2',base:'hoje',data:'2026-12',serie:true,relacao:'renda',minimoRenda:1,aporte:'anual',alvo:'pm',
    criterio:'primeiro',inflacaoMensal:'0.003',retorno:'bruto',retornos,dados:{mi:'0',nm:13,na:23,pa:'3000',ca:'0',i:'0.01',cm:'0'}}
  const r=projetar(e)
  expect(r.estado).toBe('unico')
  expect(lerPlano(arquivo(e)).e.retornos).toEqual(retornos)
  expect(r.serie).toHaveLength(37)
  for(const l of r.serie!.slice(1)){
    expect(Math.abs(l.juro-l.inicio*Number(retornos[l.mes-1]))).toBeLessThan(1)
    expect(l.inicio+l.mov+l.juro+l.ajuste).toBe(l.fim)
  }
})
