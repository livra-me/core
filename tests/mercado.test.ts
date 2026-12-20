/*! Livra.me · JeanCarloEM.com · https://github.com/livra-me/core · Proprietário · RCF.md FT-005 */
import {expect,test} from 'vitest'
import {deslocar,derivar,endereco,validarSerie} from '../src/integracoes/mercado'
import {historicos,type Registro} from '../src/integracoes/indices'
import {memoria} from '../src/integracoes/banco'
const q={serie:'433' as const,meses:2,fim:'2024-02'}
const sgs=JSON.stringify([{data:'01/01/2024',valor:'0.00'},{data:'01/02/2024',valor:'21.00'}])
const sidra=JSON.stringify([{id:'2266',variavel:'IPCA - Número-índice',unidade:'Número-índice',
  resultados:[{series:[{localidade:{id:'1',nome:'Brasil',nivel:{id:'N1'}},serie:{202312:'100',202401:'100.0000000000000',202402:'121.00'}}]}]}])
test('I1 e I6 · janela com dia bissexto, zero, precisão do SIDRA e composição',()=>{
  expect(endereco(q)).toContain('dataInicial=01/01/2024&dataFinal=29/02/2024')
  const amostra=validarSerie(q,sgs,sidra)
  const r=derivar(q,{amostra,obtido:0,expira:1,versao:2})
  expect(r.mensal).toBeCloseTo(.1,13)
  expect(r.media).toBeCloseTo(.105,13)
  expect(r.tendencia).toBeUndefined()
  expect(()=>validarSerie(q,sgs,sidra.replace('121.00','121.05'))).toThrow()
  expect(()=>validarSerie(q,sgs.replace('02/2024','01/2024'),sidra)).toThrow()
  expect(()=>validarSerie(q,sgs,sidra.replace('202401','202312'))).toThrow()
  expect(()=>endereco({...q,meses:121})).toThrow()
})
test('I9 · tendência entre dois blocos anuais consecutivos sem sobreposição',()=>{
  const amostra=Array.from({length:24},(_,j)=>({mes:deslocar(q.fim,j-23),taxa:j<12?.01:-.01}))
  const r=derivar({...q,meses:24},{amostra,obtido:0,expira:1,versao:2})
  expect(r.tendencia).toBeCloseTo(.99**12-1.01**12,13)
  expect(r.perda).toBeLessThan(0)
})
test('I2 · vinte consumidores simultâneos, recuo de relógio, expiração e falha transitória',async()=>{
  let agora=Date.UTC(2026,11,15),chamadas=0
  const ler=historicos(memoria<Registro>(),async()=>{
    if(++chamadas===3)throw Error('429')
    return validarSerie(q,sgs,sidra)
  },()=>agora)
  await Promise.all(Array.from({length:20},()=>ler(q)))
  expect(chamadas).toBe(1)
  agora--
  const r=await ler(q)
  expect(chamadas).toBe(2)
  agora=r.expira-1
  expect(await ler(q)).toEqual(r)
  agora++
  await expect(ler(q)).rejects.toThrow('429')
  expect((await ler(q)).obtido).toBe(agora)
  expect(chamadas).toBe(4)
})
