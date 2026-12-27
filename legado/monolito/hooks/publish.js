/*! Livra.me · JeanCarloEM.com · https://github.com/livra-me/core · Proprietário · RCF.md FT-005 */
'use strict'
const {execFileSync}=require('node:child_process')
const {readFileSync}=require('node:fs')
const {createHash}=require('node:crypto')
const assert=require('node:assert/strict')

/** A13. Sem argumento apenas prepara o ZIP. O envio é explícito e restrito à distribuição. */
module.exports=async function({rootDir,args,operation}){
  const run=(cmd,params,stdio='inherit')=>execFileSync(cmd,params,{cwd:rootDir,encoding:'utf8',windowsHide:true,stdio})
  assert.equal(operation,'publish')
  const opcoes=args.filter(a=>a!=='--')
  const enviar=opcoes.length>0
  if(enviar)assert.deepEqual(opcoes,['--enviar'])
  assert.equal(run('git',['branch','--show-current'],'pipe').trim(),'dev')
  const produto=require('../../config/produto.json')
  assert.deepEqual(produto.acesso,{versao:1,loginObrigatorio:false,verificarAssinatura:false,verificarCompartilhamento:false})
  assert(produto.gratuito===true&&produto.gestor.habilitado===false&&Object.values(produto.firebase).every(v=>v===''))
  const npm=(...a)=>run(process.execPath,[process.env.npm_execpath,...a])
  run(process.execPath,['--experimental-strip-types','--test','tests/consolidacao.node.mjs'])
  npm('test')
  npm('run','build')
  run(process.execPath,['scripts/gerador.mjs'])
  run(process.execPath,['tests/publico.mjs'])
  const entrega='dist/livra.me.zip'
  run('tar',['-a','-cf',entrega,'-C','dist/web','.'])
  console.log(entrega,'SHA-256',createHash('sha256').update(readFileSync(entrega)).digest('hex'))
  if(enviar){
    assert.equal(run('git',['status','--porcelain'],'pipe').trim(),'','É necessária uma dev limpa')
    await require('./pages.js')()
    run(process.execPath,['tests/publico.mjs','--online'])
  }
  return {ok:true}
}
