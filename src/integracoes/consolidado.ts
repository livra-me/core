/*! Livra.me · JeanCarloEM.com · https://github.com/livra-me/core · Proprietário · RCF.md FT-005 */
import type {apurarRenda} from './referencia.ts'
import type {cotacao} from './cotacao.ts'
import {valido,type PerfilMensal} from './trajetoria.ts'
import type {Composicao} from './ipca-mais.ts'
import type {Consulta} from './indices.ts'

export const bolsas=['ibov','ifix','idiv','sp500'] as const
export type Bolsa=typeof bolsas[number]
export const codigos=['433','4391','4390','195'] as const
export const janelas=[12,36,60,120] as const
export const escala=(serie:string)=>serie==='195'?1e6:1e4
export type Resumo=[number,number,number,number,number,number|null,number,number,number]
export type Indicador={m:string;t:number;a:number[];j:Record<number,Resumo>}
export type Dados={v:1;o?:Record<string,Record<number,PerfilMensal>>;s?:Record<number,Composicao>;b?:Partial<Record<Bolsa,Indicador>>;d:Record<Consulta['serie'],Indicador>;r:ReturnType<typeof apurarRenda>|null;p:(ReturnType<typeof cotacao>&{dia:string;instante:string})|null}
export type Consolidado=Dados&{h:string}

export function exigir(ok:unknown):asserts ok{if(!ok)throw Error('Consolidado incompatível ou corrompido.')}
export async function hash(dados:Dados){
  const soma=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(JSON.stringify(dados)))
  return Array.from(new Uint8Array(soma),x=>x.toString(16).padStart(2,'0')).join('')
}
/** Contrato compartilhado, sem executar as estatísticas do produtor na leitura. */
export async function conferir(b:Consolidado){
  const {h,...dados}=b
  exigir(b.v===1&&typeof h==='string'&&h===await hash(dados))
  exigir(Object.keys(b.d).length===codigos.length)
  exigir(!b.b||Object.keys(b.b).every(k=>bolsas.includes(k as Bolsa)))
  if(b.o!==undefined)exigir(b.o&&Object.keys(b.o).length===Object.keys({...b.d,...b.b}).length)
  for(const [k,x] of Object.entries({...b.d,...b.b})){
    exigir(x&&/^\d{4}-(0[1-9]|1[0-2])$/.test(x.m)&&Number.isSafeInteger(x.t)&&x.t>0)
    exigir(Array.isArray(x.a)&&x.a.length>=(k in b.d?120:60)&&x.a.length<=1440&&x.a.every(n=>Number.isInteger(n)&&n> -escala(k)&&n<=escala(k)))
    const ativas=janelas.filter(n=>n<=x.a.length)
    exigir(Object.keys(x.j).length===ativas.length)
    if(b.o)exigir(Object.keys(b.o[k]??{}).length===ativas.length)
    for(const n of ativas){
      if(b.o)exigir(valido(b.o[k]![n]!))
      const v=x.j[n]
      exigir(v?.length===9&&v.every((z,i)=>i===5&&n===12?z===null:typeof z==='number'&&Number.isFinite(z)))
      exigir(v[0]>-1&&v[0]<=1&&v[1]>-1&&v[7]>-1&&v[8]>-1)
    }
  }
  if(b.s!==undefined){
    exigir(b.s&&typeof b.s==='object'&&!Array.isArray(b.s))
    for(const [n,c] of Object.entries(b.s)){
      exigir(janelas.some(m=>String(m)===n)&&Array.isArray(c)&&c.length===2)
      exigir(Number.isSafeInteger(c[0])&&c[0]>=0&&Number.isFinite(c[1])&&c[1]>-1&&c[1]<=1)
    }
  }
  if(b.r!==null)exigir(b.r.valor>0&&Number.isSafeInteger(b.r.centavos)&&b.r.mes>=202612&&Number.isFinite(Date.parse(b.r.instante)))
  if(b.p!==null)exigir(b.p.dia>b.p.competencia&&b.p.taxa>0&&[b.p.mensal,b.p.anual,b.p.equivalente].every(v=>Number.isFinite(v)&&v>0))
  return b
}
