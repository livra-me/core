/*! Livra.me · JeanCarloEM.com · https://github.com/livra-me/core · MPL-2.0 · RCF.md FT-005 */
import Decimal from 'decimal.js-light'
import {validar, prazo, taxa, faixa, ler} from './validar'
import {campos,type Campo,type Entrada,type Resultado,type Linha} from './contrato'
import {longevidade,type Tabua,type Politica} from './premissas'
import config from '../../../config/produto.json'

/** Perfil 2.2. Vetores mensais em frações começam no primeiro vencimento. */
export type Pedido = Omit<Entrada,'criterio'> & {
  perfil:'2.2'; data:string; aporte:'anual'|'fixo'|'mensal'|'proprio'
  criterio:'igual'|'primeiro'|'ultimo'
  inflacaoMensal?:string; precos?:string[]; retornos?:string[]
  sazonal?:{pausas:number[];mes:number;reforco:string}
  retorno?:'bruto'|'liquido'; impostoGanho?:string; origem?:string
  calcularIdade?:'atual'|'final'|'aposentadoria'
  idade?:number;minimoRenda?:number;estimativa?:{tabua:Tabua;politica:Politica;extensao?:number}
}
/** Lançamento publicado. Movimentos, saldos e ajuste em centavos. */
export type Evento=Linha & {inicio:number;fim:number;mov:number;juro:number;ajuste:number;fator:number;parcelaReal:number;publicadoReal:number;desconto:number;reforco:number;correcao:number
  conferencia?:{diferenca:number;inferior:number;superior:number}}
/** Evidência da posição vizinha e da resposta. */
export type Ponto={valor:number;saldo:number;meta:number;viavel:boolean;deficit?:{mes:number;falta:number}}
/** Saída comum, sem conversão de um resultado inconclusivo em valor. */
export type Resposta=Omit<Resultado,'serie'> & {perfil:'2.2';serie?:Evento[];pontos:Ponto[];passos:number;entrada:Pedido;final?:number;limites?:[number,number];precisao?:number;
  unidade?:'meses'|'fracao'|'BRL';diagnostico?:{campo?:Campo;motivo:string}
  idades?:{atual:number;aposentadoria:number;final:number}
  sobrevida?:ReturnType<typeof longevidade>}
const D=Decimal.clone({precision:72,rounding:Decimal.ROUND_HALF_EVEN})
const zero=new D(0),um=new D(1)
/** A publicação falha se a representação em centavos perder resolução. */
function cents(x:Decimal){
  const n=x.times(100).toDecimalPlaces(0).toNumber()
  if(!Number.isSafeInteger(n)||Math.abs(n)>4e15) throw Error('precisao')
  return n
}

