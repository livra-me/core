/*! Livra.me · JeanCarloEM.com · https://github.com/livra-me/core · Proprietário · RCF.md FT-005 */
import produto from '../../config/produto.json' with {type:'json'}

/** P5–8. Competência vem exclusivamente de calendário aprovado, fora da UI. */
export function cotacao(json:unknown,competencia:string){
  if(!/^\d{4}-\d\d-\d\d$/.test(competencia)||!json||typeof json!=='object'||'@odata.nextLink' in json||
    !('value' in json)||!Array.isArray(json.value))throw Error('PTAX incompleta')
  const fechamentos=json.value.filter(r=>r?.tipoBoletim==='Fechamento')
  const r=fechamentos[0]
  if(fechamentos.length!==1||typeof r.dataHoraCotacao!=='string'||r.dataHoraCotacao.slice(0,10)!==competencia||
     typeof r.cotacaoVenda!=='number'||!(r.cotacaoVenda>0)||!/^\d+(\.\d{1,10})?$/.test(String(r.cotacaoVenda)))throw Error('PTAX inválida')
  const [a,b='']=String(r.cotacaoVenda).split('.')
  const n=BigInt(a!+b),q=10n**BigInt(b.length)
  const {mensal,anual}=produto.planos
  const brl=(usd:number)=>{
    const x=BigInt(usd)*100n*n,t=x/q,dobro=x%q*2n
    const total=t+BigInt(dobro>q||dobro===q&&t%2n===1n)
    if(total<=0n||total>BigInt(Number.MAX_SAFE_INTEGER))throw Error('Conversão inválida')
    return Number(total)/100
  }
  return {mensal:brl(mensal),anual:brl(anual),equivalente:brl(anual/12),economia:100*(12*mensal-anual)/(12*mensal),
    competencia,taxa:r.cotacaoVenda}
}
