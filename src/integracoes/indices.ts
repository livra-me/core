// Livra.me · JeanCarloEM.com · https://github.com/livra-me/core · Proprietário · RCF.md FT-005
import type {Transacao} from './banco'

export type Observacao={mes:string;taxa:number}
export type Registro={versao:2;obtido:number;expira:number;amostra:Observacao[]}
export type Consulta={serie:'433'|'4390'|'4391';fim:string;meses:number}
const prazo=30*86400000
function ordinal(m:string){
  if(!/^\d{4}-(0[1-9]|1[0-2])$/.test(m)) throw Error('Competência inválida')
  return Number(m.slice(0,4))*12+Number(m.slice(5))
}
/** Composição em logaritmos só para períodos contíguos e completos. */
export function equivalente(a:Observacao[],q:Consulta){
  if(!Number.isInteger(q.meses)||q.meses<1||q.meses>1440||a.length!==q.meses)
    throw Error('Janela incompleta')
  let soma=0
  for(const [j,v] of a.entries()){
    if(!Number.isFinite(v.taxa)||v.taxa<=-1||ordinal(v.mes)!==ordinal(q.fim)-q.meses+j+1)
      throw Error('Série inválida')
    soma+=Math.log1p(v.taxa)
  }
  return Math.expm1(soma/a.length)
}

// A fonte é injetada após aceite I1. Competências mensais em fração.
export function historicos(banco:Transacao<Registro>,ler:(q:Consulta)=>Promise<Observacao[]>,agora=Date.now){
  const voos=new Map<string,Promise<Registro>>()
  return function consultar(q:Consulta){
    const chave=JSON.stringify(['BCB','SGS',q.serie,q.fim,q.meses,'mensal','fracao',2])
    async function obter(){
      const t=agora()
      if(ordinal(q.fim)>=ordinal(new Date(t).toISOString().slice(0,7))) throw Error('Mês ainda aberto')
      const salvo=await banco(chave,r=>{
        if(r?.versao===2&&r.obtido<=t&&t<r.expira&&r.expira<=r.obtido+prazo){
          try{equivalente(r.amostra,q);return [r,r]}catch{ /* Descarta registro inválido. */ }
        }
        return [undefined,undefined]
      })
      if(salvo!==undefined) return salvo
      const amostra=await ler(q)
      equivalente(amostra,q)
      const obtido=agora()
      if(obtido<t) throw Error('Relógio inválido')
      const registro:Registro={versao:2,obtido,expira:obtido+prazo,amostra}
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
