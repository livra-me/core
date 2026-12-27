/*! Livra.me · JeanCarloEM.com · https://github.com/livra-me/core · Proprietário · RCF.md FT-005 */
import type {Pedido} from '../core/ts/projecao'
import {validar,ler,taxa} from '../core/ts/validar'
import type {Campo} from '../core/ts/contrato'
const pct=(v:string)=>(Number(v)*100).toFixed(10).replace(/\.?0+$/,'').replace('.',',')
function exigir(ok:unknown):asserts ok{
  if(!ok)throw Error('Plano inválido ou versão incompatível.')
}
function somente(v:object,chaves:string){
  exigir(v&&typeof v==='object'&&!Array.isArray(v)&&Object.keys(v).every(k=>chaves.split(' ').includes(k)))
}
/** Só valores financeiros validados. Nenhum nome, UID, direito, URL, resultado ou token. */
export function lerPlano(texto:string){
  exigir(texto.length<=98304)
  const e=JSON.parse(texto) as Pedido
  somente(e,'versao perfil data calcularIdade aporte criterio base relacao vincular horizonteMeses idade minimoRenda alvo dados inflacaoMensal liquido retorno impostoGanho sazonal precos retornos')
  exigir(e.perfil==='2.2'&&/^\d{4}-(0[1-9]|1[0-2])$/.test(e.data)&&typeof e.data==='string'&&
    ['fixo','proprio','anual','mensal'].includes(e.aporte)&&['igual','primeiro','ultimo'].includes(e.criterio)&&
    (e.retorno==='bruto'||e.retorno==='liquido')&&e.minimoRenda===(e.relacao==='renda'?1:0))
  const {alvo,h}=validar({...e,criterio:'igual'},true)
  exigir(e.alvo===alvo&&(alvo==='pi'?e.inflacaoMensal===undefined:typeof e.inflacaoMensal==='string'))
  const dados:Record<string,string>={}
  for(const k of Object.keys(e.dados) as Campo[])dados[k]=taxa(k)?pct(String(e.dados[k])):String(e.dados[k])
  if(e.inflacaoMensal!==undefined)dados.pi=pct(e.inflacaoMensal)
  if(e.impostoGanho!==undefined){
    exigir(!e.liquido&&e.retorno==='bruto')
    ler('ir',e.impostoGanho,h);dados.desconto=pct(e.impostoGanho)
  }
  if(e.calcularIdade!==undefined)exigir(['atual','final','aposentadoria'].includes(e.calcularIdade)&&e.relacao==='renda'&&
    alvo===(e.calcularIdade==='aposentadoria'?'nm':'na'))
  if(e.vincular){
    const atual=ler('nm',e.idade,1440)
    exigir(e.horizonteMeses&&atual+h<=1440)
    dados.idade=String(atual);dados.horizonte=String(atual+h)
  }else if(e.calcularIdade==='atual'){
    exigir(!e.idade&&e.horizonteMeses)
    dados.horizonte=String(e.horizonteMeses)
  }else if(e.calcularIdade)dados.idade=String(ler('nm',e.idade,1440))
  else exigir(e.idade===undefined&&e.horizonteMeses===undefined)
  if(e.sazonal!==undefined){
    somente(e.sazonal,'pausas mes reforco')
    const {pausas,mes,reforco}=e.sazonal
    exigir(Array.isArray(pausas)&&new Set(pausas).size===pausas.length&&
      [...pausas,mes].every(m=>Number.isInteger(m)&&m>=1&&m<=12))
    ler('pm',reforco,h);dados.reforco=reforco
  }
  for(const k of ['retornos','precos'] as const){
    const v=e[k]
    if(v!==undefined){
      exigir(Array.isArray(v)&&v.length<=1440&&v.length>0)
      dados[k]=v.map(n=>{ler('i',n,h);return pct(n)}).join(';')
    }
  }
  return {e,dados,alvo}
}
export function arquivo(e:Pedido){
  const {serie,estimativa,origem,...entrada}=e
  exigir(!estimativa)
  const texto=JSON.stringify(entrada)
  lerPlano(texto)
  return texto
}
export function baixarPlano(e:Pedido){
  const url=URL.createObjectURL(new Blob([arquivo(e)],{type:'application/json'}))
  try{
    const a=document.createElement('a')
    a.href=url;a.download='livra-'+e.data+'.json';a.click()
  }finally{setTimeout(()=>URL.revokeObjectURL(url),5000)}
}
