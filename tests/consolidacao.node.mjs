/*! Livra.me · JeanCarloEM.com · https://github.com/livra-me/core · Proprietário · RCF.md FT-005 */
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {compararPacotes} from './compatibilidade.mjs'
import {conferirAbertura} from './abertura.mjs'
import {hash} from '../src/integracoes/consolidado.ts'
import {spawnSync} from 'node:child_process'
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {combinar,executar,resumir} from '../scripts/indicadores.mjs'
const anterior=JSON.parse(readFileSync('src/web/public/indicadores.json'))
test('A11 · recusa acúmulo mesmo abaixo do teto global e protege cada tipo',()=>{
  const normal={html:5597,css:6233,js:14632,imagens:29089,pedidos:6}
  assert.equal(conferirAbertura(normal).total,55551)
  assert.throws(()=>conferirAbertura({...normal,js:17200}),/acumulado/)
  for(const excesso of [{html:10001},{css:15001},{js:30001},{imagens:34000},{pedidos:7}]){
    assert.throws(()=>conferirAbertura({...normal,...excesso}),/A11/)
  }
})
test('reprodução integral com fontes preservadas',async()=>executar(true))
test('falha parcial de fonte e divergência numérica preservam as versões individuais',async()=>{
  const atualizar=async k=>{
    if(k==='433')throw Error('falha simulada')
    const x=structuredClone(anterior.d[k])
    x.t++
    if(k==='195')x.j[60][2]=9
    return {x,bruto:[]}
  }
  const {dados,falhas}=await combinar(anterior,atualizar)
  assert.deepEqual(falhas.sort(),['195','433'])
  assert.deepEqual(dados.d['195'],anterior.d['195'])
  assert.deepEqual(dados.d['433'],anterior.d['433'])
  assert.deepEqual(dados.d['4390'].j,resumir('4390',dados.d['4390']))
  await assert.rejects(combinar(null,atualizar))
})
test('sem mudanças e sem fontes válidas, nada pode avançar',async()=>{
  const r=await combinar(anterior,async()=>{throw Error('offline simulado')})
  assert.equal(r.falhas.length,4)
  assert.deepEqual(r.dados.d,anterior.d)
  assert.deepEqual(r.origens,{})
})

test('republicação conserva a versão mais nova de cada indicador e rejeita revisões silenciosas',async()=>{
  const pasta='tmp/campanha/conciliacao'
  mkdirSync(pasta,{recursive:true})
  const a=pasta+'/local.json',b=pasta+'/remoto.json'
  const gravar=async(p,{h,...dados})=>writeFileSync(p,JSON.stringify({...dados,h:await hash(dados)})+'\n')
  const executar=()=>spawnSync(process.execPath,['--experimental-strip-types','scripts/semana.mjs','--conciliar',a,b],{encoding:'utf8'})
  const atual=structuredClone(anterior),remoto=structuredClone(anterior)
  atual.d['195'].t-=1000
  remoto.d['4391'].t-=1000
  await gravar(a,atual)
  await gravar(b,remoto)
  const ok=executar()
  assert.equal(ok.status,0,ok.stderr)
  assert.deepEqual(JSON.parse(ok.stdout),anterior)
  remoto.d['433'].a[0]++
  await gravar(b,remoto)
  const conflito=executar()
  assert.notEqual(conflito.status,0)
  assert.match(conflito.stderr,/Revisão pendente em 433/)
  remoto.d['433'].j[60][1]+=.01
  await gravar(b,remoto)
  assert.notEqual(executar().status,0)
})

import {atualizarBolsa} from '../scripts/bolsa.mjs'
test('I17 · revisão de um índice e IFIX ausente não contaminam os demais',()=>{
  const blocos=JSON.parse(readFileSync('dados/originais/cvm.json'))
  blocos[2].indices.ibov.a[3]++
  const dados=structuredClone(anterior),origens={},falhas=[]
  atualizarBolsa(dados,origens,falhas,anterior.b.ibov.t+86400000,()=>blocos)
  assert.deepEqual(falhas,['ibov','ifix'])
  assert.deepEqual(dados.b.ibov,anterior.b.ibov)
  assert.equal(dados.b.ifix,undefined)
  for(const k of ['sp500','idiv']){
    assert(dados.b[k].t>anterior.b[k].t)
    assert.deepEqual(dados.b[k].a,anterior.b[k].a)
    assert.deepEqual(dados.b[k].j[120],anterior.b[k].j[120])
  }
})

test('I18 · rejeitar composto adulterado e conciliar a edição anterior sem importar seu adicional',async()=>{
  const pasta='tmp/campanha/conciliacao',a=pasta+'/novo.json',b=pasta+'/anterior.json'
  const gravar=async(p,{h,...d})=>writeFileSync(p,JSON.stringify({...d,h:await hash(d)})+'\n')
  await gravar(a,anterior)
  const antigo=structuredClone(anterior)
  delete antigo.o
  delete antigo.s
  delete antigo.b
  antigo.d['433'].j=resumir('433',antigo.d['433'],true)
  await gravar(b,antigo)
  const rodar=()=>spawnSync(process.execPath,['--experimental-strip-types','scripts/semana.mjs','--conciliar',a,b],{encoding:'utf8'})
  const ok=rodar()
  assert.equal(ok.status,0,ok.stderr)
  assert.deepEqual(JSON.parse(ok.stdout),anterior)
  const falso=structuredClone(anterior)
  falso.s[60][0]+=25
  await gravar(b,falso)
  assert.notEqual(rodar().status,0)
})

