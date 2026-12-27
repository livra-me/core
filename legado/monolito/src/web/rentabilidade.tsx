/*! Livra.me · JeanCarloEM.com · https://github.com/livra-me/core · Proprietário · RCF.md FT-005 */
import {useEffect,useLayoutEffect,useRef,useState} from 'preact/hooks'
import {produtos,referencias} from '../integracoes/rentabilidade'
import css from './simulador.module.scss'

const opcoes=[
  ...produtos.map(marca=>({id:marca.id,nome:marca.nome,marca})),
  ...referencias.map(({id,nome})=>({id,nome,marca:undefined})),
  {id:'manual',nome:'Customizada',marca:undefined}
]
type Opcao=typeof opcoes[number]
const desenhos:Record<string,string>={
  ibov:'M3 20h18M5 17v-5m5 5V8m5 9v-6m5 6V4',
  ifix:'M3 21h18M5 21V4h9v17m0-12h5v12M8 8h3m-3 4h3m-3 4h3',
  idiv:'M12 3v9h9a9 9 0 1 1-9-9Zm3 0v6h6a9 9 0 0 0-6-6Z',
  sp500:'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0ZM3 12h18M12 3q-8 9 0 18 8-9 0-18Z',
  cdi:'M3 19h18M4 15l6-6 4 4 6-8m-6 0h6v6',
  poupanca:'M3 10h18L12 4 3 10ZM6 13v5m6-5v5m6-5v5M3 21h18',
  selic:'M5 19 19 5M9 7a2 2 0 1 1-4 0 2 2 0 0 1 4 0Zm10 10a2 2 0 1 1-4 0 2 2 0 0 1 4 0Z',
  ipca:'M12 3 4 6v6c0 4 4 7 8 9 4-2 8-5 8-9V6l-8-3Zm0 5v8m-4-4h8',
  manual:'M4 7h4m4 0h8M4 17h8m4 0h4M8 5h4v4H8ZM12 15h4v4h-4Z'
}
function Icone({item}:{item:Opcao}){
  const [falha,ocultar]=useState(false)
  if(item.marca?.logo&&!falha)return <img class={css.marca} width="32" height="32" src={item.marca.logo}
    alt="" decoding="async" loading="lazy" onError={()=>ocultar(true)}/>
  return <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"
    stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d={desenhos[item.marca?.modalidade??item.id]}/></svg>
}
type Props={nome:(id:string)=>string;id:string;taxa:(id:string)=>string;escolher:(id:string)=>void}
/** U6. Apenas a confirmação de uma opção habilitada altera a taxa. */
export function Rentabilidade({nome,id,taxa,escolher}:Props){
  const atual=opcoes.findIndex(o=>o.id===id)
  const [ativo,apontar]=useState<number|null>(null)
  const aberto=ativo!==null
  const caixa=useRef<HTMLDivElement>(null),botao=useRef<HTMLButtonElement>(null)
  const busca=useRef({texto:'',t:0})
  /** O diálogo de participação precisa de uma origem que continue no DOM. */
  function voltar(){
    apontar(null)
    botao.current?.focus({preventScroll:true})
  }
  const indisponivel=(item:Opcao)=>item.id!=='manual'&&taxa(item.id)==='indisponível'
  function confirmar(n:number){
    if(indisponivel(opcoes[n]!))return
    busca.current={texto:'',t:0}
    voltar()
    if(n!==atual)escolher(opcoes[n]!.id)
  }
  useEffect(()=>{
    if(!aberto){busca.current={texto:'',t:0};return}
    const fechar=(e:Event)=>{if(!caixa.current?.contains(e.target as Node))apontar(null)}
    document.addEventListener('pointerdown',fechar)
    document.addEventListener('focusin',fechar)
    return ()=>{document.removeEventListener('pointerdown',fechar);document.removeEventListener('focusin',fechar)}
  },[aberto])
  useLayoutEffect(()=>{
    if(ativo!==null)document.getElementById('taxa-'+opcoes[ativo]!.id)?.scrollIntoView({block:'nearest'})
    else if(botao.current===document.activeElement)botao.current?.scrollIntoView({block:'nearest'})
  },[ativo])
  function conteudo(item:Opcao){
    return <><span class={css.icone} aria-hidden="true"><Icone key={item.id} item={item}/></span>
      <span class={css.legenda}><span>{item.id==='ipca'?nome(item.id):item.nome}</span>{' '}{item.id!=='manual'&&<span class={css.valor}>{taxa(item.id)}</span>}
      {item.marca&&<small>Comercial · {nome(item.id)}</small>}</span></>
  }
  return <div ref={caixa} class={css.escolha}>
    <button class={css.selecionada} type="button" role="combobox" id="rentabilidade" data-valor={id} ref={botao}
      aria-labelledby="titulo-rentabilidade" aria-describedby={aberto?'ajuda-taxas':undefined} aria-expanded={aberto} aria-controls="lista-taxas" aria-haspopup="listbox"
      aria-activedescendant={ativo===null?undefined:'taxa-'+opcoes[ativo]!.id}
      onClick={()=>apontar(aberto?null:atual)}
      onKeyDown={e=>{
        const k=e.key,n=ativo??atual,fim=opcoes.length-1
        // Tab alcança o convite. O focusin externo fecha o conjunto.
        if(k==='Tab')return
        if(e.ctrlKey||e.metaKey)return
        if(k==='Escape'&&aberto){e.stopPropagation();apontar(null)}
        else if(k==='Enter'||k===' '){if(ativo===null)apontar(atual);else confirmar(ativo)}
        else if(k==='ArrowDown'||k==='ArrowUp')apontar(aberto?Math.max(0,Math.min(fim,n+(k==='ArrowDown'?1:-1))):atual)
        else if(k==='Home'||k==='End')apontar(k==='Home'?0:fim)
        else if(k.length===1&&!e.altKey){
          const agora=Date.now(),letra=k.toLocaleLowerCase('pt-BR')
          const texto=(agora-busca.current.t<800?busca.current.texto:'')+letra
          busca.current={texto,t:agora}
          const inicio=opcoes.findIndex(o=>o.nome.toLocaleLowerCase('pt-BR').startsWith(texto))
          if(inicio>=0)apontar(inicio)
        }else return
        e.preventDefault()
      }}>
      {conteudo(opcoes[atual]!)}
      <svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d={aberto?'M3 12l6-6 6 6':'M3 6l6 6 6-6'}/></svg>
    </button>
    {/* U7. O convite integra o painel, mas só as taxas participam da navegação por setas. */}
    <div class={css.painelTaxas} hidden={!aberto}>
      {aberto&&<a class={css.participar} href="#participar" onClick={voltar}
        onKeyDown={e=>{if(e.key==='Escape'){e.preventDefault();e.stopPropagation();voltar()}}}>
        <span class={css.icone} aria-hidden="true">＋</span>
        <span>Seu produto aqui</span><span aria-hidden="true">→</span>
      </a>}
      <div id="lista-taxas" role="listbox" tabIndex={-1} aria-labelledby="titulo-rentabilidade" hidden={!aberto}>
        {aberto&&opcoes.map((item,i)=><div key={item.id} role="option" aria-disabled={indisponivel(item)} class={i===atual?css.selecionada:undefined} id={'taxa-'+item.id} aria-selected={i===atual}
          data-ativo={i===ativo?'sim':undefined} onMouseDown={e=>e.preventDefault()} onClick={()=>confirmar(i)}>
          {conteudo(item)}{i===atual&&<span aria-hidden="true">✓</span>}
        </div>)}
      </div>
    </div>
    {aberto&&<small id="ajuda-taxas">Taxas mensais. Use as setas e Enter para escolher, Tab para o convite ou Esc para fechar.</small>}
  </div>
}
