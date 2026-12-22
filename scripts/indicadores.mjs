/*! Livra.me · JeanCarloEM.com · https://github.com/livra-me/core · Proprietário · RCF.md FT-005 */
import {existsSync,mkdirSync,readFileSync,writeFileSync,renameSync} from 'node:fs'
import {gzipSync,gunzipSync} from 'node:zlib'
import {pathToFileURL} from 'node:url'
import {ajustar} from './modelos.mjs'
import assert from 'node:assert/strict'
import {amostraCVM,atualizarBolsa} from './bolsa.mjs'
import {codigos,escala,conferir,hash} from '../src/integracoes/consolidado.ts'
import {deslocar,ultimo,endereco,enderecoIBGE,validarSerie} from '../src/integracoes/mercado.ts'
import {lerFonte,apurarRenda,mesCivil} from '../src/integracoes/referencia.ts'
import {cotacao} from '../src/integracoes/cotacao.ts'

import {resumir,normalizar,combinar,complementar,compostas} from './estatisticas.mjs'
export {resumir,normalizar,combinar}
const arquivo='src/web/public/indicadores.json'
const pasta='dados/originais'
const caminho=k=>pasta+'/'+k+'.json.gz'
const json=p=>JSON.parse(readFileSync(p,'utf8'))
/** As respostas ficam só no core. Blocos encerrados não são baixados a cada semana. */
function extrair(k,blocos){
  return blocos.flatMap(({q,sgs,ibge})=>{
    assert.equal(q.serie,k)
    return validarSerie(q,sgs,ibge)
  })
}
async function coletar(k,fim,anterior,base,t){
  const blocos=[]
  let inicio=k==='195'?'2012-06':'1995-01'
  while(inicio<=fim){
    const limite=deslocar(inicio,59)
    const final=limite<fim?limite:fim
    const meses=(+final.slice(0,4)- +inicio.slice(0,4))*12+Number(final.slice(5))-Number(inicio.slice(5))+1
    const q={serie:k,fim:final,meses}
    const fechado=base?.find(b=>b.q.fim===final&&b.q.meses===meses&&final<deslocar(fim,-1))
    if(fechado)blocos.push(fechado)
    else{
      const url=endereco(q),urlIBGE=k==='433'?enderecoIBGE(q):undefined
      const [sgs,ibge]=await Promise.all([lerFonte(url,k==='195'?'text/csv':undefined),urlIBGE?lerFonte(urlIBGE):undefined])
      validarSerie(q,sgs,ibge)
      blocos.push({q,url,sgs,urlIBGE,ibge})
    }
    inicio=deslocar(final,1)
  }
  return {x:normalizar(k,extrair(k,blocos),t,anterior),bruto:blocos}
}
async function atualizarItem(k,anterior,t){
  const base=anterior?original(k):undefined
  try{return await coletar(k,ultimo(),anterior,base,t)}
  catch(e){
    if(k!=='433'||e.message!=='Publicação pendente.')throw e
    return coletar(k,deslocar(ultimo(),-1),anterior,base,t)
  }
}

function original(k){return JSON.parse(gunzipSync(readFileSync(caminho(k))))}
export function ampliar(k,a){
  const anteriores=[]
  for(const {data,sha256,indices} of json(pasta+'/decada.json')){
    const r=indices[k]
    if(!r)return a
    assert(/^[a-f0-9]{64}$/.test(sha256)&&data.endsWith('12')&&r.n>0&&r.a.length===12)
    const limite=s=>10000*(r.a.reduce((v,p)=>v*(1+(p+s/2)/10000),1)-1)
    assert(limite(-1)<=r.anual+.5&&limite(1)>=r.anual-.5)
    for(const [i,p] of r.a.entries()){
      const mes=deslocar(data.slice(0,4)+'-12',i-11)
      assert(Number.isInteger(p)&&Math.abs(p)<10000)
      if(mes==='2021-12')assert.equal(p/10000,a[0].taxa)
      if(mes>='2016-12'&&mes<'2021-12')anteriores.push({mes,taxa:p/10000})
    }
  }
  assert.equal(anteriores.length,60)
  const serie=[...anteriores,...a]
  serie.forEach((r,i)=>assert.equal(r.mes,deslocar('2016-12',i)))
  return serie
}
async function validar(pacote,novos={}){
  await conferir(pacote)
  assert.deepEqual(pacote.o,ajustar(pacote))
  assert.deepEqual(pacote.s,compostas(pacote.d))
  for(const k of codigos){
    const x=pacote.d[k]
    assert.deepEqual(x.j,resumir(k,x))
    const a=extrair(k,novos[k]??original(k))
    assert.equal(a.at(-1).mes,x.m)
    assert.deepEqual(a.map(v=>Math.round(v.taxa*escala(k))),x.a)
  }
  for(const [k,x] of Object.entries(pacote.b??{})){
    const a=ampliar(k,amostraCVM(k,novos[k]??original(k)))
    assert.deepEqual(a.map(r=>Math.round(r.taxa*escala(k))),x.a)
    assert.equal(a.at(-1).mes,x.m)
    assert.deepEqual(x.j,resumir(k,x))
  }
  for(const k of ['r','p']){
    const x=pacote[k]
    if(!x)continue
    const bruto=novos[k]??original(k)
    const v=k==='r'?apurarRenda(bruto.texto,mesCivil()):{...cotacao(JSON.parse(bruto.texto),x.competencia),dia:x.dia}
    assert.deepEqual({...v,instante:x.instante},x)
  }
}
function gravar(p,conteudo){
  if(existsSync(p)&&readFileSync(p).equals(Buffer.from(conteudo)))return
  writeFileSync(p+'.novo',conteudo,{flag:'wx'})
  renameSync(p+'.novo',p)
}
export async function executar(verificar=false){
  const antes=existsSync(arquivo)?json(arquivo):undefined
  if(antes)await validar(antes)
  if(verificar){assert(antes);return}
  const t=Date.now()
  const {dados,origens,falhas}=await combinar(antes,k=>atualizarItem(k,antes?.d[k],t))
  atualizarBolsa(dados,origens,falhas,t)
  if(!antes)for(const k of Object.keys(dados.b??{})){
    dados.b[k]=normalizar(k,ampliar(k,amostraCVM(k,origens[k])),t)
  }
  dados.o=ajustar(dados,origens)
  await complementar(dados,origens,falhas,t)
  const pacote={...dados,h:await hash(dados)}
  await validar(pacote,origens)
  const corpo=JSON.stringify(pacote)+'\n'
  assert(Buffer.byteLength(corpo)<32768)
  mkdirSync(pasta,{recursive:true})
  for(const [k,bruto] of Object.entries(origens))gravar(caminho(k),gzipSync(JSON.stringify(bruto),{level:9}))
  gravar(arquivo,corpo)
  console.log('Indicadores',pacote.h,Buffer.byteLength(corpo),'bytes, gzip',gzipSync(corpo).length)
  if(falhas.length)console.warn('::warning::Versões anteriores preservadas em '+falhas.join(', '))
  if(!dados.b&&falhas.length>=4&&codigos.every(k=>falhas.includes(k)))throw Error('Nenhuma fonte mensal atualizada.')
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)await executar(process.argv.includes('--verificar'))
