// Livra.me · JeanCarloEM.com · MPL-2.0 · FT-025 N13–15
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {readFileSync} from 'node:fs'
import {createRequire} from 'node:module'
import {pathToFileURL} from 'node:url'

export const casosA1=JSON.parse(execFileSync(process.env.PYTHON||'python',['-B','tests/auxiliares.py']))
export function anexar(canal,respostas){
  if(process.env.LIVRA_REGISTRAR!=='1')return
  const input=JSON.stringify(Object.fromEntries(casosA1.map(({id},i)=>[id,respostas[i]])))
  execFileSync(process.env.PYTHON||'python',['-B','tests/resultados.py',canal,'aux'],{input})
}
export function validarA1(executar){
  for(const {operacao,entrada,esperado,id} of casosA1)
    assert.deepEqual(executar({operacao,entrada}),esperado,id+' '+operacao)
}

// A API tipada traduz um erro da ABI em exceção. Verificar exatamente a mensagem.
export async function chamar(api,operacao,e,executor){
  const {campo,valor,horizonteMeses,atual,final,relacao,liquido,vincular,idade,tabua,politica,serie,nm,
    nome,parametros,resultado,sugestao}=e
  const args={ler:[campo,valor,horizonteMeses],prazo:[campo],taxa:[campo],faixa:[campo,horizonteMeses],
    independentes:[relacao,liquido,vincular],duracao:[atual,final],mensal:[e],fechar:[serie,nm],
    longevidade:[idade,tabua,politica],validar:[e],argumentos:[nome,parametros],fases:[nome,resultado],
    executarCompatibilidade:[nome,parametros,sugestao,executor]}
  if(operacao==='campos')return api.campos
  if(api.executar&&['argumentos','fases','executarCompatibilidade'].includes(operacao))
    return api.executar(operacao,e)
  try{return JSON.parse(JSON.stringify(await api[operacao](...args[operacao])))}
  catch(err){
    const codigo=err.message
    return {estado:codigo==='longevidade'?'inconclusivo':codigo==='faltam-dados'?'indeterminado':'invalido',codigo}
  }
}

if(import.meta.url===pathToFileURL(process.argv[1]).href){
  const m=await import('../dist/core/browser/motor.js')
  const ts={...m,...await import('../dist/core/browser/livra.js')}
  const wasm=m.criarWasm(new WebAssembly.Module(readFileSync('dist/core/browser/motor.wasm')))
  const legado=createRequire(import.meta.url)('../legado/backend/calc.js')
  const executor=(nome,args)=>new Promise((ok,erro)=>{
    if(!['fv','xai'].includes(nome))return erro(Error('Executor inesperado'))
    if(legado['__'+nome](...args,null,ok))erro(Error(nome))
  })
  for(const [canal,api] of Object.entries({ts,wasm})){
    const respostas=[]
    for(const {operacao,entrada,esperado,id} of casosA1){
      const r=await chamar(api,operacao,entrada,canal==='ts'?executor:undefined)
      assert.deepEqual(r,esperado,id+' '+canal)
      respostas.push(r)
    }
    anexar(canal,respostas)
  }
  console.log('A1 e A2 ·',casosA1.length,'casos TS e WASM')
}
