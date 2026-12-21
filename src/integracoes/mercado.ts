/*! Livra.me · JeanCarloEM.com · https://github.com/livra-me/core · Proprietário · RCF.md FT-005 */
import {abrirBanco,tabela,memoria,type Transacao} from './banco'
import {gerarChave,equivalente,historicos,type Consulta,type Registro,type Observacao} from './indices'
import {nacional,lerFonte,politicaRenda,mesCivil} from './referencia'

export function deslocar(m:string,n:number){
  if(!/^\d{4}-(0[1-9]|1[0-2])$/.test(m))throw Error('Informe a competência.')
  return new Date(Date.UTC(+m.slice(0,4),+m.slice(5)-1+n,1)).toISOString().slice(0,7)
}
export function ultimo(){
  return deslocar(String(mesCivil()).replace(/(\d{4})(\d{2})/,'$1-$2'),-1)
}
export function endereco(q:Consulta){
  if(!['433','4390','4391','195'].includes(q.serie)||!Number.isInteger(q.meses)||q.meses<1||q.meses>120||
     q.serie==='195'&&deslocar(q.fim,1-q.meses)<'2012-06'||q.fim>ultimo()||deslocar(q.fim,1-q.meses)<'1995-01')throw Error('Use de 1 a 120 meses fechados a partir de 1995.')
  const inicio=deslocar(q.fim,1-q.meses).split('-').reverse().join('/')
  const ultimoDia=q.serie==='195'?'01':new Date(Date.parse(deslocar(q.fim,1)+'-01T00:00Z')-1).getUTCDate()
  return `https://api.bcb.gov.br/dados/serie/bcdata.sgs.${q.serie}/dados?formato=${q.serie==='195'?'csv':'json'}&dataInicial=01/${inicio}&dataFinal=${ultimoDia}/${q.fim.split('-').reverse().join('/')}`
}
/** Variação publicada no SGS em %, índice do SIDRA a duas casas. */
export function validarSerie(q:Consulta,texto:string,ibge?:string){
  let lista
  if(q.serie==='195'){
    const linhas=texto.trim().split(/\r?\n/)
    if(linhas.shift()!=='"data";"dataFim";"valor"')throw Error('Colunas incompatíveis.')
    lista=linhas.map(linha=>{
      const m=/^"(\d{2}\/\d{2}\/\d{4})";"(\d{2}\/\d{2}\/\d{4})";"(-?\d{1,3}(?:,\d{1,8})?)"$/.exec(linha)
      if(!m)throw Error('Dados de poupança inválidos.')
      return {data:m[1],dataFim:m[2],valor:m[3]!.replace(',','.')}
    })
  }else lista=JSON.parse(texto)
  if(q.serie==='195'&&Array.isArray(lista)){
    // A SGS 195 informa um rendimento por aniversário e não rendimentos diários.
    lista=lista.filter(x=>typeof x?.data==='string'&&x.data.startsWith('01/'))
    for(const [i,x] of lista.entries()){
      const proximo=deslocar(q.fim,2+i-q.meses)
      if(x.dataFim!=='01/'+proximo.split('-').reverse().join('/'))throw Error('Aniversário incompatível.')
    }
  }
  if(q.serie==='433'&&Array.isArray(lista)&&lista.length===q.meses-1&&lista.every((v,j)=>
    v?.data==='01/'+deslocar(q.fim,1+j-q.meses).split('-').reverse().join('/')))throw Error('Publicação pendente.')
  if(!Array.isArray(lista)||lista.length!==q.meses)throw Error('Janela incompleta.')
  const brasil=q.serie==='433'?nacional(ibge??'').serie:undefined
  if(brasil&&!Object.hasOwn(brasil,q.fim.replace('-',''))&&Object.hasOwn(brasil,deslocar(q.fim,-1).replace('-','')))
    throw Error('Publicação pendente.')
  const numero=(m:string)=>{
    const valor=brasil?.[m.replace('-','')]
    if(!valor||!/^\d{1,9}(\.\d{1,16})?$/.test(valor)||+valor<=0)throw Error('Índice inválido.')
    return +valor
  }
  const a:Observacao[]=lista.map(({data,valor},j)=>{
    const mes=deslocar(q.fim,1+j-q.meses)
    if(data!=='01/'+mes.split('-').reverse().join('/')||typeof valor!=='string'||! /^-?\d{1,3}(\.\d{1,8})?$/.test(valor)||+valor>100)
      throw Error('Data ou unidade incompatível.')
    if(brasil){
      const anterior=numero(deslocar(mes,-1)),atual=numero(mes)
      if(Math.abs(anterior*(1+Number(valor)/100)-atual)>.005*(2+Number(valor)/100)+1e-8)
        throw Error('Divergência entre o BCB e o IBGE.')
    }
    return {mes,taxa:Number(valor)/100}
  })
  equivalente(a,q)
  return a
}
const volatil=memoria<Registro>()
let temporario=false
const banco:Transacao<Registro>=async (chave,f)=>{
  if(!temporario)try{
    const db=await abrirBanco()
    try{return await tabela<Registro>(db,'indices')(chave,f)}finally{db.close()}
  }catch{temporario=true}
  return volatil(chave,f)
}
// A chave não exportável persiste na mesma origem, separada das amostras.
async function chaveLocal(){
  const nova=await gerarChave()
  try{
    const db=await abrirBanco()
    try{
      return await tabela<CryptoKey>(db,'indices')('integridade-v1',anterior=>{
        const usar=anterior instanceof CryptoKey&&!anterior.extractable&&anterior.algorithm.name==='HMAC'&&anterior.usages.includes('sign')?anterior:nova
        return [usar,usar]
      })
    }finally{db.close()}
  }catch{temporario=true;return nova}
}
export function enderecoIBGE(q:Consulta){
  const inicio=deslocar(q.fim,-q.meses).replace('-','')
  return politicaRenda.url.replace('/all/','/'+inicio+'-'+q.fim.replace('-','')+'/')
}
const consultar=historicos(banco,async q=>{
  if(q.serie==='195'&&q.meses>60){
    const inicio={...q,fim:deslocar(q.fim,-60),meses:q.meses-60},fim={...q,meses:60}
    const blocos=await Promise.all([inicio,fim].map(async parte=>validarSerie(parte,await lerFonte(endereco(parte),'text/csv'))))
    return blocos.flat()
  }
  const [sgs,ibge]=await Promise.all([lerFonte(endereco(q),q.serie==='195'?'text/csv':undefined),q.serie==='433'?lerFonte(enderecoIBGE(q)):undefined])
  return validarSerie(q,sgs,ibge)
},Date.now,chaveLocal)
export function derivar(q:Consulta,r:Registro){
  const a=r.amostra,mensal=equivalente(a,q)
  const ano=(v:Observacao[])=>Math.expm1(v.reduce((n,x)=>n+Math.log1p(x.taxa),0))
  const recente=a.length>=12?ano(a.slice(-12)):undefined
  const tendencia=a.length>=24?recente!-ano(a.slice(-24,-12)):undefined
  const origem=`SGS ${q.serie} · ${a[0]!.mes} a ${q.fim} · ${q.meses} meses · ${new Date(r.obtido).toISOString()}`
  return {...r,origem,mensal,anual:Math.expm1(12*Math.log1p(mensal)),recente,tendencia,temporario,
    media:a.reduce((n,x)=>n+x.taxa,0)/a.length,perda:-Math.expm1(-12*Math.log1p(mensal))}
}
export async function buscar(q:Consulta){
  endereco(q)
  return derivar(q,await consultar(q))
}
