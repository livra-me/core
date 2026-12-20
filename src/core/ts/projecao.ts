/*! Livra.me · JeanCarloEM.com · https://github.com/livra-me/core · Proprietário · RCF.md FT-005 */
import Decimal from 'decimal.js'
import {validar, prazo, taxa, faixa, ler} from './validar'
import type {Campo, Entrada, Resultado, Linha} from './contrato'
import config from '../../../config/produto.json'

/** Perfil 2.2. Vetores mensais em frações começam no primeiro vencimento. */
export type Pedido = Omit<Entrada,'criterio'> & {
  perfil:'2.2'; data:string; aporte:'anual'|'fixo'|'mensal'|'proprio'
  criterio:'igual'|'primeiro'|'ultimo'
  inflacaoMensal:string; precos?:string[]; retornos?:string[]
}
/** Lançamento publicado. Movimentos, saldos e ajuste em centavos. */
export type Evento=Linha & {inicio:number;fim:number;mov:number;juro:number;ajuste:number;fator:number;parcelaReal:number;publicadoReal:number}
/** Evidência da posição vizinha e da resposta. */
export type Ponto={valor:number;saldo:number;meta:number;viavel:boolean}
/** Saída comum, sem conversão de um resultado inconclusivo em valor. */
export type Resposta=Omit<Resultado,'serie'> & {perfil:'2.2';serie?:Evento[];pontos:Ponto[];passos:number;entrada:Pedido;final?:number}
const D=Decimal.clone({precision:55,rounding:Decimal.ROUND_HALF_EVEN})
const zero=new D(0),um=new D(1)
/** A publicação falha se a representação em centavos perder resolução. */
function cents(x:Decimal){
  const n=x.times(100).toDecimalPlaces(0).toNumber()
  if(!Number.isSafeInteger(n)||Math.abs(n)>4e15) throw Error('precisao')
  return n
}

