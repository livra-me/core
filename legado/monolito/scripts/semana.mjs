/*! Livra.me · JeanCarloEM.com · https://github.com/livra-me/core · Proprietário · RCF.md FT-005 */
import {readFileSync,writeFileSync,renameSync} from 'node:fs'
import {ajustar} from './modelos.mjs'
import assert from 'node:assert/strict'
import {atualizarBolsa} from './bolsa.mjs'
import {bolsas,codigos,conferir,hash} from '../src/integracoes/consolidado.ts'
import {deslocar,ultimo,endereco,enderecoIBGE,validarSerie} from '../src/integracoes/mercado.ts'
import {lerFonte} from '../src/integracoes/referencia.ts'
import {compostas,linhas,resumir,normalizar,combinar,complementar} from './estatisticas.mjs'

async function verificar(b){
  await conferir(b)
  if(b.o)assert.deepEqual(b.o,ajustar(b))
  if(b.s)assert.deepEqual(b.s,compostas(b.d))
  for(const [k,x] of Object.entries({...b.d,...b.b})){
    assert(x.t<=Date.now()+300000&&x.m<=ultimo(),'Data futura')
    const inicio=linhas(k,x)[0].mes
    if(bolsas.includes(k))assert(['2016-12','2021-12'].includes(inicio))
    else assert.equal(inicio,k==='195'?'2012-06':'1995-01')
    assert.deepEqual(x.j,resumir(k,x,!b.s))
  }
  const corpo=JSON.stringify(b)+'\n'
  assert(Buffer.byteLength(corpo)<32768)
  return corpo
}
async function carregar(arquivo){
  const texto=readFileSync(arquivo,'utf8'),b=JSON.parse(texto)
  assert.equal(texto.replace(/\r\n$/, '\n'),await verificar(b))
  return b
}

// A distribuição completa pode ter uma base mais antiga que a do agendamento.
async function reconciliar(base,publicado){
  const {h,...dados}=base
  for(const k of codigos){
    const a=base.d[k],b=publicado.d[k],n=Math.min(a.a.length,b.a.length)
    assert.deepEqual(a.a.slice(0,n),b.a.slice(0,n),'Revisão pendente em '+k)
    if(b.t>=a.t||b.m>a.m)dados.d[k]=b
    assert(dados.d[k].m>=a.m&&dados.d[k].m>=b.m,'Datas incompatíveis')
  }
  for(const [k,b] of Object.entries(publicado.b??{})){
    const a=base.b?.[k]
    if(!a){(dados.b??={})[k]=b;continue}
    const meses=new Map()
    for(const x of [a,b])for(const [i,p] of x.a.entries()){
      const mes=deslocar(x.m,i+1-x.a.length)
      if(meses.has(mes))assert.equal(meses.get(mes),p,'Revisão pendente em '+k+' '+mes)
      meses.set(mes,p)
    }
    const ordem=[...meses.keys()].sort(),m=ordem.at(-1)
    assert.equal(deslocar(m,1-ordem.length),ordem[0])
    const x={m,t:Math.max(a.t,b.t),a:ordem.map(m=>meses.get(m))}
    dados.b[k]={...x,j:resumir(k,x)}
  }
  for(const k of ['p','r']){
    const a=base[k],b=publicado[k]
    if(b&&(!a||b.instante>=a.instante))dados[k]=b
    if(a&&b)assert(k==='r'?dados.r.mes>=Math.max(a.mes,b.mes):dados.p.dia>=a.dia&&dados.p.dia>=b.dia)
  }
  dados.d['433'].j=resumir('433',dados.d['433'])
  dados.s=compostas(dados.d)
  dados.o=ajustar(dados)
  return verificar({...dados,h:await hash(dados)})
}

async function renovar(k,antes,t,fim=ultimo()){
  const inicio=deslocar(antes.m,-1)
  let meses=1
  while(meses<=120&&deslocar(fim,1-meses)>inicio)meses++
  const q={serie:k,fim,meses}
  const url=endereco(q),urlIBGE=k==='433'?enderecoIBGE(q):undefined
  const [sgs,ibge]=await Promise.all([lerFonte(url,k==='195'?'text/csv':undefined),urlIBGE?lerFonte(urlIBGE):undefined])
  let novos
  try{novos=validarSerie(q,sgs,ibge)}
  catch(e){
    if(k==='433'&&e.message==='Publicação pendente.'&&fim===ultimo()&&antes.m<fim)
      return renovar(k,antes,t,deslocar(fim,-1))
    throw e
  }
  assert.equal(novos[0].mes,inicio)
  const x=normalizar(k,[...linhas(k,antes).slice(0,-2),...novos],t,antes)
  return {x,bruto:{q,url,sgs,urlIBGE,ibge}}
}

const [modo,arquivo='indicadores.json',outro]=process.argv.slice(2)
const antes=await carregar(arquivo)
assert(antes.o&&antes.s,'Distribuição sem projeções pré-validadas')
if(modo==='--conciliar'){
  process.stdout.write(await reconciliar(antes,await carregar(outro)))
}else if(modo==='--verificar'){
  console.log('Conferido',antes.h)
}else{
  assert.equal(modo,'--atualizar')
  const t=Date.now()
  const respostas={}
  const {dados,origens,falhas}=await combinar(antes,async k=>{
    const registro=await renovar(k,antes.d[k],t)
    respostas[k]=registro.bruto
    return registro
  })
  atualizarBolsa(dados,origens,falhas,t)
  dados.o=ajustar(dados,origens)
  await complementar(dados,origens,falhas,t)
  const corpo=await verificar({...dados,h:await hash(dados)})
  if(falhas.length)console.warn('::warning::Preservados sem renovação: '+falhas.join(', '))
  assert(![...codigos,...bolsas].every(k=>falhas.includes(k))||origens.r||origens.p,'Nenhuma fonte disponível')
  console.log('Séries conferidas:',[...codigos,...bolsas].filter(k=>!falhas.includes(k)).join(', '))
  if(outro)writeFileSync(outro,JSON.stringify({t,origens:{...respostas,...origens},falhas,anterior:antes.h}),{flag:'wx'})
  if(corpo!==JSON.stringify(antes)+'\n'){
    writeFileSync(arquivo+'.novo',corpo,{flag:'wx'})
    renameSync(arquivo+'.novo',arquivo)
  }
}
