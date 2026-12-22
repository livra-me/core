/*! Livra.me · JeanCarloEM.com · https://github.com/livra-me/core · Proprietário · RCF.md FT-005 */
/** Recebe somente frações e parâmetros sem datas, ativos ou marcas. */
export type PerfilMensal=[desvio:number,mad:number,persistencia:number,sinal:number]
export type Modo='central'|'fraco'|'forte'|'constante'
export const nomesModo={central:'Oscilações moderadas',fraco:'Início mais fraco',forte:'Início mais forte',constante:'Taxa constante'}

export function valido(p:PerfilMensal){
  return Array.isArray(p)&&p.length===4&&p.every(Number.isFinite)&&p[0]>=0&&p[1]>=0&&
    Math.abs(p[2])<1&&Math.abs(p[3])<=Math.min(p[0],p[1])
}
export function descritivo(taxas:number[]):PerfilMensal{
  if(taxas.length<12)return [0,0,0,0]
  const mediana=(a:number[])=>{
    a.sort((a,b)=>a-b)
    return (a[Math.floor(a.length/2)]!+a[Math.floor((a.length-1)/2)]!)/2
  }
  const y=taxas.map(x=>Math.log1p(x))
  const med=mediana(y),mad=mediana(y.map(x=>Math.abs(x-med))),raio=mad*3.5/.6745
  const z=y.map(x=>Math.max(med-raio,Math.min(med+raio,x)))
  const media=z.reduce((s,v)=>s+v,0)/z.length
  return [Math.sqrt(z.reduce((s,v)=>s+(v-media)**2,0)/z.length),mad,0,0]
}

/** A mesma sequência de choques por mês evita premiar uma opção por sorteio.
 * O horizonte do plano nunca muda um mês anterior. O limite é logarítmico.
 */
export function trajetoria(centro:number,p:PerfilMensal,n:number,modo:Modo){
  if(!Object.hasOwn(nomesModo,modo)||!valido(p)||!Number.isInteger(n)||n<0||n>1440||!Number.isFinite(centro)||centro<=-1||centro>1)
    throw Error('Parâmetros de projeção inválidos.')
  const [sd,mad,rho,inicio]=p
  const mu=Math.log1p(centro)
  const limite=Math.min(sd,mad,Math.log(2)-mu,mu-Math.log(1e-12))
  if(modo==='constante'||limite<=0||!n)return
  const escala=Math.sqrt(1-rho*rho)
  let estado=48271,z=0
  const taxas:string[]=[]
  // Completar cada bloco antes de truncar preserva todos os prefixos.
  for(let ano=0;ano<n;ano+=12){
    const choques:number[]=[],sinais:number[]=[]
    for(let j=0;j<12;j++){
      estado=estado*48271%2147483647
      z=rho*z+escala*(2*estado/2147483647-1)
      choques.push(Math.tanh(z))
      sinais.push(ano===0?inicio*rho**j:0)
    }
    const media=choques.reduce((a,b)=>a+b,0)/12
    let soma=0,ajuste=limite
    for(const [j,x] of choques.entries()){
      const d=x-media
      soma+=d
      if(d)ajuste=Math.min(ajuste,(limite-Math.abs(sinais[j]!))/Math.abs(d))
      if(soma)ajuste=Math.min(ajuste,limite/Math.abs(soma))
    }
    for(let j=0;j<12&&taxas.length<n;j++){
      let delta=(choques[j]!-media)*ajuste+sinais[j]!
      if(!ano&&modo!=='central')delta=(delta+(modo==='forte'?limite:-limite))/2
      taxas.push(Math.expm1(mu+delta).toFixed(12))
    }
  }
  return taxas
}
