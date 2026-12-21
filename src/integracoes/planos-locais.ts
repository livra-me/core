/*! Livra.me · JeanCarloEM.com · https://github.com/livra-me/core · Proprietário · RCF.md FT-005 */
import {abrirBanco,tabela} from './banco'
import {lerPlano} from '../web/arquivo'

type Item={id:string;salvo:number;texto:string}
type Registro={versao:1;planos:Item[]}
const prazo=30*86400000
/** A3. Cada alteração relê a versão corrente numa transação. Nunca reutiliza respostas. */
export async function planosLocais(uid:string,autorizado:()=>boolean,acao?:{texto:string}|{remover:string},agora=Date.now()){
  if(!uid||!autorizado())throw Error()
  const db=await abrirBanco()
  try{
    return await tabela<Registro>(db,'planos')(uid,r=>{
      if(!autorizado()||r&&(r.versao!==1||!Array.isArray(r.planos)||r.planos.length>10))throw Error()
      const lista:Item[]=[]
      for(const item of r?.planos??[]){
        if(!Number.isSafeInteger(item.salvo)||item.salvo>agora||typeof item.id!=='string')throw Error()
        if(agora-item.salvo>=prazo||acao&&'remover' in acao&&acao.remover===item.id)continue
        lerPlano(item.texto)
        lista.push(item)
      }
      if(acao&&'texto' in acao&&!lista.some(x=>x.texto===acao.texto)){
        if(lista.length===10)throw Error('limite')
        lerPlano(acao.texto)
        lista.push({id:crypto.randomUUID(),salvo:agora,texto:acao.texto})
      }
      return [lista.length?{versao:1,planos:lista}:undefined,lista]
    })
  }finally{db.close()}
}
export async function apagarPlanos(uid:string){
  const db=await abrirBanco()
  try{await tabela(db,'planos')(uid,()=>[undefined,true])}finally{db.close()}
}
/** Nome isolado por origem, finalidade e conta. Não transmite o identificador. */
export async function chaveDecisao(uid:string){
  const bytes=await crypto.subtle.digest('SHA-256',new TextEncoder().encode('livra-planos-v1/'+uid))
  return 'livra-planos-'+Array.from(new Uint8Array(bytes),b=>b.toString(16).padStart(2,'0')).join('')
}
