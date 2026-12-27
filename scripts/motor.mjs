// Livra.me · JeanCarloEM.com · https://github.com/livra-me/core · MPL-2.0 · FT-025 A17
import {mkdirSync,existsSync,readFileSync,copyFileSync,writeFileSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import {join,resolve,delimiter} from 'node:path'
import assert from 'node:assert/strict'

// Cargo fixa as dependências. A ligação dos pacotes independe do SDK de cada destino.
const local=resolve('.ia.rules/cache/rust/rustc-1.90.0-x86_64-pc-windows-msvc/rustc/bin')
if(!process.env.RUSTC&&existsSync(join(local,'cargo.exe'))){
  process.env.PATH=local+delimiter+process.env.PATH
  process.env.CARGO_HOME??=resolve('.ia.rules/cache/cargo')
}
const rustc=process.env.RUSTC||'rustc'
const cargo=process.env.CARGO||'cargo'
const info=(...args)=>execFileSync(rustc,args,{encoding:'utf8',windowsHide:true}).trim()
const host=info('-vV').match(/^host: (.+)$/m)[1]
const sufixo=process.platform==='win32'?'.exe':''
const lld=join(info('--print','sysroot'),'lib','rustlib',host,'bin','rust-lld'+sufixo)
const alvoDir=resolve('dist/cargo')
const pasta='dist/core/nativos'
const config=JSON.parse(readFileSync('config/alvos-core.json'))
const simbolos=['fase','livra_executar','livra_dados','livra_tamanho','livra_liberar',
  'livra_controle_novo','livra_cancelar','livra_executar_controlado','livra_controle_liberar']
const run=(cmd,args)=>execFileSync(cmd,args,{stdio:'inherit',windowsHide:true})
const args=process.argv.slice(2)
mkdirSync('dist/core',{recursive:true})

/** Um build por conjunto de targets. Nunca copiar um binário de outra arquitetura. */
function compilar(tipo,targets){
  if(process.env.LIVRA_SYSROOT)process.env.RUSTFLAGS=(process.env.RUSTFLAGS||'')+' --sysroot='+process.env.LIVRA_SYSROOT
  run(cargo,[tipo==='staticlib'?'build':'rustc','--locked','--manifest-path','src/core/rust/Cargo.toml','--target-dir',alvoDir,
    '--lib','--release',...(tipo==='staticlib'?[]:['--crate-type',tipo]),'-j',process.env.LIVRA_JOBS||'5',...targets.flatMap(t=>['--target',t])])
}
if(!args.length){
  const target='wasm32-unknown-unknown'
  compilar('cdylib',[target])
  copyFileSync(join(alvoDir,target,'release/livra.wasm'),'dist/core/motor.wasm')
}else{
  assert.deepEqual(args,['--nativos'])
  const targets=Object.entries(config).filter(([id])=>!process.env.LIVRA_TARGET||id===process.env.LIVRA_TARGET)
  assert(targets.length,'Destino nativo desconhecido')
  compilar('staticlib',targets.map(([,target])=>target))
  mkdirSync(pasta,{recursive:true})
  copyFileSync('src/core/rust/livra.h',pasta+'/livra.h')
  for(const [id,target] of targets) ligar(id,target)
}

/** Gera somente uma biblioteca de importação. O runtime C do SO provê a memória. */
function windows(arch,base,lib){
  const machine={x64:'x64',x86:'x86',arm64:'arm64'}[arch]
  const crt=base+'.crt'
  writeFileSync(crt+'.def','LIBRARY msvcrt.dll\nEXPORTS\n  malloc\n  free\n  abort\n  memcpy\n  memmove\n  memset\n  memcmp\n  strlen\n  fmod\n  __CxxFrameHandler3\n')
  run(lld,['-flavor','link','/lib','/machine:'+machine,'/def:'+crt+'.def','/out:'+crt+'.lib'])
  const extras=[]
  if(arch==='x86'){
    // Funções auxiliares de divisão de 64 bits da ABI x86 do Windows.
    const nt=base+'.nt'
    writeFileSync(nt+'.def','LIBRARY ntdll.dll\nEXPORTS\n  _alldiv\n  _aulldiv\n  _aullrem\n  _allrem\n')
    run(lld,['-flavor','link','/lib','/machine:x86','/def:'+nt+'.def','/out:'+nt+'.lib'])
    extras.push(nt+'.lib')
  }
  run(lld,['-flavor','link','/dll','/noentry','/nodefaultlib','/brepro','/opt:ref','/machine:'+machine,
    ...simbolos.map(n=>'/export:'+n),'/out:'+base+'.dll','/implib:'+base+'.lib',lib,crt+'.lib',...extras])
}

/** Expõe só a ABI pública, preservando a primitiva legada. */
function ligar(id,target){
  const [arch,os]=id.split('-'),nome='livra-'+id,base=join(pasta,nome)
  const lib=join(alvoDir,target,'release',os==='windows'?'livra.lib':'liblivra.a')
  if(os==='windows')windows(arch,base,lib)
  else if(os==='macos'){
    run(lld,['-flavor','darwin','-dylib','-arch',arch==='arm64'?'arm64':'x86_64','-dead_strip',
      '-platform_version','macos','11.0','11.0','-install_name','@rpath/'+nome+'.dylib',
      ...simbolos.flatMap(n=>['-u','_'+n,'-exported_symbol','_'+n]),'-undefined','dynamic_lookup','-o',base+'.dylib',lib])
  }else{
    const mapa=base+'.map'
    // Declarar DT_NEEDED. O namespace de um APK não oferece símbolos de outra
    // biblioteca por herança. O descritor de importação nunca é empacotado.
    const deps=[]
    if(os==='android'){
      const formato={arm32:'armelf_linux_eabi',arm64:'aarch64linux',x86:'elf_i386',x64:'elf_x86_64'}[arch]
      const arquivo=base+'.libc.ld',iface=base+'.libc.so'
      writeFileSync(arquivo,'SECTIONS { .rodata : { BYTE(0) } }\n'+
        ['abort','malloc','free','memcmp','memcpy','memset','memmove','strlen'].map(s=>s+' = 0;').join('\n'))
      run(lld,['-flavor','gnu','-m',formato,'-shared','-soname','libc.so','-o',iface,arquivo])
      deps.push('-z','defs','--no-as-needed',iface)
    }
    // glibc 2.17 ARMv7 percorre as relocações de carga e PLT como uma tabela
    // contígua. Não deixar .ARM.exidx entre .rel.dyn e .rel.plt.
    if(id==='arm32-linux'){
      const ordem=base+'.ordem.ld'
      writeFileSync(ordem,'SECTIONS { .ARM.exidx : { *(.ARM.exidx*) } } INSERT AFTER .rel.plt;\n')
      deps.push('--script='+ordem)
    }
    writeFileSync(mapa,'{ global: '+simbolos.join('; ')+'; local: *; };\n')
    run(lld,['-flavor','gnu','-shared','--gc-sections','--version-script='+mapa,
      ...simbolos.map(n=>'--undefined='+n),'-z','noexecstack','-z','max-page-size=16384',
      '-soname',nome+'.so','-o',base+'.so',lib,...deps])
  }
  console.log(id,target)
}
