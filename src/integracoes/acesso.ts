// Livra.me · JeanCarloEM.com · https://github.com/livra-me/core · Proprietário · RCF.md FT-005
import config from '../../config/produto.json'
import type {Transacao} from './banco'
import type {Resultado} from '../core/ts/contrato'

export type Perfil={uid:string;nome:string;foto?:string;offline:boolean;token?:()=>Promise<string>;invalidar?:()=>void}
type Desafio={codigo:string;origem:string;emissao:number}
export type Cota={versao:2;ids?:string[];objetos?:string[];instante:number;usos:number[];bonus:number;desafio?:Desafio}
type Post={id:string;url:string;publico:boolean;data:number;texto:string;links:string[];original:boolean;autor:string;midia:string;divulgacao:boolean;consumoUnico:boolean}
// Somente um adaptador homologado poderá fornecer os dados normalizados.
export type Rede={origem:string;autor:string;midia:string;identificar:(url:URL)=>string;consultar:(id:string)=>Promise<Post>}
const {hora:porHora,dia:porDia,bonusHoras}=config.franquia
const hora=3600000,dia=24*hora,produto='https://livra.me/'
/** Interseção das janelas móveis. A expiração mais tardia determina a próxima vaga. */
function saldo(c:Cota,t:number,habilitado=false){
  const ultimos=c.usos.filter(u=>u>t-hora)
  const livre=habilitado&&c.bonus>t
  return {livre,ate:c.bonus,restam:Math.min(porHora-ultimos.length,porDia-c.usos.length),
    proximo:Math.max(ultimos.length>=porHora?ultimos[0]!+hora:0,c.usos.length>=porDia?c.usos[0]!+dia:0)}
}
function exigir(condicao:unknown,mensagem:string):asserts condicao{
  if(!condicao) throw Error(mensagem)
}

/** Vincula a operação ao objeto de sessão, inclusive depois de um novo login com o mesmo UID. */
export function acesso(atual:()=>Perfil|null,gravar:Transacao<Cota>,rede?:Rede,relogio=Date.now,gratuito=config.gratuito){
  function sessao(){
    const p=atual()
    exigir(p?.uid,'Entre com Google para calcular.')
    return p
  }
  function alterar<R>(p:Perfil,acao:(c:Cota,t:number)=>R){
    return gravar(p.uid,anterior=>{
      exigir(sessao()===p,'Sessão alterada.')
      const t=relogio()
      exigir(Number.isSafeInteger(t)&&t>=0,'Confira o relógio.')
      const c:Cota=anterior===undefined?{versao:2,instante:t,usos:[],bonus:0}:anterior
      exigir(c&&c.versao===2&&Number.isSafeInteger(c.instante)&&t>=c.instante&&
        Number.isSafeInteger(c.bonus)&&c.bonus>=0&&c.bonus<=c.instante+bonusHoras*hora&&
        Array.isArray(c.usos)&&c.usos.length<=porDia&&c.usos.every((u,j)=>
          Number.isSafeInteger(u)&&u>=0&&u<=c.instante&&(!j||u>=c.usos[j-1]!)),
        'Confira o relógio e os dados da franquia.')
      c.instante=t
      c.ids??=c.usos.map((_,i)=>'anterior-'+i)
      exigir(Array.isArray(c.ids)&&c.ids.length===c.usos.length&&c.ids.every(x=>typeof x==='string'),'Registro inválido.')
      c.ids=c.ids.filter((_,i)=>c.usos[i]!>t-dia)
      c.usos=c.usos.filter(u=>u>t-dia)
      if(c.desafio&&t-c.desafio.emissao>=hora/2) delete c.desafio
      return [c,acao(c,t)]
    })
  }
  const consultar=()=>alterar(sessao(),(c,t)=>saldo(c,t,!!rede))
  function permitir(c:Cota,t:number){
    exigir(gratuito,'Franquia gratuita indisponível.')
    const s=saldo(c,t,!!rede)
    exigir(s.livre||s.restam>0,'Franquia esgotada. Aguarde a renovação gratuita.')
    return s
  }
  /** Só uma resposta única da mesma revisão ainda ativa consome franquia. */
  async function calcular(executar:()=>Promise<Resultado>,sinal:AbortSignal,id:string=crypto.randomUUID()){
    const p=sessao()
    exigir(gratuito,'Franquia gratuita indisponível.')
    exigir(!!id,'Resolução inválida.')
    await alterar(p,(c,t)=>{if(!c.ids?.includes(id))permitir(c,t)})
    exigir(sessao()===p&&!sinal.aborted,'Pedido cancelado.')
    const resultado=await executar()
    const situacao=await alterar(p,(c,t)=>{
      exigir(!sinal.aborted,'Pedido cancelado.')
      if(resultado.estado==='unico'&&!c.ids?.includes(id)&&!permitir(c,t).livre){c.usos.push(t);c.ids!.push(id)}
      return saldo(c,t,!!rede)
    })
    exigir(sessao()===p&&!sinal.aborted,'Pedido cancelado.')
    return {resultado,situacao}
  }
  /** Emissão exclusiva do adaptador homologado. Nenhuma rede é instalada por padrão. */
  async function emitir(){
    const p=sessao()
    exigir(gratuito&&rede&&!p.offline,'Rede social não disponível.')
    const codigo=Array.from(crypto.getRandomValues(new Uint8Array(16)),n=>n.toString(16).padStart(2,'0')).join('')
    return alterar(p,(c,t)=>{
      exigir(c.bonus<=t,'Bônus em vigor.')
      c.desafio={origem:rede.origem,codigo,emissao:t}
      return {codigo,texto:'Divulgação incentivada · Conheça o Livra.me '+produto+' '+codigo}
    })
  }
  /** Reconfere o desafio depois da consulta e consome dentro da mesma transação. */
  async function comprovar(link:string){
    const p=sessao()
    exigir(gratuito&&rede&&!p.offline,'Rede social não disponível.')
    const url=new URL(link)
    exigir(url.protocol==='https:'&&url.origin===rede.origem&&!url.username&&!url.password&&
      !url.hash&&!url.search&&url.href===link,'Endereço não autorizado.')
    const id=rede.identificar(url)
    const desafio=await alterar(p,c=>c.desafio)
    exigir(id&&desafio&&desafio.origem===rede.origem&&/^[0-9a-f]{32}$/.test(desafio.codigo),
      'Código ausente ou vencido.')
    const post=await rede.consultar(id)
    return alterar(p,(c,t)=>{
      exigir(c.desafio?.codigo===desafio.codigo&&c.bonus<=t&&t>=desafio.emissao&&
        t-desafio.emissao<hora/2&&post.id===id&&post.url===link&&post.publico===true&&
        Number.isSafeInteger(post.data)&&post.data>=desafio.emissao&&post.data<=t&&
        post.original===true&&post.divulgacao===true&&post.consumoUnico===true&&
        !!rede.autor&&!!rede.midia&&post.autor===rede.autor&&post.midia===rede.midia&&
        !c.objetos?.includes(link)&&post.texto==='Divulgação incentivada · Conheça o Livra.me '+produto+' '+desafio.codigo&&
        Array.isArray(post.links)&&post.links.includes(produto)&&post.texto.split(/\s+/).includes(desafio.codigo),
        'Publicação não comprovada.')
      c.objetos??=[]
      c.objetos.push(link)
      delete c.desafio
      c.bonus=t+bonusHoras*hora
      return saldo(c,t,!!rede)
    })
  }
  return {consultar,calcular,emitir,comprovar}
}
