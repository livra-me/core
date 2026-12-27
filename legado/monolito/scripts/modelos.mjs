/*! Livra.me · JeanCarloEM.com · https://github.com/livra-me/core · Proprietário · RCF.md FT-005 */
import {execFileSync} from 'node:child_process'
import {readFileSync} from 'node:fs'
import {escala} from '../src/integracoes/consolidado.ts'

/** Processo único e limitado para todo o pacote. Nenhuma série sai do runner. */
export function ajustar(dados,origens){
  const t=performance.now()
  const entrada=Object.fromEntries(Object.entries({...dados.d,...dados.b}).map(([k,x])=>[k,{
    taxas:x.a.map(p=>p/escala(k)),janelas:Object.keys(x.j).map(Number)
  }]))
  const codigo=typeof __MODELOS__==='string'?__MODELOS__:readFileSync('scripts/aprender.py','utf8')
  const {perfis,auditoria}=JSON.parse(execFileSync(process.platform==='win32'?'python':'python3',
    ['-I','-X','utf8','-c',codigo],{env:{},input:JSON.stringify(entrada),encoding:'utf8',windowsHide:true,timeout:15000}))
  if(origens){
    origens.avaliacao=auditoria
    console.error('Ajuste e validação temporal:',Math.round(performance.now()-t),'ms')
  }
  return perfis
}