/** C3–C9. Executa em worker, sem relógio ou acesso externo. Somente a confirmação emite série. */
export function projetar(e:Pedido,sinal?:AbortSignal):Resposta{
  return simular(e,sinal,false)
}
/** X16. Todos os dados da capitalização são conhecidos. Não entra no solucionador. */
export function evoluir(e:Pedido):Resposta{
  return simular(e,undefined,true)
}
function simular(e:Pedido,sinal:AbortSignal|undefined,direto:boolean):Resposta{
  let avaliacoes=0,passos=0,alvo:Campo|undefined
  const pontos:Ponto[]=[]
  let limites:[number,number]|undefined,precisao:number|undefined
  const fim=(estado:Resultado['estado'],codigo:string,extra:Partial<Resposta>={}):Resposta=>
    ({estado,codigo,avaliacoes,passos,alvo,pontos,limites,precisao,versao:2,perfil:'2.2',motor:'ts-decimal',entrada:e,
      unidade:alvo?prazo(alvo)?'meses':taxa(alvo)?'fracao':'BRL':undefined,
      diagnostico:{campo:campos.includes(codigo as Campo)?codigo as Campo:alvo,motivo:codigo},...extra})
  try{
    if(sinal?.aborted)return fim('cancelado','abortado')
    if(e?.perfil!=='2.2'||typeof e.data!=='string'||!/^\d{4}-(0[1-9]|1[0-2])$/.test(e.data)||
      !['anual','fixo','mensal','proprio'].includes(e.aporte)||
      !['igual','primeiro','ultimo'].includes(e.criterio)||(e.alvo==='pi'?e.inflacaoMensal!==undefined||e.precos!==undefined:typeof e.inflacaoMensal!=='string'))throw Error('contrato')
    const {d,h,alvo:k}=validar({...e,criterio:'igual'},true)
    alvo=k
    const idade=e.idade??0,minimo=e.minimoRenda??0
    if(e.calcularIdade!==undefined&&(e.relacao!=='renda'||e.estimativa||!['atual','final','aposentadoria'].includes(e.calcularIdade)||
        (e.calcularIdade==='atual'?(k!=='na'||e.idade!==undefined||!e.horizonteMeses||e.vincular):
        (k!==(e.calcularIdade==='final'?'na':'nm')||e.idade===undefined))))throw Error('idade')
    const sazonal=e.sazonal
    const mesBase=Number(e.data.slice(5))
    if(sazonal!==undefined){
      if(!sazonal||!Array.isArray(sazonal.pausas)||sazonal.pausas.length>12||
        new Set(sazonal.pausas).size!==sazonal.pausas.length||
        ![...sazonal.pausas,sazonal.mes].every(x=>Number.isInteger(x)&&x>=1&&x<=12)||
        e.relacao==='retirada')throw Error('calendario')
      ler('pm',sazonal.reforco,h)
    }
    if(e.impostoGanho!==undefined){
      ler('ir',e.impostoGanho,h)
      if(e.retorno!=='bruto'||e.liquido)throw Error('imposto-duplicado')
    }
    const irGanho=new D(e.impostoGanho??0)
    if(e.retorno!==undefined&&!['bruto','liquido'].includes(e.retorno)||
      !Number.isInteger(idade)||idade<0||idade>1440||!Number.isInteger(minimo)||minimo<0||minimo>1440||
      e.estimativa&&(!e.vincular||e.idade===undefined)||
      e.vincular&&e.horizonteMeses===undefined&&!e.estimativa||
      e.vincular&&idade+h>1440&&!e.estimativa||
      !e.vincular&&idade+d.nm+d.na>1440||
      e.aporte!=='proprio'&&(d.cm!==0||k==='cm')||e.retornos&&k==='i'||
      taxa(k)&&e.criterio!=='igual')throw Error('conflito')
    const teto=Math.min(h,1440-idade)
    const maxMes=prazo(k)?teto-d.na-d.nm-(e.vincular?minimo:0):e.vincular?teto:d.na+d.nm
    if(maxMes<0||!e.vincular&&k!=='na'&&d.na<minimo||e.vincular&&!e.estimativa&&teto-d.nm<minimo)
      throw Error('duracao')
    const cobertura=prazo(k)||e.vincular?teto:maxMes
    for(const v of [e.precos,e.retornos])if(v!==undefined){
      if(!Array.isArray(v)||v.length>1440)throw Error('serie')
      if(v.length<cobertura)throw Error('serie')
      for(const x of v)ler('i',x,h)
    }
    // F segue sem reinício na aposentadoria. Em busca de prazo só o prefixo conhecido é reutilizado.
    const F=[um]
    if(k!=='pi')for(let m=1;m<=cobertura;m++)F.push(F[m-1]!.times(um.plus(e.precos?.[m-1]??e.inflacaoMensal!)))
    const escala=prazo(k)?1:taxa(k)?1e12:100
    const [a,b]=faixa(k,maxMes)
    const min=k==='na'?minimo:Math.round(a*escala),max=Math.round(b*escala)
    if(max<min)throw Error('duracao')
    limites=[min/escala,max/escala];precisao=1/escala
    const serie:Evento[]=[]
    // Ao variar só o fim da mesma trajetória, continuar do mês anterior evita custo quadrático.
    let prefixo:{n:number;B:Decimal;extra:Decimal;viavel:boolean;deficit?:Ponto['deficit']}|undefined
    /** Avalia a grade inteira, conservando o resíduo bruto até a decisão. */
    function avaliar(g:number,emitir=false){
      if(++avaliacoes>config.limiteAvaliacoes||sinal?.aborted)throw Error('limite')
      const valor=new D(g).div(escala)
      const num=(c:Campo)=>c===k?valor:new D(e.dados[c]??0)
      const nm=k==='nm'?g:d.nm
      const sobrevida=e.estimativa?longevidade(idade+nm,e.estimativa.tabua,e.estimativa.politica,e.estimativa.extensao):undefined
      if(sobrevida&&(sobrevida.H-idade>teto||sobrevida.na<minimo))throw Error('longevidade')
      const na=sobrevida?.na??(e.vincular?h-nm:k==='na'?g:d.na)
      if(k==='pi')for(let m=1;m<=nm+na;m++)F[m]=F[m-1]!.times(um.plus(valor))
      const mi=num('mi'),pm=num('pm'),i=num('i'),cm=um.plus(num('cm')),ca=um.plus(num('ca'))
      const liquido=um.minus(num('ir'))
      const pa=num('pa').div(liquido)
      let B=mi,principal=mi,depositos=mi,saques=zero,ganhoReal=zero,acum=zero,extra=um
      let viavel=true,deficit:Ponto['deficit']
      if(emitir)serie.push({mes:0,saldo:+B,real:+B,principal:+B,fluxo:0,juros:0,acumulados:0,
        ganhoReal:0,perda:0,depositos:+B,saques:0,inicio:cents(B),fim:cents(B),mov:0,juro:0,ajuste:0,fator:1,parcelaReal:0,publicadoReal:0,desconto:0,reforco:0,correcao:0})
      let primeiro=1
      if(!emitir&&prefixo&&prefixo.n+1===nm+na){
        B=prefixo.B;extra=prefixo.extra;viavel=prefixo.viavel;deficit=prefixo.deficit;primeiro=nm+na
      }
      for(let m=primeiro;m<=nm+na;m++){
        if(++passos>config.limitePassos)throw Error('limite')
        const r=m>nm,t=r?m-nm:m,f=F[m]!
        if(t===1){extra=um;acum=zero}
        else if(t%12===1)extra=extra.times(r?ca:cm)
        const correcao=r?(e.base==='hoje'?f:um):e.aporte==='anual'?F[12*Math.floor((t-1)/12)]!:
          e.aporte==='mensal'?f:um
        const mes=(mesBase+m-1)%12+1
        const regular=r?pa:sazonal?.pausas.includes(mes)?zero:pm
        const reforco=!r&&mes===sazonal?.mes?new D(sazonal.reforco):zero
        const parcela=regular.times(correcao).times(extra)
        const fluxo=r?parcela.neg():parcela.plus(reforco)
        const anterior=B,bruto=B.times(e.retornos?.[m-1]??i)
        const desconto=bruto.gt(0)?bruto.times(irGanho):zero
        const j=bruto.minus(desconto)
        B=B.plus(j).plus(fluxo)
        if(B.lt(0)){
          viavel=false
          if(!deficit&&Number.isFinite(+B))deficit={mes:m,falta:-(+B)}
        }
        if(emitir){
          const inicio=cents(anterior),fim=cents(B),mov=cents(fluxo),juro=cents(j)
          const ajuste=fim-inicio-mov-juro
          if(Math.abs(ajuste)>2||!Number.isFinite(+f)||f.toNumber()===0)throw Error('precisao')
          if(r)saques=saques.minus(fluxo);else depositos=depositos.plus(fluxo)
          acum=acum.plus(j)
          // ΔG = (juros líquidos − saldo anterior × inflação do mês) / fator.
          const indice=k==='pi'?valor:e.precos?.[m-1]??e.inflacaoMensal!
          ganhoReal=ganhoReal.plus(j.minus(anterior.times(indice)).div(f))
          const real=B.div(f)
          const liquidoDeFluxos=depositos.minus(saques)
          principal=B.lt(0)||liquidoDeFluxos.lt(0)?zero:B.lt(liquidoDeFluxos)?B:liquidoDeFluxos
          cents(real);cents(depositos);cents(saques)
          const emReais=(centavos:number)=>cents(new D(centavos).div(100).times(r?liquido:1).div(f))
          const publicado=emReais(Math.abs(mov)),publicadoReal=publicado/100
          const ideal=fluxo.abs().div(f).times(r?liquido:1)
          const diferenca=r?publicado-cents(ideal):0
          const conferencia=diferenca?{diferenca,inferior:emReais(Math.max(0,-mov-1)),superior:emReais(-mov+1)}:undefined
          serie.push({mes:m,desconto:cents(desconto),reforco:cents(reforco),correcao:cents(parcela)-cents(regular),publicadoReal,conferencia,inicio,fim,mov,juro,ajuste,fator:+f,parcelaReal:+ideal,
            saldo:+B,real:+real,principal:+principal,fluxo:+fluxo,juros:+j,acumulados:+acum,ganhoReal:+ganhoReal,
            perda:+B.minus(real),depositos:+depositos,saques:+saques})
        }
      }
      if(!emitir&&(k==='na'||k==='nm'&&e.relacao==='patrimonio'))prefixo={n:nm+na,B,extra,viavel,deficit}
      const saldo=e.relacao==='patrimonio'?B.times(liquido):B
      const meta=num('mf').times(e.base==='hoje'&&e.relacao==='patrimonio'?F[nm]!:um)
      if(!taxa(k)&&!Number.isFinite(+B))throw Error('precisao')
      const diff=saldo.toDecimalPlaces(2).cmp(meta.toDecimalPlaces(2))
      return {valor:+valor,deficit,sobrevida,disponivel:saldo,custo:meta,erro:saldo.minus(meta),publicado:k==='mf'?cents(saldo):0,saldo:+saldo,meta:+meta,bruto:+B,viavel,diff,residuo:+saldo.minus(meta)}
    }
    if(direto){
      if(k!=='mf'||e.relacao!=='patrimonio'||e.base!=='futura'||!e.serie||e.liquido||d.nm<1)throw Error('contrato')
      const r=avaliar(0,true)
      if(!r.viavel||serie.length!==d.nm+1)throw Error('precisao')
      return fim('unico','evolucao',{serie,final:r.bruto,valor:r.publicado/100})
    }
    type Amostra=ReturnType<typeof avaliar>
    const incluir=(r:Amostra)=>{
      if(Number.isFinite(r.saldo)&&Number.isFinite(r.meta)&&!pontos.some(p=>p.valor===r.valor))
        pontos.push({valor:r.valor,saldo:r.saldo,meta:r.meta,viavel:r.viavel,deficit:r.deficit})
    }
    const aceita=(r:Amostra)=>r.viavel&&(e.criterio==='igual'?r.diff===0:r.diff>=0)
    let escolhido:number|undefined
    // Saldo futuro é uma leitura direta, sem procurar uma meta monetária fictícia.
    if(k==='mf'&&(e.base==='futura'||e.relacao==='retirada')&&e.criterio==='igual'){
      const r=avaliar(0)
      if(!r.viavel||r.saldo>max/100){
        incluir(r)
        return fim('nenhum',r.viavel?'fora-da-faixa':'deficit')
      }
      escolhido=r.publicado
    }else if(taxa(k)){
      // Buscar a raiz antes de arredondar. Em π descontar ao fim de A preserva o sinal:
      // cada aporte tem expoente <= nm e cada retirada expoente > nm.
      // Numa meta nominal constante, só os depósitos indexados variam com π.
      // O saldo cresce com o índice. Sem depósito corrigido o resíduo é constante.
      const cresce=k==='cm'||k==='i'||k==='pi'&&e.base==='futura'
      const sinal=(r:Amostra)=>r.erro.cmp(0)*(cresce?1:-1)
      const esq=avaliar(min),dir=avaliar(max)
      if(sinal(esq)===0&&sinal(dir)===0)return fim('indeterminado','identidade')
      if(sinal(esq)>0||sinal(dir)<0){incluir(esq);incluir(dir);return fim('nenhum','fora-da-faixa')}
      let l=min,u=max
      while(l<u){
        const m=l+Math.floor((u-l)/2)
        if(sinal(avaliar(m))>=0)u=m;else l=m+1
      }
      const candidatos=[l-1,l].filter(g=>g>=min&&g<=max).map(g=>({g,r:avaliar(g)}))
      candidatos.forEach(({r})=>incluir(r))
      const exata=candidatos.find(({r})=>r.erro.isZero())
      if(exata&&exata.r.viavel)escolhido=exata.g
      else escolhido=candidatos.filter(({r})=>aceita(r)).sort((a,b)=>a.r.erro.abs().cmp(b.r.erro.abs())||Math.abs(a.g%2)-Math.abs(b.g%2))[0]?.g
    }else if(k==='nm'&&e.vincular&&!e.estimativa&&d.ca===0&&e.criterio==='primeiro'){
      // Com H fixo e sem adicional de renda, adiar R troca um saque por um
      // aporte não negativo. Todos os fluxos seguintes permanecem idênticos.
      // A evolução do saldo é crescente no saldo anterior, inclusive após IR.
      let l=min,u=max+1
      while(l<u){
        const m=l+Math.floor((u-l)/2)
        if(aceita(avaliar(m)))u=m
        else l=m+1
      }
      if(l<=max)escolhido=l
      else incluir(avaliar(max))
    }else if(prazo(k)){
      const opcoes:number[]=[]
      let abaixo:Amostra|undefined,acima:Amostra|undefined
      // Em R sem residual, uma retirada que esgota o saldo não se recupera.
      const crescente=k==='na'&&d.mf===0
      const reverso=e.criterio==='ultimo'&&!crescente
      for(let m=reverso?max:min;m>=min&&m<=max;m+=reverso?-1:1){
        const atual=avaliar(m)
        if(atual.erro.lt(0)){
          if(!abaixo||atual.erro.gt(abaixo.erro))abaixo=atual
        }else if(!acima||atual.erro.lt(acima.erro))acima=atual
        if(crescente&&!atual.viavel)break
        if(aceita(atual)){
          opcoes.push(m)
          if(e.criterio==='primeiro'||reverso)break
        }
      }
      if(e.criterio==='igual'&&opcoes.length>1)return fim(opcoes.length===max-min+1?'indeterminado':'multiplo','prazos',{candidatos:opcoes})
      if(!opcoes.length){if(abaixo)incluir(abaixo);if(acima)incluir(acima)}
      escolhido=opcoes.at(e.criterio==='ultimo'?-1:0)
    }else{
      // O saldo descontado cresce em mi, pm, cm e i até a fronteira de viabilidade.
      // Em pa, ca, ir ou meta o sentido se inverte. Buscar o primeiro ponto que cruza o piso.
      const cresce=k==='mi'||k==='pm'
      const inicio=avaliar(min),fimFaixa=avaliar(max)
      if(e.criterio==='igual'&&aceita(inicio)&&aceita(fimFaixa))return fim('indeterminado','intervalo',{candidatos:[inicio.valor,fimFaixa.valor]})
      const extremo=e.criterio==='ultimo'?max:min
      if(e.criterio!=='igual'&&aceita(extremo===max?fimFaixa:inicio))escolhido=extremo
      else{
        // Saldo afim em todo o intervalo financiável. O limiar público depende do
        // arredondamento da outra ponta. Confirmar a fronteira e o vizinho antes de aceitar.
        const cruzou=(r:Amostra)=>cresce?r.viavel&&r.diff>=0:!r.viavel||r.diff<0
        const inclinacao=fimFaixa.erro.minus(inicio.erro).div(max-min)
        let l=min,u=max+1
        if(!inclinacao.isZero()){
          const baseMinima=inicio.custo.toDecimalPlaces(2).minus('0.005')
          const piso=baseMinima.lt(0)?zero:baseMinima
          const limite=k==='mf'?inicio.disponivel.toDecimalPlaces(2).plus('0.005').neg():piso
          const origem=k==='mf'?inicio.custo.neg():inicio.disponivel
          const aproximado=limite.minus(origem).div(inclinacao).toDecimalPlaces(0,D.ROUND_FLOOR).toNumber()
          if(Number.isSafeInteger(aproximado)&&aproximado>=min&&aproximado<=max){
            const inferior=Math.max(min,aproximado-1),superior=Math.min(max,aproximado+2)
            if(!cruzou(avaliar(inferior)))l=inferior+1
            if(cruzou(avaliar(superior)))u=superior
          }
        }
        while(l<u){
          const mid=l+Math.floor((u-l)/2)
          if(cruzou(avaliar(mid)))u=mid;else l=mid+1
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
    if(escolhido===undefined)return fim('nenhum',pontos.some(p=>p.deficit)&&pontos.every(p=>!p.viavel)?'deficit':'grade')
    const viz=escolhido+(e.criterio==='ultimo'?1:-1)
    if(viz>=min&&viz<=max)incluir(avaliar(viz))
    const r=avaliar(escolhido,!!e.serie)
    if(!aceita(r)||!Number.isFinite(r.bruto)||Math.abs(r.bruto)>4e13)throw Error('precisao')
    incluir(r)
    const nm=k==='nm'?r.valor:d.nm
    const na=r.sobrevida?.na??(e.vincular?h-nm:k==='na'?r.valor:d.na)
    const atual=e.calcularIdade==='atual'?h-nm-na:e.idade
    const idades=atual===undefined?undefined:{atual,aposentadoria:atual+nm,final:atual+nm+na}
    return fim('unico','verificado',{idades,valor:r.valor,sobrevida:r.sobrevida,final:r.bruto,residuo:r.residuo,...(e.serie?{serie}:{})})
  }catch(err){
    const codigo=err instanceof Error?err.message:'contrato'
    return fim(sinal?.aborted?'cancelado':['precisao','limite','longevidade'].includes(codigo)?'inconclusivo':
      ['faltam-dados','escolha-alvo'].includes(codigo)?'indeterminado':'invalido',codigo)
  }
}
