/*! Livra.me · JeanCarloEM.com · https://github.com/livra-me/core · Proprietário · RCF.md FT-005 */
import {useRef,useState,useEffect} from 'preact/hooks'
import {buscar,ultimo,type derivar} from '../integracoes/mercado'
import produto from '../../config/produto.json'
const pct=(n:number)=>n.toLocaleString('pt-BR',{style:'percent',maximumFractionDigits:6})
export type Fonte={origem:string;expira:number;obtido:number;valor:string;recente?:string}
const campo=(i:number)=>(100*i).toFixed(10).replace('.',',')
export function Serie({usar}:{usar:(k:'pi'|'i',f:Fonte)=>void}){
  const [serie,selecionar]=useState<'433'|'4390'>('433')
  const [fim,definir]=useState(ultimo),[meses,periodo]=useState(String(produto.janela))
  const [resultado,mostrar]=useState<ReturnType<typeof derivar>>(),[erro,informar]=useState('')
  const [ocupado,aguardar]=useState(false),id=useRef(0)
  const ipca=serie==='433'
  const limpar=()=>{id.current++;mostrar(undefined);informar('');aguardar(false)}
  useEffect(()=>()=>{id.current++},[])
  async function carregar(){
    limpar()
    const atual=id.current
    aguardar(true)
    try{
      const dados=await buscar({serie,fim,meses:Number(meses)})
      if(id.current===atual)mostrar(dados)
    }catch{if(id.current===atual)informar('Histórico indisponível ou incompleto. Confira a janela e tente uma competência anterior ou informe sua hipótese manualmente.')}
    finally{if(id.current===atual)aguardar(false)}
  }
  const r=resultado
  return <aside id="dados-publicos"><h3>O que aconteceu nos últimos anos?</h3>
    <p>Escolha um período completo. A taxa equivalente reproduz o efeito acumulado do passado. O futuro pode ser diferente.</p>
    <div class="grade"><label>Indicador<select value={serie} onChange={e=>{limpar();selecionar(e.currentTarget.value as typeof serie)}}>
      <option value="433">IPCA · inflação</option><option value="4390">Selic · juros</option></select></label>
    <label>Último mês<input type="month" value={fim} max={ultimo()} onInput={e=>{limpar();definir(e.currentTarget.value)}}/></label>
    <label>Meses de histórico<input type="number" min="1" max="120" list="janelas" value={meses} onInput={e=>{limpar();periodo(e.currentTarget.value)}}/>
    <datalist id="janelas">{[12,36,60,120].map(n=><option value={n}/>)}</datalist></label></div>
    <p>BCB · SGS {serie} (ODbL){ipca?' e conferência com IBGE · IPCA Brasil 1737/2266':''}. Somente a janela e a série são consultadas. Dados públicos reutilizados por até 30 dias.</p>
    <button type="button" disabled={ocupado} onClick={carregar}>{ocupado?'Consultando…':'Consultar histórico'}</button>
    {erro&&<p role="alert">{erro}</p>}
    {r&&<div role="status"><p>{r.origem} {r.temporario&&'· Cache apenas em memória.'}</p>
    <p>Equivalente de <b>{pct(r.mensal)} ao mês</b> ou {pct(r.anual)} ao ano. Média simples mensal {pct(r.media)}.
    {ipca&&' Variação anual do poder de compra de uma quantia fixa '+pct(-r.perda)+'.'}</p>
    <p>{r.recente!==undefined?'Últimos 12 meses '+pct(r.recente)+'. ':''}{r.tendencia===undefined?'Para comparar dois anos completos, consulte pelo menos 24 meses.':
      'Diferença sobre os 12 meses anteriores '+(r.tendencia*100).toLocaleString('pt-BR',{maximumFractionDigits:3})+' pontos percentuais.'}</p>
    <button type="button" onClick={()=>usar(ipca?'pi':'i',{origem:r.origem,expira:r.expira,obtido:r.obtido,valor:campo(r.mensal),recente:r.recente===undefined?undefined:campo(Math.expm1(Math.log1p(r.recente)/12))})}>
      Usar como hipótese de {ipca?'inflação':'retorno bruto'}</button>
    <details><summary>Ver dados observados</summary><div class="table" tabindex={0}><table><thead><tr><th>Mês</th><th>Variação</th></tr></thead>
      <tbody>{r.amostra.map(v=><tr><td>{v.mes}</td><td>{pct(v.taxa)}</td></tr>)}</tbody></table></div></details></div>}
  </aside>
}
