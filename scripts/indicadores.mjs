/*! Livra.me · JeanCarloEM.com · https://github.com/livra-me/core · Proprietário · RCF.md FT-005 */
import {existsSync,mkdirSync,readFileSync,writeFileSync,renameSync} from 'node:fs'
import {gzipSync,gunzipSync} from 'node:zlib'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
import {codigos,escala,janelas,conferir,hash} from '../src/integracoes/consolidado.ts'
import {derivar,deslocar,ultimo,endereco,enderecoIBGE,validarSerie} from '../src/integracoes/mercado.ts'
import {lerFonte,apurarRenda,mesCivil,politicaRenda} from '../src/integracoes/referencia.ts'
import {cotacao} from '../src/integracoes/cotacao.ts'

const arquivo='src/web/public/indicadores.json'
const pasta='dados/originais'
const caminho=k=>pasta+'/'+k+'.json.gz'
const json=p=>JSON.parse(readFileSync(p,'utf8'))
const catalogo=json('config/rentabilidade.json')
const real=catalogo.referencias.find(x=>x.id==='ipca').realAnual
const taxa=n=>Number(n.toFixed(12))
const linhas=(k,x)=>x.a.map((v,i)=>({mes:deslocar(x.m,i+1-x.a.length),taxa:v/escala(k)}))

/** Mediana e média são descritivas. A hipótese sempre compõe retornos mensais. */
export function resumir(k,x){
  const serie=linhas(k,x)
  return Object.fromEntries(janelas.map(meses=>{
    const amostra=serie.slice(-meses)
    const r=derivar({serie:k,meses,fim:x.m},{amostra,obtido:x.t})
    const ordem=amostra.map(v=>v.taxa).sort((a,b)=>a-b)
    const mediana=(ordem[meses/2-1]+ordem[meses/2])/2
    const ipcaMais=k==='433'?Math.expm1(Math.log1p(r.mensal)+Math.log1p(real)/12):r.mensal
    return [meses,[r.mensal,r.anual,r.media,mediana,r.recente,r.tendencia,r.perda,ipcaMais,
      Math.expm1(Math.log1p(r.recente)/12)].map(v=>v===undefined?null:taxa(v))]
  }))
}

export function normalizar(k,amostra,t,anterior){
  const m=amostra.at(-1).mes
  const a=amostra.map((r,i)=>{
    assert.equal(r.mes,deslocar(m,i+1-amostra.length))
    const n=Math.round(r.taxa*escala(k))
    assert(Math.abs(r.taxa*escala(k)-n)<1e-8,'Precisão inesperada')
    return n
  })
  assert(m<=ultimo()&&m>=deslocar(ultimo(),-1)&&a.length>=120)
  if(anterior){
    assert(m>=anterior.m&&t>=anterior.t,'Regressão temporal')
    const antigos=new Map(linhas(k,anterior).map(r=>[r.mes,r.taxa]))
    for(const r of amostra)if(antigos.has(r.mes))
      assert(Math.abs(antigos.get(r.mes)-r.taxa)<1e-14,'Revisão de série exige revisão humana')
  }
  const x={m,t,a}
  return {...x,j:resumir(k,x)}
}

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
const hojeDo=t=>new Intl.DateTimeFormat('sv-SE',{timeZone:politicaRenda.zona}).format(new Date(t))
const hoje=()=>hojeDo(Date.now())
async function acessorio(k,t){
  const instante=new Date(t).toISOString()
  if(k==='r'){
    const url=politicaRenda.url
    const texto=await lerFonte(url)
    const valor=apurarRenda(texto,mesCivil())
    return {x:{...valor,instante},bruto:{url,texto}}
  }
  const dia=hoje(),competencia=json('config/calendario-ptax.json').competenciasHomologadas[dia]
  assert(competencia&&competencia<dia&&/^\d{4}-\d\d-\d\d$/.test(competencia),'Calendário PTAX pendente')
  const data=competencia.slice(5)+'-'+competencia.slice(0,4)
  const url="https://olinda.bcb.gov.br/olinda/servico/PTAX/versao/v1/odata/CotacaoMoedaPeriodo(moeda=@moeda,dataInicial=@inicio,dataFinalCotacao=@fim)?@moeda='USD'&@inicio='"+data+"'&@fim='"+data+"'&$format=json"
  const texto=await lerFonte(url)
  return {x:{...cotacao(JSON.parse(texto),competencia),dia,instante},bruto:{url,texto}}
}

export async function combinar(antes,atualizar){
  const d={},origens={},falhas=[]
  await Promise.all(codigos.map(async k=>{
    try{
      const {x,bruto}=await atualizar(k)
      assert(x.m<=ultimo()&&x.t<=Date.now()&&x.a.every(v=>Number.isInteger(v)&&v> -escala(k)&&v<=escala(k)))
      assert.deepEqual(x.j,resumir(k,x))
      assert(x.a.length>=120)
      const antigo=antes?.d[k]
      const igual=antigo&&hojeDo(antigo.t)===hojeDo(x.t)&&JSON.stringify(antigo.a)===JSON.stringify(x.a)&&antigo.m===x.m
      d[k]=igual?antigo:x
      if(!igual)origens[k]=bruto
    }catch(e){
      console.warn('SGS',k,e.message.slice(0,130))
      if(!antes?.d[k])throw Error('Sem versão anterior para SGS '+k)
      d[k]=antes.d[k];falhas.push(k)
    }
  }))
  const dados={v:1,d:Object.fromEntries(codigos.map(k=>[k,d[k]])),r:antes?.r??null,p:antes?.p??null}
  return {dados,origens,falhas}
}
async function validar(pacote,novos={}){
  await conferir(pacote)
  for(const k of codigos){
    const x=pacote.d[k]
    assert.deepEqual(x.j,resumir(k,x))
    const a=extrair(k,novos[k]??original(k))
    assert.equal(a.at(-1).mes,x.m)
    assert.deepEqual(a.map(v=>Math.round(v.taxa*escala(k))),x.a)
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
  for(const k of ['r','p']){
    if(k==='r'&&mesCivil()<202702||k==='p'&&!json('config/calendario-ptax.json').competenciasHomologadas[hoje()])continue
    try{
      const {x,bruto}=await acessorio(k,t)
      if(k==='r'&&dados.r)assert(x.mes>=dados.r.mes)
      const salvo=dados[k]
      if(salvo&&hojeDo(salvo.instante)===hojeDo(t)){
        assert.deepEqual({...x,instante:salvo.instante},salvo)
        continue
      }
      dados[k]=x;origens[k]=bruto
    }catch{falhas.push(k)}
  }
  const pacote={...dados,h:await hash(dados)}
  await validar(pacote,origens)
  const corpo=JSON.stringify(pacote)+'\n'
  assert(Buffer.byteLength(corpo)<32768)
  mkdirSync(pasta,{recursive:true})
  for(const [k,bruto] of Object.entries(origens))gravar(caminho(k),gzipSync(JSON.stringify(bruto),{level:9}))
  gravar(arquivo,corpo)
  console.log('Indicadores',pacote.h,Buffer.byteLength(corpo),'bytes, gzip',gzipSync(corpo).length)
  if(falhas.length)console.warn('::warning::Versões anteriores preservadas em '+falhas.join(', '))
  if(falhas.length>=4&&codigos.every(k=>falhas.includes(k)))throw Error('Nenhuma fonte mensal atualizada.')
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)await executar(process.argv.includes('--verificar'))
