// Livra.me · JeanCarloEM.com · https://github.com/livra-me/core · MPL-2.0 · RCF.md FT-005
import {writeFileSync,readFileSync} from 'node:fs'
import {cpus,release} from 'node:os'
import {createHash} from 'node:crypto'
import {fase} from '../src/core/ts/calculos'
import {criarWasm} from '../src/core/ts/wasm'
import {test,expect} from 'vitest'
import {motor} from '../src/core/ts'
import type {Entrada,Estado,Fase} from '../src/core/ts/contrato'
import {oraculo} from '../tests/oraculo'
import {base} from '../tests/vetores'
import {execFileSync} from 'node:child_process'

test('N5 · ensaio exploratório de saldo, lote de 100',()=>{
  const bytes=readFileSync('dist/core/motor.wasm')
  const wasm=criarWasm(new WebAssembly.Module(bytes))
  const amostras:Record<string,number[]>={}
  for(const n of [1,12,360,840,1320,1440]){
    const motores=[fase,wasm.fase]
    for(let t=0;t<110;t++){
      motores.reverse()
      for(const f of motores){
        const id=(f===fase?'ts':'wasm')+n
        let soma=0
        const inicio=performance.now()
        for(let j=0;j<100;j++) soma+=f(j,100,n,0.005,0.03)
        const ms=performance.now()-inicio
        expect(soma).toBeGreaterThan(0)
        if(t>=10) (amostras[id]??=[]).push(ms)
      }
    }
  }
  for(const [id,a] of Object.entries(amostras)){
    const ordem=a.slice().sort((a,b)=>a-b)
    console.log(id,ordem[49]!.toFixed(4),ordem[94]!.toFixed(4))
  }
  writeFileSync('dist/core/amostras.json',JSON.stringify({cpu:cpus()[0]?.model,so:release(),
    node:process.version,sha256:createHash('sha256').update(bytes).digest('hex'),amostras}))
})

/** Domínio v2 comum. Casos fechados por aritmética direta ou soma decimal independente. */
function corpus(){
  const casos:[string,Partial<Entrada>,Estado,number?][]=[
    ['taxa',{alvo:'i',dados:{mi:'100',pm:'10',nm:2,mf:'122.11',cm:'0'}},'unico',0.01],
    ['aporte',{alvo:'pm',dados:{mi:'0',nm:12,mf:'1200',cm:'0',i:'0'}},'unico',100],
    ['retirada',{relacao:'retirada',alvo:'mi',dados:{pa:'100',na:12,ca:'0',i:'0',mf:'0'}},'unico',1200],
    ['prazo',{alvo:'nm',dados:{mi:'0',pm:'100',mf:'1200',cm:'0',i:'0'},horizonteMeses:1440},'unico',12],
    ['multiplo',{alvo:'nm',base:'hoje',dados:{mi:'1200',pm:'100',i:'0',cm:'1',mf:'1200'},horizonteMeses:24},'multiplo'],
    ['nenhum',{alvo:'nm',dados:{mi:'100',pm:'0',i:'0',cm:'0',mf:'90'},horizonteMeses:24},'nenhum'],
    ['invalido',{dados:{...base.dados,nm:1441}},'invalido'],
    ['cancelado',{},'cancelado']
  ]
  for(const nm of [1,12,360,840]){
    casos.push(['saldo'+nm,{dados:{mi:'0',pm:'100',nm,cm:'0',i:'0.000000000001'}},
      'unico',oraculo(0,100,nm,1e-12,0)])
  }
  for(const nm of [660,720]){
    casos.push(['serie'+(2*nm),{relacao:'renda',alvo:'pa',serie:true,
      dados:{mi:'0',pm:'100',nm,na:nm,cm:'0',ca:'0',i:'0'}},'unico',100])
  }
  return casos.map(([id,extra,estado,valor])=>({id,entrada:{...base,...extra},estado,valor}))
}

/** Mede a resolução inteira. Contagem e comparação das séries ficam fora do relógio. */
test('N4 e N5 · paridade das perguntas completas e custo mensal v2',async()=>{
  const bytes=readFileSync('dist/core/motor.wasm')
  const wasm=criarWasm(new WebAssembly.Module(bytes))
  const casos=corpus(),inicio=new Date()
  const medir=process.env.LIVRA_BENCHMARK==='1'
  const resultados=[]
  for(const {id,entrada,estado,valor} of casos){
    const sinal=estado==='cancelado'?AbortSignal.abort():undefined
    let meses=0,chamadas=0,retornos=0
    const contar:Fase=(b,p,n,i,c,obs)=>{
      meses+=n
      chamadas++
      if(obs)retornos+=n
      return wasm.fase(b,p,n,i,c,obs)
    }
    const ts=motor(fase,'ts-v2')
    const r=await ts(entrada,sinal)
    expect(r.estado,id).toBe(estado)
    expect(r.valor,id).toBe(valor)
    expect(await motor(contar,'ts-v2')(entrada,sinal),id).toEqual(r)
    // A sonda anterior mede a API de fase antiga. Esta chamada testa o
    // pedido integral com o domínio no Rust, mesmo fora do benchmark longo.
    const completo=await wasm.resolver(entrada,sinal)
    expect(completo.motor,id).toBe('rust-wasm-v2')
    expect(completo.estado,id).toBe(estado)
    expect(completo.codigo,id).toBe(r.codigo)
    expect(completo.valor,id).toBe(valor)
    expect(completo.candidatos,id).toEqual(r.candidatos)
    expect(completo.serie,id).toEqual(r.serie)
    expect(chamadas).toBe(2*r.avaliacoes)
    if(id==='multiplo')expect(r.candidatos).toEqual([0,12,24])
    if(id==='prazo')expect([r.avaliacoes,meses]).toEqual([1442,1440*1441/2+12])
    if(entrada.serie){
      expect(r.serie).toHaveLength(retornos+1)
      expect(r.serie?.at(-1)?.saldo).toBe(0)
    }
    if(!medir)continue
    const motores=[['ts',ts],['wasm',wasm.resolver]] as const
    for(const lote of [1,100]){
      const tempos={ts:[] as number[],wasm:[] as number[]}
      for(let t=0;t<110;t++){
        for(const [nome,resolver] of t%2?[...motores].reverse():motores){
          let falhas=0
          const ini=performance.now()
          for(let j=0;j<lote;j++){
            const item=await resolver(entrada,sinal)
            if(item.estado!==estado||item.valor!==valor||item.avaliacoes!==r.avaliacoes)falhas++
          }
          const ms=performance.now()-ini
          expect(falhas,id).toBe(0)
          if(t>=10)tempos[nome].push(ms)
        }
      }
      for(const [nome,amostras] of Object.entries(tempos)){
        const v=amostras.slice().sort((a,b)=>a-b)
        resultados.push({id,nome,lote,estado,codigo:r.codigo,avaliacoes:r.avaliacoes,meses,
          pedidosWasm:nome==='wasm'?lote:0,retornosMensais:0,mediana:(v[49]!+v[50]!)/2,p95:v[94],
          amplitude:v[99]!-v[0]!,porSegundo:lote*100000/v.reduce((a,b)=>a+b),amostras})
      }
    }
  }
  if(medir){
    const hash=(b:Buffer|string)=>createHash('sha256').update(b).digest('hex')
    writeFileSync('dist/core/perguntas.json',JSON.stringify({inicio,fim:new Date(),node:process.version,
      cpu:cpus()[0]?.model,so:release(),commit:execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim(),
      wasm:hash(bytes),corpus:hash(JSON.stringify(casos)),casos,resultados}))
  }
},300000)
