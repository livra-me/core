/*! Livra.me · JeanCarloEM.com · https://github.com/livra-me/core · Proprietário · RCF.md FT-005 */
import type {Resposta,Pedido,Evento} from '../core/ts/projecao'
import {fechar} from '../core/ts/fechamento'
import {trajetoria,nomesModo,type Modo} from '../integracoes/trajetoria'
import {referencias,produtos,referencia,projetarSerie,taxaProjetada,nomeReferencia,origemReferencia,type Janela} from '../integracoes/rentabilidade'

export type Contexto={modo?:Modo;nome?:string;id:string;janela:Janela}
export type Rodar=(pedido:Pedido,sinal:AbortSignal)=>Promise<Resposta>
type Coluna={variacao:string;impacto:string;nome:string;taxa:string;origem:string;saldos:number[];real:number;juros:number;ajustes:number;final:number}
export type Comparativo={cenario?:string;nm:number;data:string;inicial:number;aportes:number;inflacao:string;fiscal:string;regra:string;
  janela:Janela;colunas:Coluna[];ausentes:string[];aposentadoria:boolean}
import {percentual,variacao,reais} from './formato'
export function prazoResolvido(r:Resposta){return Number(r.alvo==='nm'?r.valor:r.entrada.dados.nm??0)}
const valor=(r:Resposta,k:'mi'|'pm'|'cm'|'pi'|'i')=>r.alvo===k?r.valor!.toFixed(k==='mi'||k==='pm'?2:12):
  String(k==='pi'?r.entrada.inflacaoMensal:r.entrada.dados[k])

/** A pergunta secundária é sempre o saldo no prazo já resolvido, antes de resgates. */
export function copiarCapitalizacao(r:Resposta,i:string):Pedido{
  const e=r.entrada,nm=prazoResolvido(r)
  if(r.estado!=='unico'||nm<=0||!r.serie?.[nm])throw Error('Sem período de capitalização.')
  return {versao:2,perfil:'2.2',data:e.data,serie:true,relacao:'patrimonio',criterio:'igual',alvo:'mf',base:'futura',
    dados:{mi:valor(r,'mi'),pm:valor(r,'pm'),nm,cm:valor(r,'cm'),i},aporte:e.aporte,
    inflacaoMensal:valor(r,'pi'),precos:e.precos?.slice(0,nm),sazonal:e.sazonal&&structuredClone(e.sazonal),
    impostoGanho:e.impostoGanho,retorno:'bruto'}
}
function coluna(serie:Evento[],nome:string,taxa:string,origem:string,base:Evento[]):Coluna{
  if(serie.length!==base.length||serie[0]!.fim!==base[0]!.fim||serie.some((l,m)=>l.mov!==base[m]!.mov||
    l.fator!==base[m]!.fator||l.correcao!==base[m]!.correcao||l.reforco!==base[m]!.reforco||!Number.isFinite(l.real)))
    throw Error('Fluxos incompatíveis.')
  const {juros,ajustes,final}=fechar(serie,base.length-1)
  const impacto=reais(serie.at(-1)!.real-base.at(-1)!.real)
  return {variacao:variacao(final,base.at(-1)!.fim),impacto:impacto!=='0,00'&&!impacto.startsWith('-')?'+'+impacto:impacto,nome,taxa,origem,juros,ajustes,final,saldos:serie.map(l=>l.fim),real:serie.at(-1)!.real}
}

export async function comparar(r:Resposta,ctx:Contexto,sinal:AbortSignal,rodar:Rodar,ler=projetarSerie):Promise<Comparativo>{
  const nm=prazoResolvido(r),e=r.entrada
  if(r.estado!=='unico'||!r.serie||nm<=0||!r.serie[nm])throw Error('Sem período de capitalização.')
  const base=r.serie.slice(0,nm+1)
  const {inicial,aportes}=fechar(base,nm)
  const ref=referencia(ctx.id),produto=produtos.find(p=>p.id===ctx.id)
  const rotulo=ctx.nome??ref?.nome
  const nome=produto?produto.nome+' · '+rotulo:rotulo??(r.alvo==='i'?'Taxa calculada':e.retornos?'Taxas variáveis':'Customizada')
  const principal=coluna(base,nome,e.retornos&&!ctx.nome?'Variável':percentual(+valor(r,'i'),r.alvo==='i'),e.origem||'Plano original',base)
  const colunas=[principal],ausentes:string[]=[]
  const opcoes=[...referencias,{id:'precos',nome:'IPCA puro',serie:'433' as const}].filter(x=>x.id!==ref?.id)
  const series=[...new Set(opcoes.map(x=>x.serie))]
  sinal.throwIfAborted()
  const leituras=await Promise.all(series.map(k=>ler(k,ctx.janela).catch(()=>null)))
  for(const op of opcoes){
    sinal.throwIfAborted()
    const h=leituras[series.indexOf(op.serie)]
    if(!h){ausentes.push(op.nome);continue}
    const taxa=taxaProjetada(op,h),nomeOpcao=nomeReferencia(op,h)
    if(taxa===undefined){ausentes.push(nomeOpcao);continue}
    const i=taxa.toFixed(12)
    const pedido=copiarCapitalizacao(r,i)
    if(ctx.modo&&h.perfil)pedido.retornos=trajetoria(+i,h.perfil,nm,ctx.modo)
    const outro=await rodar(pedido,sinal)
    sinal.throwIfAborted()
    if(outro.estado!=='unico'||!outro.serie){ausentes.push(op.nome);continue}
    colunas.push(coluna(outro.serie,nomeOpcao,percentual(+i),origemReferencia(op,h),base))
  }
  if(colunas.length<2)throw Error('Sem referências válidas. Confira a conexão e o período histórico.')
  const fiscal=e.impostoGanho?'Desconto de '+percentual(+e.impostoGanho,true)+' sobre ganhos positivos.':
    e.retorno==='liquido'?'Original já líquido. Referências brutas, sem equivalência tributária.':'Retornos brutos, sem imposto sobre ganhos.'
  const inflacao=e.precos?'variável':percentual(+valor(r,'pi'),true)+' a.m.'
  const regra={anual:'reajuste anual pela inflação',mensal:'reajuste mensal pela inflação',fixo:'sem reajuste',proprio:'aumento anual de '+percentual(+valor(r,'cm'),true)}[e.aporte]
  return {cenario:nomesModo[ctx.modo??'constante'],nm,data:e.data,inicial,aportes,inflacao,fiscal,regra,janela:ctx.janela,colunas,ausentes,aposentadoria:e.relacao==='renda'}
}
