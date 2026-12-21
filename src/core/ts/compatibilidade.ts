/*! Livra.me · JeanCarloEM.com · https://github.com/livra-me/core · Proprietário · RCF.md FT-005 */
/** N3. Contrato de migração. Só o consumidor de origem injeta o executor histórico.
 * A ordem, o alvo e a sugestão pertencem ao pedido, sem taxa implícita. */
const ordem={
  fv:'mi i cm pm nm',pm:'mi i cm nm ca na pa mf',na:'mi i cm pm nm ca pa',
  pa:'mi i cm ca na pm nm',xai:'mi mf na i ca pa',
  nmx:'mi mf i cm pm corrigir mf',nmflex:'idade x0 i cm pm ca pa na'
} as const
export type Operacao=keyof typeof ordem
type Parametros=Record<string,number>
type LinhaAntiga=Record<string,number|number[]|string[]>
type Sugestao={i:number;[k:string]:unknown}
type Resposta=[LinhaAntiga,LinhaAntiga,Sugestao]|{ERRO:string[]}
type Executor=(nome:Operacao,argumentos:(number|boolean)[])=>Promise<LinhaAntiga>
export function argumentos(nome:Operacao,p:Parametros){
  if(!Object.hasOwn(ordem,nome))throw Error('Função não localizada!')
  const campos=ordem[nome].split(' ')
  if(nome==='nmx'&&p.corrigir!>=1)campos[5]='idade'
  const lista:(number|boolean)[]=campos.map(k=>{
    const v=p[k]
    if(typeof v!=='number'||!Number.isFinite(v))throw Error('Confira '+k+'.')
    return v
  })
  if(nome==='nmflex')lista.push(p.na!>0,0)
  return lista
}
/** Traduz a remarcação feita pelo consumidor antigo, preservando o objeto original. */
export function fases(nome:Operacao,r:LinhaAntiga){
  function fase(sufixo:'m'|'a'){
    const saldo=r['x'+sufixo],parcelas=r['p'+sufixo]
    if(!Array.isArray(saldo)||!Array.isArray(parcelas))return
    if(saldo.length!==parcelas.length||!saldo.length)throw Error('Comprimentos incompatíveis.')
    return {saldo,movimentos:parcelas.slice(1)}
  }
  return nome==='xai'?{retirada:fase('m')}:{acumulacao:fase('m'),retirada:fase('a')}
}
export async function executarCompatibilidade(nome:Operacao,p:Parametros,sugestao:Sugestao,motor:Executor):Promise<Resposta>{
  const s={...sugestao}
  try{
    const entradas=[argumentos(nome,p),argumentos(nome,{...p,i:s.i})]
    const resultados:LinhaAntiga[]=[]
    for(const args of entradas){
      const r=await motor(nome,args)
      if(Array.isArray(r.ERRO)&&r.ERRO.length)return {ERRO:r.ERRO.map(String)}
      if(!Array.isArray(r.xm)||!r.xm.length||Object.values(r).some(v=>
        Array.isArray(v)?v.some(n=>!Number.isFinite(n)):!Number.isFinite(v)))throw Error()
      resultados.push(structuredClone(r))
    }
    return [resultados[0]!,resultados[1]!,s]
  }catch{return {ERRO:['Não foi possível confirmar o cálculo legado.']}}
}
