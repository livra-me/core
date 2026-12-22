/*! Livra.me · JeanCarloEM.com · https://github.com/livra-me/core · Proprietário · RCF.md FT-005 */
import {abrirMenu,revelar} from './menu'
import {mesCivil} from '../integracoes/referencia'
import {render,type ComponentType} from 'preact'
import {useState,useEffect,useRef} from 'preact/hooks'
import type {Perfil} from '../integracoes/acesso'
import type {conectar} from '../integracoes/firebase'
import {portal,precos} from '../integracoes/planos'
import {acessoWeb} from '../integracoes/politica'
import produto from '../../config/produto.json'
import type {Guia} from './guia'
import type {Simulador} from './simulador'
const config=produto.firebase
const configurado=Object.values(config).every(v=>typeof v==='string'&&v.trim())&&
  /^[a-z\d-]+\.firebaseapp\.com$/.test(config.authDomain)&&!('Capacitor' in window)
const destino=portal()
let baseExemplo=3000
function destacar(id:string){
  const secao=id==='perguntas'?'mapa':id==='meus-planos'?'conta':operacoes.includes(id)?'calcular':id
  for(const a of document.querySelectorAll('nav a')){
    if(a.getAttribute('href')==='#'+secao)a.setAttribute('aria-current','location')
    else a.removeAttribute('aria-current')
  }
}
const operacoes=['opcoes','dados-publicos','resposta','prova-calculo','avaliacao','extrato','guardar','meus-planos','editar']
const paginas=['perguntas','inicio','mapa','porque','mais','calcular','planos','ajustes','conta','ajuda','privacidade','termos','sobre','doacao','glossario','divulgar','base-renda']

