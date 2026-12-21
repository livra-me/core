/*! Livra.me · JeanCarloEM.com · https://github.com/livra-me/core · Proprietário · RCF.md FT-005 */
import {useEffect,useRef,useState} from 'preact/hooks'
import * as escolha from 'vanilla-cookieconsent'
import {apagarPlanos,chaveDecisao,planosLocais} from '../integracoes/planos-locais'
import {arquivo,lerPlano} from './arquivo'
import type {Pedido} from '../core/ts/projecao'

type Lista=Awaited<ReturnType<typeof planosLocais>>
type Props={uid:string;ativa:()=>boolean;entrada?:Pedido;abrir:(file:File)=>void}
const opcao='premissas'
export function Locais({uid,ativa,entrada,abrir}:Props){
  const [lista,mostrar]=useState<Lista>([]),[aviso,dizer]=useState('Preparando preferências…')
  const [pronto,iniciar]=useState(false),[aceito,permitir]=useState(false)
  const [ocupado,bloquear]=useState(false)
  const salvo=useRef(''),chave=useRef(''),vivo=useRef(true)
  const valido=()=>vivo.current&&ativa()&&!!salvo.current&&localStorage.getItem(chave.current)===salvo.current&&
    escolha.validConsent()&&escolha.acceptedCategory(opcao)
  function falha(){
    mostrar([]);permitir(false);iniciar(false)
    dizer('Armazenamento indisponível ou decisão alterada. Continue nesta aba ou reabra as preferências.')
  }
  async function listar(acao?:{texto:string}|{remover:string}){
    const itens=await planosLocais(uid,valido,acao)
    if(!valido())throw Error()
    mostrar(itens);permitir(true)
    dizer(itens.length?'Premissas salvas neste navegador.':'Nenhuma premissa salva.')
  }
  useEffect(()=>{
    vivo.current=true
    const mudou=(e:StorageEvent)=>{if(!e.key||e.key===chave.current)falha()}
    window.addEventListener('storage',mudou)
    async function preparar(){
      const nome=await chaveDecisao(uid)
      if(!vivo.current||!ativa())return
      chave.current=nome
      await escolha.run({autoShow:false,manageScriptTags:false,hideFromBots:false,revision:1,
        cookie:{name:nome,useLocalStorage:true,expiresAfterDays:30},
        categories:{necessario:{enabled:true,readOnly:true},premissas:{enabled:false}},
        language:{default:'pt-BR',translations:{'pt-BR':{consentModal:{title:'Premissas locais'},preferencesModal:{sections:[]}}}}})
      if(!vivo.current||!ativa())return
      salvo.current=localStorage.getItem(nome)??''
      if(valido())await listar()
      else dizer(escolha.validConsent()?'Gravação recusada.':'Gravação desativada por padrão.')
      iniciar(true)
    }
    void preparar().catch(falha)
    return ()=>{vivo.current=false;window.removeEventListener('storage',mudou);escolha.reset(false)}
  },[])
  async function agir(acao:()=>Promise<void>){
    if(ocupado||!ativa())return
    bloquear(true)
    try{await acao()}
    catch(e){if(e instanceof Error&&e.message==='limite')dizer('Remova um plano antes de salvar outro.');else falha()}
    finally{bloquear(false)}
  }
  async function decidir(sim:boolean){
    if(!sim){
      mostrar([]);permitir(false)
      await apagarPlanos(uid)
    }
    escolha.acceptCategory(sim?['necessario',opcao]:['necessario'])
    salvo.current=localStorage.getItem(chave.current)??''
    if(sim)await listar()
    else dizer('Premissas apagadas. Gravação recusada.')
  }
  return <section><h3>Neste aparelho</h3>
    <p>Opcional. O Livra.me lembra a decisão e até dez conjuntos de premissas desta conta por 30 dias neste navegador. Só grava quando você pede. A limpeza de itens vencidos ocorre na consulta. Evite aparelhos compartilhados.</p>
    <p>Recusar apaga as premissas deste aparelho. A franquia e os cálculos da aba continuam disponíveis. Reabrir recupera as entradas, sem reutilizar o resultado.</p>
    <fieldset disabled={ocupado}><div class="acoes">
      {pronto&&<><button disabled={aceito} onClick={()=>agir(()=>decidir(true))}>Permitir gravação</button>
        <button onClick={()=>agir(()=>decidir(false))}>Recusar e apagar</button></>}
      {!pronto&&<button onClick={()=>agir(async()=>{await apagarPlanos(uid);localStorage.removeItem(await chaveDecisao(uid));dizer('Premissas apagadas.')})}>Apagar premissas locais</button>}
      {aceito&&entrada&&<button onClick={()=>agir(()=>listar({texto:arquivo(entrada)}))}>Salvar premissas neste aparelho</button>}
      {aceito&&<button onClick={()=>agir(()=>listar())}>Atualizar lista</button>}</div>
      {lista.map(({id,texto,salvo},i)=><div class="acoes" key={id}>
        <span>{lerPlano(texto).e.data} · gravado em {new Date(salvo).toLocaleDateString('pt-BR')}</span>
        <button onClick={()=>agir(async()=>{
          const atual=(await planosLocais(uid,valido)).find(v=>v.id===id)
          if(!atual||!valido())throw Error()
          abrir(new File([atual.texto],'plano.json'))
        })}>Reabrir premissas {i+1}</button>
        <button onClick={()=>agir(()=>listar({remover:id}))}>Apagar premissas {i+1}</button>
      </div>)}</fieldset>
      <p role="status">{aviso}</p>
  </section>
}
