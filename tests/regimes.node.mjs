/*! Livra.me · JeanCarloEM.com · https://github.com/livra-me/core · Proprietário · RCF.md FT-005 */
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {readFileSync} from 'node:fs'
import {estudarRegimes,detectar,deslocar,sinais,pagar,cenarios} from '../scripts/estudo/regimes.mjs'
import {preparar,b,cdi,decadas} from '../scripts/estudo/comparar.mjs'
import {acumular} from '../scripts/estudo/trajetorias.mjs'

const a=estudarRegimes(),original=JSON.parse(readFileSync('docs/estudo-trajetorias-evidencias.json'))
const perto=(x,y,e=1e-8)=>assert(Math.abs(x-y)<=e,x+' ≠ '+y)
const todos=['constante','atual','novo','persistente','reserva','estresse','protecao']
const repetir=x=>Array(12).fill(x)
test('I26 · confirmação, ausência de dispersão, moeda e ordem de inversão',()=>{
  const treino=[.03,.05,.04,.06,.03,.05,.04,.06].flatMap(repetir)
  const origem=[...treino,...repetir(.10),...repetir(.11)]
  assert.equal(detectar(treino.slice(0,59)).delta,0)
  assert.equal(detectar([...treino,...repetir(.03),...repetir(.11)]).delta,0)
  assert.equal(detectar([...Array(96).fill(0),...repetir(.1),...repetir(.1)]).delta,0)
  const d=detectar(origem)
  assert(d.delta>0&&d.delta<=d.limite)
  assert.deepEqual(d,detectar([...Array(24).fill(.9),...origem]))
  perto(detectar(origem.map(x=>-x)).delta,-d.delta)
  const p=origem.map(x=>x*.1),v=p.map(x=>(1+x)*1.005-1)
  assert.equal(sinais(v,p).delta,0)
  assert.throws(()=>sinais([.01],[]))
  assert.throws(()=>sinais([NaN],[0]))
  assert.throws(()=>deslocar([1],.05))
  assert.throws(()=>deslocar([-1],0))
  const tx=deslocar(Array(1440).fill(0),.03)
  assert.deepEqual(tx.slice(0,37),deslocar(Array(37).fill(0),.03))
  perto(Math.log1p(+tx[35]),.03/12,1e-12)
  perto(Math.log1p(+tx[71]),.03/24,1e-12)
  perto(+tx.at(-1),0,1e-12)
  for(const [k,v] of Object.entries(a.viradas)){
    assert.equal(Math.abs(v.persistente-v.real)<Math.abs(v.base-v.real),k.endsWith('continua'))
  }
})
test('I27 · equivalência dos controles e observações de 252 cortes, 20 anos, 12 planos e 11 choques',()=>{
  assert.equal(a.hash,original.hash)
  for(const [k,v] of Object.entries(a.historico)){
    assert.equal(v.length,36)
    for(const [j,x] of v.entries()){
      const y=original.historico[k][j]
      assert.equal(x.inicio,y.inicio)
      for(const m of ['observado',...todos.slice(0,3)]){
        const base=m==='observado'?y:y[m]
        for(const f of ['nominal','real','taxa'])perto(x[m][f],base[f])
      }
      perto(Math.log1p(x.persistente.juro)-Math.log1p(x.novo.juro),x.real.delta)
      perto(Math.log1p(x.persistente.inflacao)-Math.log1p(x.novo.inflacao),x.ipca.delta)
      if(!x.real.delta&&!x.ipca.delta)assert.deepEqual(x.persistente,x.novo)
    }
    for(const m of todos.slice(0,3))assert.deepEqual(a.planos[k][m],original.planos[k][m])
  }
  assert.equal(Object.values(a.anteriores).flat().length,62)
  assert.equal(a.renda.length,42)
  for(const y of original.renda){
    const x=a.renda.find(r=>r.inicio===y.inicio&&!r.desconto&&r.saques===60)
    assert.equal(x.exigido,y.exigido)
    for(const m of ['constante','atual','novo','reserva','estresse']){
      for(const f of Object.keys(y[m]))assert.equal(x[m][f],y[m][f])
    }
  }
  for(const [k,v] of Object.entries(original.estresses)){
    const x=a.choques.casos[k]
    assert.equal(x.exigido,v.exigido)
    assert.equal(x.constante.primeira,v.primeira)
  }
  assert.equal(a.choques.casos.retornoZero.protecao.primeira,54)
  assert.equal(pagar(3000,Array(120).fill(0),Array(120).fill(0)).ultima,3000)
})
test('I26 · apenas o passado explica cada deslocamento e o IPCA não entra em duplicidade',()=>{
  for(const [k,v] of Object.entries(a.historico)){
    for(const x of [...v,...a.anteriores[k]]){
      const [ano,mes]=x.inicio.split('-').map(Number)
      const d=(2026-ano)*12+12-mes
      const serie=id=>{
        const s=b.d[id]??b.b[id]
        return s.a.slice(0,-d).slice(-120).map(y=>y/(id==='195'?1e6:1e4))
      }
      const r=serie(k),p=serie('433')
      perto(x.ipca.delta,detectar(p.map(Math.log1p)).delta)
      perto(x.real.delta,sinais(r,p.slice(-r.length)).delta)
      if(k==='433')perto(x.persistente.juro,0)
    }
  }
  const v=a.historico[cdi].find(x=>x.inicio==='2025-01')
  perto(acumular(a.cdi2025.meses),v.persistente.taxa)
  assert.equal(v.persistente.nominal,a.cdi2025.saldo)
})
test('I27 · 50 dígitos, centavo inferior e resgates realizados nos 42 planos e nas projeções persistentes',()=>{
  const perfis=preparar(decadas)
  const planos=a.renda.map(x=>{
    const d=(2026-Number(x.inicio.slice(0,4)))*12+11
    const {r,p}=cenarios(perfis,cdi,d,60+x.saques)
    return {...x,r:r.persistente,p:p.persistente}
  })
  execFileSync(process.platform==='win32'?'python':'python3',['-I','-B','-c',`
import sys,json
from decimal import Decimal as D,getcontext
getcontext().prec=50
x=json.load(sys.stdin,parse_float=D)
def fluxo(pm,r,p):
    b=D(0)
    f=D(1)
    falha=parcial=None
    total=D(0)
    for j,(i,c) in enumerate(zip(r,p,strict=True)):
        if j%12==0: reajuste=f
        b*=1+i-max(i,0)*plano['desconto']
        f*=1+c
        if j<60: b+=pm*reajuste
        else:
            ultimo=min(D(3000),b/f)
            total+=ultimo
            if ultimo<3000 and not falha: falha,parcial=j-59,ultimo
            b=max(D(0),b-3000*f)
    return falha,ultimo,total,b/f,parcial
for plano in x['planos']:
    t=(int(plano['inicio'][:4])-1995)*12
    r,p=[[D(y)/10000 for y in x[k][t:t+60+plano['saques']]] for k in ('r','p')]
    for pm,v,f in [(plano['exigido'],r,p),(plano['persistente']['pm'],list(map(D,plano['r'])),list(map(D,plano['p'])))]:
        assert fluxo(pm,v,f)[0] is None
        assert fluxo(pm-D('.01'),v,f)[0] is not None
    for k in x['todos']:
        item=plano[k]
        falha,*valores=fluxo(item['pm'],r,p)
        assert falha==item['primeira']
        for campo,y in zip(['ultima','pago','sobra','parcial'],valores,strict=True):
            assert y==item[campo] or abs(y-item[campo])<=D('.005')
`],{input:JSON.stringify({planos,todos,r:b.d[cdi].a,p:b.d['433'].a})})
})
test('I27 · reproduzir a evidência integral, inclusive sinais e custos dos dois lados',()=>{
  function validar(x,y){
    if(typeof x==='number')perto(x,y,1e-9)
    else if(x&&typeof x==='object'){
      assert.deepEqual(Object.keys(x),Object.keys(y))
      for(const k of Object.keys(x))validar(x[k],y[k])
    }else assert.equal(x,y)
  }
  validar(JSON.parse(readFileSync('docs/estudo-regimes-evidencias.json')),a)
  for(const x of a.renda){
    assert.equal(x.protecao.pm,Math.max(x.estresse.pm,x.paridade,x.persistente.pm))
    assert(x.protecao.diferenca>0&&x.persistente.diferenca<0)
  }
})

