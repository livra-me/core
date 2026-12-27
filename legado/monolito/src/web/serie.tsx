/*! Livra.me · JeanCarloEM.com · https://github.com/livra-me/core · Proprietário · RCF.md FT-005 */
import {useRef,useState,useEffect,useLayoutEffect} from 'preact/hooks'
import type {ComponentChildren} from 'preact'
import {Rentabilidade} from './rentabilidade'
import {ultimo} from '../integracoes/mercado'
import {nomesModo,type Modo,type PerfilMensal} from '../integracoes/trajetoria'
import {referenciaOscilacao,padrao,produtos,referencias,referencia,series,projetarSerie,taxaProjetada,nomeReferencia,origemReferencia,type Codigo,type Historico,type Janela} from '../integracoes/rentabilidade'
import {ipcaMais as produtoTaxa} from '../../config/rentabilidade.json'
import produto from '../../config/produto.json'
import css from './simulador.module.scss'

import {percentual as pct} from './formato'
import {bolsas,type Bolsa} from '../integracoes/consolidado'
type Leituras=Partial<Record<Codigo,Historico|null>>
type Escolha={modo?:Modo;id:string;manual:boolean;janela:Janela}
export const inicio=():Escolha=>({modo:"central",id:padrao,manual:false,janela:{fim:ultimo(),meses:produto.janela}})
const campo=(n:number)=>(n*100).toFixed(10).replace('.',',')
const nome=(k:Codigo)=>k==='433'?'IPCA':referencias.find(r=>r.serie===k)!.nome
export type Fonte={perfil?:PerfilMensal;nome?:string;origem:string;expira:number;obtido:number;valor:string;recente?:string}

/** Uma revisão por janela. A confirmação relê apenas as séries que afetam o resultado. */
export function useSeries(janela:Janela){
  const [dados,definir]=useState<Leituras>({})
  const revisao=useRef(0),ultimaLeitura=useRef(0)
  async function obter(serie:Codigo,id:number){
    let r:Historico|null=null
    try{r=await projetarSerie(serie,janela)}
    catch{ /* Uma falha local à opção não invalida as demais. */ }
    if(id===revisao.current)definir(antes=>({...antes,[serie]:r}))
    return r
  }
  // O envio já usa a nova janela. Só a prévia das demais séries aguarda a digitação.
  useLayoutEffect(()=>{
    const id=++revisao.current
    ultimaLeitura.current=Date.now()
    definir({})
    const atualizar=()=>{for(const serie of series)void obter(serie,id)}
    const timer=id===1?undefined:setTimeout(atualizar,450)
    if(id===1)atualizar()
    return ()=>{clearTimeout(timer);revisao.current++}
  },[janela])
  useEffect(()=>{
    const horas=Object.values(dados).flatMap(r=>r?[r.expira]:[])
    if(!horas.length)return
    const verificar=()=>{
      const renovar=Date.now()-ultimaLeitura.current>=86400000
      if(renovar)ultimaLeitura.current=Date.now()
      for(const serie of series){
        const r=dados[serie]
        if(renovar||r&&(Date.now()>=r.expira||Date.now()<r.obtido)){
          definir(antes=>({...antes,[serie]:undefined}))
          void obter(serie,revisao.current)
        }
      }
    }
    const timer=setTimeout(verificar,Math.min(86400000,Math.max(60000,Math.min(...horas)-Date.now())))
    window.addEventListener('focus',verificar)
    return ()=>{clearTimeout(timer);window.removeEventListener('focus',verificar)}
  },[dados,janela])
  async function resolver(id:string,inflacao:boolean,modo:Modo='central'){
    const proxy=modo==='constante'?undefined:referenciaOscilacao(id)
    const leituras:Leituras={}
    const ref=referencia(id)
    const fontes:Partial<Record<'i'|'pi',Fonte>>={}
    const necessarias=new Set<Codigo>()
    if(inflacao)necessarias.add('433')
    if(proxy)necessarias.add(proxy.serie)
    if(ref)necessarias.add(ref.serie)
    await Promise.all([...necessarias].map(async k=>{
      const r=await obter(k,revisao.current)
      if(!r&&proxy?.serie===k&&ref?.serie!==k)throw Error('Sem referência de oscilação. Em Trajetória, escolha Taxa constante ou troque a modalidade.')
      if(!r)throw Error(nome(k)+' indisponível. '+(k==='433'?'Abra Inflação e informe uma taxa. Para o retorno, escolha outra referência ou Customizada.':'Escolha outra referência ou use Customizada.'))
      leituras[k]=r
      const base={obtido:r.obtido,expira:r.expira}
      if(k==='433'&&inflacao)fontes.pi={...base,valor:campo(r.mensal),origem:'IPCA · '+r.origem,
        recente:r.recenteMensal===undefined?undefined:campo(r.recenteMensal)}
      if(ref?.serie===k){
        const taxa=taxaProjetada(ref,r),nome=nomeReferencia(ref,r)
        if(taxa===undefined)throw Error('IPCA+ precisa de IPCA e Selic no mesmo período. Reveja o histórico ou escolha outra modalidade.')
        fontes.i={...base,nome,expira:ref.id==='ipca'?r.expiraComposto:r.expira,
          valor:campo(taxa),origem:nome+' · '+origemReferencia(ref,r)}
      }
    }))
    if(ref&&fontes.i){
      const h=proxy&&leituras[proxy.serie]
      if(h&&proxy){
        if(h.fim!==leituras[ref.serie]?.fim)throw Error('Os períodos das referências divergem. Escolha uma taxa constante ou outro período.')
        fontes.i.expira=Math.min(fontes.i.expira,h.expira)
        if(Math.min(h.perfil[0],h.perfil[1])>0){
          fontes.i.perfil=h.perfil
          fontes.i.origem+=' · Oscilação '+nome(proxy.serie)+' · '+nomesModo[modo]
        }
      }
      if(!fontes.i.perfil)fontes.i.origem+=' · Taxa constante'
    }
    return fontes
  }
  return {dados,resolver}
}

