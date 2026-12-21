/*! Livra.me · JeanCarloEM.com · https://github.com/livra-me/core · Proprietário · RCF.md FT-005 */
import produto from '../../config/produto.json'

/** P9. O portal não herda parâmetros de navegação ou informações da sessão. */
export function portal(endereco=produto.planos.portal){
  try{
    const u=new URL(endereco)
    if(!/^https:\/\/[^/?#@\\\s]+(?:\/[^?#\\\s]*)?$/.test(endereco)||u.username||u.password||
      /(^|\.)livra\.me\.?$/i.test(u.hostname)||u.origin===globalThis.location?.origin||u.origin===produto.gestor.origem)return
    return u
  }catch{return}
}
/** P5–8. Competência vem exclusivamente de calendário aprovado, fora da UI. */
export function cotacao(json:unknown,competencia:string){
  if(!/^\d{4}-\d\d-\d\d$/.test(competencia)||!json||typeof json!=='object'||'@odata.nextLink' in json||
    !('value' in json)||!Array.isArray(json.value))throw Error('PTAX incompleta')
  const fechamentos=json.value.filter(r=>r?.tipoBoletim==='Fechamento')
  const r=fechamentos[0]
  if(fechamentos.length!==1||typeof r.dataHoraCotacao!=='string'||r.dataHoraCotacao.slice(0,10)!==competencia||
     typeof r.cotacaoVenda!=='number'||!(r.cotacaoVenda>0)||!/^\d+(\.\d{1,10})?$/.test(String(r.cotacaoVenda)))throw Error('PTAX inválida')
  const [a,b='']=String(r.cotacaoVenda).split('.')
  const n=BigInt(a!+b),q=10n**BigInt(b.length)
  const {mensal,anual}=produto.planos
  const brl=(usd:number)=>{
    const x=BigInt(usd)*100n*n,t=x/q,dobro=x%q*2n
    const total=t+BigInt(dobro>q||dobro===q&&t%2n===1n)
    if(total<=0n||total>BigInt(Number.MAX_SAFE_INTEGER))throw Error('Conversão inválida')
    return Number(total)/100
  }
  return {mensal:brl(mensal),anual:brl(anual),equivalente:brl(anual/12),economia:100*(12*mensal-anual)/(12*mensal),
    competencia,taxa:r.cotacaoVenda}
}
/** P10. Sem calendário de publicação atestado, nenhuma requisição ou preço indicativo. */
export async function precos(calendario?:(hoje:string)=>string|undefined){
  const hoje=new Intl.DateTimeFormat('sv-SE',{timeZone:'America/Sao_Paulo'}).format(new Date())
  const dia=calendario?.(hoje)
  if(!dia||!/^\d{4}-\d\d-\d\d$/.test(dia)||dia>=hoje||new Date(dia).toISOString().slice(0,10)!==dia)throw Error('Calendário pendente')
  const data=dia.slice(5)+'-'+dia.slice(0,4)
  const url="https://olinda.bcb.gov.br/olinda/servico/PTAX/versao/v1/odata/CotacaoMoedaPeriodo(moeda=@moeda,dataInicial=@inicio,dataFinalCotacao=@fim)?@moeda='USD'&@inicio='"+data+"'&@fim='"+data+"'&$format=json"
  const resposta=await fetch(url,{credentials:'omit',referrerPolicy:'no-referrer',redirect:'error',cache:'no-store',signal:AbortSignal.timeout(10000)})
  if(!resposta.ok||!resposta.headers.get('content-type')?.includes('application/json')||!resposta.body)throw Error('Sem cotação')
  const reader=resposta.body.getReader(),bytes=new Uint8Array(65536)
  let pos=0
  for(;;){
    const parte=await reader.read()
    if(parte.done)break
    if(pos+parte.value.length>bytes.length){await reader.cancel();throw Error('Resposta excedida')}
    bytes.set(parte.value,pos);pos+=parte.value.length
  }
  return cotacao(JSON.parse(new TextDecoder().decode(bytes.subarray(0,pos))),dia)
}
/** Só o adaptador do emissor homologado entregará projeções autenticadas. Sem cache de autorização. */
type Projecao={sujeito:string;inicio:number;fim:number;efetivado:number;agora:number;frescor:number;revogada:boolean}
export async function verificar(sujeito:string,lerVerificada?:()=>Promise<Projecao>){
  if(!sujeito||!lerVerificada||!navigator.onLine)return
  const v=await lerVerificada()
  if(![v.inicio,v.fim,v.efetivado,v.agora,v.frescor].every(Number.isSafeInteger)||v.sujeito!==sujeito||
    v.revogada!==false||v.agora<v.efetivado||v.agora<v.inicio||v.agora>=Math.min(v.fim,v.frescor))return
  return {fim:v.fim}
}
