/*! Livra.me · JeanCarloEM.com · https://github.com/livra-me/core · Proprietário · RCF.md FT-005 */
import {useEffect,useRef,useState} from 'preact/hooks'
import type {Resposta} from '../core/ts/projecao'
import {comparar,type Comparativo,type Contexto,type Rodar} from './comparar'
import css from './comparacao.module.scss'

const moeda=new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL',roundingMode:'floor'})
const reais=(n:number)=>moeda.format(n/100)
const sinal=(n:number)=>n===0?'Mesmo saldo':(n>0?'+':'')+reais(n)
const tracos=['','12 4','4 3','14 3 3 3','2 5','8 3 2 3','16 5','3 4 8 4','6 6','16 3 2 3 2 3']
type Props={titulo:import('preact').RefObject<HTMLHeadingElement>;r:Resposta;contexto:Contexto;rodar:Rodar;fechar:()=>void}

export function Comparacao({r,contexto,rodar,fechar,titulo}:Props){
  const [dados,mostrar]=useState<Comparativo>(),[erro,falhar]=useState('')
  const [ciclo,repetir]=useState(0),[pdf,preparar]=useState(false),[aviso,dizer]=useState('')
  const [mes,ver]=useState(0)
  const atual=useRef<AbortController>()
  useEffect(()=>{
    const c=atual.current=new AbortController()
    mostrar(undefined);falhar('');dizer('')
    void comparar(r,contexto,c.signal,rodar).then(d=>{
      if(!c.signal.aborted){ver(d.nm);mostrar(d)}
    }).catch(e=>{if(!c.signal.aborted)falhar(e instanceof Error?e.message:'Falha na comparação.')})
    return ()=>c.abort()
  },[r,ciclo])
  async function baixar(){
    const c=atual.current
    if(!dados||!c||pdf)return
    preparar(true);dizer('Preparando o comparativo…')
    try{
      const m=await import('./pdf-comparacao')
      if(!c.signal.aborted){m.baixarComparacao(dados);dizer('PDF comparativo pronto para imprimir em A4.')}
    }catch{if(!c.signal.aborted)dizer('Não foi possível criar o comparativo. Tente novamente.')}
    finally{if(!c.signal.aborted)preparar(false)}
  }
  const colunas=dados?.colunas??[],base=colunas[0]
  const sobrepostas=colunas.some((c,i)=>colunas.slice(0,i).some(a=>a.saldos.every((s,m)=>s===c.saldos[m])))
  const pico=Math.max(1,...colunas.map(c=>Math.max(...c.saldos)))
  const pontos=(s:number[])=>s.map((v,i)=>[10+580*i/(s.length-1),185-170*v/pico].join(',')).join(' ')
  return <section class={css.painel} id="comparar-taxas" aria-labelledby="titulo-comparar">
    <h3 tabindex={-1} ref={titulo} id="titulo-comparar">O que muda se só a rentabilidade mudar?</h3>
    {!dados&&!erro&&<p role="status"><progress/> Calculando a evolução com os mesmos depósitos…</p>}
    {erro&&<p role="alert">{erro} Seu resultado original foi mantido.</p>}
    {dados&&base&&<>
      <p>Em {dados.nm} {dados.nm===1?'mês':'meses'}, você investiria {reais(dados.inicial+dados.aportes)} entre capital inicial e depósitos.
        {dados.aposentadoria&&' Comparamos até o início da aposentadoria, antes do primeiro saque. Isso não confirma a duração da renda.'}</p>
      <p>O primeiro cenário é o seu. O percentual compara cada saldo final com o seu. O impacto no poder de compra desconta a inflação e mostra quanto você ganharia ou perderia em dinheiro de {dados.data}.{!base.final&&' Sem saldo original, não há base para a porcentagem.'}</p>
      <small>Deslize a tabela na horizontal para ver todas as opções em telas menores.</small>
      <div class={css.tabela} tabindex={0} role="region" aria-label="Saldos comparados por rentabilidade">
        <table><caption>Fim da acumulação · antes do resgate</caption>
          <thead><tr><th scope="col">Cenário</th>{colunas.map((c,i)=><th scope="col">{i+1}. {c.nome}</th>)}</tr></thead>
          <tbody>
            <tr><th scope="row">Referência mensal</th>{colunas.map(c=><td>{c.taxa}</td>)}</tr>
            <tr><th scope="row">Saldo final</th>{colunas.map(c=><td>{reais(c.final)}</td>)}</tr>
            <tr><th scope="row">Diferença</th>{colunas.map((c,i)=><td>{i?sinal(c.final-base.final):'Seu plano'}</td>)}</tr>
            <tr><th scope="row">Diferença percentual</th>{colunas.map((c,i)=><td>{i?c.variacao:'Seu plano'}</td>)}</tr>
            <tr><th scope="row">Impacto no poder de compra (R$)</th>{colunas.map((c,i)=><td>{i?c.impacto:'Seu plano'}</td>)}</tr>
            <tr><th scope="row">Em valores de {dados.data}</th>{colunas.map(c=><td>{moeda.format(c.real)}</td>)}</tr>
            <tr><th scope="row">Juros</th>{colunas.map(c=><td>{reais(c.juros)}</td>)}</tr>
            <tr><th scope="row">Ajustes de centavos</th>{colunas.map(c=><td>{reais(c.ajustes)}</td>)}</tr>
          </tbody>
        </table>
      </div>
      <p>Inflação {dados.inflacao} · Depósitos com {dados.regra.replace('sem reajuste','valor fixo')}. {dados.fiscal}
        {' '}Alternativas · {dados.cenario}. As taxas são referências mensais. A trajetória é ilustrativa. IPCA puro acompanha o índice de preços. O IPCA+ combina a inflação com uma parcela da Selic.</p>
      <h4>Quando a diferença aparece?</h4>
      <svg viewBox="0 0 600 200" role="img" aria-label="Saldos nominais desde o mês zero. Confira os valores usando o controle de mês.">
        {colunas.map((c,i)=><polyline points={pontos(c.saldos)} fill="none" class={css.curva}
          stroke-width={i?2.5:4} stroke-dasharray={tracos[i]}/>)}
        <path d={'M'+(10+580*mes/dados.nm)+' 7v180'} stroke="currentColor" stroke-width="1.5"/>
      </svg>
      {sobrepostas&&<small>Algumas linhas coincidem porque as taxas geraram os mesmos saldos nesta simulação.</small>}
      <label>Mês {mes} de {dados.nm}<input type="range" min="0" max={dados.nm} value={mes} onInput={e=>ver(+e.currentTarget.value)}/></label>
      <ol>{colunas.map((c,i)=><li class={css.curva}><svg aria-hidden="true" viewBox="0 0 32 8"><path d="M0 4h32" stroke-width="3" stroke-dasharray={tracos[i]}/></svg>
        {c.nome} · <span>{reais(c.saldos[mes]!)}</span>{i>0&&<> <span>({sinal(c.saldos[mes]!-base.saldos[mes]!)})</span></>}</li>)}</ol>
      {dados.ausentes.length>0&&<p role="status">Sem resultado para {dados.ausentes.join(', ')}. Confira a janela e a disponibilidade dos índices.</p>}
      <details><summary>Premissas e fontes</summary>
        <p>Capital inicial {reais(dados.inicial)} e depósitos de {reais(dados.aportes)}. Mesmo calendário, pausas, reforços e correção do plano original. Os saldos incluem os ajustes de arredondamento. As taxas são hipóteses, sem garantia.</p>
        {colunas.map(c=><p>{c.nome} · {c.origem}</p>)}
      </details>
      <button type="button" disabled={pdf} onClick={baixar}>Baixar comparação em PDF</button>
      <p role="status">{aviso}</p>
    </>}
    <div class="acoes">{(erro||dados?.ausentes.length)?<button type="button" onClick={()=>repetir(ciclo+1)} disabled={pdf}>Tentar novamente</button>:null}
      <button type="button" onClick={()=>{atual.current?.abort();fechar()}}>{dados||erro?'Fechar comparação':'Cancelar comparação'}</button></div>
  </section>
}