/** Markdown editorial restrito. Preact escapa todo texto, sem HTML ou links embutidos. */
function Aviso({texto}:{texto:string}){
  return <p>{texto.split(/(\*\*[^*\n]+\*\*|\*[^*\n]+\*|\x60[^\x60\n]+\x60|\n)/).map(t=>
    t==='\n'?<br/>:t.startsWith('**')?<strong>{t.slice(2,-2)}</strong>:t.startsWith('*')?<em>{t.slice(1,-1)}</em>:
    t.startsWith('\x60')?<code>{t.slice(1,-1)}</code>:t)}</p>
}
type Props={escolha:Escolha;dados:Leituras;alterar:(x:Escolha)=>void;alvo:string;entrada:ComponentChildren;inflacao:ComponentChildren}
export function Serie({escolha,dados,alterar,alvo,entrada,inflacao}:Props){
  const {id,janela,manual}=escolha
  const ref=referencia(id),item=produtos.find(p=>p.id===id)
  const modo=escolha.modo??'central',proxy=referenciaOscilacao(id)
  const perfil=proxy&&dados[proxy.serie]?.perfil
  const plana=perfil&&Math.min(perfil[0],perfil[1])===0
  const ipca=dados['433']
  const n=series.filter(s=>dados[s]!==undefined).length
  const [aberto,expandir]=useState(false)
  const [ver,selecionar]=useState<Codigo>('433')
  const [meses,periodo]=useState(String(janela.meses))
  const [fim,definir]=useState(janela.fim)
  const r=dados[ver]
  const taxa=(k:string)=>{
    const ref=referencia(k)!
    const h=dados[ref.serie]
    if(!h)return h===null?'indisponível':'estimando…'
    const v=taxaProjetada(ref,h)
    return v===undefined?'indisponível':pct(v)+' a.m.'
  }
  const inversa=alvo==='i'
  const mesesValidos=(valor:string)=>Number.isInteger(+valor)&&+valor>=1&&+valor<=120
  const fimValido=(valor:string)=>/^\d{4}-(0[1-9]|1[0-2])$/.test(valor)&&valor>='1995-01'&&valor<=ultimo()
  function mudarJanela(quantidade:string,ate:string){
    periodo(quantidade);definir(ate)
    if(!mesesValidos(quantidade)||!fimValido(ate))return
    if(+quantidade!==janela.meses||ate!==janela.fim)alterar({...escolha,janela:{meses:+quantidade,fim:ate}})
  }
  useLayoutEffect(()=>{periodo(String(janela.meses));definir(janela.fim)},[janela])
  return <div class={css.projecoes}>
    <label id="titulo-rentabilidade" for="rentabilidade">Rentabilidade</label>
    <Rentabilidade nome={k=>nomeReferencia(referencia(k)!,ipca)} id={id} taxa={taxa} escolher={valor=>alterar({...escolha,id:valor})}/>
    {inversa?<p>Você está calculando a rentabilidade necessária. A seleção serve apenas para consulta.</p>:entrada}
    {item&&<div class={css.produto}>
      <div><b>{item.nome}</b> · Participação comercial{item.id===padrao&&' · Opção inicial'}<br/>{nomeReferencia(ref!,ipca)} · {taxa(id)}
        <Aviso texto={item.aviso}/><a href={item.url} rel="sponsored noopener noreferrer" target="_blank">Conhecer o produto em nova aba</a></div>
    </div>}
    {ref?.id==='ipca'&&<small>O IPCA acompanha os preços. Somamos ao índice um juro real de {produtoTaxa.percentualSelic}% da Selic anual do período, arredondado para baixo em passos de {(produtoTaxa.passoPontosBase/100).toLocaleString('pt-BR')} ponto percentual. A taxa mensal combina os dois fatores. Esta simulação não é uma cotação do Tesouro.</small>}
    {ref&&bolsas.includes(ref.serie as Bolsa)&&<small>Renda variável em reais. O saldo pode cair.</small>}
    {!inversa&&ref&&proxy&&<>
      {item&&modo!=='constante'&&<small>Usamos {nome(proxy.serie)} como referência de oscilação. Não há histórico próprio do produto.</small>}
      <details id="oscilacoes"><summary>Trajetória · {plana?nomesModo.constante:nomesModo[modo]}</summary>
        <label>Como variar o retorno<select value={modo} onChange={e=>alterar({...escolha,modo:e.currentTarget.value as Modo})}>
          {Object.entries(nomesModo).map(([k,v])=><option value={k}>{v}</option>)}
        </select></label>
        <small>{plana?'Sem dados suficientes para variar a taxa. Usaremos o retorno constante.':modo==='constante'?'A mesma taxa será aplicada todos os meses.':
          <>A taxa acima é a referência. Simulamos altas e baixas limitadas pela variação histórica de {nome(proxy.serie)}. Não prevemos em quais meses ocorrerão nem cobrimos quedas extremas.
          {perfil&&<> {perfil[3]?'Há um ajuste temporário com base nos testes históricos.':'Sem tendência adicional.'}</>}
          {' '}No cenário moderado, as oscilações ilustrativas se compensam a cada 12 meses. O início mais fraco ou forte muda apenas o primeiro ano. A ordem dos rendimentos pode afetar seu saldo.</>}</small>
      </details>
    </>}
    <small>As taxas são estimativas mensais. O rendimento passado não garante o futuro.</small>
    <div class={css.andamento} role="status">{n<series.length?<><progress max={series.length} value={n}/> Atualizando referências · {n}/{series.length}</>:
      <>{series.some(k=>k!=='ifix'&&dados[k]===null)?'Há referências indisponíveis. Use taxas próprias ou outra modalidade.':'Média geométrica · '+janela.meses+' meses'}</>}</div>
    {!inversa&&ref&&taxa(id)==='indisponível'&&<p role="alert">Sem taxa para esta opção. Escolha outra modalidade ou Customizada.</p>}
    {ipca&&ipca.fim!==janela.fim&&<small>IPCA disponível até {ipca.fim}. A última competência ainda não foi confirmada.</small>}
    {alvo==='pi'?<p>O cálculo vai descobrir a inflação.</p>:<details id="inflacao">
      <summary>Inflação · {manual?'informada por você':ipca?'IPCA '+pct(ipca.mensal,true)+' a.m.':ipca===null?'indisponível · informar taxa':'estimando…'}</summary>
      <label>Origem da inflação<select value={manual?'manual':'ipca'} onChange={e=>alterar({...escolha,manual:e.currentTarget.value==='manual'})}>
        <option value="ipca">IPCA histórico</option><option value="manual">Informar minha taxa</option></select></label>
      {manual?inflacao:ipca&&<label>Inflação mensal (%)<input name="pi-auto" readOnly value={pct(ipca.mensal,true).split('%')[0]!.trim()}/></label>}
      <small>O IPCA estima a variação geral dos preços. Seu objetivo pode variar de outra forma.</small>
    </details>}
    <details id="dados-publicos"><summary>Histórico e período de referência</summary>
      <div class="grade"><label>Ver indicador<select value={ver} onChange={e=>selecionar(e.currentTarget.value as Codigo)}>
        {series.map(k=><option value={k}>{nome(k)}</option>)}</select></label>
      <label>Último mês<input type="month" required min="1995-01" value={fim} max={ultimo()} onInput={e=>mudarJanela(meses,e.currentTarget.value)}
        aria-invalid={!fimValido(fim)} aria-describedby={!fimValido(fim)?'erro-fim':undefined}/>
        {!fimValido(fim)&&<small role="alert" id="erro-fim">Escolha um mês já encerrado, a partir de janeiro de 1995.</small>}</label>
      <label>Meses de histórico<input type="number" required min="1" max="120" list="janelas" value={meses} onInput={e=>mudarJanela(e.currentTarget.value,fim)}
        aria-invalid={!mesesValidos(meses)} aria-describedby={!mesesValidos(meses)?'erro-meses':undefined}/>
        {!mesesValidos(meses)&&<small role="alert" id="erro-meses">Use um número inteiro de 1 a 120.</small>}
      <datalist id="janelas">{[12,36,60,120].map(x=><option value={x}/>)}</datalist></label></div>
      {(!mesesValidos(meses)||!fimValido(fim))&&<p>Os dados abaixo ainda correspondem ao último período válido.</p>}
      {bolsas.includes(ver as Bolsa)?<p>Índice de referência nas lâminas da CVM (ODbL). Variações mensais em reais, sem somar proventos à parte. {ver==='sp500'?'A série SP500 BR já incorpora o câmbio. As lâminas não especificam o tratamento dos dividendos.':'Os índices da B3 são de retorno total.'} {r===null&&'Sem série compatível para todo o período escolhido.'}</p>:<p>BCB · SGS {ver} (ODbL){ver==='433'?' e IBGE 1737/2266':ver==='195'?' · poupança nova, aniversário no dia 1º':''}. Reutilização por até 30 dias.</p>}
      {r&&<><p>{r.origem} {r.temporario&&'· Apenas em memória.'}</p>
        <p>Equivalente de {pct(r.mensal,ver==='433')} ao mês ou {pct(r.anual,ver==='433')} ao ano. Média simples mensal {pct(r.media,ver==='433')}. {r.mediana!==undefined?'Mediana mensal '+pct(r.mediana,ver==='433')+'.':'Janela personalizada calculada neste aparelho.'}
          {ver==='433'&&' Variação anual do poder de compra de um valor fixo '+pct(-r.perda)+'.'}</p>
        <p>{r.recente!==undefined?'Últimos 12 meses '+pct(r.recente,ver==='433')+'. ':''}{r.tendencia===undefined?'Compare dois anos com pelo menos 24 meses.':
          'Diferença sobre os 12 meses anteriores '+(r.tendencia*100).toLocaleString('pt-BR',{maximumFractionDigits:2,roundingMode:'floor'})+' pontos percentuais.'}</p>
        <details onToggle={e=>expandir(e.currentTarget.open)}><summary>Ver dados observados</summary><div class="table" role="region" aria-label="Histórico do indicador" tabindex={0}><table><thead><tr><th>Mês</th><th>Variação</th></tr></thead>
          <tbody>{aberto&&r.observacoes().map(v=><tr><td>{v.mes}</td><td>{pct(v.taxa,ver==='433')}</td></tr>)}</tbody></table></div></details></>}
    </details>
    <a class={css.convite} href="#participar">Divulgue seu produto nesta seleção</a>
  </div>
}
