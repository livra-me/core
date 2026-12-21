/*! Livra.me · JeanCarloEM.com · github.com/livra-me/core · Proprietário · FT-005 I10–11 */
export const politicaRenda=Object.freeze({
  base:202612, reais:3000, limite:2, passos:[10000,5000,1000,500,100,1],
  url:'https://servicodados.ibge.gov.br/api/v3/agregados/1737/periodos/all/variaveis/2266?localidades=N1%5Ball%5D',
  zona:'America/Sao_Paulo', versao:'IPCA-1737/2266 · v1', futuro:1.05
});
const anteriorMes=(k:number)=>k%100===1?k-89:k-1
/** Divisão inteira positiva com desempate no múltiplo par, sem ponto flutuante. */
function par(n:bigint,d:bigint){
  const q=n/d,r=2n*(n%d);
  return q+BigInt(r>d||(r===d&&q%2n===1n));
}
/** Extrai números-índices decimais nacionais e compara cada passo com a fração original. */
export function nacional(texto:string){
  const dados=JSON.parse(texto);
  const v=dados?.[0],grupo=v?.resultados?.[0],br=grupo?.series?.[0];
  if(!Array.isArray(dados)||dados.length!==1||v.id!=='2266'||v.unidade!=='Número-índice'||
     !v.variavel?.startsWith('IPCA - Número-índice')||v.resultados.length!==1||grupo.series.length!==1||
     br.localidade.id!=='1'||br.localidade.nivel.id!=='N1'||br.localidade.nome!=='Brasil')throw Error('Fonte incompatível');
  const chaves=[...texto.matchAll(/"(\d{6})"\s*:/g)].map(m=>m[1]!);
  if(chaves.length!==Object.keys(br.serie).length||new Set(chaves).size!==chaves.length)throw Error('Competências repetidas');
  if(!chaves.length||chaves.some((k,i)=>!/^\d{4}(0[1-9]|1[0-2])$/.test(k)||(i&&k<=chaves[i-1]!)))throw Error('Calendário inválido');
  return {chaves,serie:br.serie as Record<string,string>}
}
export function apurarRenda(texto:string,mesCivil:number){
  const br=nacional(texto)
  const meses=br.chaves.filter(k=>Number(k)>=politicaRenda.base);
  if(meses[0]!==String(politicaRenda.base))throw Error('Base ainda indisponível');
  const valores=meses.map((k,i)=>{
    const raw=br.serie[k];
    if(!/^(19|20|21)\d\d(0[1-9]|1[0-2])$/.test(k)||+k>=mesCivil||(i&&anteriorMes(+k)!==+meses[i-1]!)||
       typeof raw!=='string'||!/^\d{1,10}(\.\d{1,16})?$/.test(raw)||Number(raw)<=0)throw Error('Série incompleta ou inválida');
    const [inteiro,fracao='']=raw.split('.');
    return BigInt(inteiro+fracao.padEnd(16,'0'));
  });
  const mes=Number(meses.at(-1)),d=valores[0]!,n=BigInt(politicaRenda.reais*100)*valores.at(-1)!;
  for(const passo of politicaRenda.passos){
    const p=BigInt(passo),c=par(n,d*p)*p;
    const erro=c*d>n?c*d-n:n-c*d;
    if(c>0&&100n*erro<=BigInt(politicaRenda.limite)*n){
      if(c>100000000n)throw Error('Fora da escala deste estudo');
      return {mes,valor:Number(c)/100,centavos:Number(par(n,d)),passo:passo/100,
        inicial:br.serie[politicaRenda.base]!,final:br.serie[mes]!,instante:new Date().toISOString()};
    }
  }
  throw Error('Sem referência comercial compatível');
}

/** A data corrente em São Paulo governa a consulta da última competência encerrada. */
export function mesCivil(){
  return +new Intl.DateTimeFormat('sv-SE',{timeZone:politicaRenda.zona,year:'numeric',month:'2-digit'}).format(new Date()).replace('-','')
}
let voo:Promise<ReturnType<typeof apurarRenda>>|undefined
/** Recebe no máximo 128 KiB. Não persiste valores de conta. */
export async function lerFonte(url:string,tipo='application/json'){
  const r=await fetch(url,{cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer',redirect:'error',signal:AbortSignal.timeout(10000)})
  if(!r.ok||!r.body||r.headers.get('content-type')?.split(';')[0]?.trim()!==tipo)throw Error('Resposta inválida')
  const reader=r.body.getReader(),buf=new Uint8Array(131072)
  let n=0
  for(;;){
    const p=await reader.read()
    if(p.done)break
    if(n+p.value.length>buf.length){await reader.cancel();throw Error('Limite da consulta')}
    buf.set(p.value,n);n+=p.value.length
  }
  return new TextDecoder("utf-8",{fatal:true}).decode(buf.subarray(0,n))
}
async function consultar(){
  const mes=mesCivil()
  return apurarRenda(await lerFonte(politicaRenda.url),mes)
}
/** Um pedido simultâneo por página. A apresentação conserva a última referência válida. */
export function atualizar(){
  return voo??=consultar().finally(()=>{voo=undefined})
}
