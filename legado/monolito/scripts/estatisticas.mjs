/*! Livra.me · JeanCarloEM.com · https://github.com/livra-me/core · Proprietário · RCF.md FT-005 */
import assert from 'node:assert/strict'
import {bolsas,codigos,escala,janelas} from '../src/integracoes/consolidado.ts'
import {derivar,deslocar,ultimo} from '../src/integracoes/mercado.ts'
import {lerFonte,apurarRenda,mesCivil,politicaRenda} from '../src/integracoes/referencia.ts'
import {cotacao} from '../src/integracoes/cotacao.ts'
import {compor} from '../src/integracoes/ipca-mais.ts'
import calendario from '../config/calendario-ptax.json' with {type:'json'}
export function compostas(d){
  const ipca=d['433'],selic=d['4390'],s={}
  for(const n of janelas){
    const valor=compor(ipca.j[n][0],selic,ipca.m,n)
    if(valor)s[n]=valor
  }
  return s
}
const taxa=n=>Number(n.toFixed(12))
export const linhas=(k,x)=>x.a.map((v,i)=>({mes:deslocar(x.m,i+1-x.a.length),taxa:v/escala(k)}))

/** Mediana e média são descritivas. A hipótese sempre compõe retornos mensais. */
export function resumir(k,x,legado=false){
  const serie=linhas(k,x)
  return Object.fromEntries(janelas.filter(n=>n<=serie.length).map(meses=>{
    const amostra=serie.slice(-meses)
    const r=derivar({serie:k,meses,fim:x.m},{amostra,obtido:x.t})
    const ordem=amostra.map(v=>v.taxa).sort((a,b)=>a-b)
    const mediana=(ordem[meses/2-1]+ordem[meses/2])/2
    // O slot antigo existe só para conferir a migração de uma distribuição anterior.
    const reserva=legado&&k==='433'?Math.expm1(Math.log1p(r.mensal)+Math.log1p(.06)/12):r.mensal
    return [meses,[r.mensal,r.anual,r.media,mediana,r.recente,r.tendencia,r.perda,reserva,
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
  assert(m<=ultimo()&&m>=deslocar(ultimo(),-1)&&a.length>=(bolsas.includes(k)?60:120))
  if(anterior){
    assert(m>=anterior.m&&t>=anterior.t,'Regressão temporal')
    const antigos=new Map(linhas(k,anterior).map(r=>[r.mes,r.taxa]))
    for(const r of amostra)if(antigos.has(r.mes))
      assert(Math.abs(antigos.get(r.mes)-r.taxa)<1e-14,'Revisão de série exige revisão humana')
  }
  const x={m,t,a}
  return {...x,j:resumir(k,x)}
}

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
  const dia=hoje(),competencia=calendario.competenciasHomologadas[dia]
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
  const dados={v:1,d:Object.fromEntries(codigos.map(k=>[k,d[k]])),r:antes?.r??null,p:antes?.p??null,...(antes?.b?{b:{...antes.b}}:{})}
  dados.s=compostas(dados.d)
  return {dados,origens,falhas}
}

export async function complementar(dados,origens,falhas,t){
  for(const k of ['r','p']){
    if(k==='r'&&mesCivil()<202702||k==='p'&&!calendario.competenciasHomologadas[hoje()])continue
    try{
      const {x,bruto}=await acessorio(k,t)
      if(k==='r'){
        assert(String(x.mes)===dados.d['433'].m.replace('-',''),'IPCA de referência defasado')
        if(dados.r)assert(x.mes>=dados.r.mes&&x.inicial===dados.r.inicial&&(x.mes!==dados.r.mes||x.final===dados.r.final))
      }
      const salvo=dados[k]
      if(salvo&&hojeDo(salvo.instante)===hojeDo(t)){
        assert.deepEqual({...x,instante:salvo.instante},salvo)
        continue
      }
      dados[k]=x;origens[k]=bruto
    }catch{falhas.push(k)}
  }
}
