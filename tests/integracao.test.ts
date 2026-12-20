/*! Livra.me · JeanCarloEM.com · https://github.com/livra-me/core · Proprietário · RCF.md FT-005 */
import {expect,test,vi} from 'vitest'
import {cotacao,portal,precos,verificar} from '../src/integracoes/planos'
import {projetar,type Pedido} from '../src/core/ts/projecao'
import {extrato,consolidarAnos} from '../src/web/relatorio'

test('P5 a P11 · distinguir indisponibilidade, duplicação, data, centavos e economia',async()=>{
  const r={tipoBoletim:'Fechamento',dataHoraCotacao:'2026-12-18 13:00:00',cotacaoVenda:5.1234}
  const taxa=(...value:unknown[])=>cotacao({value},'2026-12-18')
  expect(taxa(r)).toMatchObject({mensal:10.25,anual:61.48,equivalente:5.12,economia:50})
  expect(taxa({...r,cotacaoVenda:5.005}).equivalente).toBe(5)
  expect(()=>taxa(r,r)).toThrow()
  expect(()=>taxa({...r,dataHoraCotacao:'2026-12-17'})).toThrow()
  expect(()=>taxa({...r,tipoBoletim:'Abertura'})).toThrow()
  await expect(precos()).rejects.toThrow('Calendário')
  for(const url of ['http://x','https://a@x','https://assinantes.livra.me','https://x?ref=1','https://x#id'])expect(portal(url)).toBeUndefined()
  expect(portal()?.host).toBe('assinatura.jcem.pro')
})
test('V · retorno não autoriza, prova injetada exige titular, frescor e expiração exclusiva',async()=>{
  vi.stubGlobal('navigator',{onLine:true})
  try{
    const v={sujeito:'p',inicio:1,fim:20,efetivado:1,agora:1,frescor:21,revogada:false}
    expect(await verificar('p')).toBeUndefined()
    expect(await verificar('p',async()=>v)).toEqual({fim:20})
    for(const x of [{agora:20},{sujeito:'outro'},{revogada:true},{agora:0},{frescor:1},{efetivado:2}]){
      expect(await verificar('p',async()=>({...v,...x}))).toBeUndefined()
    }
  }finally{vi.unstubAllGlobals()}
})
const plano:Pedido={versao:2,perfil:'2.2',data:'2026-12',relacao:'renda',base:'hoje',inflacaoMensal:'0.002',
  aporte:'anual',criterio:'ultimo',serie:true,dados:{mi:'0',pm:'800',nm:240,i:'0.006',ca:'0',cm:'0',na:240}}
test('X9 · 480 meses, 40 anos, adulteração e saldos de transporte',()=>{
  const r=projetar(plano)
  const doc=extrato(r),anos=consolidarAnos(doc)
  expect(anos).toHaveLength(40)
  expect(anos[0]![0]).toBe('2027  01-12')
  expect(anos.at(-1)![7]).toBe(r.serie!.at(-1)!.fim)
  for(const [i,l] of anos.entries()){
    if(i)expect(l[1]).toBe(anos[i-1]![7])
    expect(l[1]+l[2]-l[3]+l[5]+l[6]).toBe(l[7])
  }
  r.serie![200]!.mov++
  expect(()=>extrato(r)).toThrow('Lançamento')
})
test('C2 · renda vinculada e última parcela negativa sem arredondar',()=>{
  const {na,...dados}=plano.dados
  const r=projetar({...plano,dados,vincular:true,horizonteMeses:480})
  expect(r.valor).toBe(projetar(plano).valor)
  expect(r.pontos.find(p=>p.valor===Number((r.valor!+.01).toFixed(2)))?.viavel).toBe(false)
})

import {apurarRenda} from '../src/integracoes/referencia'
test('I10–11 · projeção editorial, deflação, calendário, duplicação e ausência',()=>{
  const fonte=(serie:Record<string,string>)=>JSON.stringify([{id:'2266',unidade:'Número-índice',
    variavel:'IPCA - Número-índice',resultados:[{series:[{localidade:{id:'1',nivel:{id:'N1'},nome:'Brasil'},serie}]}]}])
  const texto=fonte({202612:'100',202701:'105'})
  expect(apurarRenda(texto,202702)).toMatchObject({valor:3200,centavos:315000})
  expect(apurarRenda(fonte({202612:'100',202701:'98'}),202702).centavos).toBe(294000)
  expect(()=>apurarRenda(texto,202701)).toThrow()
  expect(()=>apurarRenda(texto.replace('202701','202612'),202702)).toThrow()
  expect(()=>apurarRenda(fonte({202612:'100',202702:'103'}),202703)).toThrow()
})
