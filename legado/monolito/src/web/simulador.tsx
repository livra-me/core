/*! Livra.me · JeanCarloEM.com · https://github.com/livra-me/core · Proprietário · RCF.md FT-005 */
import type {Contexto} from './comparar'
import type {Comparacao} from './comparacao'
import {fechar} from '../core/ts/fechamento'
import {useEffect,useRef,useState,useMemo} from 'preact/hooks'
import {independentes,type Campo,type Relacao} from '../core/ts/contrato'
import {trajetoria,type Modo} from '../integracoes/trajetoria'
import {ler,prazo,taxa,duracao} from '../core/ts/validar'
import {acessoWeb,viaBasica} from '../integracoes/politica'
import {acesso,type Perfil,type Cota} from '../integracoes/acesso'
import {abrirBanco,tabela} from '../integracoes/banco'
import type {Pedido,Resposta} from '../core/ts/projecao'
import produto from '../../config/produto.json'
import {revelar} from './menu'
import {Serie,inicio,useSeries} from './serie'
import css from './simulador.module.scss'

const perguntas:[string,Relacao,Campo][]=[
 ['Quanto vou acumular?','patrimonio','mf'],['Quando alcanço minha meta?','patrimonio','nm'],
 ['Quanto guardar por mês?','patrimonio','pm'],['Quanto preciso ter ao me aposentar?','retirada','mi'],
 ['Quanto posso retirar por mês?','renda','pa'],['Por quanto tempo posso retirar?','renda','na'],
 ['Quando posso me aposentar?','renda','nm'],['Simulação livre','renda','pm']]
export const nomes={pi:'Inflação mensal',mi:'Capital inicial',pm:'Depósito mensal inicial',nm:'Prazo de acumulação',i:'Rendimento mensal',
 cm:'Aumento anual do depósito',pa:'Renda mensal de hoje',na:'Duração da renda',ca:'Aumento real anual da renda',
 mf:'Patrimônio desejado',ir:'Imposto simplificado'}
const dicas={pi:'Variação mensal dos preços.',mi:'Quanto você já tem guardado. Se vai começar do zero, informe 0.',pm:'Primeiro depósito no fim do mês. Para R$ 1.500,50, digite 1500,50.',nm:'Um ano corresponde a 12 meses.',
 i:'Taxa efetiva por mês. Digite 1 para 1%.',cm:'Primeiro aumento no mês 13. Digite 5 para reajustar em 5% ao ano.',pa:'Poder de compra desejado por mês, em dinheiro de hoje.',
 na:'Escolha o prazo com margem para viver mais.',ca:'Use zero para manter a renda real constante.',mf:'Preço da meta na data escolhida. Para simular só retiradas, informe o saldo bruto que deseja preservar ao final.',ir:'Hipótese sobre a meta ou renda integral. Não é regra tributária.'}
const unidade=(k:Campo)=>prazo(k)?'meses':taxa(k)?'%':'R$'
import {percentual} from './formato'
const brl=(n:number,custo=false)=>n.toLocaleString('pt-BR',{style:'currency',currency:'BRL',roundingMode:custo?'ceil':'floor'})
const exibir=(k:Campo,v:number,necessario=false)=>prazo(k)?v+' meses':taxa(k)?percentual(v,necessario||['pi','cm','ir','ca'].includes(k)):brl(v)
/** Entrada em percentual digitado, contrato em fração sem arredondar dados inválidos. */
export function normalizar(k:Campo,texto:string){
  const s=texto.trim().replace(',','.')
  if(!/^-?(0|[1-9]\d*)(\.\d+)?$/.test(s)||(prazo(k)&&s.includes('.'))||
    (taxa(k)&&(s.split('.')[1]?.length??0)>10))throw Error(prazo(k)?'Use um número inteiro, como 12.':taxa(k)?'Digite só o percentual, como 0,5 para 0,5%.':'Digite o valor sem R$ nem separador de milhar, como 1250,50.')
  const valor=prazo(k)?Number(s):taxa(k)?(Number(s)/100).toFixed(12):s
  try{ler(k,valor,1440)}catch{throw Error('Fora da faixa ou precisão permitida em '+nomes[k]+'.')}
  return valor
}
/** Resultado e comparação pertencem à mesma revisão de formulário. */
let revisaoResultado=0
type Lote={contexto?:Contexto;ordem?:number;resultado:Resposta;comparacao?:Resposta;adversa?:Resposta;recente?:Resposta}
/** Encerrar o worker cancela inclusive buscas síncronas longas. */
function executar(entrada:Pedido,sinal:AbortSignal,anual:{i:boolean;pi:boolean},opcoes:{comparar?:string;adversa?:string;recente?:string;direto?:boolean}={}){
  return new Promise<Lote>((resolve,reject)=>{
    if(sinal.aborted)return reject(Error('Cancelado.'))
    const w=new Worker(new URL('./calculo.worker.ts',import.meta.url),{type:'module'})
    function sair(){w.terminate();sinal.removeEventListener('abort',cancelar)}
    function cancelar(){sair();reject(Error('Cálculo interrompido.'))}
    sinal.addEventListener('abort',cancelar,{once:true})
    w.onerror=cancelar
    w.onmessage=({data})=>{sair();if(data.erro)reject(Error(data.erro));else resolve(data)}
    w.postMessage({entrada,anual,...opcoes})
  })
}
const motivos={invalido:'Confira as entradas.',inconclusivo:'O cálculo atingiu o limite de precisão ou execução.',
 nenhum:'Não há solução na grade pedida.',multiplo:'Há mais de uma resposta.',indeterminado:'Os dados não determinam uma resposta única.',
 cancelado:'Cálculo interrompido.',unico:''}