/** C3–C9. Executa em worker, sem relógio ou acesso externo. Somente a confirmação emite série. */
export function projetar(e:Pedido,sinal?:AbortSignal):Resposta{
  let avaliacoes=0,passos=0,alvo:Campo|undefined
  const pontos:Ponto[]=[]
  const fim=(estado:Resultado['estado'],codigo:string,extra:Partial<Resposta>={}):Resposta=>
    ({estado,codigo,avaliacoes,passos,alvo,pontos,versao:2,perfil:'2.2',motor:'ts-decimal',entrada:e,...extra})
  try{
    if(sinal?.aborted)return fim('cancelado','abortado')
    if(e?.perfil!=='2.2'||!/^\d{4}-(0[1-9]|1[0-2])$/.test(e.data)||
      !['anual','fixo','mensal','proprio'].includes(e.aporte)||
      !['igual','primeiro','ultimo'].includes(e.criterio)||typeof e.inflacaoMensal!=='string')throw Error('contrato')
    const {d,h,alvo:k}=validar({...e,criterio:'igual'})
    alvo=k
    if(e.vincular&&e.horizonteMeses===undefined||
      e.aporte!=='proprio'&&(d.cm!==0||k==='cm')||e.retornos&&k==='i'||
      taxa(k)&&e.criterio!=='igual')throw Error('conflito')
    const maxMes=prazo(k)?h-d.na-d.nm:e.vincular?h:d.na+d.nm
    const cobertura=prazo(k)||e.vincular?h:maxMes
    for(const v of [e.precos,e.retornos])if(v!==undefined){
      if(!Array.isArray(v)||v.length<cobertura||v.length>1440)throw Error('serie')
      for(const x of v)ler('i',x,h)
    }
    // F segue sem reinício na aposentadoria. Em busca de prazo só o prefixo conhecido é reutilizado.
    const F=[um]
    for(let m=1;m<=cobertura;m++)F.push(F[m-1]!.times(um.plus(e.precos?.[m-1]??e.inflacaoMensal)))
    const escala=prazo(k)?1:taxa(k)?1e12:100
    const [a,b]=faixa(k,maxMes)
    const min=Math.round(a*escala),max=Math.round(b*escala)
    const serie:Evento[]=[]
    // Ao variar só o fim da mesma trajetória, continuar do mês anterior evita custo quadrático.
    let prefixo:{n:number;B:Decimal;extra:Decimal;viavel:boolean}|undefined
    /** Avalia a grade inteira, conservando o resíduo bruto até a decisão. */
    function avaliar(g:number,emitir=false){
      if(++avaliacoes>config.limiteAvaliacoes||sinal?.aborted)throw Error('limite')
      const valor=new D(g).div(escala)
      const num=(c:Campo)=>c===k?valor:new D(e.dados[c]??0)
      const nm=k==='nm'?g:d.nm,na=e.vincular?h-nm:k==='na'?g:d.na
      const mi=num('mi'),pm=num('pm'),i=num('i'),cm=um.plus(num('cm')),ca=um.plus(num('ca'))
      const liquido=um.minus(num('ir'))
      const pa=num('pa').div(liquido)
      let B=mi,principal=mi,depositos=mi,saques=zero,fluxos=mi,acum=zero,extra=um
      let viavel=true
      if(emitir)serie.push({mes:0,saldo:+B,real:+B,principal:+B,fluxo:0,juros:0,acumulados:0,
        ganhoReal:0,perda:0,depositos:+B,saques:0,inicio:cents(B),fim:cents(B),mov:0,juro:0,ajuste:0,fator:1,parcelaReal:0,publicadoReal:0})
      let primeiro=1
      if(!emitir&&prefixo&&prefixo.n+1===nm+na){
        B=prefixo.B;extra=prefixo.extra;viavel=prefixo.viavel;primeiro=nm+na
      }
      for(let m=primeiro;m<=nm+na;m++){
        if(++passos>config.limitePassos)throw Error('limite')
        const r=m>nm,t=r?m-nm:m,f=F[m]!
        if(t===1){extra=um;acum=zero}
        else if(t%12===1)extra=extra.times(r?ca:cm)
        const correcao=r?(e.base==='hoje'?f:um):e.aporte==='anual'?F[12*Math.floor((t-1)/12)]!:
          e.aporte==='mensal'?f:um
        const fluxo=(r?pa.neg():pm).times(correcao).times(extra)
        const anterior=B,j=B.times(e.retornos?.[m-1]??i)
        B=B.plus(j).plus(fluxo)
        if(B.lt(0))viavel=false
        if(emitir){
          const inicio=cents(anterior),fim=cents(B),mov=cents(fluxo),juro=cents(j)
          const ajuste=fim-inicio-mov-juro
          if(Math.abs(ajuste)>2||!Number.isFinite(+f)||f.toNumber()===0)throw Error('precisao')
          if(r)saques=saques.minus(fluxo);else depositos=depositos.plus(fluxo)
          acum=acum.plus(j)
          fluxos=fluxos.plus(fluxo.div(f))
          const real=B.div(f)
          principal=D.max(0,D.min(B,depositos.minus(saques)))
          cents(real);cents(depositos);cents(saques)
          const publicadoReal=cents(new D(Math.abs(mov)).div(100).times(r?liquido:1).div(f))/100
          serie.push({mes:m,publicadoReal,inicio,fim,mov,juro,ajuste,fator:+f,parcelaReal:+fluxo.abs().div(f).times(r?liquido:1),
            saldo:+B,real:+real,principal:+principal,fluxo:+fluxo,juros:+j,acumulados:+acum,ganhoReal:+real.minus(fluxos),
            perda:+B.minus(real),depositos:+depositos,saques:+saques})
        }
      }
      if(!emitir&&(k==='na'||k==='nm'&&e.relacao==='patrimonio'))prefixo={n:nm+na,B,extra,viavel}
      const saldo=e.relacao==='patrimonio'?B.times(liquido):B
      const meta=num('mf').times(e.base==='hoje'&&e.relacao==='patrimonio'?F[nm]!:um)
      if(!taxa(k)&&!Number.isFinite(+B))throw Error('precisao')
      const diff=saldo.toDecimalPlaces(2).cmp(meta.toDecimalPlaces(2))
      return {valor:+valor,publicado:k==='mf'?cents(saldo):0,saldo:+saldo,meta:+meta,bruto:+B,viavel,diff,residuo:+saldo.minus(meta)}
    }
    type Amostra=ReturnType<typeof avaliar>
    const incluir=(r:Amostra)=>{
      if(Number.isFinite(r.saldo)&&Number.isFinite(r.meta)&&!pontos.some(p=>p.valor===r.valor))
        pontos.push({valor:r.valor,saldo:r.saldo,meta:r.meta,viavel:r.viavel})
    }
    const aceita=(r:Amostra)=>r.viavel&&(e.criterio==='igual'?r.diff===0:r.diff>=0)
    let escolhido:number|undefined
    // Saldo futuro é uma leitura direta, sem procurar uma meta monetária fictícia.
    if(k==='mf'&&(e.base==='futura'||e.relacao==='retirada')&&e.criterio==='igual'){
      const r=avaliar(0)
      if(!r.viavel||r.saldo>max/100)return fim('nenhum','fora-da-faixa')
      escolhido=r.publicado
    }else if(prazo(k)){
      const opcoes:number[]=[]
      // Em R sem residual, uma retirada que esgota o saldo não se recupera.
      const crescente=k==='na'&&d.mf===0
      const reverso=e.criterio==='ultimo'&&!crescente
      for(let m=reverso?max:0;m>=0&&m<=max;m+=reverso?-1:1){
        const atual=avaliar(m)
        if(crescente&&!atual.viavel)break
        if(aceita(atual)){
          opcoes.push(m)
          if(e.criterio==='primeiro'||reverso)break
        }
      }
      if(e.criterio==='igual'&&opcoes.length>1)return fim(opcoes.length===max+1?'indeterminado':'multiplo','prazos',{candidatos:opcoes})
      escolhido=opcoes.at(e.criterio==='ultimo'?-1:0)
    }else{
      // O saldo descontado cresce em mi, pm, cm e i até a fronteira de viabilidade.
      // Em pa, ca, ir ou meta o sentido se inverte. Buscar o primeiro ponto que cruza o piso.
      const cresce=['mi','pm','cm','i'].includes(k)
      const inicio=avaliar(min),fimFaixa=avaliar(max)
      if(e.criterio==='igual'&&aceita(inicio)&&aceita(fimFaixa))return fim('indeterminado','intervalo',{candidatos:[inicio.valor,fimFaixa.valor]})
      const extremo=e.criterio==='ultimo'?max:min
      if(e.criterio!=='igual'&&aceita(extremo===max?fimFaixa:inicio))escolhido=extremo
      else{
        let l=min,u=max+1
        while(l<u){
          const mid=l+Math.floor((u-l)/2),r=avaliar(mid)
          const cruzou=cresce?r.viavel&&r.diff>=0:!r.viavel||r.diff<0
          if(cruzou)u=mid;else l=mid+1
        }
        const g=cresce?l:l-1
        for(const v of [l-1,l])if(v>=min&&v<=max)incluir(avaliar(v))
        if(g>=min&&g<=max&&aceita(avaliar(g))){
          escolhido=g
          const viz=g+(cresce?1:-1)
          if(e.criterio==='igual'&&viz>=min&&viz<=max&&aceita(avaliar(viz)))
            return fim('multiplo','grade',{candidatos:[g/escala,viz/escala]})
        }
      }
    }
    if(escolhido===undefined)return fim('nenhum','grade')
    const viz=escolhido+(e.criterio==='ultimo'?1:-1)
    if(viz>=min&&viz<=max)incluir(avaliar(viz))
    const r=avaliar(escolhido,!!e.serie)
    if(!aceita(r)||!Number.isFinite(r.bruto)||Math.abs(r.bruto)>4e13)throw Error('precisao')
    incluir(r)
    return fim('unico','verificado',{valor:r.valor,final:r.bruto,residuo:r.residuo,...(e.serie?{serie}:{})})
  }catch(err){
    const codigo=err instanceof Error?err.message:'contrato'
    return fim(sinal?.aborted?'cancelado':['precisao','limite'].includes(codigo)?'inconclusivo':
      ['faltam-dados','escolha-alvo'].includes(codigo)?'indeterminado':'invalido',codigo)
  }
}
