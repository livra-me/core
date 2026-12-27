// Livra.me · JeanCarloEM.com · https://github.com/livra-me/core · Proprietário · RCF.md FT-005
import type {Transacao} from './banco'

export type Observacao={mes:string;taxa:number}
export type Registro={versao:2;selo?:string;obtido:number;expira:number;amostra:Observacao[]}
export type Consulta={serie:'433'|'4390'|'4391'|'195';fim:string;meses:number}
const prazo=30*86400000
function ordinal(m:string){
  if(!/^\d{4}-(0[1-9]|1[0-2])$/.test(m)) throw Error('Competência inválida')
  return Number(m.slice(0,4))*12+Number(m.slice(5))
}
/** Composição em logaritmos só para períodos contíguos e completos. */
export function equivalente(a:Observacao[],q:Omit<Consulta,'serie'>&{serie:string}){
  if(!Number.isInteger(q.meses)||q.meses<1||q.meses>1440||a.length!==q.meses)
    throw Error('Janela incompleta')
  let soma=0
  for(const [j,v] of a.entries()){
    if(typeof v.mes!=='string'||!Number.isFinite(v.taxa)||v.taxa>1||v.taxa<=-1||ordinal(v.mes)!==ordinal(q.fim)-q.meses+j+1)
      throw Error('Série inválida')
    soma+=Math.log1p(v.taxa)
  }
  return Math.expm1(soma/a.length)
}

// Vincula também o contexto da consulta. Uma chave local não autentica o servidor.
export const gerarChave=()=>crypto.subtle.generateKey({name:'HMAC',hash:'SHA-256'},false,['sign','verify'])
async function assinar(chave:CryptoKey,id:string,r:Registro){
  const corpo=JSON.stringify([id,r.versao,r.obtido,r.expira,r.amostra])
  const bytes=await crypto.subtle.sign('HMAC',chave,new TextEncoder().encode(corpo))
  return Array.from(new Uint8Array(bytes),b=>b.toString(16).padStart(2,'0')).join('')
}
// A fonte é injetada após aceite I1. Competências mensais em fração.
export function historicos(banco:Transacao<Registro>,ler:(q:Consulta)=>Promise<Observacao[]>,agora=Date.now,obterChave=gerarChave){
  let chaveLocal:Promise<CryptoKey>|undefined
  const voos=new Map<string,Promise<Registro>>()
  return function consultar(q:Consulta){
    const chave=JSON.stringify(['BCB','SGS',q.serie,q.fim,q.meses,'mensal','fracao',2])
    async function obter(){
      const t=agora()
      if(ordinal(q.fim)>=ordinal(new Date(t).toISOString().slice(0,7))) throw Error('Mês ainda aberto')
      const segredo=await (chaveLocal??=obterChave())
      const salvo=await banco(chave,r=>[r,r])
      if(salvo!==undefined){
        try{
          if(salvo.versao===2&&Number.isSafeInteger(salvo.obtido)&&salvo.obtido>=0&&salvo.obtido<=t&&
            Number.isSafeInteger(salvo.expira)&&t<salvo.expira&&salvo.expira<=salvo.obtido+prazo&&
            salvo.selo===await assinar(segredo,chave,salvo)){
            equivalente(salvo.amostra,q)
            return salvo
          }
        }catch{ /* A leitura não renova nem recupera um registro danificado. */ }
        await banco(chave,()=>[undefined,undefined])
      }
      const amostra=await ler(q)
      equivalente(amostra,q)
      const obtido=agora()
      if(obtido<t) throw Error('Relógio inválido')
      const registro:Registro={versao:2,obtido,expira:obtido+prazo,amostra}
      registro.selo=await assinar(segredo,chave,registro)
      return banco(chave,()=>[registro,registro])
    }
    if(!voos.has(chave)){
      const locks=globalThis.navigator?.locks
      const operacao=Promise.resolve(locks?locks.request(chave,obter):obter())
      voos.set(chave,operacao.finally(()=>voos.delete(chave)))
    }
    return voos.get(chave)!
  }
}

export function indices(...args:Parameters<typeof historicos>){
  const consultar=historicos(...args)
  return async (q:Consulta)=>equivalente((await consultar(q)).amostra,q)
}
