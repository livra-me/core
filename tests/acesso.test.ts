// Livra.me · JeanCarloEM.com · https://github.com/livra-me/core · Proprietário · RCF.md FT-005
import {test,expect} from 'vitest'
import 'fake-indexeddb/auto'
import {acesso,type Cota,type Perfil,type Rede} from '../src/integracoes/acesso'
import {abrirBanco,tabela,memoria} from '../src/integracoes/banco'
import {indices} from '../src/integracoes/indices'
import type {Resultado} from '../src/core/ts/contrato'
const hora=3600000
const usuario=()=>({uid:crypto.randomUUID(),nome:'Nome',offline:false})
const sinal=new AbortController().signal
const ok=async():Promise<Resultado>=>({estado:'unico',versao:2,avaliacoes:1,codigo:'ok',motor:'teste'})
test('D3 · login obrigatório antes de iniciar, troca de sessão e indisponibilidade social',async()=>{
  let p:Perfil|null=null
  const a=acesso(()=>p,memoria())
  let executou=false
  await expect(a.calcular(async()=>{executou=true;return ok()},sinal)).rejects.toThrow('Google')
  expect(executou).toBe(false)
  p=usuario()
  await expect(a.emitir()).rejects.toThrow('não disponível')
  await expect(a.comprovar('https://exemplo.invalid')).rejects.toThrow()
  const antiga=p
  await expect(a.calcular(async()=>{p=usuario();return ok()},sinal)).rejects.toThrow('alterada')
  p=antiga
  await a.calcular(async()=>({...await ok(),estado:'nenhum'}),sinal)
  await expect(a.calcular(ok,AbortSignal.abort())).rejects.toThrow()
  expect((await a.consultar()).restam).toBe(3)
})
test('D3 · duas conexões, janelas exatas, recuo de relógio e isolamento',async()=>{
  const db1=await abrirBanco(),db2=await abrirBanco()
  let t=0,p=usuario()
  const [a,b]=[db1,db2].map(db=>acesso(()=>p,tabela<Cota>(db,'cotas'),undefined,()=>t))
  const lote=await Promise.allSettled([a!,b!,a!,b!].map(s=>s.calcular(ok,sinal)))
  expect(lote.filter(r=>r.status==='fulfilled')).toHaveLength(3)
  t=hora-1
  expect((await a!.consultar()).proximo).toBe(hora)
  t=hora
  for(let n=0;n<3;n++) await b!.calcular(ok,sinal)
  t=2*hora
  await a!.calcular(ok,sinal)
  await expect(b!.calcular(ok,sinal)).rejects.toThrow('esgotada')
  expect((await b!.consultar()).proximo).toBe(24*hora)
  t=24*hora
  expect((await a!.consultar()).restam).toBe(3)
  t--
  await expect(a!.consultar()).rejects.toThrow('relógio')
  p=usuario()
  expect((await b!.consultar()).restam).toBe(3)
  db1.close();db2.close()
})
test('D3 · validação, expiração e uso único do desafio, 240 h sem débitos',async()=>{
  let t=0,publico=false,texto=''
  const origem='https://exemplo.invalid',link=origem+'/1',p=usuario()
  const rede:Rede={origem,autor:'a',midia:'m',identificar:u=>u.pathname.slice(1),consultar:async id=>
    ({id,autor:'a',midia:'m',original:true,divulgacao:true,consumoUnico:true,url:link,data:t,publico,texto,links:['https://livra.me/']})}
  const a=acesso(()=>p,memoria(),rede,()=>t)
  texto=(await a.emitir()).texto
  await expect(a.comprovar(link)).rejects.toThrow()
  publico=true;t=hora/2
  await expect(a.comprovar(link)).rejects.toThrow()
  const novo=await a.emitir()
  texto=novo.texto+'x'
  await expect(a.comprovar(link)).rejects.toThrow()
  texto=novo.texto
  await expect(a.comprovar('https://outra.invalid/1')).rejects.toThrow()
  const provas=await Promise.allSettled([a.comprovar(link),a.comprovar(link)])
  expect(provas.filter(x=>x.status==='fulfilled')).toHaveLength(1)
  for(let n=0;n<8;n++) await a.calcular(ok,sinal)
  t+=240*hora-1
  expect((await a.consultar()).livre).toBe(true)
  t++
  expect(await a.consultar()).toMatchObject({livre:false,restam:3})
  await expect(a.comprovar(link)).rejects.toThrow()
})
test('I2–5 · cache, concorrência, vencimento e meses consecutivos',async()=>{
  let t=Date.UTC(2026,11,10),chamadas=0
  const ler=indices(memoria(),async()=>{chamadas++;return [{mes:'2025-01',taxa:0},{mes:'2025-02',taxa:0.21}]},()=>t)
  const q={serie:'433' as const,meses:2,fim:'2025-02'}
  const resultados=await Promise.all(Array.from({length:20},()=>ler(q)))
  expect(resultados[0]).toBeCloseTo(0.1)
  t+=2592000000-1;await ler(q)
  expect(chamadas).toBe(1)
  t++;await ler(q)
  expect(chamadas).toBe(2)
  await expect(ler({...q,fim:'2025-03'})).rejects.toThrow()
})

test('D3.8 · reenvio concorrente e franquia desativada',async()=>{
  const p=usuario(),db=await abrirBanco(),b=tabela<Cota>(db,'cotas')
  const a=acesso(()=>p,b)
  await Promise.all([1,2].map(()=>a.calcular(ok,sinal,'mesma')))
  expect((await a.consultar()).restam).toBe(2)
  await expect(acesso(()=>p,b,undefined,Date.now,false).calcular(ok,sinal)).rejects.toThrow('indisponível')
  db.close()
})

test('D3 · dados adulterados, sem prova ativa e sem débito por cancelamento em voo',async()=>{
  const p=usuario(),gravar=memoria<Cota>(),a=acesso(()=>p,gravar,undefined,()=>1)
  await gravar(p.uid,()=>[{versao:2,instante:1,usos:[],bonus:100000},true])
  expect((await a.consultar()).livre).toBe(false)
  const c=new AbortController()
  await expect(a.calcular(async()=>{c.abort();return ok()},c.signal)).rejects.toThrow()
  expect((await a.consultar()).restam).toBe(3)
  await gravar(p.uid,()=>[{versao:2,instante:1,usos:[2],bonus:0},true])
  await expect(a.consultar()).rejects.toThrow('relógio')
})
