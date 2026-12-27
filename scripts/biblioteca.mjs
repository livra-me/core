/*! Livra.me · JeanCarloEM.com · https://github.com/livra-me/core · MPL-2.0 · FT-016 N12 */
import {build} from 'vite'
import ts from 'typescript'
import {readFileSync,writeFileSync,readdirSync,copyFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {gzipSync} from 'node:zlib'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'

const puro=process.argv.includes('--ts')
const saida=puro?'dist/core/ts':'dist/core/browser',fonte='src/core/ts/'
const entradas={livra:fonte+'livra.ts',motor:fonte+(puro?'puro.ts':'motor.ts')}
const wasm=puro?Buffer.alloc(0):readFileSync('dist/core/motor.wasm')
const hash=b=>createHash('sha256').update(b).digest('hex')
const cabecalho='/*! Livra.me · JeanCarloEM.com · https://github.com/livra-me/core · MPL-2.0 · N12 */'
const licencas=['decimal.js','decimal.js-light'].map(p=>readFileSync('node_modules/'+p+'/LICENCE.md','utf8'))
const config=resolve('config/produto.json')
const {versao,meses,limiteAvaliacoes,limitePassos}=JSON.parse(readFileSync(config))

// Só limites numéricos atravessam a fronteira. As entradas v2 e decimal são independentes.
await build({configFile:false,publicDir:false,logLevel:'error',esbuild:{legalComments:'none'},
  define:{__HASH_MOTOR__:JSON.stringify(hash(wasm)),__BYTES_MOTOR__:String(wasm.length)},
  plugins:[{name:'limites-core',enforce:'pre',load(id){
    if(resolve(id)===config)return JSON.stringify({versao,meses,limiteAvaliacoes,limitePassos})
  }}],
  build:{target:'es2022',outDir:saida,emptyOutDir:true,minify:'esbuild',modulePreload:false,
    rollupOptions:{input:entradas,preserveEntrySignatures:'strict',output:{entryFileNames:'[name].js',
      chunkFileNames:'[name]-[hash].js',format:'es',banner:c=>cabecalho+(c.isEntry?'\n/*!\n'+licencas.join('\n')+'\n*/':'')}}}})
if(!puro)copyFileSync('dist/core/motor.wasm',saida+'/motor.wasm')

// Emite os tipos diretamente das duas fachadas. Nenhum TS executável é copiado.
const opcoes=ts.readConfigFile('tsconfig.json',ts.sys.readFile).config.compilerOptions
const {options,errors}=ts.convertCompilerOptionsFromJson(opcoes,process.cwd())
assert.deepEqual(errors,[])
const programa=ts.createProgram(Object.values(entradas),{...options,noEmit:false,declaration:true,
  emitDeclarationOnly:true,noEmitOnError:true,rootDir:resolve(fonte),outDir:resolve(saida)})
const r=programa.emit(undefined,(path,body)=>{
  assert(path.endsWith('.d.ts'))
  writeFileSync(puro?path.replace(/puro\.d\.ts$/,'motor.d.ts'):path,body.startsWith('/*! Livra.me')?body:cabecalho+'\n'+body)
})
if(r.emitSkipped)throw Error(ts.formatDiagnostics(r.diagnostics,ts.createCompilerHost(options)))
const arquivos={}
for(const nome of readdirSync(saida).sort()){
  assert.match(nome,/^(?:[\w-]+(?:\.d\.ts|\.js)|motor\.wasm)$/)
  const b=readFileSync(saida+'/'+nome)
  if(nome!=='motor.wasm')assert.doesNotMatch(b.toString(),/firebase|gestor\.|github_pat_|sourceMappingURL|PRIVATE KEY|\.ia\.rules|config\/produto|src\/web/i)
  arquivos[nome]={bytes:b.length,gzip:gzipSync(b,{level:9}).length,sha256:hash(b)}
  if(!nome.endsWith('.ts'))console.log(nome,b.length,arquivos[nome].gzip)
}
writeFileSync(saida+'.json',JSON.stringify(arquivos,null,2)+'\n')
