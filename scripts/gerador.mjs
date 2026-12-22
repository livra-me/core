/*! Livra.me · JeanCarloEM.com · https://github.com/livra-me/core · Proprietário · RCF.md FT-005 */
import {build} from 'vite'
import {readFileSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import assert from 'node:assert/strict'

// Lista positiva de configuração pública, sem o cadastro ou as integrações privadas.
const config=nome=>JSON.parse(readFileSync('config/'+nome+'.json'))
const {mensal,anual}=config('produto').planos
const {ipcaMais}=config('rentabilidade')
const valores={
  'produto.json':{planos:{mensal,anual}},
  'rentabilidade.json':{ipcaMais},
  'calendario-ptax.json':{competenciasHomologadas:config('calendario-ptax').competenciasHomologadas}
}
const outDir='dist/operacao',alvo=outDir+'/indicadores.mjs'
await build({configFile:false,define:{__MODELOS__:JSON.stringify(readFileSync('scripts/aprender.py','utf8')),__CVM__:JSON.stringify(readFileSync('scripts/cvm.py','utf8'))},esbuild:{legalComments:'none'},publicDir:false,logLevel:'error',plugins:[{
  name:'config-publica',enforce:'pre',load(id){
    if(id.includes('/config/')&&id.endsWith('.json')){
      const nome=id.split('/').at(-1)
      assert(Object.hasOwn(valores,nome))
      return JSON.stringify(valores[nome])
    }
  }
}],build:{target:'es2022',ssr:'scripts/semana.mjs',minify:'esbuild',outDir,emptyOutDir:true,
  rollupOptions:{output:{entryFileNames:'indicadores.mjs',format:'es',banner:'/*! Livra.me · JeanCarloEM.com · Proprietário */'}}}})
const texto=readFileSync(alvo,'utf8')
assert.doesNotMatch(texto,/firebase|github_pat_|gh[pousr]_|PRIVATE KEY|sourceMappingURL|\.ia\.rules|\.env\b|integracoes\/|livra-me\/core|config\/produto/i)
execFileSync(process.execPath,[alvo,'--verificar','dist/web/indicadores.json'],{stdio:'inherit'})
