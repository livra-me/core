/*! Livra.me · JeanCarloEM.com · https://github.com/livra-me/core · Proprietário · RCF.md FT-005 */
import {abrirBanco,tabela,memoria,type Transacao} from './banco'
import {conferir,type Consolidado} from './consolidado'
import {gerarChave} from './indices'

type Salvo={b:Consolidado;t:number;selo:string}
const dia=86400000
const id='indicadores-v2'
const ram=memoria<Salvo>()
export let temporario=false
const persistir:Transacao<Salvo>=async(k,f)=>{
  if(!temporario)try{
    const db=await abrirBanco()
    try{return await tabela<Salvo>(db,'indices')(k,f)}finally{db.close()}
  }catch{temporario=true}
  return ram(k,f)
}

async function chaveLocal(){
  const nova=await gerarChave()
  try{
    const db=await abrirBanco()
    try{
      return await tabela<CryptoKey>(db,'indices')('integridade-v1',anterior=>{
        const usar=anterior instanceof CryptoKey&&!anterior.extractable&&anterior.algorithm.name==='HMAC'&&anterior.usages.includes('sign')?anterior:nova
        return [usar,usar]
      })
    }finally{db.close()}
  }catch{temporario=true;return nova}
}
async function selo(chave:CryptoKey,b:Consolidado,t:number){
  const assinatura=await crypto.subtle.sign('HMAC',chave,new TextEncoder().encode(JSON.stringify([id,t,b])))
  return Array.from(new Uint8Array(assinatura),x=>x.toString(16).padStart(2,'0')).join('')
}
/** A origem é sempre o mesmo Pages. Sem consulta a terceiros, parâmetros ou cookies. */
async function baixar(){
  const r=await fetch('/indicadores.json',{credentials:'omit',cache:'no-store',referrerPolicy:'no-referrer',
    redirect:'error',signal:AbortSignal.timeout(10000)})
  if(r.status!==200||!r.body||r.headers.get('content-type')?.split(';')[0]!=='application/json')throw Error('Resposta inesperada.')
  const leitor=r.body.getReader(),corpo=new Uint8Array(32768)
  let n=0
  for(;;){
    const x=await leitor.read()
    if(x.done)break
    if(n+x.value.length>corpo.length){await leitor.cancel();throw Error('Limite excedido.')}
    corpo.set(x.value,n);n+=x.value.length
  }
  return JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(corpo.subarray(0,n)))
}

/** Uma leitura concorrente, verificação diária e validade independente por indicador. */
export function leitor(banco:Transacao<Salvo>,ler:()=>Promise<Consolidado>,agora=Date.now,obterChave=gerarChave){
  let voo:Promise<Consolidado>|undefined,chave:Promise<CryptoKey>|undefined
  async function obter(){
    const t=agora(),segredo=await (chave??=obterChave())
    let salvo=await banco(id,r=>[r,r])
    if(salvo!==undefined){
      try{
        if(!Number.isSafeInteger(salvo.t)||salvo.t>t||t-salvo.t>=30*dia||
          salvo.selo!==await selo(segredo,salvo.b,salvo.t))throw Error()
        if(t-salvo.t<dia&&Math.floor((t-10800000)/dia)===Math.floor((salvo.t-10800000)/dia))return salvo.b
      }catch{salvo=undefined;await banco(id,()=>[undefined,undefined])}
    }
    try{
      const b=await conferir(await ler())
      if(agora()<t||Object.values({...b.d,...b.b}).some(x=>x.t>agora()))throw Error('Relógio inválido.')
      const atuais:Record<string,{t:number}>={...b.d,...b.b}
      if(salvo&&Object.entries({...salvo.b.d,...salvo.b.b}).some(([k,x])=>(atuais[k]?.t??0)<x.t))
        throw Error('Revisão anterior.')
      const registro={b,t,selo:await selo(segredo,b,t)}
      await banco(id,()=>[registro,undefined])
      return b
    }catch(e){if(salvo)return salvo.b;throw e}
  }
  return ()=>{
    const locks=globalThis.navigator?.locks
    const executar=async()=>locks?await locks.request(id,obter):await obter()
    return voo??=executar().finally(()=>{voo=undefined})
  }
}
export const pacote=leitor(persistir,baixar,Date.now,chaveLocal)
