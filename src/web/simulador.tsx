/*! Livra.me · JeanCarloEM.com · https://github.com/livra-me/core · Proprietário · RCF.md FT-005 */
import {useEffect,useRef,useState} from 'preact/hooks'
import {independentes,type Campo,type Relacao} from '../core/ts/contrato'
import {ler,prazo,taxa} from '../core/ts/validar'
import {acesso,type Perfil,type Cota} from '../integracoes/acesso'
import {abrirBanco,tabela} from '../integracoes/banco'
import type {Pedido,Resposta} from '../core/ts/projecao'
import produto from '../../config/produto.json'
import css from './simulador.module.scss'

const perguntas:[string,Relacao,Campo][]=[
 ['Quanto vou acumular?','patrimonio','mf'],['Quando alcanço minha meta?','patrimonio','nm'],
 ['Quanto guardar por mês?','patrimonio','pm'],['Quanto preciso ter ao me aposentar?','retirada','mi'],
 ['Quanto posso retirar por mês?','renda','pa'],['Por quanto tempo posso retirar?','renda','na'],
 ['Quando posso me aposentar?','renda','nm'],['Simulação livre','renda','pm']]
export const nomes={mi:'Capital inicial',pm:'Depósito mensal inicial',nm:'Prazo de acumulação',i:'Rendimento mensal',
 cm:'Aumento anual do depósito',pa:'Renda mensal de hoje',na:'Duração da renda',ca:'Aumento real anual da renda',
 mf:'Patrimônio desejado',ir:'Imposto simplificado'}
const dicas={mi:'Reserva no início do plano.',pm:'Primeiro depósito, no fim do mês.',nm:'Um ano corresponde a 12 meses.',
 i:'Taxa efetiva por mês. Digite 1 para 1%.',cm:'Primeiro aumento no mês 13.',pa:'Poder de compra desejado por mês, em dinheiro de hoje.',
 na:'Escolha o prazo com margem para viver mais.',ca:'Use zero para manter a renda real constante.',mf:'Na retirada isolada, saldo bruto a preservar ao fim.',ir:'Hipótese sobre a meta ou renda integral. Não é regra tributária.'}
const unidade=(k:Campo)=>prazo(k)?'meses':taxa(k)?'%':'R$'
const brl=(n:number)=>n.toLocaleString('pt-BR',{style:'currency',currency:'BRL',roundingMode:'halfEven'})
const exibir=(k:Campo,v:number)=>prazo(k)?v+' meses':taxa(k)?(v*100).toLocaleString('pt-BR',{maximumFractionDigits:10})+'%':brl(v)
/** Entrada em percentual digitado, contrato em fração sem arredondar dados inválidos. */
export function normalizar(k:Campo,texto:string){
  const s=texto.trim().replace(',','.')
  if(!/^-?(0|[1-9]\d*)(\.\d+)?$/.test(s)||(prazo(k)&&s.includes('.'))||
    (taxa(k)&&(s.split('.')[1]?.length??0)>10))throw Error('Confira '+nomes[k]+'.')
  const valor=prazo(k)?Number(s):taxa(k)?(Number(s)/100).toFixed(12):s
  try{ler(k,valor,1440)}catch{throw Error('Fora da faixa ou precisão permitida em '+nomes[k]+'.')}
  return valor
}
/** Resultado e comparação pertencem à mesma revisão de formulário. */
type Lote={resultado:Resposta;comparacao?:Resposta}
/** Encerrar o worker cancela inclusive buscas síncronas longas. */
function executar(entrada:Pedido,sinal:AbortSignal,comparar?:string){
  return new Promise<Lote>((resolve,reject)=>{
    const w=new Worker(new URL('./calculo.worker.ts',import.meta.url),{type:'module'})
    function sair(){w.terminate();sinal.removeEventListener('abort',cancelar)}
    function cancelar(){sair();reject(Error('Cálculo interrompido.'))}
    sinal.addEventListener('abort',cancelar,{once:true})
    w.onerror=cancelar
    w.onmessage=({data})=>{sair();resolve(data)}
    w.postMessage({entrada,comparar})
  })
}
const motivos={invalido:'Confira as entradas.',inconclusivo:'O cálculo atingiu o limite de precisão ou execução.',
 nenhum:'Não há solução na grade pedida.',multiplo:'Há mais de uma resposta.',indeterminado:'Os dados não determinam uma resposta única.',
 cancelado:'Cálculo interrompido.',unico:''}
