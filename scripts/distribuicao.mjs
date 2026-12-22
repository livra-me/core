/*! Livra.me · JeanCarloEM.com · https://github.com/livra-me/core · Proprietário · RCF.md FT-005 */
import {readFileSync,readdirSync,writeFileSync} from 'node:fs'
import {relative} from 'node:path'
import {gzipSync} from 'node:zlib'
import assert from 'node:assert/strict'
import {publicarLeituras} from './publicacoes.mjs'
const out='dist/web/'
assert.deepEqual(readFileSync(out+'indicadores.json'),readFileSync('src/web/public/indicadores.json'))

const catalogo=JSON.parse(readFileSync('config/rentabilidade.json','utf8'))
const logos=new Set(catalogo.produtos.flatMap(p=>p.logo?[p.logo.slice(1)]:[]))
for(const logo of logos){
  assert.match(logo,/^produtos\/[a-z0-9-]+\.(png|webp)$/)
  const img=readFileSync(out+logo)
  assert(logo.endsWith('.png')?img.subarray(0,8).toString('hex')==='89504e470d0a1a0a':
    img.toString('ascii',0,4)==='RIFF'&&img.toString('ascii',8,12)==='WEBP')
}
const redes=JSON.parse(readFileSync('config/divulgacao.json','utf8'))
const config=JSON.parse(readFileSync('config/produto.json','utf8'))
const aberto=config.gratuito&&!config.acesso.loginObrigatorio
const semConta=aberto&&!config.gestor.habilitado
const licencas=['preact/LICENSE','decimal.js/LICENCE.md','decimal.js-light/LICENCE.md','vanilla-cookieconsent/LICENSE']
writeFileSync(out+'licencas.txt',['Livra.me · JeanCarloEM.com · Código próprio proprietário.','Foto · Juan Carlos Seoane Vigo, Good Free Photos (CC0).',
  'Base derivada · indicadores.json · ODbL 1.0 · https://opendatacommons.org/licenses/odbl/1-0/',
  'Variações de índices em BRL informadas nas lâminas da CVM · https://dados.cvm.gov.br/dataset/fi-doc-lamina',
  'Séries do Banco Central do Brasil (SGS) e IPCA do IBGE. Consolidação e estimativas do Livra.me.',
  ...licencas.map(p=>p+'\n'+readFileSync('node_modules/'+p,'utf8'))].join('\n\n'))
writeFileSync(out+'.nojekyll','')
writeFileSync(out+'CNAME','livra.me\n')
writeFileSync(out+'404.html','<!doctype html><html lang="pt-BR"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Página não encontrada · Livra.me</title><main><h1>Essa página não existe.</h1><a href="/">Voltar ao Livra.me</a></main></html>')
const leituras=await publicarLeituras(out)
const files=readdirSync(out,{recursive:true,withFileTypes:true})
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
  const path=relative(out,file.parentPath+'/'+nome).replaceAll('\\','/')
  if(!logos.has(path)&&!leituras.has(path))assert.match(path,/^(?:indicadores\.json|CNAME|\.nojekyll|licencas\.txt|404\.html|index\.html|robots\.txt|sitemap\.xml|manifest\.webmanifest|recursos\/marca\.png|compartilhar\/artes\/v1-\d+x\d+\.jpg|assets\/[\w.-]+-[\w-]{8}\.(?:js|css|svg|webp|avif))$/)
  if(semConta)assert(!nome.startsWith('firebase-'),'SDK desnecessário na distribuição aberta')
  const body=readFileSync(file.parentPath+'/'+nome)
  total+=body.length
  if(nome.endsWith('.js'))assert.doesNotMatch(body.toString(),/api\.bcb\.gov\.br|servicodados\.ibge\.gov\.br|olinda\.bcb\.gov\.br/)
  if(!/\.(jpg|png|webp|avif)$/.test(nome)){
    assert.doesNotMatch(body.toString(),/BEGIN [A-Z ]*PRIVATE KEY|github_pat_|gh[pousr]_[\w]{36}|AIza[\w-]{35}|AKIA[0-9A-Z]{16}|docs\/prototipos|sessao-fixture|\.originais\/|sourceMappingURL=/)
    const bytes=gzipSync(body).length
    if(nome.startsWith('calculo.worker-'))assert(bytes<=15000,'A11 · motor excede 15 KB gzip')
    console.log(nome,bytes,'gzip')
  }
}
const html=readFileSync(out+'index.html','utf8')
assert.match(html,/rel="canonical" href="https:\/\/livra.me\/"/)
assert.doesNotMatch(html,/noindex|rel="modulepreload".*(?:firebase|relatorio)/)
console.log('Entrega estática verificada',total,'bytes')
