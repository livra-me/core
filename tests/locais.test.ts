/*! Livra.me · JeanCarloEM.com · https://github.com/livra-me/core · Proprietário · RCF.md FT-005 */
import 'fake-indexeddb/auto'
import {test,expect} from 'vitest'
import {planosLocais,apagarPlanos,chaveDecisao} from '../src/integracoes/planos-locais'
import {abrirBanco,tabela} from '../src/integracoes/banco'
const plano=(n:number)=>({texto:JSON.stringify({versao:2,perfil:'2.2',data:'2026-12',relacao:'patrimonio',
 base:'hoje',criterio:'igual',alvo:'mf',aporte:'anual',inflacaoMensal:'0',retorno:'bruto',minimoRenda:0,
 dados:{pm:String(n),i:'0',mi:'0',nm:12,cm:'0'}})})
const sim=()=>true
test('A3 · migração preserva saldo e separa contas e revisões',async()=>{
 await new Promise<void>((resolve,reject)=>{
   const r=indexedDB.open('livra-v2',1)
   r.onupgradeneeded=()=>{r.result.createObjectStore('cotas').put(2,'a');r.result.createObjectStore('indices')}
   r.onsuccess=()=>{r.result.close();resolve()}
   r.onerror=()=>reject()
 })
 const db=await abrirBanco()
 expect(await tabela<number>(db,'cotas')('a',n=>[n,n])).toBe(2)
 db.close()
 await Promise.all([1,2,2].map(n=>planosLocais('a',sim,plano(n))))
 expect(await planosLocais('a',sim)).toHaveLength(2)
 expect(await planosLocais('b',sim)).toHaveLength(0)
 expect(await chaveDecisao('a')).not.toBe(await chaveDecisao('b'))
 await apagarPlanos('a')
 expect(await planosLocais('a',sim)).toHaveLength(0)
})
test('X5 · sem permissão, arquivo indevido, limite e expiração',async()=>{
 await expect(planosLocais('b',()=>false,plano(1))).rejects.toThrow()
 await expect(planosLocais('b',sim,{texto:'{"token":"teste"}'})).rejects.toThrow()
 for(let n=0;n<10;n++)await planosLocais('b',sim,plano(n),100)
 await expect(planosLocais('b',sim,plano(20),200)).rejects.toThrow('limite')
 const fim=100+30*86400000
 expect(await planosLocais('b',sim,undefined,fim-1)).toHaveLength(10)
 expect(await planosLocais('b',sim,undefined,fim)).toHaveLength(0)
})
