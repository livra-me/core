/*! Livra.me · JeanCarloEM.com · https://github.com/livra-me/core · Proprietário · RCF.md FT-005 */
import config from '../../config/rentabilidade.json'
import type {Consulta} from './indices'
import {ultimo,deslocar,derivar} from './mercado'
import {escala,type Bolsa} from './consolidado'
import {pacote,temporario} from './boletim'

export type Comercial={padrao?:boolean;id:string;nome:string;logo?:string;modalidade:string;aviso:string;url:string}
type Referencia={id:string;nome:string;serie:Codigo;realAnual?:number}
export const referencias=config.referencias as Referencia[]
export const series=[...new Set(referencias.map(r=>r.serie))]
export const produtos:Comercial[]=config.produtos
export type Historico=Awaited<ReturnType<typeof projetarSerie>>
export type Janela={meses:number;fim:string}
export type Codigo=Consulta['serie']|Bolsa

/** Validação do cadastro local. Destinos só abrem após clique explícito. */
export function validarCatalogo(lista:Comercial[],base:string=config.padrao){
  const ids=new Set(['manual',...referencias.map(x=>x.id)])
  if(!ids.has(base))throw Error('Rentabilidade padrão inválida em config/rentabilidade.json.')
  let destaque:string|undefined
  for(const item of lista){
    const {nome,logo,modalidade,id,aviso,url}=item
    if(item.padrao!==undefined&&typeof item.padrao!=='boolean')throw Error('Use true ou false no padrão do produto.')
    if(item.padrao){
      if(destaque)throw Error('Marque apenas um produto como padrão.')
      destaque=id
    }
    if(![nome,modalidade,id,aviso,url].every(x=>typeof x==='string'&&x.trim()===x&&x.length>0)||
      !/^[a-z][a-z0-9-]*$/.test(id)||ids.has(id)||!referencias.some(x=>x.id===modalidade)||
      (logo!==undefined&&(typeof logo!=='string'||!/^\/produtos\/[a-z0-9-]+\.(png|webp)$/.test(logo)))||!/^https:\/\//.test(url)||
      new URL(url).username||new URL(url).password||/[<>]/.test(aviso)||/\]\s*\(/.test(aviso))
      throw Error('Confira o cadastro comercial em config/rentabilidade.json.')
    ids.add(id)
  }
  return destaque??lista[0]?.id??base
}
export const padrao=validarCatalogo(produtos)
export function referencia(id:string){
  const item=produtos.find(x=>x.id===id)
  return referencias.find(x=>x.id===(item?.modalidade??id))
}

/** IPCA+ é um cenário de juro real composto. O deflator manual não altera o índice observado. */
export function taxaProjetada(ref:Referencia,r:Historico){
  return ref.realAnual===undefined?r.mensal:r.ipcaMais
}
/** As janelas publicadas leem apenas os resultados do build. A janela do usuário é um cenário local. */
export async function projetarSerie(serie:Codigo,janela:Janela){
  const b=await pacote()
  const x={...b.d,...b.b}[serie]
  if(!x)throw Error('Sem histórico compatível.')
  const expira=x.t+30*86400000
  const {meses}=janela,fim=janela.fim===ultimo()&&x.m===deslocar(ultimo(),-1)?x.m:janela.fim
  if(x.t>Date.now()||Date.now()>=expira||fim>x.m||fim>ultimo()||!Number.isInteger(meses)||meses<1||meses>120)
    throw Error('Janela indisponível.')
  const ord=(m:string)=>+m.slice(0,4)*12+Number(m.slice(5))
  const pos=x.a.length-1-(ord(x.m)-ord(fim))
  if(pos+1<meses)throw Error('Cobertura insuficiente.')
  const inicio=deslocar(fim,1-meses)
  const fonte=serie in b.d?'SGS '+serie:'CVM '+serie.toUpperCase()
  const origem=fonte+' · '+inicio+' a '+fim+' · '+meses+' meses · '+new Date(x.t).toISOString()+' · '+b.h.slice(0,10)
  const amostra=()=>Array.from({length:meses},(_,i)=>({mes:deslocar(inicio,i),taxa:x.a[pos+1-meses+i]!/escala(serie)}))
  const pronto=fim===x.m?x.j[meses]:undefined
  if(pronto){
    const [mensal,anual,media,mediana,recente,tendencia,perda,ipcaMais,recenteMensal]=pronto
    return {origem,fim,expira,obtido:x.t,temporario,mensal,anual,media,mediana,recente,recenteMensal,
      tendencia:tendencia??undefined,perda,ipcaMais,observacoes:amostra,publicado:true}
  }
  const r=derivar({serie,fim,meses},{versao:2,amostra:amostra(),obtido:x.t,expira})
  const real=referencias.find(v=>v.serie===serie)?.realAnual??0
  return {...r,origem,fim,temporario,mediana:undefined,publicado:false,observacoes:()=>r.amostra,
    recenteMensal:r.recente===undefined?undefined:Math.expm1(Math.log1p(r.recente)/12),
    ipcaMais:Math.expm1(Math.log1p(r.mensal)+Math.log1p(real)/12)}
}
