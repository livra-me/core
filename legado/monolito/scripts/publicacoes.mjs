/*! Livra.me · JeanCarloEM.com · github.com/livra-me/core · Proprietário · A14 FT-014 */
import assert from 'node:assert/strict'
import {mkdirSync,readFileSync,readdirSync,writeFileSync} from 'node:fs'
import {join,relative} from 'node:path'
import Eleventy from '@11ty/eleventy'
import {build} from 'vite'
import {escapeHtml} from 'markdown-it/lib/common/utils.mjs'

/** Recusa scripts, dados auxiliares, atalhos e substituições de template antes da descoberta do Eleventy. */
function fontesPublicas(){
  const rotas=new Set()
  for(const item of readdirSync('conteudo',{recursive:true,withFileTypes:true})){
    const arquivo=join(item.parentPath,item.name)
    const caminho=relative('conteudo',arquivo).replaceAll('\\','/')
    assert(!item.isSymbolicLink(),caminho)
    if(item.isDirectory()){assert.match(caminho,/^(ajuda|artigos|paginas|posts)$/);continue}
    assert(item.isFile())
    assert.match(caminho,/^(?:leituras|(?:ajuda|artigos|paginas|posts)\/[a-z0-9]+(?:-[a-z0-9]+)*)\.md$/)
    assert.match(readFileSync(arquivo,'utf8'),/^---\r?\ntitulo: [^\r\n]+\r?\ndescricao: [^\r\n]+\r?\n---\r?\n/)
    rotas.add('/'+caminho.slice(0,-3)+'/')
  }
  assert(rotas.has('/leituras/'))
  return rotas
}

/** Compila apenas o comportamento da moldura. A entrada inicial da Home não recebe outra requisição. */
async function recursos(outDir){
  const {output}=await build({configFile:false,publicDir:false,logLevel:'error',build:{
    outDir,emptyOutDir:false,rollupOptions:{input:'src/web/leitura.ts',
      output:{banner:'/*! Livra.me · JeanCarloEM.com · github.com/livra-me/core · Proprietário · A14 */'}}
  }})
  const js=output.find(a=>a.isEntry),css=output.find(a=>a.fileName.endsWith('.css'))
  assert(js&&css)
  return `<script type="module" src="/${js.fileName}"></script><link rel="stylesheet" href="/${css.fileName}">`
}

/** Consome a moldura compilada, incluindo marca, paleta, navegação e preferência inicial. */
export async function publicarLeituras(out){
  const rotas=fontesPublicas()
  const paginas=await new Eleventy('conteudo',undefined,{configPath:'scripts/eleventy.mjs'}).toJSON()
  const home=readFileSync(out+'index.html','utf8')
  const origem=new URL(home.match(/<link rel="canonical" href="([^"]+)"/)[1]).origin
  const topo=home.split('<main>')[0]
  assert(topo.includes('</dialog>')&&topo.includes('<!-- SEO:fim -->'))
  const base=topo.replace(/<script type="module"[^>]*><\/script>/g,'')
    .replaceAll('href="#','href="/#').replace('href="/#calcular">Pular para o simulador','href="#texto">Pular para o conteúdo')
    .replace('</head>',await recursos(out)+'</head>')
  assert.doesNotMatch(base,/src="\/assets\/index-/)
  assert(base.includes('href="#texto"')&&base.includes('href="/#inicio"'))
  const arquivos=new Set()
  for(const {url,content,data} of paginas){
    assert(rotas.delete(url),'Rota editorial ausente ou repetida '+url)
    assert(typeof data.titulo==='string'&&data.titulo.trim()&&typeof data.descricao==='string'&&data.descricao.trim())
    const titulo=escapeHtml(data.titulo),descricao=escapeHtml(data.descricao),endereco=origem+url
    const artigo=url.startsWith('/artigos/')||url.startsWith('/posts/')
    const seo=`<title>${titulo} · Livra.me</title>
<meta name="description" content="${descricao}">
<link rel="canonical" href="${endereco}">
<meta property="og:url" content="${endereco}">
<meta property="og:type" content="${artigo?'article':'website'}">
<meta property="og:title" content="${titulo}">
<meta property="og:description" content="${descricao}">`
    const html=base.replace(/<!-- SEO:inicio -->[\s\S]*?<!-- SEO:fim -->/,()=>seo)
    assert(!/<h1[ >]/.test(content),'O título vem dos metadados')
    const caminho=url.slice(1)+'index.html'
    mkdirSync(join(out,url),{recursive:true})
    writeFileSync(out+caminho,html+`<main class="leitura" id="texto" tabindex="-1">
<article><small>${url==='/leituras/'?'LIVRA.ME':'<a href="/leituras/">ARTIGOS E GUIAS</a>'}</small>
<h1>${titulo}</h1>${content}</article>
<footer><a href="/#mapa">Escolher um objetivo no simulador</a><p role="status" id="estado-tema"></p></footer>
</main></body></html>`,{flag:'wx'})
    arquivos.add(caminho)
  }
  assert.equal(rotas.size,0)
  const sitemap=readFileSync(out+'sitemap.xml','utf8')
  assert(sitemap.includes('</urlset>'))
  const urls=paginas.map(p=>p.url).sort().map(url=>`<url><loc>${origem}${url}</loc></url>`)
  writeFileSync(out+'sitemap.xml',sitemap.replace('</urlset>',urls.join('')+'</urlset>'))
  return arquivos
}