test('I27 · conferir taxas, cobertura, aportes e última retirada das tabelas publicadas no estudo',()=>{
  const linhas=readFileSync('docs/estudo-regimes.md','utf8').split(/\r?\n/)
    .filter(l=>l.startsWith('| ')).map(l=>l.split('|').slice(1,-1).map(s=>s.trim()))
  const valor=s=>Number(s.replaceAll('.','').replace(',','.'))
  for(const k of Object.keys(a.nomes)){
    const v=a.historico[k],linha=linhas.find(l=>l[0]===a.nomes[k]&&l[1]==='36')
    for(const [j,m] of todos.slice(0,4).entries()){
      perto(valor(linha[j+2]),100*v.reduce((s,x)=>s+Math.abs(x[m].taxa-x.observado.taxa),0)/36,.00501)
    }
  }
  const blocos=linhas.flatMap((l,i)=>l[1]==='Aporte'? [linhas.slice(i+2,i+9)]:[])
  assert.equal(blocos.length,6)
  for(const [i,bloco] of blocos.entries()){
    const n=60*(1+Math.floor(i/2))
    const v=a.renda.filter(x=>x.saques===n&&x.desconto===(i%2 ? .15 : 0))
    for(const linha of bloco){
      const m=({Vigente:'atual',Mediana:'novo','Proteção':'protecao'})[linha[0]]??linha[0].toLowerCase()
      const q=v.map(x=>x[m])
      assert.equal(linha[5],q.reduce((s,x)=>s+(x.primeira??n+1)-1,0)+'/'+n*q.length)
      assert.equal(+linha[4],q.filter(x=>!x.primeira).length)
      for(const [j,f] of [[1,'pm'],[6,'pago'],[7,'ultima'],[8,'sobra']]){
        perto(valor(linha[j]),q.reduce((s,x)=>s+x[f],0)/q.length,.00501)
      }
    }
  }
})
