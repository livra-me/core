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
export {cotacao} from './cotacao'
/** P6. Uma cotação semanal anterior nunca substitui a competência diária aprovada. */
export async function precos(calendario?:(hoje:string)=>string|undefined){
  const hoje=new Intl.DateTimeFormat('sv-SE',{timeZone:'America/Sao_Paulo'}).format(new Date())
  const {pacote}=await import('./boletim')
  const p=await pacote().then(b=>b.p,()=>null)
  if(!p||p.dia!==hoje||calendario&&calendario(hoje)!==p.competencia)throw Error('Calendário pendente')
  return p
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
