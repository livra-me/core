// Livra.me · JeanCarloEM.com · https://github.com/livra-me/core · Proprietário · RCF.md FT-005
import { mkdirSync, existsSync, readFileSync, copyFileSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { join } from 'node:path'
import assert from 'node:assert/strict'

// Compilação isolada, sem dependências Cargo ou toolchain nativo de ligação.
const portable = '.ia.rules/cache/rust/rustc-1.90.0-x86_64-pc-windows-msvc/rustc/bin/rustc.exe'
const rustc = process.env.RUSTC || (existsSync(portable) ? portable : 'rustc')
mkdirSync('dist/core', { recursive:true })
const fonte='src/core/rust/src/lib.rs'
const flags=['--edition=2021','-Copt-level=3','-Cpanic=abort','-Cstrip=symbols']
const executar=(cmd,args)=>execFileSync(cmd,args,{stdio:'inherit',windowsHide:true})
const args=process.argv.slice(2)
if(!args.length){
  executar(rustc,[...flags,'--crate-type=cdylib','--target=wasm32-unknown-unknown',fonte,'-o','dist/core/motor.wasm'])
}else{
  assert.deepEqual(args,['--nativos'])
  nativos()
}

/** N12. Um objeto independente do sistema por alvo, sem SDK, CRT ou estado compartilhado. */
function nativos(){
  const info=(...args)=>execFileSync(rustc,args,{encoding:'utf8',windowsHide:true}).trim()
  const host=info('-vV').match(/^host: (.+)$/m)[1]
  const lld=join(info('--print','sysroot'),'lib','rustlib',host,'bin',process.platform==='win32'?'rust-lld.exe':'rust-lld')
  const raiz=process.env.LIVRA_SYSROOT
  const alvos=JSON.parse(readFileSync('config/alvos-core.json'))
  const pasta='dist/core/nativos'
  mkdirSync(pasta,{recursive:true})
  copyFileSync('src/core/rust/livra.h',pasta+'/livra.h')
  for(const [id,alvo] of Object.entries(alvos)){
    const [arch,os]=id.split('-')
    const objeto='dist/core/'+id+'.o'
    const nome='livra-'+id
    const base=pasta+'/'+nome
    executar(rustc,[...flags,'--crate-type=lib','--emit=obj','-Crelocation-model=pic',
      '--target',alvo,...(raiz?['--sysroot',raiz]:[]),fonte,'-o',objeto])
    // O linker do Rust usa o formato do destino, sem executar o binário produzido.
    if(os==='windows')executar(lld,['-flavor','link','/dll','/noentry','/nodefaultlib','/Brepro',
      '/export:fase','/out:'+base+'.dll','/implib:'+base+'.lib',objeto])
    else if(os==='macos')executar(lld,['-flavor','darwin','-dylib','-arch',arch==='arm64'?'arm64':'x86_64',
      '-platform_version','macos','11.0','11.0','-install_name','@rpath/'+nome+'.dylib','-o',base+'.dylib',objeto])
    else executar(lld,['-flavor','gnu','-shared','-z','defs','-z','noexecstack','-z','max-page-size=16384',
      '-soname',nome+'.so','-o',base+'.so',objeto])
    console.log(id,alvo)
  }
}
