/*! Livra.me · JeanCarloEM.com · https://github.com/livra-me/core · Proprietário · RCF.md FT-005 */
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {readFileSync} from 'node:fs'
import {bolsas} from '../src/integracoes/consolidado.ts'
import {ultimo} from '../src/integracoes/mercado.ts'
import {linhas,normalizar} from './estatisticas.mjs'

// Fechamento mensal em reais já expresso em pontos-base na extração.
export function amostraCVM(k,blocos){
  const amostra=[]
  for(const {data,sha256,indices} of blocos){
    const r=indices[k]
    assert(/^\d{4}(0[1-9]|1[0-2])$/.test(data)&&/^[a-f0-9]{64}$/.test(sha256))
    assert(r&&r.a.length===Number(data.slice(4))&&Number.isInteger(r.n)&&r.n>0,'Sem série completa')
    r.a.forEach((p,i)=>{
      const mes=data.slice(0,4)+'-'+String(i+1).padStart(2,'0')
      assert(Number.isInteger(p)&&p> -10000&&p<=10000)
      if(mes>='2021-12')amostra.push({mes,taxa:p/10000})
    })
  }
  assert.equal(amostra[0]?.mes,'2021-12')
  return amostra
}
export function extrairCVM(){
  const fim=ultimo().replace('-',''),datas=[]
  for(let ano=2021;ano<Number(fim.slice(0,4));ano++)datas.push(ano+'12')
  datas.push(fim)
  const codigo=typeof __CVM__==='string'?__CVM__:readFileSync('scripts/cvm.py','utf8')
  const saida=execFileSync(process.platform==='win32'?'python':'python3',['-X','utf8','-c',codigo,...datas],
    {windowsHide:true,timeout:190000,encoding:'utf8',env:{}})
  const blocos=JSON.parse(saida)
  assert.deepEqual(blocos.map(x=>x.data),datas,'Arquivo mensal pendente')
  return blocos
}
export function atualizarBolsa(dados,origens,falhas,t,ler=extrairCVM){
  let blocos
  try{blocos=ler()}catch(e){console.warn('CVM',e.message.slice(0,70));falhas.push(...bolsas);return}
  for(const k of bolsas){
    try{
      const antes=dados.b?.[k]
      const prefixo=antes?linhas(k,antes).filter(r=>r.mes<'2021-12'):[]
      const x=normalizar(k,[...prefixo,...amostraCVM(k,blocos)],t,antes)
      if(antes&&antes.m===x.m&&Math.floor(t/86400000)===Math.floor(antes.t/86400000))continue
      ;(dados.b??={})[k]=x
      origens[k]=blocos.map(({data,sha256,indices})=>({data,sha256,indices:{[k]:indices[k]}}))
    }catch(e){console.warn('CVM',k,e.message.slice(0,80));falhas.push(k)}
  }
}
