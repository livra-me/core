// Livra.me · JeanCarloEM.com · https://github.com/livra-me/core · Proprietário · RCF.md FT-005
// Uma transação de leitura e escrita serializa abas na mesma origem.
export function abrirBanco(){
  return new Promise<IDBDatabase>((resolve,reject)=>{
    const pedido=indexedDB.open('livra-v2',2)
    pedido.onupgradeneeded=()=>{
      for(const nome of ['cotas','indices','planos'])if(!pedido.result.objectStoreNames.contains(nome))pedido.result.createObjectStore(nome)
    }
    pedido.onsuccess=()=>{pedido.result.onversionchange=()=>pedido.result.close();resolve(pedido.result)}
    pedido.onblocked=pedido.onerror=()=>reject(Error('Armazenamento indisponível'))
  })
}

export type Transacao<T>=<R>(chave:string,f:(atual:T|undefined)=>[T|undefined,R])=>Promise<R>
/** A resolução aguarda o commit, inclusive sob concorrência entre abas. */
export function tabela<T>(banco:IDBDatabase,nome:'cotas'|'indices'|'planos'):Transacao<T>{
  return <R>(chave:string,f:(atual:T|undefined)=>[T|undefined,R])=>new Promise<R>((resolve,reject)=>{
    const tx=banco.transaction(nome,'readwrite')
    const store=tx.objectStore(nome)
    const pedido=store.get(chave)
    let saida:R
    tx.oncomplete=()=>resolve(saida)
    tx.onabort=()=>reject(Error('Gravação cancelada'))
    pedido.onsuccess=()=>{
      try{
        const [valor,resultado]=f(pedido.result)
        saida=resultado
        if(valor===undefined) store.delete(chave)
        else store.put(valor,chave)
      }catch(e){tx.abort();reject(e)}
    }
  })
}
/** Armazenamento volátil para fontes e testes, sem garantia entre abas. */
export function memoria<T>():Transacao<T>{
  const mapa=new Map<string,T>()
  return async (chave,f)=>{
    const [novo,resultado]=f(structuredClone(mapa.get(chave)))
    if(novo===undefined) mapa.delete(chave)
    else mapa.set(chave,structuredClone(novo))
    return resultado
  }
}