const explicacoes:Record<string,string>={
  duracao:'A soma das fases precisa caber no horizonte e permitir os saques previstos.',
  deficit:'A reserva se esgota. Veja em qual mês acontece o primeiro déficit.',
  conflito:'Confira se o campo a descobrir combina com o prazo, a modalidade e a correção escolhidos.',
  serie:'Revise a quantidade de taxas mensais e a duração do plano.',
  precisao:'Não foi possível representar o resultado em centavos com segurança.',
  limite:'A busca chegou ao limite antes de demonstrar uma resposta.',
  grade:'Confira os vizinhos e tente outro critério ou outro prazo.',
  identidade:'A variável escolhida não altera a resposta neste cenário.',
  prazos:'Existem prazos diferentes que satisfazem a mesma condição.',
  'fora-da-faixa':'A resposta não está no intervalo permitido.',
  'imposto-duplicado':'Escolha apenas uma forma de descontar o imposto.',
  longevidade:'Falta uma estimativa de sobrevida validada. Selecione prazo manual.'
}
type Revisao={rever?:(modo:number,data:string,preco:string,saldo:string)=>void}
function Conferencia({rever,meta,momento}:{meta?:number;momento:string}&Revisao){
  const [observado,comparar]=useState<{custo:number;disponivel:number}>()
  const hoje=new Intl.DateTimeFormat('sv-SE',{timeZone:'America/Sao_Paulo'}).format(new Date())
  const [falta,pendente]=useState(false)
  const [preco,mudar]=useState(''),[saldo,definir]=useState(''),[data,datar]=useState('')
  const [aviso,avisar]=useState('')
  return <details><summary>Minha reserva já paga o preço real?</summary>
    <p>Compare o mesmo bem, na mesma quantidade e condições, incluindo taxas. Informe quanto pode gastar na data da cotação. O IPCA geral pode divergir desse preço.</p>
    <div class="grade"><label>Data da consulta<input type="date" value={data} max={hoje} onInput={e=>{datar(e.currentTarget.value);pendente(false);comparar(undefined);avisar('')}}/></label>
      <label>Preço observado (R$)<input inputMode="decimal" value={preco} onInput={e=>{mudar(e.currentTarget.value);pendente(false);comparar(undefined);avisar('')}}/></label>
      <label>Saldo disponível (R$)<input inputMode="decimal" value={saldo} onInput={e=>{definir(e.currentTarget.value);pendente(false);comparar(undefined);avisar('')}}/></label></div>
    <button onClick={()=>{
      try{
        if(!data||data>hoje)throw Error()
        const custo=Math.round(Number(normalizar('mf',preco))*100),disponivel=Math.round(Number(normalizar('mi',saldo))*100)

        comparar({custo,disponivel});pendente(disponivel<custo)
        avisar((custo?'Cobertura de '+exibir('i',disponivel/custo)+'. ':'')+(disponivel<custo?'Faltam ':'Sobram ')+brl(Math.abs(disponivel-custo)/100)+'. Compra não confirmada.')
      }catch{avisar('Confira a data, o preço e o saldo em reais e centavos.')}
    }}>Conferir valores</button><p role="status">{aviso}</p>
    {observado&&<><dl class="metricas">
      {meta!==undefined&&<div><dt>Previsto em {momento}</dt><dd>{brl(meta)}</dd></div>}
      <div><dt>Preço em {data.split('-').reverse().join('/')}</dt><dd>{brl(observado.custo/100)}</dd></div>
      <div><dt>Disponível na mesma data</dt><dd>{brl(observado.disponivel/100)}</dd></div>
      <div><dt>Saldo menos preço</dt><dd>{brl((observado.disponivel-observado.custo)/100)}</dd></div></dl>
      {data.slice(0,7)!==momento&&meta!==undefined&&<p>Datas diferentes. A cobertura observada usa somente os dois valores informados na consulta.</p>}</>}
    {falta&&rever&&<><p>Guarde o resultado anterior nesta aba e comece um novo plano com o saldo e o preço observados. Confira as taxas antes de calcular.</p>
      <div class="acoes"><button onClick={()=>rever(2,data,preco,saldo)}>Rever depósito</button>
      <button onClick={()=>rever(1,data,preco,saldo)}>Rever prazo</button></div></>}</details>
}
/** Mesmo instantâneo usado na comparação, gráfico, extrato e download. */
const evolucao=async(e:Pedido,sinal:AbortSignal)=>(await executar(e,sinal,{i:false,pi:false},{direto:true})).resultado
/** A leitura de um mês não recalcula o plano nem recria as tabelas abertas. */
function Evolucao({serie}:{serie:NonNullable<Resposta['serie']>}){
  const fim=serie.at(-1)!
  const [indice,selecionarMes]=useState(fim.mes)
  const mes=Math.min(indice,fim.mes)
  const x=(n:number)=>8+584*n/(fim.mes||1)
  const pico=Math.max(1,...serie.flatMap(l=>[l.fim/100,l.real]))
  const [medida,selecionar]=useState<'saldo'|'fluxo'|'juros'|'precos'>('saldo')
  const dados=serie.map(l=>medida==='precos'?(l.fator-1)*100:medida==='fluxo'?l.mov/100:medida==='juros'?l.juro/100:l.fim/100)
  const teto=medida==='saldo'?pico:Math.max(0,...dados)
  const piso=Math.min(0,...dados,...(medida==='saldo'?serie.map(l=>l.real):[]))
  const y=(n:number)=>190-180*(n-piso)/(teto-piso||1)
  const medidaFmt=(v:number)=>medida==='precos'?v.toLocaleString('pt-BR',{maximumFractionDigits:2,roundingMode:'ceil'})+'%':brl(v)
  const nome={saldo:'Saldo nominal',fluxo:'Fluxo do mês',juros:'Rendimento do mês',precos:'Inflação acumulada'}[medida]
  return <div class={css.evolucao}>
    <label>Ver evolução<select value={medida} onChange={e=>selecionar(e.currentTarget.value as typeof medida)}>
      <option value="saldo">Patrimônio</option><option value="fluxo">Depósitos e retiradas</option>
      <option value="juros">Rendimentos</option><option value="precos">Inflação acumulada</option></select></label>
    <figure><svg viewBox="0 0 600 200" role="img" aria-label={nome+' do mês zero ao mês '+fim.mes+'. Consulte cada mês no controle abaixo.'}>
      <line x1="8" x2="592" y1={y(0)} y2={y(0)} stroke="currentColor" opacity=".45"/>
      <polyline fill="none" stroke="currentColor" strokeWidth="3" class={css.saldo}
        points={dados.map((v,j)=>[x(j),y(v)].join(',')).join(' ')}/>
      {medida==='saldo'&&<polyline fill="none" stroke="currentColor" strokeWidth="3" class={css.real}
        strokeDasharray="7 5" points={serie.map(l=>[x(l.mes),y(l.real)].join(',')).join(' ')}/>}
      <path d={'M'+x(mes)+' 5v190'} stroke="currentColor" opacity=".6" strokeWidth="1.5"/>
      <circle cx={x(mes)} cy={y(dados[mes]!)} r="5" class={css.saldo} fill="currentColor"/>
      {medida==='saldo'&&<circle cx={x(mes)} cy={y(serie[mes]!.real)} r="5" class={css.real} fill="currentColor"/>}
      </svg>
      <figcaption>{medida==='saldo'?'Linha contínua · saldo nominal. Tracejada · poder de compra. ':''}Meses 0 a {fim.mes}. Escala de {medidaFmt(piso)} a {medidaFmt(teto)}.</figcaption></figure>
    <label>Mês {mes} de {fim.mes}
      <input type="range" min={0} max={fim.mes} value={mes} aria-label="Mês da evolução"
        aria-valuetext={'Mês '+mes+' de '+fim.mes} onInput={e=>selecionarMes(+e.currentTarget.value)}/>
    </label>
    <output>{nome} <b>{medidaFmt(dados[mes]!)}</b>
      {medida==='saldo'&&<span>Poder de compra <b>{brl(serie[mes]!.real)}</b></span>}
    </output>
  </div>
}
function Saida({r,rever,contexto}:{r:Resposta;contexto?:Contexto}&Revisao){
  const [Painel,abrir]=useState<typeof Comparacao>()
  const comparar=useRef<HTMLButtonElement>(null)
  const titulo=useRef<HTMLHeadingElement>(null)
  useEffect(()=>{if(Painel&&titulo.current)revelar(titulo.current)},[Painel])
  const [estado,carregar]=useState('')
  const [aviso,dizer]=useState(''),[tipo,mudar]=useState<'anual'|'mensal'>('anual')
  const [ocupado,bloquear]=useState(false)
  const k=r.alvo!,serie=r.serie??[],fim=serie.at(-1)
  const nm=Number(r.entrada.dados.nm??(k==='nm'?r.valor:0))
  const totais=useMemo(()=>fim?fechar(serie,nm):undefined,[r])
  const saques=serie.slice(nm+1)
  const desvios=saques.filter(l=>l.conferencia)
  const vencimento=Number(r.entrada.data.slice(0,4))*12+Number(r.entrada.data.slice(5))-1+nm
  const momento=Math.floor(vencimento/12)+'-'+String(vencimento%12+1).padStart(2,'0')
  const prova=r.pontos.find(p=>p.valor===r.valor)
  const [aberto,exibirMeses]=useState(false)
  const [anos,exibirAnos]=useState<ReturnType<typeof import('./relatorio').consolidarAnos>>()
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
    {r.estado!=='unico'?<p role="alert">{motivos[r.estado]} {explicacoes[r.codigo]??(r.diagnostico?.campo?'Confira '+nomes[r.diagnostico.campo]+'.':'Escolha outra hipótese e tente de novo.')} {r.candidatos?.slice(0,5).map(v=>exibir(k,v)).join(' · ')}</p>:
    fim&&<>{r.entrada.calcularIdade&&r.idades&&<><h3>Idade {r.entrada.calcularIdade==='aposentadoria'?'de aposentadoria':r.entrada.calcularIdade}</h3><strong>{idadeFmt(r.idades[r.entrada.calcularIdade])}</strong></>}<div class={css.destaque}><h3>{k==='mf'?'Patrimônio ao final':nomes[k]}</h3><strong>{exibir(k,r.valor!,k==='i')}</strong>
    <p>Saldo bruto de {brl(fim.fim/100)} no mês {fim.mes}. Em preços de {r.entrada.data.split('-').reverse().join('/')}, equivale a {brl(fim.real)}.</p></div>
    {contexto&&<div class="links"><a href="#editar">Editar valores</a><a href="#extrato">Ver extrato mensal</a><a href="#guardar">Guardar plano</a></div>}
    {contexto&&(nm>0?Painel?<Painel r={r} contexto={contexto} rodar={evolucao} titulo={titulo} fechar={()=>{abrir(undefined);requestAnimationFrame(()=>comparar.current?.focus())}}/>:<>
      <button type="button" ref={comparar} disabled={estado==='carregando'} onClick={async()=>{
        carregar('carregando')
        try{
          const m=await import('./comparacao')
          if(!controlador.current.signal.aborted){abrir(()=>m.Comparacao);carregar('')}
        }catch{carregar('Não foi possível abrir a comparação. Tente novamente.')}
      }}>Comparar rentabilidades</button>
      <p role="status">{estado==='carregando'?'Abrindo comparação…':estado||'Quanto mudaria sua reserva com outra taxa? Mantemos o prazo e os depósitos deste plano.'}</p>
    </>:<p>Sem meses de acumulação, não há rentabilidades a comparar antes dos saques.</p>)}
    <p>Retorno {r.entrada.retornos?'variável':exibir('i',Number(r.entrada.dados.i??r.valor),k==='i')+' ao mês'} · inflação {r.entrada.precos?'variável':exibir('pi',Number(r.entrada.inflacaoMensal??r.valor))+' ao mês'}. {r.entrada.liquido?'Meta ou renda líquida. Extrato bruto.':r.entrada.impostoGanho?'Juros após desconto de '+exibir('ir',Number(r.entrada.impostoGanho))+' sobre ganhos mensais positivos.':r.entrada.retorno==='liquido'?'Retorno informado líquido.':'Retorno bruto.'}</p>
    {r.entrada.origem&&<p>{r.entrada.origem}. Hipótese para a projeção.</p>}
    {taxa(k)&&['pi','i'].includes(k)&&<p>Taxa efetiva anual equivalente {exibir(k,Math.expm1(12*Math.log1p(r.valor!)),k==='i')}.</p>}
    {prazo(k)&&<p>{idadeFmt(r.valor!)}.</p>}
    {r.idades&&<p>Início aos {idadeFmt(r.idades.atual)}. Aposentadoria aos {idadeFmt(r.idades.aposentadoria)}. Último mês aos {idadeFmt(r.idades.final)}.</p>}
    {r.entrada.sazonal&&<p>Pausa regular em {r.entrada.sazonal.pausas.map(m=>mesNomes[m-1]).join(', ')||'nenhum mês'} · extra anual de {brl(+r.entrada.sazonal.reforco)} em {mesNomes[r.entrada.sazonal.mes-1]}.</p>}
    <dl class="metricas">{[
      ['Capital inicial',totais!.inicial/100],['Depósitos',totais!.aportes/100],['Total retirado',totais!.saques/100],
      ['Juros nominais',totais!.juros/100],['Ajustes de centavos',totais!.ajustes/100],['Saldo final',totais!.final/100],
      ['Ganho real',fim.ganhoReal],[fim.perda<0?'Ganho com deflação':'Perda de poder de compra',Math.abs(fim.perda)],['Principal remanescente',fim.principal]
    ].map(([nome,v])=><div><dt>{nome}</dt><dd>{brl(Number(v),nome==='Perda de poder de compra')}</dd></div>)}</dl>
    {r.entrada.relacao==='patrimonio'&&prova&&prova.meta>0&&k!=='mf'&&<p>Cobertura projetada {(100*prova.saldo/prova.meta).toLocaleString('pt-BR',{maximumFractionDigits:2,roundingMode:'floor'})}%. Custo previsto {brl(prova.meta,true)}. Diferença {brl(prova.saldo-prova.meta)}. Confira o preço efetivo antes da compra.</p>}
    {r.entrada.relacao==='patrimonio'&&<Conferencia rever={rever} meta={k==='mf'?undefined:prova?.meta} momento={momento}/>}
    {!!saques.length&&<p>Na aposentadoria, o saldo de {brl(serie[nm]!.fim/100)} equivale a {brl(serie[nm]!.real)} hoje. {Number(r.entrada.dados.ca??(k==='ca'?r.valor:0))!==0?'Há um reajuste real adicional a cada ano.':'A renda planejada mantém o poder de compra a cada mês.'}</p>}
    {!!saques.length&&<p>Primeira retirada bruta {brl(-saques[0]!.mov/100)}. Última {brl(-fim.mov/100)}. Em dinheiro de hoje, a primeira e a última representam {brl(saques[0]!.publicadoReal)} e {brl(fim.publicadoReal)}.</p>}
    {!!saques.length&&<p>O plano cobre {saques.length} retiradas nas condições simuladas. Se viver além do prazo, a reserva pode acabar. <a href="#longevidade">Rever a margem de tempo</a></p>}
    {!!desvios.length&&<p role="alert">O arredondamento das retiradas muda o poder de compra em {desvios.length} meses. Compare a renda planejada com a publicada no extrato.</p>}
    {!!desvios.length&&<details><summary>Diferenças de poder de compra após arredondar</summary>
    <p>Valores na data-base. Compare o saque publicado com um centavo a menos ou a mais no vencimento. Esses vizinhos não alteram o extrato.</p>
    <div class="table" tabindex={0} role="region" aria-label="Conferência de centavos"><table><thead><tr><th>Mês</th><th>Diferença</th><th>− R$ 0,01</th><th>+ R$ 0,01</th></tr></thead>
    <tbody>{desvios.map(l=><tr><th>{l.mes}</th><td>{brl(l.conferencia!.diferenca/100)}</td><td>{brl(l.conferencia!.inferior/100)}</td><td>{brl(l.conferencia!.superior/100)}</td></tr>)}</tbody></table></div></details>}
    {serie.length>1&&<>
    <Evolucao key={r.entrada.data} serie={serie}/>
    <button disabled={ocupado} aria-expanded={!!anos} onClick={async()=>{
      if(anos)return exibirAnos(undefined)
      bloquear(true)
      try{
        const m=await import('./relatorio')
        if(!controlador.current.signal.aborted)exibirAnos(m.consolidarAnos(m.extrato(r)))
      }catch{dizer('Não foi possível conferir o extrato anual.')}finally{bloquear(false)}
    }}>{anos?'Fechar extrato anual':'Conferir extrato anual'}</button>
    {anos&&<div class="table" role="region" aria-label="Extrato anual" tabindex={0}><table>
      <caption>Ano e meses incluídos · correção já incluída no movimento</caption>
      <thead><tr>{['Ano','Anterior','Depósitos','Saques','Correção inclusa','Juros','Ajuste','Saldo'].map(v=><th>{v}</th>)}</tr></thead>
      <tbody>{anos.map(([periodo,...valores])=><tr><th>{periodo}</th>{valores.map(v=><td>{brl(v/100)}</td>)}</tr>)}</tbody>
    </table></div>}
    <details data-alvo="extrato" onToggle={e=>exibirMeses(e.currentTarget.open)}><summary>Conferir extrato mensal em reais</summary>{aberto&&<div class="table" role="region" aria-label="Extrato mensal" tabindex={0}><table><thead><tr>{['Mês','Anterior','Fluxo','Juros','Ajuste','Saldo','Real','Inflação','Retirada planejada¹','Publicada¹','Reforço incluso','Correção inclusa','Imposto sobre ganhos','Principal','Juros da fase','Ganho real','Retorno do mês'].map(c=><th>{c}</th>)}</tr></thead>
      <tbody>{serie.map(l=><tr><td>{l.mes}</td>{[l.inicio,l.mov,l.juro,l.ajuste,l.fim].map(v=><td>{brl(v/100)}</td>)}<td>{brl(l.real)}</td><td>{exibir('pi',l.fator-1)}</td>
        <td>{l.mes>nm?brl(l.parcelaReal):'—'}</td><td>{l.mes>nm?brl(l.publicadoReal):'—'}</td>{[l.reforco/100,l.correcao/100,l.desconto/100,l.principal,l.acumulados,l.ganhoReal].map(v=><td>{brl(v)}</td>)}<td>{l.mes?exibir('i',Number(r.entrada.retornos?.[l.mes-1]??r.entrada.dados.i??r.valor)):'—'}</td></tr>)}</tbody></table></div>}
      <p>Ajuste concilia centavos arredondados. A inflação já integra as parcelas corrigidas. ¹ Em dinheiro de hoje.</p></details>
    <label>Extrato do relatório<select value={tipo} disabled={ocupado} onChange={e=>mudar(e.currentTarget.value as typeof tipo)}>
      <option value="anual">Anual sintético</option><option value="mensal">Mensal detalhado</option></select></label>
    <p>Baixe o PDF para ler ou imprimir. Para editar o plano em outra visita, exporte as premissas e importe o arquivo em Avançado. Ele contém valores financeiros, sem dados de conta ou benefícios. Guarde-o em local privado.</p>
    <div class="acoes"><button disabled={ocupado} onClick={async()=>{
      bloquear(true)
      try{const m=await import('./arquivo');if(!controlador.current.signal.aborted)m.baixarPlano(r.entrada)}
      catch{dizer('Não foi possível exportar este cenário.')}finally{bloquear(false)}
    }}>Exportar premissas</button>
    <button onClick={baixar} disabled={ocupado}>Baixar PDF A4</button></div><p role="status">{aviso}</p></>}</>}
    {r.estado==='unico'&&<details data-alvo="avaliacao"><summary>Esse resultado foi útil?</summary><p>Avaliação opcional só nesta tela. Não altera o acesso.</p>
      <button aria-pressed={gostou} onClick={()=>curtir(!gostou)}>{gostou?'Remover curtida':'Curtir'}</button>
      <label>Nota pessoal<select value={nota} onChange={e=>avaliar(+e.currentTarget.value)}>{[0,1,2,3,4,5].map(n=><option value={n}>{n?'★'.repeat(n):'Sem nota'}</option>)}</select></label>
      {produto.compartilhar&&<a href="#divulgar">Compartilhar o Livra.me</a>} <a href="#doacao">Apoiar o projeto</a></details>}
    {r.pontos.length>0&&<details data-alvo="prova-calculo"><summary>Como conferir a resposta?</summary>{r.pontos.map(p=><p>{exibir(k,p.valor)} · saldo {brl(p.saldo)} · meta {brl(p.meta,true)}{p.deficit?' · primeiro déficit no mês '+p.deficit.mes+' de '+(p.deficit.falta<.005?'menos de um centavo':brl(p.deficit.falta,true)):!p.viavel&&' · saldo negativo durante o plano'}</p>)}
    <p>Critério {r.entrada.criterio==='igual'?'igualdade na grade':r.entrada.criterio==='primeiro'?'mínimo suficiente':'máximo financiável'}. {r.residuo!==undefined&&'Diferença antes do arredondamento em reais '+r.residuo.toPrecision(8)+'.'} Grade {r.precisao} {prazo(k)?'mês':taxa(k)?'em fração':'real'}.</p>
    <small>{r.avaliacoes} avaliações · perfil {r.perfil}</small></details>}
  </div>
}
/** Preserva o rascunho no login. Saída privada só fica visível na sessão de origem. */
const idadeFmt=(m:number)=>Math.floor(m/12)+' anos e '+m%12+' meses'
const mesNomes=['Jan','Fev','Mar','Abr','Mai','Jun','Jul','Ago','Set','Out','Nov','Dez']
export function Simulador({perfil,atual,atalho,navegacao}:{navegacao?:{id:string};perfil:Perfil|null;atual:()=>Perfil|null;atalho?:{modo:number}}){
  const destino=navegacao?.id
  const [atalhoMsg,notificar]=useState('')
  const [Locais,carregarLocais]=useState<typeof import('./locais').Locais>()
  const [escolha,configurar]=useState(inicio)
  const historico=useSeries(escolha.janela)
  const [espera,esperar]=useState(false)
  const [ajuda,explicar]=useState(''),[invalido,apontar]=useState('')
  const [padroes,memorizar]=useState<{aporte:Pedido['aporte'];periodo:string;frequencia:string}>()
  const [pausas,pausar]=useState<number[]>([]),[mes,reforcar]=useState(12)
  const [periodo,medir]=useState('meses'),[frequencia,alterar]=useState('mensal')
  const [automatico,detectar]=useState(false),[fiscal,regime]=useState('bruto')
  const [baseMeta,definirBase]=useState<Pedido['base']>('hoje')
  const [origemManual,indicar]=useState('')
  const [dataPlano,datado]=useState('')
  const [versoes,guardar]=useState<{lote:Lote;retomar:()=>void;nome:string}[]>([])
  const [ref,rotulo]=useState(''),resultado=useRef<HTMLDivElement>(null)
  const [modo,escolher]=useState(0),[relacao,ramo]=useState<Relacao>('patrimonio'),[alvo,trocar]=useState<Campo>('mf')
  const [dados,editar]=useState<Record<string,string>>({cm:'0',ca:'0',mi:'0'})
  const [aporte,reajustar]=useState(produto.aporte as Pedido['aporte']),[liquido,tributar]=useState(false)
  const [alvoIdade,derivar]=useState<Pedido['calcularIdade']>()
  const [vincular,vinculo]=useState(false)
  const [operador,operar]=useState('padrao'),[status,avisar]=useState(''),[cota,informar]=useState('')
  const [ocupado,bloquear]=useState(false),[lote,mostrar]=useState<Lote>()
  const [servico,definir]=useState<ReturnType<typeof acesso>>()
  const inicial=acessoWeb.aberto?'gratuito':acessoWeb.assinatura?'pago':acessoWeb.franquia?'gratuito':'bonus'
  const [via,usarPlano]=useState<'pago'|'gratuito'|'bonus'>(inicial)
  const basico=viaBasica(acessoWeb,!!perfil)
  const permitido=via==='gratuito'?basico==='aberto'||basico==='franquia'&&!!servico:
    !!perfil&&(via==='pago'?acessoWeb.assinatura:acessoWeb.bonus)
  const [assinatura,comunicar]=useState('')
  const pedido=useRef<AbortController>(),titular=useRef<Perfil|null>(null)
  useEffect(()=>()=>pedido.current?.abort(),[])
  function cancelar(){esperar(false);comunicar('');notificar('');apontar('');pedido.current?.abort();pedido.current=undefined;mostrar(undefined);avisar('');bloquear(false)}
  function selecionar(n:number){
    explicar('');cancelar();derivar(undefined);escolher(n);ramo(perguntas[n]![1]);trocar(perguntas[n]![2]);operar('padrao');detectar(false)
  }
  useEffect(()=>{
    notificar('')
    if(!destino)return
    let ativo=true
    const ir=async()=>{
      requestAnimationFrame(()=>{
        if(!ativo)return
        const el=document.getElementById(destino)??document.querySelector<HTMLElement>('#resposta [data-alvo="'+destino+'"]')
        if(!el)notificar(destino==='meus-planos'?'Entre com Google para consultar as premissas guardadas nesta conta.':'Calcule um plano para abrir esse recurso.')
        if(el instanceof HTMLDetailsElement)el.open=true
        const alvo=el??document.getElementById('calcular')!
        if(alvo instanceof HTMLLabelElement&&alvo.control)revelar(alvo.control)
        else if(alvo instanceof HTMLDetailsElement)revelar(alvo.querySelector('summary')!)
        else{alvo.tabIndex=-1;revelar(alvo)}
      })
    }
    void ir()
    return ()=>{ativo=false}
  },[navegacao])
  // Voltar de um detalhe para a mesma pergunta mantém a revisão e o gráfico.
  useEffect(()=>{
    if(atalho&&atalho.modo!==modo)selecionar(atalho.modo)
  },[atalho])
  useEffect(()=>{if(lote&&resultado.current)revelar(resultado.current)},[lote])
  function situacao(c:Awaited<ReturnType<ReturnType<typeof acesso>['consultar']>>){
    informar(c.livre?'Bônus até '+new Date(c.ate).toLocaleString('pt-BR'):c.restam?'Disponíveis agora · '+c.restam:
      'Renovação gratuita em '+new Date(c.proximo).toLocaleString('pt-BR'))
  }
  useEffect(()=>{
    carregarLocais(undefined);cancelar();definir(undefined);informar('');comunicar('')
    if(titular.current?.uid!==perfil?.uid)usarPlano(inicial)
    if(titular.current&&titular.current.uid!==perfil?.uid){definirBase('hoje');indicar('');memorizar(undefined);explicar('');editar({mi:'0',cm:'0',ca:'0'});guardar([]);datado('');configurar(inicio());pausar([]);rotulo('');reforcar(12);regime('bruto');tributar(false);vinculo(false);selecionar(0);alterar('mensal');medir('meses');reajustar(produto.aporte as Pedido['aporte'])}
    titular.current=perfil
    if(!perfil||!acessoWeb.franquia)return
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
  useEffect(()=>{
    if(!servico||!perfil)return
    let ativo=true
    async function atualizar(){
      if(document.hidden||ocupado)return
      try{
        const c=await servico!.consultar()
        if(ativo&&atual()===perfil)situacao(c)
      }catch{if(ativo)informar('Confira sua sessão e o armazenamento local.')}
    }
    window.addEventListener('focus',atualizar)
    const timer=cota.startsWith('Renovação')?window.setInterval(atualizar,30000):undefined
    return ()=>{ativo=false;window.clearInterval(timer);window.removeEventListener('focus',atualizar)}
  },[servico,perfil,ocupado,cota])
  const ligado=vincular&&relacao==='renda'&&modo!==5
  const campos=independentes(relacao,liquido,ligado).filter(k=>k!=='cm'||aporte==='proprio')
  campos.push('pi')
  const vetor=(k:Campo)=>k==='i'?dados.retornos?.trim():k==='pi'?dados.precos?.trim():undefined
  const projetado=(k:Campo)=>k==='i'?escolha.id!=='manual':k==='pi'&&!escolha.manual
  const faltas=campos.filter(k=>!dados[k]?.trim()&&!vetor(k)&&!projetado(k))
  const chave=automatico&&faltas.length===1?faltas[0]!:campos.includes(alvo)?alvo:campos[0]!
  const calcularIdade=!automatico&&relacao==='renda'&&(chave==='na'||chave==='nm')?alvoIdade:undefined
  const manual=(k:string,v:string)=>{
    cancelar()
    editar({...dados,[k]:v})
    if(k==='retornos'&&v.trim()){configurar({...escolha,id:'manual'});indicar('')}
    if(k==='precos'&&v.trim())configurar({...escolha,manual:true})
  }
  function mudarReferencia(nova:typeof escolha){
    cancelar()
    if(nova.id!==escolha.id){
      if(nova.id!=='manual'&&vetor('i')){avisar('Remova os rendimentos mensais em Avançado para escolher uma referência.');return}
      indicar('')
      if(nova.id!=='manual'&&fiscal==='liquido')regime('bruto')
    }
    if(!nova.manual&&vetor('pi')){avisar('Remova a sequência de inflação em Avançado para usar o IPCA.');return}
    configurar(nova)
  }
  const padrao=taxa(chave)||chave==='mf'?'igual':['pa','na'].includes(chave)?'ultimo':'primeiro'
  const criterio=(operador==='padrao'||taxa(chave)?padrao:operador) as Pedido['criterio']
  const campo=(k:string,label:string,dica:string,opcional=false)=>{
    const ativo=ajuda===k
    const simbolo=/^(nm|na|idade|horizonte)|Meses$/.test(k)?'◷':/^(mi|pm|pa|mf|reforco)$/.test(k)?'R$':'%'
    return <div key={k} class={css.campo} onKeyDown={e=>{if(e.key==='Escape')explicar('')}}>
      <div class={css.rotulo}><label for={'valor-'+k}>{label}</label>
        <button type="button" aria-expanded={ativo} aria-label={'Ajuda sobre '+label}
          aria-controls={'dica-'+k} onClick={()=>explicar(ajuda===k?'':k)}>?</button></div>
      <div class={css.entrada}><span aria-hidden="true">{simbolo}</span>
        <input id={'valor-'+k} aria-invalid={invalido===k} aria-describedby={'dica-'+k+(invalido===k?' erro-campo':'')}
          name={k} inputMode={simbolo==='◷'?'numeric':'decimal'} value={dados[k]??''} required={!opcional&&!automatico}
          onPointerEnter={e=>{if(e.pointerType==='mouse')explicar(k)}} onFocus={()=>explicar(k)} onInput={e=>manual(k,e.currentTarget.value)}/></div>
      <small id={'dica-'+k} hidden={!ativo}>{dica}</small>
      {invalido===k&&<span class={css.erro} id="erro-campo">{status}</span>}</div>
  }
  const tempoCampo=(k:string,label:string,dica:string)=><div>{campo(k,label+' ('+periodo+')',dica)}
    {periodo==='anos'&&campo(k+'Meses','Meses adicionais','De 0 a 11. Sem complemento, contam os anos completos.',true)}</div>
  const unidadeTaxa=(rotulo:string)=><label>{rotulo}<select value={frequencia} onChange={e=>{
    cancelar();alterar(e.currentTarget.value);editar({...dados,pi:'',i:''})
  }}><option value="mensal">Mensal</option><option value="anual">Anual efetiva</option></select>
    <small>{escolha.manual&&escolha.id==='manual'?'O período vale para as duas taxas manuais. ':''}Ao mudar o período, digite novamente as taxas manuais.</small></label>
  async function importar(file?:File){
    if(!file||(!perfil&&!acessoWeb.aberto)||ocupado)return
    cancelar()
    const c=pedido.current=new AbortController()
    bloquear(true)
    try{
      if(file.size>98304)throw Error()
      const {lerPlano}=await import('./arquivo')
      const {e,dados,alvo}=lerPlano(await file.text())
      if(c.signal.aborted||perfil!==atual())return
      selecionar(7);definirBase(e.base);indicar('');derivar(e.calcularIdade);ramo(e.relacao);trocar(alvo);operar(e.criterio);tributar(!!e.liquido)
      vinculo(!!e.vincular);reajustar(e.aporte);medir('meses');alterar('mensal')
      regime(e.impostoGanho?'ganhos':e.retorno!);configurar({...inicio(),id:'manual',manual:true});editar(dados)
      pausar(e.sazonal?.pausas??[]);reforcar(e.sazonal?.mes??12);datado(e.data);rotulo('')
      avisar('Premissas importadas. Revise as taxas e a data antes de calcular.')
    }catch{if(!c.signal.aborted)avisar('Arquivo inválido ou incompatível. O plano anterior continua disponível para edição.')}
    finally{if(c===pedido.current){bloquear(false);esperar(false)}}
  }
  function salvar(){
    if(!lote||lote.resultado.estado!=='unico')return
    const nome=ref.trim()||nomes[lote.resultado.alvo!]+' · '+exibir(lote.resultado.alvo!,lote.resultado.valor!,lote.resultado.alvo==='i')
    const retomar=()=>{
      cancelar();derivar(alvoIdade);escolher(modo);ramo(relacao);trocar(alvo);operar(operador);detectar(automatico)
      definirBase(baseMeta);indicar(origemManual);datado(lote.resultado.entrada.data);editar(dados);configurar(escolha);pausar(pausas);reforcar(mes);medir(periodo);alterar(frequencia)
      regime(fiscal);tributar(liquido);vinculo(vincular);reajustar(aporte);rotulo(nome);mostrar(lote)
    }
    guardar([...versoes,{lote,retomar,nome}]);rotulo('')
  }
  function rever(n:number,data:string,preco:string,saldo:string){
    if(!lote||lote.resultado.estado!=='unico'||perfil!==atual())return
    if(!versoes.some(v=>v.lote===lote)){
      if(versoes.length>=10){avisar('Remova um plano desta aba para preservar a projeção anterior.');return}
      salvar()
    }
    selecionar(n);definirBase('hoje');indicar('');datado(data.slice(0,7));editar({mi:saldo,mf:preco,cm:'0',ca:'0'})
    configurar(inicio());pausar([]);reforcar(12);regime('bruto');tributar(false);vinculo(false)
    reajustar('anual');medir('meses');alterar('mensal');rotulo('');explicar('')
    notificar('Preço e saldo transferidos. Revise as premissas do novo plano.')
    requestAnimationFrame(()=>document.getElementById(n===2?'valor-nm':'valor-pm')?.focus())
  }
  async function enviar(){
    if(!permitido||ocupado||perfil!==atual())return
    cancelar()
    const c=pedido.current=new AbortController()
    bloquear(true)
    let onde=''
    try{
      if(automatico&&faltas.length!==1){
        onde=faltas[0]??''
        throw Error(faltas.length?'Deixe apenas um campo em branco. Faltam '+faltas.map(k=>nomes[k]).join(', ')+'.':'Escolha o que deseja descobrir ou deixe um campo em branco.')
      }
      const v:Pedido['dados']={}
      const tempo=(k:string)=>{
        onde=k
        const n=Number(normalizar('nm',dados[k]??''))
        if(periodo==='meses')return n
        onde=k+'Meses'
        const resto=Number(normalizar('nm',dados[k+'Meses']||'0'))
        if(resto>11||12*n+resto>1440)throw Error('Confira os anos e os meses adicionais de 0 a 11.')
        return 12*n+resto
      }
      const usarI=chave!=='i'&&projetado('i')&&!vetor('i')
      const usarPi=chave!=='pi'&&projetado('pi')&&!vetor('pi')
      esperar(usarI||usarPi)
      // Rejeita entradas locais incorretas sem esperar pela rede.
      for(const k of campos)if(k!==chave&&k!=='i'&&k!=='pi'){
        onde=k
        v[k]=prazo(k)?tempo(k):normalizar(k,dados[k]??'')
      }
      onde=''
      const fontes=await historico.resolver(usarI?escolha.id:'manual',usarPi,escolha.modo)
      if(c.signal.aborted||perfil!==atual())return
      esperar(false)
      const taxaBase=(k:'pi'|'i')=>{
        onde=k
        const lista=vetor(k)
        if(lista)return String(normalizar(k,lista.split(';')[0]!))
        if(fontes[k])return String(normalizar(k,fontes[k]!.valor))
        const s=dados[k]?.trim().replace(',','.')??''
        if(frequencia==='mensal')return String(normalizar(k,s))
        if(!/^-?(0|[1-9]\d*)(\.\d{1,10})?$/.test(s))throw Error('Informe a taxa anual em percentual.')
        const [a,b='']=s.replace('-','').split('.')
        return (s.startsWith('-')?'-':'')+(BigInt(a!) / 100n)+'.'+a!.padStart(2,'0').slice(-2)+b.padEnd(10,'0')
      }
      if(chave!=='i')v.i=taxaBase('i')
      if(relacao!=='retirada'&&aporte!=='proprio')v.cm='0'
      const idade=ligado||calcularIdade&&calcularIdade!=='atual'?tempo('idade'):undefined
      const horizonte=ligado?duracao(idade!,tempo('horizonte')):calcularIdade==='atual'?tempo('horizonte'):undefined
      onde=''
      const origens=['pi','i'].flatMap(k=>{
        const f=fontes[k as 'pi'|'i']
        if(!f||chave===k)return []
        if(f.expira<=Date.now()||f.obtido>Date.now())throw Error('Atualize o histórico ou informe uma hipótese manual.')
        return [f.origem]
      })
      const entrada:Pedido={versao:2,perfil:'2.2',data:dataPlano||new Intl.DateTimeFormat('sv-SE',{timeZone:'America/Sao_Paulo'}).format(new Date()).slice(0,7),
        calcularIdade,idade,minimoRenda:relacao==='renda'?1:0,vincular:ligado,horizonteMeses:horizonte,alvo:chave,relacao,aporte,liquido,criterio,
        base:relacao==='patrimonio'?(chave==='mf'?'futura':baseMeta):'hoje',serie:true,dados:v,inflacaoMensal:chave==='pi'?undefined:taxaBase('pi'),
        origem:[...origens,...(origemManual&&chave!=='i'?[origemManual+' · taxa informada por você']:[])].join(' / '),retorno:fiscal==='liquido'?'liquido':'bruto'}
      onde='desconto'
      if(fiscal==='ganhos')entrada.impostoGanho=String(normalizar('ir',dados.desconto??''))
      onde='reforco'
      if(relacao!=='retirada'&&(pausas.length||dados.reforco))entrada.sazonal={pausas,mes,reforco:String(normalizar('pm',dados.reforco||'0'))}
      onde=''
      const total=prazo(chave)?horizonte??(1440-(idade??0)):horizonte??Number(v.nm??0)+Number(v.na??0)
      if(fontes.i?.perfil)entrada.retornos=trajetoria(Number(v.i),fontes.i.perfil,total,escolha.modo??'central')
      for(const k of ['precos','retornos'] as const)if(dados[k]?.trim()){
        if(chave===(k==='precos'?'pi':'i')||fontes[k==='precos'?'pi':'i'])throw Error('Escolha uma única origem. Remova a série histórica ou a sequência manual e confira o alvo.')
        const lista=dados[k]!.split(';').map(n=>String(normalizar('i',n)))
        if(lista.length!==total)throw Error('A sequência de '+(k==='precos'?'inflação':'retornos')+' precisa cobrir '+total+' meses.')
        entrada[k]=lista
      }
      onde='comparar'
      const comparar=dados.comparar&&chave!=='i'?String(normalizar('i',dados.comparar)):undefined
      onde='adversa'
      const adversa=dados.adversa&&chave!=='pi'?String(normalizar('pi',dados.adversa)):undefined
      onde=''
      const recente=fontes.pi?.recente&&chave!=='pi'?String(normalizar('pi',fontes.pi.recente)):undefined
      let pacote:Lote|undefined
      if(c.signal.aborted||perfil!==atual())return
      const modo:Modo=entrada.retornos&&fontes.i?.perfil?escolha.modo??'central':'constante'
      const resolver=async()=>{
        const lote=await executar(entrada,c.signal,{i:!usarI&&frequencia==='anual',pi:!usarPi&&frequencia==='anual'},{comparar,adversa,recente})
        return {...lote,ordem:++revisaoResultado,contexto:{modo,nome:fontes.i?.nome,id:usarI?escolha.id:'manual',janela:{...escolha.janela}}}
      }
      if(via==='gratuito'&&basico==='aberto'){
        // Sem identidade e sem transação de franquia. O mesmo worker produz todos os resultados.
        const publico=await resolver()
        if(!c.signal.aborted&&perfil===atual())mostrar(publico)
      }else if(via!=='gratuito'&&perfil){
        comunicar(via==='pago'?'Verificando assinatura…':'Verificando bônus…')
        const {direitos,explicar}=await import('../integracoes/direitos')
        const saida=await direitos.calcular(perfil,atual,c.signal,resolver,via==='pago'?'assinatura':'bonus')
        if(!c.signal.aborted&&perfil===atual()){
          mostrar(saida.resultado);comunicar(via==='pago'?explicar(saida.confirmado):'Bônus confirmado até '+new Date(saida.confirmado.fim!).toISOString())
        }
      }else if(basico==='franquia'&&servico){
        const saida=await servico.calcular(async()=>{pacote=await resolver();return pacote.resultado},c.signal)
        if(!c.signal.aborted&&perfil===atual()){mostrar(pacote);situacao(saida.situacao)}
      }
    }catch(e){if(!c.signal.aborted){
      comunicar('');avisar(e instanceof Error?e.message:'Erro ao calcular.');apontar(onde)
      requestAnimationFrame(()=>{
        if(c.signal.aborted)return
        const campo=document.getElementById('valor-'+onde)
        campo?.closest('details')?.setAttribute('open','')
        const alvo=campo??document.getElementById('erro-formulario')
        alvo?.focus()
      })
    }}
    finally{if(c===pedido.current){bloquear(false);esperar(false)}}
  }
  return <>{atalhoMsg&&<p role="status">{atalhoMsg}</p>}{(perfil||acessoWeb.aberto)&&perfil===titular.current&&<aside id="meus-planos">
    {perfil&&<>
    <button disabled={ocupado} onClick={async()=>{
      if(Locais)return carregarLocais(undefined)
      try{const m=await import('./locais');if(perfil===atual())carregarLocais(()=>m.Locais)}
      catch{avisar('Preferências indisponíveis. Seus planos continuam nesta aba.')}
    }}>{Locais?'Fechar armazenamento':'Premissas neste aparelho'}</button>
    {Locais&&<Locais uid={perfil.uid} ativa={()=>atual()===perfil} entrada={!ocupado&&lote?.resultado.estado==='unico'?lote.resultado.entrada:undefined}
      abrir={file=>{if(!ocupado)void importar(file)}}/>}</>}
    {!perfil&&!versoes.length&&destino==='meus-planos'&&<><h3>Minhas simulações</h3><p>Nenhum plano guardado nesta aba. Calcule e escolha “Guardar nesta aba” ou importe um arquivo de premissas.</p>
      <div class="acoes"><a href="#editar">Preencher meu plano</a><a href="#opcoes">Importar um arquivo</a></div></>}
    {versoes.length>0&&<><h3>Planos desta sessão</h3>
    <p>Abrir recupera o resultado e substitui o rascunho. {perfil?'Sair apaga a lista.':'Recarregar ou fechar a aba apaga a lista.'}</p>
    {versoes.map(({retomar,nome,lote},i)=><div class="acoes"><span>{nome} · {lote.resultado.entrada.data}</span>
      <button disabled={ocupado} onClick={retomar}>Abrir plano {i+1}</button>
      <button onClick={()=>{if(confirm('Excluir “'+nome+'” desta aba? O plano aberto permanece no simulador.'))guardar(versoes.filter((_,j)=>i!==j))}}>Excluir plano {i+1}</button></div>)}</>}</aside>}
    <form id="editar" onInvalidCapture={e=>{const el=(e.target as HTMLElement).closest('details');if(el)el.open=true}} class={css.painel} onSubmit={e=>{e.preventDefault();void enviar()}}>
    <fieldset disabled={ocupado&&!espera}>
    <div class={css.objetivo}>
    <label>Seu objetivo<select value={modo} onChange={e=>{
      selecionar(Number(e.currentTarget.value))
    }}>{perguntas.map(([p],i)=><option value={i}>{p}</option>)}</select></label>
    {(modo===7||modo===2)&&<label>Fases<select value={relacao} onChange={e=>{
      cancelar();derivar(undefined);const r=e.currentTarget.value as Relacao;ramo(r);trocar(r==='retirada'?'mi':'pm');operar('padrao')
    }}><option value="patrimonio">Acumulação</option>{modo===7&&<option value="retirada">Só retiradas</option>}
    <option value="renda">Acumulação e retiradas</option></select></label>}
    <label>Valor a descobrir<select value={automatico?'auto':chave} onChange={e=>{cancelar();derivar(undefined);detectar(e.currentTarget.value==='auto');if(e.currentTarget.value!=='auto')trocar(e.currentTarget.value as Campo);operar('padrao')}}>
      <option value="auto">Descobrir pelo campo vazio</option>
      {campos.map(k=><option value={k}>{k==='mf'&&relacao==='patrimonio'?'Patrimônio ao final':nomes[k]}</option>)}</select></label>
    </div>
    <h3>Dados do plano</h3>
    <p class={css.instrucao}>{automatico?'Deixe em branco apenas o valor que quer descobrir. Zero é um valor conhecido.':
      chave==='mf'?'Vamos calcular o saldo no vencimento e quanto ele compraria hoje.':
      relacao==='patrimonio'&&baseMeta==='futura'?'Use o preço já definido para a data da compra.':
      relacao==='patrimonio'?'Informe o preço de hoje. A inflação atualiza a meta até a data da compra.':
      'Use valores de hoje. A renda acompanha a inflação a cada mês. Inclua uma margem para viver mais.'}</p>
    <div class="grade">{campos.filter(k=>!['i','pi','mi','ca'].includes(k)&&(automatico||k!==chave)).map(k=>
      prazo(k)?tempoCampo(k,nomes[k],dicas[k]):campo(k,nomes[k]+' ('+unidade(k)+')',dicas[k]))}</div>
    <details id="ajustes-plano"><summary>Prazo, reajustes e valores iniciais
      <span class={css.resumo}>{periodo==='anos'?'Anos e meses':'Meses'}{relacao!=='retirada'&&' · '+({anual:'Reajuste pela inflação anual',mensal:'Reajuste pela inflação mensal',fixo:'Depósito fixo',proprio:'Reajuste próprio'})[aporte!]}
      {(automatico||chave!=='mi')&&dados.mi&&' · Capital inicial de R$ '+dados.mi}</span></summary>
    {relacao!=='retirada'&&<label>Reajuste dos depósitos<select value={aporte} onChange={e=>{cancelar();reajustar(e.currentTarget.value as typeof aporte)}}>
      <option value="anual">Inflação anual</option><option value="fixo">Valor fixo</option><option value="mensal">Inflação mensal</option><option value="proprio">Taxa anual própria</option></select></label>}
    {relacao==='renda'&&modo!==5&&<label>Até quando planejar a renda?
      <select value={ligado?'idade':'prazo'} onChange={e=>{cancelar();derivar(undefined);vinculo(e.currentTarget.value==='idade');if(e.currentTarget.value==='idade'&&alvo==='na')trocar('nm')}}>
        <option value="prazo">Por um número de meses</option><option value="idade">Até uma idade escolhida</option>
      </select><small>Escolha uma idade avançada para incluir uma margem de segurança.</small></label>}
    <div class="grade"><label>Unidade de tempo<select value={periodo} onChange={e=>{
      const unidade=e.currentTarget.value,novo={...dados}
      for(const k of ['idade','horizonte','na','nm'])if(dados[k]){
        const n=Number(dados[k]),m=Number(dados[k+'Meses']||0)
        if(!Number.isInteger(n)||n<0||n>1440||!Number.isInteger(m)||m<0||m>11){avisar('Confira o prazo antes de converter.');e.currentTarget.value=periodo;return}
        novo[k]=String(unidade==='anos'?Math.floor(n/12):n*12+m);novo[k+'Meses']=String(unidade==='anos'?n%12:0)
      }
      cancelar();editar(novo);medir(unidade)
    }}><option value="meses">Meses</option><option value="anos">Anos e meses</option></select></label>
    </div>
    {relacao==='renda'&&!automatico&&prazo(chave)&&<label>Mostrar também a idade
      <select value={calcularIdade??''} onChange={e=>{cancelar();derivar(e.currentTarget.value as Pedido['calcularIdade']||undefined)}}>
      <option value="">Somente o prazo</option>
      {chave==='nm'?<option value="aposentadoria">Quando começo a retirar?</option>:<>
        <option value="atual">Com quantos anos preciso começar o plano?</option>
        <option value="final">Até que idade consigo retirar?</option></>}</select></label>}
    {!ligado&&calcularIdade&&(calcularIdade==='atual'?tempoCampo('horizonte','Idade final','A duração financiável determina a idade de início.'):
      tempoCampo('idade','Idade atual','O plano deve terminar até os 120 anos.'))}
    {ligado&&<div class="grade">{tempoCampo('idade','Idade atual','Idade na data do plano.')}{tempoCampo('horizonte','Idade final','Referência manual de 100 anos. Máximo de 120.')}</div>}
    {relacao==='patrimonio'&&(automatico||chave!=='mf')&&<label>Quando vale a meta?
      <select value={baseMeta} onChange={e=>{cancelar();definirBase(e.currentTarget.value as Pedido['base'])}}>
      <option value="hoje">Hoje · corrigir o preço pela inflação</option>
      <option value="futura">No vencimento · preço nominal já definido</option></select>
      <small>A data do preço não muda o reajuste dos depósitos. Ao descobrir o saldo final, mostramos o valor no vencimento e o que compraria hoje.</small></label>}
    <div class="grade">{campos.filter(k=>['mi','ca'].includes(k)&&(automatico||k!==chave)).map(k=>
      campo(k,nomes[k]+' ('+unidade(k)+')',dicas[k]))}</div></details>
    <Serie escolha={escolha} dados={historico.dados} alterar={mudarReferencia} alvo={automatico?'':chave}
      entrada={escolha.id==='manual'&&(vetor('i')?<p>Rendimentos mensais em Avançado.</p>:<>
        {unidadeTaxa('Período da taxa customizada')}
        {campo('i','Rendimento '+frequencia+' (%)','Taxa efetiva. Digite 1 para 1%.')}</>)}
      inflacao={vetor('pi')?<p>Inflação mensal em Avançado.</p>:<>
        {(escolha.id!=='manual'||vetor('i')||chave==='i'&&!automatico)&&unidadeTaxa('Período da inflação')}
        {campo('pi','Inflação '+frequencia+' (%)',dicas.pi)}</>}/>
    <details id="opcoes"><summary>Avançado e comparação<span class={css.resumo}>Preferências, impostos, taxas variáveis e arquivos</span></summary>
      <p>Guarde o reajuste e as unidades de tempo e taxas como padrões para um novo plano nesta aba.</p>
      <div class="acoes"><button type="button" onClick={()=>memorizar({aporte,periodo,frequencia})}>Usar estas preferências</button>
      {padroes&&<><button type="button" onClick={()=>{
        if(!confirm('Começar outro plano? O rascunho será substituído.'))return
        selecionar(0);definirBase('hoje');indicar('');editar({mi:'0',cm:'0',ca:'0'});reajustar(padroes.aporte);medir(padroes.periodo);alterar(padroes.frequencia)
        configurar(inicio());pausar([]);reforcar(12);regime('bruto');tributar(false);vinculo(false);datado('');rotulo('')
      }}>Novo plano com preferências</button><button type="button" onClick={()=>memorizar(undefined)}>Esquecer preferências</button></>}</div>
      <label>Data-base do plano<input type="month" value={dataPlano} onInput={e=>{cancelar();datado(e.currentTarget.value)}}/>
      <small>Em branco, usa o mês atual em Brasília. O primeiro movimento ocorre no mês seguinte.</small></label>
      {(perfil||acessoWeb.aberto)&&<label>Importar premissas de um plano<input type="file" accept=".json,application/json" onChange={e=>{
        const arquivo=e.currentTarget.files?.[0];e.currentTarget.value='';void importar(arquivo)
      }}/><small>Substitui o rascunho e abre para revisão. Taxas importadas são hipóteses manuais, sem atualizar as fontes.</small></label>}
      <label>Critério<select disabled={taxa(chave)} value={taxa(chave)?'igual':operador} onChange={e=>{cancelar();operar(e.currentTarget.value)}}>
        <option value="padrao">Padrão · {padrao==='ultimo'?'maior financiável':padrao==='primeiro'?'mínimo suficiente':'exato'}</option>
        <option value="igual">Exatamente</option><option value="primeiro">Menor valor que cobre a meta</option><option value="ultimo">Maior valor que cobre a meta</option></select></label>
      <label>Tratamento do rendimento<select value={fiscal} onChange={e=>{cancelar();regime(e.currentTarget.value);if(e.currentTarget.value==='ganhos')tributar(false)}}>
        <option value="bruto">Bruto, sem desconto</option><option value="liquido" disabled={escolha.id!=='manual'&&chave!=='i'}>Já informado líquido</option>
        <option value="ganhos">Descontar imposto sobre ganhos positivos</option></select></label>
      {fiscal==='ganhos'&&campo('desconto','Percentual sobre ganhos (%)','Hipótese por mês, sem compensar perdas. Não representa uma regra fiscal.')}
      <label>Base da meta ou renda<select disabled={fiscal==='ganhos'} value={liquido?'liquido':'bruto'} onChange={e=>{cancelar();tributar(e.currentTarget.value==='liquido')}}>
        <option value="bruto">Bruta</option><option value="liquido">Líquida com imposto simplificado</option></select></label>
      {chave==='i'&&<p>Para comparar dois rendimentos, escolha outro valor a calcular.</p>}
      {chave!=='i'&&campo('comparar','Outro retorno mensal (%)','Opcional. Compare a mesma meta com outro rendimento.',true)}
      {chave!=='pi'&&campo('adversa','Outra inflação mensal (%)','Compare isoladamente a variação dos preços.',true)}
      {relacao!=='retirada'&&<fieldset><legend>Meses sem depósito regular</legend>
        <div class="acoes">{mesNomes.map((m,j)=><button type="button" aria-pressed={pausas.includes(j+1)}
          onClick={()=>{cancelar();pausar(pausas.includes(j+1)?pausas.filter(n=>n!==j+1):[...pausas,j+1])}}>{m}</button>)}</div>
        <div class="grade">{campo('reforco','Depósito extra anual (R$)','Opcional. Valor fixo mesmo nos meses de pausa.',true)}
        <label>Mês do depósito extra<select value={mes} onChange={e=>{cancelar();reforcar(Number(e.currentTarget.value))}}>
          {mesNomes.map((m,i)=><option value={i+1}>{m}</option>)}</select></label></div></fieldset>}
      <h3>Taxas que variam mês a mês</h3>
      <p>Opcional. Use percentuais separados por ponto e vírgula para todos os meses das duas fases. A sequência substitui a projeção automática. Na busca de prazo, cubra o horizonte inteiro.</p>
      {(['retornos','precos'] as const).map(k=><label>{k==='precos'?'Inflação':'Rendimento'} por mês (%)
        <textarea name={k} rows={2} value={dados[k]??''} placeholder="0,4; 0,1; -0,2" onInput={e=>manual(k,e.currentTarget.value)}/></label>)}
      {escolha.id==='manual'&&chave!=='i'&&<label>Referência da taxa informada
        <select value={origemManual} onChange={e=>{
          cancelar();indicar(e.currentTarget.value)
        }}>
          <option value="">Hipótese própria</option>
          {['Poupança','Selic','CDI','Ações'].map(nome=><option value={nome}>{nome} · manual</option>)}
        </select><small>Essa escolha identifica a origem. A identificação não altera a taxa digitada.</small></label>}</details>
    </fieldset>
    {!acessoWeb.aberto&&!perfil?(acessoWeb.conta?<a class="botao" href="#conta">Entrar para calcular</a>:<p role="alert">Cálculo indisponível nesta configuração.</p>):<>
    {acessoWeb.aberto&&<p>Grátis e sem limite de cálculos. Os dados do plano ficam nesta aba.</p>}
    {acessoWeb.franquia&&perfil&&<p role="status">{(perfil.offline?'Sessão local sem revalidação. Apenas franquia disponível no aparelho. ':'')+cota}</p>}
    {perfil&&(acessoWeb.assinatura||acessoWeb.bonus)&&<><label>Usar neste cálculo<select value={via} disabled={ocupado} onChange={e=>{cancelar();usarPlano(e.currentTarget.value as typeof via)}}>
      {acessoWeb.assinatura&&<option value="pago">Assinatura · verificar online</option>}
      {acessoWeb.bonus&&<option value="bonus">Bônus por compartilhamento · verificar online</option>}
      {produto.gratuito&&<option value="gratuito">{acessoWeb.aberto?'Acesso livre':'Franquia gratuita neste aparelho'}</option>}</select></label>
      <p role="status">{assinatura}</p></>}
    <button type="submit" aria-busy={ocupado} disabled={!permitido||ocupado}>{espera?'Aguardando índices…':ocupado?'Calculando…':'Calcular meu plano'}</button></>}
    {perfil&&cota.startsWith('Renovação')&&<p>Você pode aguardar a renovação com o rascunho aberto. Compartilhar o app é opcional e não libera bônus nas redes atuais.</p>}
    {ocupado&&<button type="button" onClick={cancelar}>Cancelar</button>}
    {status&&<p id="erro-formulario" tabindex={-1} role="alert">{status}</p>}</form>
    {perfil===titular.current&&(perfil||acessoWeb.aberto)&&lote&&<div id="resposta" ref={resultado} tabindex={-1} aria-live="polite"><Saida key={lote.ordem} contexto={lote.contexto} r={lote.resultado} rever={rever}/>
      {lote.resultado.estado==='unico'&&<><label id="guardar">Nome do plano nesta sessão<input placeholder="Ex. Viagem em julho" value={ref} maxLength={70} onInput={e=>rotulo(e.currentTarget.value)}/></label>
      <p role="status">{versoes.some(v=>v.lote===lote)?<>Plano guardado nesta aba. <a href="#meus-planos">Ver planos guardados</a></>:versoes.length>=10?<>Limite de dez planos. <a href="#meus-planos">Exclua um plano</a> para guardar outro.</>:'O nome é opcional. Recarregar ou fechar a aba apaga os planos.'}</p>
      <div class="acoes"><button disabled={versoes.length>=10||versoes.some(v=>v.lote===lote)} onClick={salvar}>Guardar nesta aba</button><a href="#editar">Rever premissas</a></div></>}
      {lote.recente&&<><h3>Inflação dos 12 meses mais recentes</h3><Saida r={lote.recente}/></>}
      {lote.adversa&&<><h3>Outra hipótese de inflação</h3><Saida r={lote.adversa}/></>}
      {lote.comparacao&&<><h3>Comparação</h3><Saida r={lote.comparacao}/></>}</div>}</>
}
