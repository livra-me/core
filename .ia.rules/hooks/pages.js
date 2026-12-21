/*! Livra.me · JeanCarloEM.com · Proprietário · RCF.md A13 · FT-005 */
'use strict'
const assert=require('node:assert/strict')
const {spawnSync}=require('node:child_process')
const {readFileSync,readdirSync}=require('node:fs')
const {createHash}=require('node:crypto')
const {setTimeout:pausa}=require('node:timers/promises')
const dominio='livra.me',nome='livra-me.github.io',destino='livra-me/'+nome
const descricao='Livra.me · distribuição estática de https://livra.me/'
function api(rota,method='GET',dados,ausente=false){
  const args=['api','--hostname','github.com',rota,'--method',method]
  if(dados)args.push('--input','-')
  const r=spawnSync('gh',args,{input:JSON.stringify(dados),encoding:'utf8',windowsHide:true,timeout:60000,maxBuffer:4000000})
  if(r.error)throw r.error
  if(r.status!==0){
    if(ausente&&method==='GET'&&/HTTP 404/.test(r.stderr))return null
    throw Error(method+' '+rota+' '+r.stderr.slice(0,300))
  }
  return r.stdout.trim()?JSON.parse(r.stdout):null
}
const repo=(path,...rest)=>api('repos/'+destino+path,...rest)

/** A árvore enviada começa vazia e só recebe o conteúdo validado. Sem histórico privado. */
module.exports=async function publicar(){
  const arquivos=new Map()
  for(const nome of readdirSync('dist/web',{recursive:true})){
    const path=nome.replaceAll('\\','/')
    const file='dist/web/'+path
    const stat=require('node:fs').lstatSync(file)
    assert(!stat.isSymbolicLink())
    if(stat.isDirectory())continue
    assert(stat.isFile()&&stat.nlink===1)
    const body=readFileSync(file)
    const sha=createHash('sha1').update('blob '+body.length+'\0').update(body).digest('hex')
    arquivos.set(path,{sha,body})
  }
  assert.equal(arquivos.get('CNAME').body.toString(),dominio+'\n')
  const modulo=arquivos.get('index.html').body.toString().match(/src="(\/assets\/index-[\w-]+\.js)"/)[1]
  let alvo=repo('','GET',undefined,true)
  if(!alvo)alvo=api('orgs/livra-me/repos','POST',{name:nome,description:descricao,homepage:'https://livra.me/',
    private:false,has_issues:false,has_wiki:false,auto_init:false})
  assert(alvo.full_name===destino&&alvo.description===descricao&&alvo.private===false&&!alvo.fork)
  const branch=alvo.default_branch
  assert(/^(main|master)$/.test(branch))
  if(!repo('/branches').length)repo('/contents/.nojekyll','PUT',{message:'Preparar hospedagem estática',content:''})
  const ref='/git/ref/heads/'+branch
  const anterior=repo(ref).object.sha
  const atual=repo('/git/commits/'+anterior)
  const lista=sha=>{
    const v=repo('/git/trees/'+sha+'?recursive=1')
    assert(!v.truncated)
    return new Map(v.tree.filter(f=>f.type!=='tree').map(f=>[f.path,f.sha]))
  }
  const existentes=lista(atual.tree.sha)
  assert(existentes.has('.nojekyll')&&(existentes.size===1||existentes.has('CNAME')&&existentes.has('index.html')))
  const tree=[]
  for(const [path,{body,sha}] of arquivos){
    const item={path,type:'blob',mode:'100644'}
    if(existentes.get(path)===sha)item.sha=sha
    else if(Buffer.from(body.toString()).equals(body))item.content=body.toString()
    else item.sha=repo('/git/blobs','POST',{content:body.toString('base64'),encoding:'base64'}).sha
    tree.push(item)
  }
  const nova=repo('/git/trees','POST',{tree}).sha
  assert.deepEqual(lista(nova),new Map([...arquivos].map(([k,v])=>[k,v.sha])))
  let revisao=anterior
  if(nova!==atual.tree.sha){
    revisao=repo('/git/commits','POST',{message:'Publicar Livra.me · '+modulo,tree:nova,parents:[anterior]}).sha
    repo('/git/refs/heads/'+branch,'PATCH',{sha:revisao,force:false})
  }
  assert.equal(repo(ref).object.sha,revisao)
  console.log(destino,branch,revisao,arquivos.size,'arquivos verificados')
  let pages=repo('/pages','GET',undefined,true)
  if(!pages)pages=repo('/pages','POST',{source:{branch,path:'/'}})
  assert(pages.source.branch===branch&&pages.source.path==='/'&&(!pages.cname||pages.cname===dominio))
  if(!pages.cname)repo('/pages','PUT',{cname:dominio})
  for(let i=0;i<18;i++){
    const r=await fetch('https://'+dominio+'/',{cache:'no-store',redirect:'error',signal:AbortSignal.timeout(9000)}).catch(()=>null)
    if(r?.ok&&Buffer.from(await r.arrayBuffer()).equals(arquivos.get('index.html').body)){
      const estado=repo('/pages')
      assert.equal(estado.cname,dominio)
      if(!estado.https_enforced&&estado.https_certificate?.state==='approved')repo('/pages','PUT',{https_enforced:true})
      return
    }
    await pausa(5000)
  }
  throw Error('Distribuição enviada. Verificar propagação, certificado e DNS antes de confirmar o site.')
}
