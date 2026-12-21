/*! Livra.me · JeanCarloEM.com · https://github.com/livra-me/core · Proprietário · RCF.md FT-005 */
import config from '../../config/rentabilidade.json'
import type {Consulta} from './indices'
import {buscar,ultimo,deslocar} from './mercado'

export type Comercial={id:string;nome:string;logo:string;modalidade:string;aviso:string;url:string}
type Referencia={id:string;nome:string;serie:Consulta['serie'];realAnual?:number}
export const referencias=config.referencias as Referencia[]
export const padrao=config.padrao
export const series=[...new Set(referencias.map(r=>r.serie))]
export const produtos:Comercial[]=config.produtos
export type Historico=Awaited<ReturnType<typeof buscar>>
export type Janela={meses:number;fim:string}
export type Codigo=Consulta['serie']

/** Validação do cadastro local. Destinos só abrem após clique explícito. */
export function validarCatalogo(lista:Comercial[]){
  const ids=new Set(['manual',...referencias.map(x=>x.id)])
  if(!referencias.some(r=>r.id===padrao&&r.serie==='4391'))throw Error('CDI padrão inválido.')
  for(const item of lista){
    const {nome,logo,modalidade,id,aviso,url}=item
    if(![nome,logo,modalidade,id,aviso,url].every(x=>typeof x==='string'&&x.trim()===x&&x.length>0)||
      !/^[a-z][a-z0-9-]*$/.test(id)||ids.has(id)||!referencias.some(x=>x.id===modalidade)||
      !/^\/produtos\/[a-z0-9-]+\.(png|webp)$/.test(logo)||!/^https:\/\//.test(url)||
      new URL(url).username||new URL(url).password||/[<>]/.test(aviso)||/\]\s*\(/.test(aviso))
      throw Error('Confira o cadastro comercial em config/rentabilidade.json.')
    ids.add(id)
  }
}
export function referencia(id:string){
  const item=produtos.find(x=>x.id===id)
  return referencias.find(x=>x.id===(item?.modalidade??id))
}

/** IPCA+ é um cenário de juro real composto. O deflator manual não altera o índice observado. */
export function taxaProjetada(ref:Referencia,r:Historico){
  return ref.realAnual===undefined?r.mensal:Math.expm1(Math.log1p(r.mensal)+Math.log1p(ref.realAnual)/12)
}
export async function projetarSerie(serie:Codigo,janela:Janela){
  try{return await buscar({serie,...janela})}
  catch(e){
    if(serie!=='433'||janela.fim!==ultimo()||!(e instanceof Error&&e.message==='Publicação pendente.'))throw e
    return buscar({serie,...janela,fim:deslocar(janela.fim,-1)})
  }
}