test('I19–21 · ampliar 60 meses sem alterar sobreposição, rejeitar perfis alterados mesmo com novo hash',async()=>{
  const pasta='tmp/campanha/conciliacao',a=pasta+'/novo.json',b=pasta+'/curto.json'
  const gravar=async(p,{h,...d})=>writeFileSync(p,JSON.stringify({...d,h:await hash(d)})+'\n')
  const rodar=()=>spawnSync(process.execPath,['--experimental-strip-types','scripts/semana.mjs','--conciliar',a,b],{encoding:'utf8'})
  mkdirSync(pasta,{recursive:true})
  await gravar(a,anterior)
  const curto=structuredClone(anterior)
  delete curto.o
  for(const [k,x] of Object.entries(curto.b)){
    x.a=x.a.slice(-60)
    x.j=resumir(k,x)
  }
  await gravar(b,curto)
  assert.deepEqual(JSON.parse(rodar().stdout),anterior)
  curto.b.idiv.a[1]++
  curto.b.idiv.j=resumir('idiv',curto.b.idiv)
  await gravar(b,curto)
  assert.match(rodar().stderr,/Revisão pendente em idiv/)
  const falso=structuredClone(anterior)
  falso.o.ibov[120][0]*=2
  await gravar(b,falso)
  assert.notEqual(rodar().status,0)
})

test('I21 · regressão instável, observação extrema, treino insuficiente e ausência de evidência',()=>{
  const teste=spawnSync(process.platform==='win32'?'python':'python3',['-B','-c',`
from aprender import ajustar, avaliar, treinar, aceitar
base = [.04, 36, .04, .04, .01, .06]
assert not aceitar(base, [.02, 36, .02, .02, .01, .03])
assert not aceitar([.04, 21, .023, .006, -.03, .06], [.03, 20, .02, .01, -.02, .04])
assert aceitar(base, [.02, 20, .015, .01, -.01, .03])
assert ajustar([.01]*25+[.5])[1:]==(0,0,0,0)
assert ajustar([.01*(2**x) for x in range(6)])[3:]==(0,0)
assert not avaliar([.001,.03]*10,12)[1]['sinal']
assert not avaliar([.005]*120,60)[1]['sinal']
for x in [float('nan'),float('inf'),-1,2]:
    try: treinar({'serie':dict(taxas=[x]*12,janelas=[12])})
    except ValueError: pass
    else: raise AssertionError()
`],{cwd:'scripts',encoding:'utf8'})
  assert.equal(teste.status,0,teste.stderr)
})

test('I30 · cobertura por corte exige mais que um hash válido',async()=>{
  const agora=Math.max(...Object.values({...anterior.d,...anterior.b}).map(x=>x.t))+1000
  const candidato=async alterar=>{
    const {h,...dados}=structuredClone(anterior)
    alterar(dados)
    return {...dados,h:await hash(dados)}
  }
  await compararPacotes(anterior,await candidato(b=>b.d['433'].t++),agora)
  await assert.rejects(compararPacotes(anterior,{indices:{tr:{current:0}}},agora))
  for(const alterar of [
    b=>b.d['433'].t--,
    b=>b.d['195'].t=agora+1,
    b=>b.d['4390'].a[0]++,
    b=>b.d['4391'].j[12][1]+=.001,
    b=>{delete b.o},
    b=>{delete b.s},
    b=>{delete b.b.ibov;delete b.o.ibov}
  ])await assert.rejects(compararPacotes(anterior,await candidato(alterar),agora))
})

test('I30 · igualdade com referências nulas não comprova preservação da renda e da PTAX',async()=>{
  const agora=Math.max(...Object.values({...anterior.d,...anterior.b}).map(x=>x.t))+1000
  const instante=new Date(agora).toISOString()
  const casos={
    r:{mes:202701,valor:3030,centavos:303000,inicial:100,final:101,instante},
    p:{dia:'2026-12-22',competencia:'2026-12-21',taxa:5,mensal:10,anual:60,equivalente:5,instante}
  }
  for(const [campo,valor] of Object.entries(casos)){
    const {h,...dados}=anterior
    const com={...dados,[campo]:valor},sem={...dados,[campo]:null}
    const controle={...com,h:await hash(com)}
    await compararPacotes(controle,controle,agora)
    await assert.rejects(compararPacotes(controle,{...sem,h:await hash(sem)},agora),new RegExp('Divergência em '+campo))
  }
})

test('I30 · a vigência inclui novas séries e termina exatamente aos 30 dias',async()=>{
  const {h,...dados}=structuredClone(anterior)
  const agora=Math.max(...Object.values({...dados.d,...dados.b}).map(x=>x.t))+1000
  // A série extra é sintética e nunca sai da memória do teste.
  delete dados.b.ifix
  delete dados.o.ifix
  const controle={...structuredClone(dados),h:await hash(dados)}
  dados.b.ifix={...dados.b.ibov,t:agora}
  dados.o.ifix=dados.o.ibov
  const pacote=async()=>({...dados,h:await hash(dados)})
  await compararPacotes(controle,await pacote(),agora)
  dados.b.ifix.t=agora+1
  await assert.rejects(compararPacotes(controle,await pacote(),agora),/Coleta futura ifix/)
  dados.b.ifix.t=agora-30*86400000+1
  await compararPacotes(controle,await pacote(),agora)
  dados.b.ifix.t--
  await assert.rejects(compararPacotes(controle,await pacote(),agora),/Coleta expirada ifix/)
  await assert.rejects(compararPacotes(anterior,anterior,agora+30*86400000),/Coleta expirada/)
  // Mesmo número de campos e hash correto não substituem um código obrigatório.
  dados.d['999']=dados.d['433']
  dados.o['999']=dados.o['433']
  delete dados.d['433']
  delete dados.o['433']
  const trocado=await pacote()
  await assert.rejects(compararPacotes(trocado,trocado,agora),/Série obrigatória ausente 433/)
})
