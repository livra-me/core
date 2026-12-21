// Livra.me · JeanCarloEM.com · https://github.com/livra-me/core · Proprietário · RCF.md FT-005
import {campos,independentes,type Entrada,type Campo,type Dados} from './contrato'
import config from '../../../config/produto.json'
export const prazo=(k:Campo)=>k==='nm'||k==='na'
export const taxa=(k:Campo)=>['ir','i','cm','ca','pi'].includes(k)
export function faixa(k:Campo,h:number):[number,number]{
  if(prazo(k)) return [0,h]
  if(taxa(k)) return k==='ir'?[0,1-1e-12]:[-1+1e-12,1]
  return [0,k==='mi'||k==='mf'?1e12:1e9]
}
export function ler(k:Campo,v:unknown,h:number){
  const [min,max]=faixa(k,h)
  if(prazo(k)?typeof v!=='number'||!Number.isInteger(v):
    typeof v!=='string'||v.length>27||!(/^-?(0|[1-9]\d*)(\.\d+)?$/.test(v))||
      (v.split('.')[1]?.length??0)>(taxa(k)?12:2)) throw Error(k)
  const x=Number(v)
  if(!Number.isFinite(x)||x<min||x>max) throw Error(k)
  return x
}

export function validar(e:Entrada,perfil22=false){
  if(!e||e.versao!==config.versao||!['patrimonio','retirada','renda'].includes(e.relacao)||
    !['hoje','futura'].includes(e.base)||!e.dados||typeof e.dados!=='object'||Array.isArray(e.dados)||
    [e.vincular,e.liquido,e.serie].some(v=>v!==undefined&&typeof v!=='boolean')||
    (e.vincular&&e.relacao!=='renda')) throw Error('contrato')
  const h=e.horizonteMeses===undefined?config.meses:ler('nm',e.horizonteMeses,config.meses)
  const inflacao=e.inflacaoMensal===undefined?0:ler('i',e.inflacaoMensal,h)
  const lista=independentes(e.relacao,e.liquido,e.vincular)
  if(perfil22&&e.alvo==='pi'){
    if(Object.hasOwn(e.dados,'pi'))throw Error('conflito')
    lista.push('pi')
  }
  const d=Object.fromEntries(campos.map(k=>[k,0])) as Dados
  for(const k of Object.keys(e.dados) as Campo[]){
    if(!lista.includes(k)) throw Error(k)
    d[k]=ler(k,e.dados[k],h)
  }
  const faltas=lista.filter(k=>!Object.hasOwn(e.dados,k))
  if(faltas.length!==1) throw Error(faltas.length?'faltam-dados':'escolha-alvo')
  const alvo=faltas[0]!
  if((e.alvo!==undefined&&e.alvo!==alvo)||d.nm+d.na>h||
    (e.criterio!==undefined&&e.criterio!=='igual'&&(!prazo(alvo)||!['primeiro','ultimo'].includes(e.criterio))))
    throw Error('conflito')
  return {d,alvo,h,inflacao}
}

/** Sem tabela ou parâmetros aprovados a modalidade não concede um horizonte implícito. */
export function duracao(atual:number,final:number){
  if(!Number.isInteger(atual)||!Number.isInteger(final)||atual<0||final>1440||atual>=final)throw Error('Idades incompatíveis.')
  return final-atual
}
