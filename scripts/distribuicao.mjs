/*! Livra.me · JeanCarloEM.com · https://github.com/livra-me/core · Proprietário · RCF.md FT-005 */
import {readFileSync,readdirSync} from 'node:fs'
import {gzipSync} from 'node:zlib'
import assert from 'node:assert/strict'
const out='dist/web/'
const files=readdirSync(out,{recursive:true,withFileTypes:true})
const redes=JSON.parse(readFileSync('config/divulgacao.json','utf8'))
const config=JSON.parse(readFileSync('config/produto.json','utf8'))
assert.equal(config.perfil,'2.2')
assert.deepEqual(config.provas,[])
assert.deepEqual(config.franquia,{hora:3,dia:7,bonusHoras:240})
assert.equal(typeof config.compartilhar,'boolean')
assert.equal(typeof config.gratuito,'boolean')
assert.equal(config.planos.anual,12)
assert.equal(config.planos.mensal,2)
assert.equal(redes.length,6)
for(const rede of redes)for(const arquivo of Object.values(rede.artes)){
  assert.match(arquivo,/^compartilhar\/artes\/v1-\d+x\d+\.jpg$/)
  assert.deepEqual(readFileSync(out+arquivo),readFileSync('docs/prototipos/livra/'+arquivo))
}
let total=0
for(const file of files){
  assert(!file.isSymbolicLink())
  if(!file.isFile())continue
  const nome=file.name
  assert.match(nome,/^(?:index\.html|robots\.txt|sitemap\.xml|manifest\.webmanifest|marca\.png|v1-\d+x\d+\.jpg|[\w.-]+\.(?:js|css|svg|webp|avif))$/)
  const body=readFileSync(file.parentPath+'/'+nome)
  total+=body.length
  if(/\.(js|css|html|svg)$/.test(nome)){
    assert.doesNotMatch(body.toString(),/BEGIN [A-Z ]*PRIVATE KEY|github_pat_|ghp_[\w]{36}|docs\/prototipos|sessao-fixture|\.originais\/|sourceMappingURL=/)
    const bytes=gzipSync(body).length
    if(nome.startsWith('calculo.worker-'))assert(bytes<=15000,'A11 · motor excede 15 KB gzip')
    console.log(nome,bytes,'gzip')
  }
}
const html=readFileSync(out+'index.html','utf8')
assert.match(html,/rel="canonical" href="https:\/\/livra.me\/"/)
assert.doesNotMatch(html,/noindex|rel="modulepreload".*(?:firebase|relatorio)/)
console.log('Entrega estática privada verificada',total,'bytes')
