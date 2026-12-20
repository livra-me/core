// Livra.me · JeanCarloEM.com · https://github.com/livra-me/core · Proprietário · RCF.md FT-005
import {fase,par} from './calculos'
import {validar,faixa,prazo,taxa} from './validar'
import type {Entrada,Resultado,Fase,Linha,Campo,Estado,Observar} from './contrato'
import config from '../../../config/produto.json'

// C5. Bisseção protegida é o único refinador. Sem monotonicidade provada não se escolhe raiz.
function refinar(min:number,max:number,f:(v:number)=>number){
  const a=f(min), b=f(max)
  if(a===b) return a===0?'identidade':'fora'
  if(a===0) return min
  if(b===0) return max
  if(Math.sign(a)===Math.sign(b)) return 'fora'
  for(let n=0;n<64;n++){
    const m=(min+max)/2
    if(m===max||m===min) break
    const r=f(m)
    if(!r) return m
    if(Math.sign(r)===Math.sign(a)) min=m
    else max=m
  }
  return (min+max)/2
}

/** Referência experimental histórica da FT-005. O produto usa projetar no perfil 2.2. */
export function motor(fluxo:Fase,nome:string){
  return async function resolver(e:Entrada,sinal?:AbortSignal):Promise<Resultado>{
    let alvo:Campo|undefined,avaliacoes=0
    const fim=(estado:Estado,codigo:string,extra:Partial<Resultado>={}):Resultado=>
      ({estado,codigo,versao:2,motor:nome,alvo,avaliacoes,...extra})
    try{
      if(sinal?.aborted) return fim('cancelado','interrompido')
      const v=validar(e)
      const {d,h,inflacao}=v
      const k=alvo=v.alvo
      const [min,max]=faixa(k,h-d.nm-d.na)
      const hoje=e.base==='hoje'
      const renda=e.relacao==='renda'
      const avaliar=(x:number,observar?:Observar)=>{
        if(++avaliacoes>config.limiteAvaliacoes) throw Error('limite')
        d[k]=x
        if(e.vincular) d.na=h-d.nm
        const fator=(c:number)=> (hoje?(1+c)**(d.nm/12):1)/(1-d.ir)
        const capital=fluxo(d.mi,d.pm,d.nm,d.i,d.cm,observar)
        const saldo=fluxo(capital,-d.pa*(renda?fator(d.ca):1),d.na,d.i,d.ca,observar)
        const meta=d.mf*fator(d.cm)
        if(![capital,saldo,meta].every(Number.isFinite)||
          (d.mi>0&&d.pm===0&&capital===0&&k!=='i')||
          (d.mf>0&&meta===0)) throw Error('precisao')
        return saldo-meta
      }
      let x:number
      if(prazo(k)){
        const candidatos:number[]=[]
        const desigual=e.criterio==='primeiro'||e.criterio==='ultimo'
        for(let t=0;t<=max;t++){
          const r=avaliar(t)
          if(desigual?r>=0:par(r)===0) candidatos.push(t)
        }
        if(!candidatos.length) return fim('nenhum','prazo')
        if(!desigual&&candidatos.length>1)
          return fim(candidatos.length===max+1?'indeterminado':'multiplo','prazos',{candidatos})
        x=e.criterio==='ultimo'?candidatos.at(-1)!:candidatos[0]!
      }else{
        let solucao:number|'fora'|'identidade'
        if(!taxa(k)){
          // Linearidade por superposição. Isolar o coeficiente evita subtrair saldos grandes.
          const b=avaliar(0)
          const original={...d}
          d.mi=d.mf=d.pm=d.pa=0
          const a=avaliar(1)
          Object.assign(d,original)
          solucao=a===0?(b===0?'identidade':'fora'):-b/a
        }else{
          if(k==='cm'&&hoje&&!renda&&d.mf>0&&d.pm>0&&d.nm>12)
            return fim('inconclusivo','monotonicidade')
          // Em i, o saldo descontado cresce com a taxa nas fases de saques após acumular.
          // Em ca, o saque cresce. Em cm isolado os aportes crescem. IR aumenta a meta.
          solucao=refinar(min,max,avaliar)
        }
        if(solucao==='identidade') return fim('indeterminado','identidade')
        if(solucao==='fora') return fim('nenhum','fora-da-faixa')
        x=par(solucao,taxa(k)?12:2)
        if(!taxa(k)&&Number.isFinite(solucao)&&
          (Math.abs(Math.abs(solucao*100%1)-0.5)<1e-6||Math.abs(solucao)>1e7)){
          x=(await import('./precisao')).confirmar(e,d,k)
          if(sinal?.aborted) return fim('cancelado','interrompido')
        }
        if(!Number.isFinite(x)) throw Error('precisao')
        if(x<min||x>max) return fim('nenhum','fora-da-faixa')
      }
      const serie:Linha[]=[]
      let principal=k==='mi'?x:d.mi,liquidos=principal,acumulados=0,depositos=0,saques=0
      const linha:Observar=(saldo,juros,fluxo)=>{
        const mes=serie.length
        if(mes===d.nm+1){ principal=serie[mes-1]!.saldo; acumulados=0 }
        const deflator=(1+inflacao)**mes
        const real=saldo/deflator
        if(!Number.isFinite(real)||!Number.isFinite(deflator)) throw Error('precisao')
        principal+=mes<=d.nm?fluxo:Math.min(0,juros+fluxo)
        acumulados+=juros
        depositos+=Math.max(0,fluxo)
        saques-=Math.min(0,fluxo)
        liquidos+=fluxo/deflator
        serie.push({mes,saldo,juros,fluxo,principal,acumulados,real,ganhoReal:real-liquidos,
          perda:saldo-real,depositos,saques})
      }
      if(e.serie) linha(principal,0,0)
      const residuo=avaliar(x,e.serie?linha:undefined)
      if((!e.criterio||e.criterio==='igual')&&Math.abs(residuo)>0.005000000001)
        return fim('inconclusivo','grade',{residuo,candidatos:[x]})
      return fim('unico','verificado',{valor:x,residuo,...(e.serie?{serie}:{})})
    }catch(erro){
      const codigo=erro instanceof Error?erro.message:'contrato'
      return fim(['limite','precisao'].includes(codigo)?'inconclusivo':
        ['faltam-dados','escolha-alvo'].includes(codigo)?'indeterminado':'invalido',codigo)
    }
  }
}
export const resolver=motor(fase,'ts-v2')