/** Mesmo instantâneo usado na comparação, gráfico, extrato e download. */
function Saida({r}:{r:Resposta}){
  const [aviso,dizer]=useState(''),[tipo,mudar]=useState<'anual'|'mensal'>('anual')
  const [ocupado,bloquear]=useState(false)
  const k=r.alvo!,serie=r.serie??[],fim=serie.at(-1),pico=Math.max(1,...serie.flatMap(l=>[l.saldo,l.real]))
  const nm=Number(r.entrada.dados.nm??(k==='nm'?r.valor:0))
  const saques=serie.slice(nm+1)
  const desvios=saques.filter(l=>Math.abs(l.publicadoReal-l.parcelaReal)>=.005)
  const prova=r.pontos.find(p=>p.valor===r.valor)
  const [medida,selecionar]=useState<'saldo'|'fluxo'|'juros'|'precos'>('saldo')
  const dados=serie.map(l=>medida==='precos'?(l.fator-1)*100:medida==='fluxo'?l.mov/100:medida==='juros'?l.juro/100:l.fim/100)
  const teto=medida==='saldo'?pico:Math.max(0,...dados)
  const piso=Math.min(0,...dados)
  const y=(n:number)=>190-180*(n-piso)/(teto-piso||1)
  const medidaFmt=(v:number)=>medida==='precos'?v.toLocaleString('pt-BR',{maximumFractionDigits:3})+'%':brl(v)
  const [gostou,curtir]=useState(false),[nota,avaliar]=useState(0)
  const controlador=useRef(new AbortController())
  useEffect(()=>()=>controlador.current.abort(),[])
  async function baixar(){
    bloquear(true);dizer('Preparando extrato…')
    try{
      const modulo=await import('./relatorio')
      if(controlador.current.signal.aborted)return
      modulo.baixar(r,tipo)
      dizer('Relatório preparado para salvar ou imprimir em A4.')
    }catch{dizer('Não foi possível gerar o PDF. Confira os valores ou tente o outro formato.')}
    finally{bloquear(false)}
  }
  return <div class={css.saida}>
    {r.estado!=='unico'?<p role="alert">{motivos[r.estado]} ({r.codigo}) {r.candidatos?.slice(0,5).map(v=>exibir(k,v)).join(' · ')}</p>:
    fim&&<><h3>{k==='mf'?'Patrimônio ao final':nomes[k]}</h3><strong>{exibir(k,r.valor!)}</strong>
    <p>Saldo bruto de {brl(fim.fim/100)} no mês {fim.mes}. Em poder de compra de {r.entrada.data}, equivale a {brl(fim.real)}.</p>
    <p>Hipóteses mensais informadas · retorno {exibir('i',Number(r.entrada.dados.i??r.valor))} · inflação {exibir('i',+r.entrada.inflacaoMensal)}. {r.entrada.liquido?'Meta ou renda líquida. Extrato bruto.':'Valores brutos.'}</p>
    {r.entrada.relacao==='patrimonio'&&prova&&prova.meta>0&&k!=='mf'&&<p>Cobertura projetada {(100*prova.saldo/prova.meta).toLocaleString('pt-BR',{maximumFractionDigits:2})}%. Custo previsto {brl(prova.meta)}. Diferença {brl(prova.saldo-prova.meta)}. Confira o preço efetivo antes da compra.</p>}
    {!!saques.length&&<p>Primeira retirada bruta {brl(-saques[0]!.mov/100)}. Última {brl(-fim.mov/100)}. Em dinheiro de hoje, a primeira e a última representam {brl(saques[0]!.publicadoReal)} e {brl(fim.publicadoReal)}.</p>}
    {!!desvios.length&&<p role="alert">O arredondamento das retiradas muda o poder de compra em {desvios.length} meses. Compare a renda planejada com a publicada no extrato.</p>}
    {serie.length>1&&<>
    <label>Ver evolução<select value={medida} onChange={e=>selecionar(e.currentTarget.value as typeof medida)}>
      <option value="saldo">Patrimônio</option><option value="fluxo">Depósitos e retiradas</option>
      <option value="juros">Rendimentos</option><option value="precos">Inflação acumulada</option></select></label>
    <figure><svg viewBox="0 0 600 200" role="img" aria-label="Evolução mensal detalhada na tabela">
      <line x1="8" x2="592" y1={y(0)} y2={y(0)} stroke="currentColor" opacity=".45"/>
      <polyline fill="none" stroke="currentColor" strokeWidth="3" class={css.saldo}
        points={dados.map((v,j)=>[8+584*j/fim.mes,y(v)].join(',')).join(' ')}/>
      {medida==='saldo'&&<polyline fill="none" stroke="currentColor" strokeWidth="3" class={css.real}
        strokeDasharray="7 5" points={serie.map(l=>[8+584*l.mes/fim.mes,y(l.real)].join(',')).join(' ')}/>}</svg>
      <figcaption>{medida==='saldo'?'Linha contínua · saldo nominal. Tracejada · poder de compra. ':''}Meses 0 a {fim.mes}. Escala de {medidaFmt(piso)} a {medidaFmt(teto)}.</figcaption></figure>
    <details><summary>Conferir extrato mensal em reais</summary><div class="table" tabindex={0}><table><thead><tr>{['Mês','Anterior','Fluxo','Juros','Ajuste','Saldo','Real','Inflação','Retirada planejada¹','Publicada¹'].map(c=><th>{c}</th>)}</tr></thead>
      <tbody>{serie.map(l=><tr><td>{l.mes}</td>{[l.inicio,l.mov,l.juro,l.ajuste,l.fim].map(v=><td>{brl(v/100)}</td>)}<td>{brl(l.real)}</td><td>{exibir('i',l.fator-1)}</td>
        <td>{l.mes>nm?brl(l.parcelaReal):'—'}</td><td>{l.mes>nm?brl(l.publicadoReal):'—'}</td></tr>)}</tbody></table></div>
      <p>Ajuste concilia centavos arredondados. A inflação já integra as parcelas corrigidas. ¹ Em dinheiro de hoje.</p></details>
    <label>Extrato do relatório<select value={tipo} disabled={ocupado} onChange={e=>mudar(e.currentTarget.value as typeof tipo)}>
      <option value="anual">Anual sintético</option><option value="mensal">Mensal detalhado</option></select></label>
    <div class="acoes"><button onClick={baixar} disabled={ocupado}>Baixar PDF A4</button></div><p role="status">{aviso}</p></>}</>}
    {r.estado==='unico'&&<details><summary>Esse resultado foi útil?</summary><p>Avaliação opcional só nesta tela. Não altera o acesso.</p>
      <button aria-pressed={gostou} onClick={()=>curtir(!gostou)}>{gostou?'Remover curtida':'Curtir'}</button>
      <label>Nota pessoal<select value={nota} onChange={e=>avaliar(+e.currentTarget.value)}>{[0,1,2,3,4,5].map(n=><option value={n}>{n?'★'.repeat(n):'Sem nota'}</option>)}</select></label>
      {produto.compartilhar&&<a href="#divulgar">Compartilhar o Livra.me</a>}</details>}
    {r.pontos.length>0&&<details><summary>Como conferir a resposta?</summary>{r.pontos.map(p=><p>{exibir(k,p.valor)} · saldo {brl(p.saldo)} · meta {brl(p.meta)}{!p.viavel&&' · saldo negativo durante o plano'}</p>)}
    <small>{r.avaliacoes} avaliações · perfil {r.perfil}</small></details>}
  </div>
}
/** Preserva o rascunho no login. Saída privada só fica visível na sessão de origem. */
export function Simulador({perfil,atual}:{perfil:Perfil|null;atual:()=>Perfil|null}){
  const [modo,escolher]=useState(0),[relacao,ramo]=useState<Relacao>('patrimonio'),[alvo,trocar]=useState<Campo>('mf')
  const [dados,editar]=useState<Record<string,string>>({cm:'0',ca:'0',mi:'0'})
  const [aporte,reajustar]=useState(produto.aporte as Pedido['aporte']),[liquido,tributar]=useState(false)
  const [vincular,vinculo]=useState(false)
  const [operador,operar]=useState('padrao'),[status,avisar]=useState(''),[cota,informar]=useState('')
  const [ocupado,bloquear]=useState(false),[lote,mostrar]=useState<Lote>()
  const [servico,definir]=useState<ReturnType<typeof acesso>>()
  const pedido=useRef<AbortController>(),titular=useRef<Perfil|null>(null)
  function cancelar(){pedido.current?.abort();pedido.current=undefined;mostrar(undefined);avisar('');bloquear(false)}
  function situacao(c:Awaited<ReturnType<ReturnType<typeof acesso>['consultar']>>){
    informar(c.livre?'Bônus até '+new Date(c.ate).toLocaleString('pt-BR'):c.restam?'Disponíveis agora · '+c.restam:
      'Renovação gratuita em '+new Date(c.proximo).toLocaleString('pt-BR'))
  }
  useEffect(()=>{
    cancelar();definir(undefined);informar('')
    if(titular.current)editar({mi:'0',cm:'0',ca:'0'})
    titular.current=perfil
    if(!perfil||!produto.gratuito||perfil.offline)return
    let banco:IDBDatabase|undefined,ativo=true
    abrirBanco().then(async db=>{
      if(!ativo){db.close();return}
      banco=db
      const s=acesso(atual,tabela<Cota>(db,'cotas'))
      const c=await s.consultar()
      if(ativo){situacao(c);definir(s)}
    }).catch(()=>{if(ativo)informar('Franquia indisponível. Confira o relógio e o armazenamento.')})
    return ()=>{ativo=false;banco?.close();pedido.current?.abort()}
  },[perfil])
  const ligado=vincular&&relacao==='renda'&&modo!==5
  const campos=independentes(relacao,liquido,ligado).filter(k=>k!=='cm'||aporte==='proprio')
  const chave=campos.includes(alvo)?alvo:campos[0]!
  const padrao=taxa(chave)||chave==='mf'?'igual':['pa','na'].includes(chave)?'ultimo':'primeiro'
  const criterio=(operador==='padrao'||taxa(chave)?padrao:operador) as Pedido['criterio']
  const campo=(k:string,label:string,dica:string,opcional=false)=><label key={k}>{label}
    <input name={k} inputMode="decimal" value={dados[k]??''} required={!opcional} onInput={e=>{cancelar();editar({...dados,[k]:e.currentTarget.value})}}/>
    <small>{dica}</small></label>
  async function enviar(){
    if(!perfil||!servico||ocupado||perfil!==atual())return
    cancelar()
    const c=pedido.current=new AbortController()
    bloquear(true)
    try{
      const v:Pedido['dados']={}
      for(const k of campos)if(k!==chave)v[k]=normalizar(k,dados[k]??'')
      if(relacao!=='retirada'&&aporte!=='proprio')v.cm='0'
      const horizonte=ligado?Number(normalizar('nm',dados.horizonte??''))-Number(normalizar('nm',dados.idade??'')):undefined
      if(horizonte!==undefined&&horizonte<=0)throw Error('A idade final precisa superar a idade atual.')
      const entrada:Pedido={versao:2,perfil:'2.2',data:new Intl.DateTimeFormat('sv-SE',{timeZone:'America/Sao_Paulo'}).format(new Date()).slice(0,7),
        vincular:ligado,horizonteMeses:horizonte,alvo:chave,relacao,aporte,liquido,criterio,base:chave==='mf'?'futura':'hoje',serie:true,dados:v,inflacaoMensal:String(normalizar('i',dados.pi??''))}
      const comparar=dados.comparar&&chave!=='i'?String(normalizar('i',dados.comparar)):undefined
      let pacote:Lote|undefined
      const saida=await servico.calcular(async()=>{pacote=await executar(entrada,c.signal,comparar);return pacote.resultado},c.signal)
      if(!c.signal.aborted&&perfil===atual()){mostrar(pacote);situacao(saida.situacao)}
    }catch(e){if(!c.signal.aborted)avisar(e instanceof Error?e.message:'Erro ao calcular.')}
    finally{if(c===pedido.current)bloquear(false)}
  }
  return <><form class={css.painel} onSubmit={e=>{e.preventDefault();void enviar()}}>
    <fieldset disabled={ocupado}>
    <label>Seu objetivo<select value={modo} onChange={e=>{
      cancelar();const n=Number(e.currentTarget.value);escolher(n);ramo(perguntas[n]![1]);trocar(perguntas[n]![2]);operar('padrao')
    }}>{perguntas.map(([p],i)=><option value={i}>{p}</option>)}</select></label>
    {(modo===7||modo===2)&&<label>Fases<select value={relacao} onChange={e=>{
      cancelar();const r=e.currentTarget.value as Relacao;ramo(r);trocar(r==='retirada'?'mi':'pm');operar('padrao')
    }}><option value="patrimonio">Acumulação</option>{modo===7&&<option value="retirada">Só retiradas</option>}
    <option value="renda">Acumulação e retiradas</option></select></label>}
    <div class="grade"><label>Calcular<select value={chave} onChange={e=>{cancelar();trocar(e.currentTarget.value as Campo);operar('padrao')}}>
      {campos.map(k=><option value={k}>{nomes[k]}</option>)}</select></label>
    {relacao!=='retirada'&&<label>Reajuste dos depósitos<select value={aporte} onChange={e=>{cancelar();reajustar(e.currentTarget.value as typeof aporte)}}>
      <option value="anual">Inflação anual</option><option value="fixo">Valor fixo</option><option value="mensal">Inflação mensal</option><option value="proprio">Taxa anual própria</option></select></label>}</div>
    {relacao==='renda'&&modo!==5&&<label>Até quando planejar a renda?
      <select value={ligado?'idade':'prazo'} onChange={e=>{cancelar();vinculo(e.currentTarget.value==='idade')}}>
        <option value="prazo">Por um número de meses</option><option value="idade">Até uma idade escolhida</option>
      </select><small>A estimativa estatística de longevidade ainda não foi homologada.</small></label>}
    {ligado&&<div class="grade">{campo('idade','Idade atual (meses)','Multiplique os anos completos por 12 e some os meses restantes.')}{campo('horizonte','Idade final (meses)','Por exemplo, 1.200 meses para 100 anos. Máximo de 1.440.')}</div>}
    <p>{chave==='mf'?'Saldo nominal no vencimento.':'Valores de hoje.'} {relacao!=='patrimonio'&&'Saques corrigidos até cada mês. Informe uma duração manual, com margem para longevidade.'}</p>
    <div class="grade">{campos.filter(k=>k!==chave).map(k=>campo(k,nomes[k]+' ('+unidade(k)+')',dicas[k]))}
    {campo('pi','Inflação mensal (%)','Variação dos preços por mês. Use zero só se assumir preços constantes.')}</div>
    <details><summary>Avançado e comparação</summary>
      <label>Critério<select disabled={taxa(chave)} value={taxa(chave)?'igual':operador} onChange={e=>{cancelar();operar(e.currentTarget.value)}}>
        <option value="padrao">Padrão · {padrao==='ultimo'?'maior financiável':padrao==='primeiro'?'mínimo suficiente':'exato'}</option>
        <option value="igual">Exatamente</option><option value="primeiro">Menor valor que cobre a meta</option><option value="ultimo">Maior valor que cobre a meta</option></select></label>
      <label>Base da meta ou renda<select value={liquido?'liquido':'bruto'} onChange={e=>{cancelar();tributar(e.currentTarget.value==='liquido')}}>
        <option value="bruto">Bruta</option><option value="liquido">Líquida com imposto simplificado</option></select></label>
      {chave==='i'&&<p>Para comparar dois rendimentos, escolha outro valor a calcular.</p>}
      {chave!=='i'&&campo('comparar','Outro retorno mensal (%)','Opcional. Compare a mesma meta com outro rendimento.',true)}
      <p>Taxas manuais. Poupança, Selic, CDI e ações aguardam homologação das séries.</p></details>
    </fieldset>
    {!perfil?<a class="botao" href="#conta">Entrar para calcular</a>:<><p role="status">{perfil.offline?'Reconecte para revalidar a sessão.':!produto.gratuito?'Franquia desativada.':cota}</p>
    <button type="submit" disabled={!servico||ocupado}>{ocupado?'Calculando…':'Calcular meu plano'}</button></>}
    {ocupado&&<button type="button" onClick={cancelar}>Cancelar</button>}
    {status&&<p role="alert">{status}</p>}</form>
    {perfil===titular.current&&perfil&&lote&&<div aria-live="polite"><Saida r={lote.resultado}/>
      {lote.comparacao&&<><h3>Comparação</h3><Saida r={lote.comparacao}/></>}</div>}</>
}