/** Preço e prova são consultas distintas. Nenhuma delas interpreta parâmetros de retorno. */
function Planos({perfil,atual}:{perfil:Perfil|null;atual:()=>Perfil|null}){
  const consulta=useRef<AbortController>()
  useEffect(()=>{
    informar('Direito não confirmado.')
    return ()=>consulta.current?.abort()
  },[perfil])
  const [valor,mostrar]=useState<Awaited<ReturnType<typeof precos>>>()
  const [mensagem,dizer]=useState('Conversão em reais indisponível.')
  const [direito,informar]=useState('Direito não confirmado.')
  async function atualizar(){
    dizer('Consultando referência…')
    try{mostrar(await precos());dizer('Referência PTAX de venda.')}
    catch{mostrar(undefined);dizer('Conversão em reais indisponível. Confira o preço em dólares.')}
  }
  useEffect(()=>{
    if(!acessoWeb.assinatura)return
    const verificar=()=>{if(document.getElementById('planos')?.getBoundingClientRect().top!<innerHeight||location.hash==='#planos')void atualizar()}
    const observer=new IntersectionObserver(e=>{if(e.some(v=>v.isIntersecting))void atualizar()})
    observer.observe(document.getElementById('planos')!)
    const timer=setInterval(()=>{
      if(valor&&valor.dia!==new Intl.DateTimeFormat('sv-SE',{timeZone:'America/Sao_Paulo'}).format(new Date())){
        mostrar(undefined);dizer('Cotação expirada.');verificar()
      }
    },60000)
    window.addEventListener('focus',verificar)
    return ()=>{clearInterval(timer);observer.disconnect();window.removeEventListener('focus',verificar)}
  },[valor?.dia])
  const brl=(v:number)=>v.toLocaleString('pt-BR',{style:'currency',currency:'BRL',roundingMode:'ceil'})
  if(!acessoWeb.assinatura)return <section id="planos"><small>CENÁRIOS</small>
    <h2>{acessoWeb.aberto?'E se o rendimento mudar?':'Acesso ao simulador'}</h2>
    {acessoWeb.aberto?<><p>Depois de calcular, escolha “Comparar rentabilidades”. Veja quanto o mesmo dinheiro poderia comprar com outros rendimentos, mantendo os depósitos e o prazo.</p>
      <p>Você pode baixar o gráfico e a comparação em PDF.</p></>:
      acessoWeb.franquia?<p>Com a conta Google, faça até {produto.franquia.hora} cálculos por hora e {produto.franquia.dia} em 24 horas.</p>:
      <p>Acesso básico desativado.</p>}
    {acessoWeb.bonus&&<p>Use a conta vinculada para consultar um bônus já confirmado.</p>}
    <div class="acoes"><a class="botao" href="#calcular">Simular meu plano</a></div></section>
  return <section id="planos"><small>ACESSO AO SIMULADOR</small><h2>O mesmo cálculo em todos os planos</h2>
    <table class="planos"><thead><tr><th>Incluído</th>{produto.gratuito&&<th>Gratuito</th>}<th>Mensal</th><th>Anual</th></tr></thead>
    <tbody><tr><th>Preço</th>{produto.gratuito&&<td>R$ 0</td>}
      {(['mensal','anual'] as const).map(k=><td>{valor?<><b>{brl(valor[k])}</b><br/>USD {produto.planos[k]}</>:'A confirmar'}</td>)}</tr>
      <tr><th>Cálculos</th>{produto.gratuito&&<td>{acessoWeb.aberto?'Ilimitados':produto.franquia.hora+' por hora e '+produto.franquia.dia+' em 24 h'}</td>}<td>Ilimitados</td><td>Ilimitados</td></tr>
      <tr><th>Extrato e gráfico</th>{produto.gratuito&&<td>Sim</td>}<td>Sim</td><td>Sim</td></tr>
      <tr><th>Conta Google</th>{produto.gratuito&&<td>{acessoWeb.aberto?'Dispensada':'Obrigatória'}</td>}<td>Obrigatória</td><td>Obrigatória</td></tr>
      <tr><th>Vigência</th>{produto.gratuito&&<td>{acessoWeb.aberto?'Acesso livre':'Janelas móveis'}</td>}<td>Um mês</td><td>Um ano</td></tr>
      <tr><th>Exige postar?</th>{produto.gratuito&&<td>Não</td>}<td>Não</td><td>Não</td></tr></tbody></table>
    {valor&&<p>{brl(valor.equivalente)} por mês no anual (USD 1 equivalente). Economia de {valor.economia}% sobre doze mensalidades. PTAX {valor.competencia} · {valor.taxa.toLocaleString('pt-BR',{maximumFractionDigits:2,roundingMode:'ceil'})}. Consulta {valor.instante}.</p>}
    <p role="status">{mensagem}</p>
    {acessoWeb.franquia&&<p>O acesso básico se renova gratuitamente.</p>}{acessoWeb.bonus&&<p>O bônus de dez dias exige publicação pública comprovada.</p>}
    <p><a href="#retornoPlano">Voltou da contratação?</a>{acessoWeb.franquia&&<> · <a href="#franquia">Como se renovam os cálculos?</a></>}</p>
    <p>O acesso pago exige assinatura válida e verificação online. Portal em preparação. Voltar do site não ativa o plano.</p>
    <div class="acoes">{destino&&<a rel="noopener noreferrer" target="_blank" href={destino.href}>Conhecer planos em {destino.host} (nova aba)</a>}
    <button disabled={direito==='Verificando…'} onClick={async()=>{
      if(!perfil)return informar('Entre com Google para verificar.')
      if(!produto.gestor.habilitado)return informar('Direito não confirmado. Tente novamente mais tarde.')
      const c=consulta.current=new AbortController()
      informar('Verificando…')
      try{
        const {direitos,explicar}=await import('../integracoes/direitos')
        const v=await direitos.consultar(perfil,atual,c.signal)
        if(!c.signal.aborted&&perfil===atual())informar(v.vigente()?explicar(v.confirmado):'Direito não confirmado.')
      }catch{if(!c.signal.aborted&&perfil===atual())informar('Direito não confirmado. Tente novamente ou escolha o gratuito disponível.')}
    }}>Verificar assinatura</button></div><p role="status">{direito}</p></section>
}
/** Preferência explícita por origem, removível e independente da conta. */
function Tema(){
  const [tema,definir]=useState(document.documentElement.dataset.tema)
  const [msg,avisar]=useState('')
  function aplicar(valor:string,lembrar:boolean){
    document.documentElement.dataset.tema=valor;definir(valor)
    try{
      if(lembrar)localStorage.setItem('livra-tema',valor)
      else localStorage.removeItem('livra-tema')
      avisar(lembrar?'Tema salvo neste navegador.':'Preferência apagada.')
    }catch{avisar('Armazenamento indisponível. A mudança vale nesta aba.')}
  }
  useEffect(()=>{
    const botao=document.getElementById('tema-rapido')!
    const proximo=tema==='claro'?'escuro':'claro'
    botao.setAttribute('aria-label','Ativar tema '+proximo)
    botao.onclick=()=>aplicar(proximo,true)
    return ()=>{botao.onclick=null}
  },[tema])
  return <section id="ajustes" ><h2>Preferências</h2>{acessoWeb.conta&&<p><a href="#meus-planos">Consultar ou apagar premissas e rever a autorização de armazenamento</a></p>}
    <p>Tema {tema}. Escolher um tema salva a preferência neste navegador. Remover restaura o tema claro.</p>
    <div class="acoes">{['claro','escuro'].map(v=><button aria-pressed={tema===v} onClick={()=>aplicar(v,true)}>Usar tema {v}</button>)}
    <button onClick={()=>{const novo=tema==='claro'?'escuro':'claro';document.documentElement.dataset.tema=novo;definir(novo);avisar('Tema alterado apenas nesta visita.')}}>Alternar só nesta visita</button>
    <button onClick={()=>aplicar('claro',false)}>Remover preferência</button></div><p role="status">{msg}</p></section>
}
/** Nenhum login implícito na abertura. Sessão privada não sobrevive à troca de titular. */
function App(){
  const [conta,vincular]=useState<ReturnType<typeof conectar>>()
  const [perfil,identificar]=useState<Perfil|null>(null),atual=useRef<Perfil|null>(null)
  const [aviso,mensagem]=useState(''),[ocupado,esperar]=useState(false)
  const [Ajuda,carregar]=useState<typeof Guia>()
  const [guia,mostrarGuia]=useState('')
  const [destinoModelo,exibir]=useState<{id:string}>()
  const origem=useRef('inicio')
  const [atalho,perguntar]=useState<{modo:number}>()
  const [Painel,abrir]=useState<typeof Simulador>()
  const [Social,divulgar]=useState<ComponentType>()
  const [erro,informar]=useState('')
  const [falhaSocial,falhar]=useState('')
  const [abrindoSocial,aguardarSocial]=useState(false)
  const [carregando,preparar]=useState(false)
  const simulador=useRef<Promise<typeof import('./simulador')>>()
  const [guiaFalhou,falhaGuia]=useState(false)
  const retorno=useRef<HTMLElement|null>(null)
  function fecharGuia(){
    mostrarGuia('');falhaGuia(false)
    history.replaceState(null,'','#'+origem.current)
    requestAnimationFrame(()=>retorno.current?.focus({preventScroll:true}))
  }
  async function iniciar(){
    if(simulador.current)return
    preparar(true);informar('')
    try{
      simulador.current=import('./simulador')
      const m=await simulador.current
      abrir(()=>m.Simulador)
    }
    catch{simulador.current=undefined;informar('Não foi possível abrir os campos. Verifique a conexão e tente de novo.')}
    finally{preparar(false)}
  }
  useEffect(()=>{
    const ir=()=>{
      const id=location.hash.slice(1)||'inicio'
      if(id==='mais'||id==='menu'){mostrarGuia('');abrirMenu();return}
      document.querySelector<HTMLDialogElement>('#mais[open]')?.close()
      if(id==='custos'||id==='historico'){location.replace('#sobre');return}
      falhaGuia(false)
      const n=['xmf','nmo','pm','xai','pa','na','nma','full'].indexOf(id)
      const destino=n>=0?'calcular':id
      if(n>=0)perguntar({modo:n})
      if(!paginas.includes(destino)&&!operacoes.includes(destino)){
        if(!document.querySelector('.guia[open]')&&document.activeElement instanceof HTMLElement)
          retorno.current=document.activeElement
        mostrarGuia(id)
        void import('./guia').then(m=>carregar(()=>m.Guia)).catch(()=>{
          if(location.hash==='#'+id)falhaGuia(true)
        })
        return
      }
      destacar(destino)
      mostrarGuia('');origem.current=id
      exibir(operacoes.includes(destino)?{id:destino}:undefined)
      if(destino==='calcular'||operacoes.includes(destino))void iniciar()
      requestAnimationFrame(()=>{
        if((location.hash.slice(1)||'inicio')!==id)return
        if(operacoes.includes(destino)){
          if(!document.getElementById('editar'))revelar(document.querySelector<HTMLElement>('#calcular h2')!)
          return
        }
        const elemento=document.getElementById(destino)
        if(!elemento||!location.hash&&id==='inicio')return
        if(elemento instanceof HTMLDetailsElement)elemento.open=true
        const titulo=elemento.querySelector<HTMLElement>('h1,h2,h3,summary')??elemento
        if(titulo.tagName!=='SUMMARY')titulo.tabIndex=-1
        titulo.focus({preventScroll:true})
        elemento.scrollIntoView()
      })
    }
    function repetir(e:MouseEvent){
      const link=e.target instanceof Element?e.target.closest('a'):null
      if(!link||!link.hash||link.href!==location.href||e.defaultPrevented||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return
      e.preventDefault()
      ir()
    }
    ir();addEventListener('hashchange',ir)
    document.addEventListener('click',repetir)
    return ()=>{removeEventListener('hashchange',ir);document.removeEventListener('click',repetir)}
  },[])
  /** Remove apenas registros do titular corrente, sem agir no portal externo. */
  async function limpar(){
    if(!perfil||!confirm('Apagar os registros locais desta conta? A conta e a assinatura continuam ativas.'))return
    const {abrirBanco,tabela}=await import('../integracoes/banco')
    try{
      const db=await abrirBanco()
      try{
        const {chaveDecisao}=await import('../integracoes/planos-locais')
        localStorage.removeItem(await chaveDecisao(perfil.uid))
        await tabela(db,'planos')(perfil.uid,()=>[undefined,true])
        await tabela(db,'cotas')(perfil.uid,()=>[undefined,true])
        if(atual.current===perfil){atual.current=null;identificar(null);await conta?.sair()}
        mensagem('Dados locais apagados. Entre novamente para continuar.')
      }finally{db.close()}
    }catch{mensagem('Não foi possível concluir a limpeza e a saída.')}
  }
  async function contaAcao(acao:'entrar'|'sair'|'excluir'){
    if(ocupado)return
    esperar(true);mensagem('')
    try{
      if(!import.meta.env.LIVRA_CONTA||!configurado){mensagem('Login Google indisponível. Confira as opções de acesso.');return}
      if(!conta){
        const m=import.meta.env.LIVRA_CONTA?await import('../integracoes/firebase'):null
        if(!m)return
        const c=m.conectar(config,(p,msg='')=>{atual.current=p;identificar(p);mensagem(msg)})
        vincular(c)
        return
      }
      if(acao==='excluir'&&!confirm('Excluir a conta Firebase após confirmar a identidade? Isso não cancela uma assinatura.'))return
      await conta[acao]()
    }catch{mensagem('Não foi possível confirmar a conta. Confira a conexão e tente novamente.')}
    finally{esperar(false)}
  }
  return <>
    {Ajuda&&guia&&<Ajuda rota={guia} base={baseExemplo} fechar={fecharGuia}/>}
    {!Ajuda&&guia&&<div class="aviso-guia" role="status">{guiaFalhou?<><span>Não foi possível carregar a ajuda. Confira a conexão.</span>
      <a href={'#'+guia}>Tentar novamente</a> <button onClick={fecharGuia}>Fechar</button></>:'Abrindo orientação…'}</div>}
    <section id="calcular"><small>DO SONHO AO PLANO</small><h2 tabindex={-1}>O que quer descobrir?</h2>
    <p><a href="#mapa">Ver perguntas por objetivo</a></p>
    {Painel?<Painel navegacao={destinoModelo} atalho={atalho} perfil={perfil} atual={()=>atual.current}/>:<button class="botao" disabled={carregando} onClick={iniciar}>{carregando?'Abrindo simulador…':erro?'Tentar novamente':'Escolher uma pergunta'}</button>}
    <p role="status">{erro}</p></section>
    {!acessoWeb.conta?<section id="conta"><h2>Meus planos</h2>
      <p>Após o cálculo, dê um nome ao plano e escolha “Guardar nesta aba”. Você pode guardar até dez planos. Recarregar ou fechar a aba apaga a lista. Para continuar em outra visita, exporte as premissas e importe o arquivo quando voltar.</p>
      <div class="acoes"><a href="#meus-planos">Ver planos desta aba</a><a href="#opcoes">Importar premissas</a></div></section>:
    <section id="conta"><h2>Conta</h2>
    {perfil?<><p>{perfil.foto?<img class="avatar" src={perfil.foto} referrerPolicy="no-referrer" width="40" alt=""/>:<span class="iniciais" aria-hidden="true">{perfil.nome.trim().split(/\s+/).slice(0,2).map(n=>n.charAt(0).toUpperCase()).join('')}</span>} {perfil.nome} {perfil.offline&&' · Sem revalidação online'}</p>
      <div class="acoes"><button disabled={ocupado} onClick={()=>contaAcao('sair')}>Sair</button>
      <button disabled={ocupado} onClick={limpar}>Limpar dados locais e sair</button>
      <button disabled={ocupado} onClick={()=>contaAcao('excluir')}>Excluir conta Firebase</button></div>
      <p><a href="#desvincular">Gerenciar conexão Google</a> · <a href="#exclusao">Entender a exclusão</a></p>
      <p>Sair ou excluir esta conta não cancela assinaturas. A desvinculação do acesso Google é feita na sua conta Google.</p></>:
      <><p>{acessoWeb.aberto?'A entrada é opcional e serve para consultar benefícios.':'Use o Google para calcular.'} No primeiro acesso o Firebase cria a conta. A gravação neste aparelho é opcional.</p>
      <button disabled={ocupado} onClick={()=>contaAcao('entrar')}>{ocupado?'Aguarde…':conta?'Entrar com Google':'Preparar acesso Google'}</button></>}
      <p role="status">{aviso}</p><a href="#calcular">Voltar ao plano</a></section>}
    <Planos key={perfil?.uid} perfil={perfil} atual={()=>atual.current}/>
    {produto.compartilhar&&<section id="divulgar"><h2>Compartilhar o Livra.me</h2>
      {Social?<Social/>:<button disabled={abrindoSocial} onClick={async()=>{
        aguardarSocial(true);falhar('Carregando opções…')
        try{const m=await import('./compartilhar');divulgar(()=>m.Compartilhar);falhar('')}
        catch{falhar('Não foi possível abrir as redes. Confira a conexão e tente novamente.')}
        finally{aguardarSocial(false)}
      }}>Escolher rede social</button>}<p role="status">{falhaSocial}</p></section>}
    <Tema/>
  </>
}
if(!acessoWeb.assinatura)document.getElementById('nav-planos')!.textContent='Comparar'
if(!produto.compartilhar)document.querySelector('#mais a[href="#divulgar"]')?.remove()
document.getElementById('nav-conta')!.textContent=acessoWeb.conta?'Conta':'Salvos'
document.getElementById('dados-da-conta')!.textContent=acessoWeb.conta?
  'O login Google usa Firebase e cria a conta no primeiro acesso. Premissas salvas por escolha ficam até 30 dias no navegador, com expurgo na consulta. A franquia, quando ativa, registra horários e identificadores por até 24 horas de uso.':
  'Fechar ou recarregar a aba apaga os planos. A preferência de tema só é salva por escolha explícita.'
render(<App/>,document.getElementById('app')!)

/** Exemplo público independente do rascunho e da autorização para simular. */
function Referencia(){
  const [r,mostrar]=useState<{valor:number;centavos:number;mes:number;inicial:string;final:string;instante:string}>()
  const [falha,avisar]=useState(false),[carregando,esperar]=useState(false)
  const proxima=useRef(0)
  async function conferir(){
    const agora=Date.now()
    if(agora<Date.parse('2027-02-01T03:00:00Z')||agora<proxima.current)return
    esperar(true)
    proxima.current=agora+3600000
    try{
      const {pacote}=await import('../integracoes/boletim')
      const valor=(await pacote()).r
      if(!valor||Date.now()-Date.parse(valor.instante)>=30*86400000)throw Error()
      baseExemplo=valor.valor;mostrar(valor);avisar(false)
      const atual=mesCivil()
      const virada=Date.UTC(Math.floor(atual/100),atual%100,1,3)
      proxima.current=Math.min(virada,agora+86400000)
    }catch{avisar(true)}finally{esperar(false)}
  }
  useEffect(()=>{
    const abrir=()=>{if(!document.hidden)void conferir()}
    abrir()
    const timer=setInterval(abrir,60000)
    document.addEventListener('visibilitychange',abrir)
    return ()=>{clearInterval(timer);document.removeEventListener('visibilitychange',abrir)}
  },[])
  const moeda=(v:number)=>v.toLocaleString('pt-BR',{style:'currency',currency:'BRL',roundingMode:'ceil'})
  const base=r?.valor??3000
  useEffect(()=>{
    const mes=String(r?.mes??202612)
    render(<><small>A MESMA VIDA, EM DOIS MOMENTOS</small>
      <div><span>Base · {mes.slice(4)}/{mes.slice(0,4)}<b>{moeda(base)}</b></span><span>Em 20 anos<b>{moeda(base*1.05**20)}</b></span></div>
      Exemplo com inflação de 5% ao ano. <a href="#base-renda">Ver referência</a></>,document.getElementById('amostra')!)
  },[r])
  return <><p>Imagine viver com <b>{moeda(base)}</b> por mês. Quanto terá de sair da reserva daqui a vinte anos para pagar as mesmas contas?</p>
  <p>Exemplo para quem tem 40 anos e começa a usar a reserva após 20 anos. Com inflação hipotética de 5% ao ano, o mesmo orçamento teria estes valores até os 105 anos.</p>
  <table><caption>Renda mensal · base {r?.mes??202612}</caption><thead><tr><th>Idade</th><th>Saque</th><th>Poder de compra na base</th></tr></thead>
  <tbody>{[241,480,780].map(n=><tr><th>{40+Math.floor(n/12)} anos{n%12?' e 1 mês':''}</th><td>{moeda(base*Math.pow(1.05,n/12))}</td><td>{moeda(base)}</td></tr>)}</tbody></table>
  <p>O valor do saque acompanha os preços desde o primeiro depósito. A duração é ilustrativa e depende do saldo e do rendimento.</p>
  <div class="links"><a href="#pa">Ajustar minha renda</a><a href="#nma">Rever a idade de aposentadoria</a></div>
  <details id="base-renda"><summary>De onde vem esse exemplo?</summary><p>Base de R$ 3.000 em dezembro de 2026. IPCA Brasil · IBGE 1737/2266. A primeira atualização depende de janeiro de 2027.</p>
  {r&&<p>Última competência conferida {r.mes}. Índices {Number(r.inicial).toLocaleString('pt-BR',{maximumFractionDigits:2})} e {Number(r.final).toLocaleString('pt-BR',{maximumFractionDigits:2})}. Equivalente econômico {moeda(r.centavos/100)}. Diferença comercial {moeda(r.valor-r.centavos/100)}. Consulta {r.instante}.</p>}
  {carregando&&<p>Conferindo o IPCA no boletim semanal…</p>}
  {falha&&<><p>Atualização indisponível. Referência histórica.</p>Nova tentativa automática.</>}</details></>
}
render(<Referencia/>,document.getElementById('renda-exemplo')!)
