/*! Livra.me · JeanCarloEM.com · https://github.com/livra-me/core · Proprietário · RCF.md FT-005 */
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {readFileSync} from 'node:fs'
import {adaptar,caminhos,formas,acumular} from '../scripts/estudo/trajetorias.mjs'
import {estudar} from '../scripts/estudo/comparar.mjs'

const a=estudar()
const soma=v=>v.reduce((x,y)=>x+y,0)
const perto=(x,y,e=1e-8)=>assert(Math.abs(x-y)<=e,x+' ≠ '+y)
test('I23 · reproduzir controle, referência de 2025 e as 36 janelas do IPCA',()=>{
  assert.equal(a.planos['4391'].atual.nominal,476028.03)
  assert.equal(a.planos.ibov.constante.nominal,576104.89)
  assert.equal(a.cdi2025.real.saldo,17834.27)
  assert.equal(a.cdi2025.atual.saldo,17172.57)
  const linhas=a.historico['433']
  assert.equal(linhas.length,36)
  assert(linhas.every(x=>x.bruto>x.taxa&&x.constante.taxa>x.taxa))
  assert.equal(linhas.filter(x=>x.bruto<x.constante.taxa).length,25)
  perto(soma(linhas.map(x=>x.bruto-x.taxa))/36,.010496072688756578)
  for(const [k,v] of Object.entries(a.historico)){
    assert.equal(v.length,36)
    for(const r of v){
      assert(r.treino>=60&&r.treino<=120)
      assert.equal(r.amostras.length,5)
      perto(r.novo.taxa,r.alternativas[1])
      if(!r.pesos.includes(2))perto(r.novo.taxa,r.semSinal)
    }
    const y=a.planos[k]
    assert.equal(y.amostras.length,5)
    perto(y.atual.unico.at(-1),y.constante.unico.at(-1),.01)
  }
})
test('I24 · todos os caminhos e mediana têm prefixo estável e desvios limitados por 120 anos',()=>{
  for(const {perfil:f} of Object.values(a.planos)){
    const longo=caminhos(f,1440),curto=caminhos(f,19)
    for(const [i,v] of [longo.central,...longo.amostras].entries()){
      assert.deepEqual(v.slice(0,19),[curto.central,...curto.amostras][i])
      let y=0
      for(const r of v){
        assert(Number.isFinite(+r)&&+r> -1&&+r<=1)
        const d=Math.log1p(+r)-Math.log1p(f.i)
        y+=d
        assert(Math.abs(d)<=longo.L+1e-12&&Math.abs(y)<=longo.teto+1e-9)
      }
    }
  }
  const f={i:.01,perfil:[0,0,0,0],pesos:[]}
  assert(caminhos(f,20).central.every(x=>+x===.01))
  for(const perfil of [[0,0,1,0],[1,0,0,.01],[NaN,0,0,0],[-1,0,0,0]])assert.throws(()=>caminhos({...f,perfil},12))
  for(const n of [0,1441,1.5])assert.throws(()=>caminhos(f,n))
})
test('I24 · ordem e origem regional sem importar níveis, queda inicial e longevidade',()=>{
  for(const [k,forma] of Object.entries(formas)){
    const serie=adaptar(forma,.004,.002)
    perto(acumular(serie),1.004**12-1)
    assert.deepEqual(serie,adaptar(forma.map(x=>100+x*10),.004,.002))
    const d=a.estresses[k+'_direta'],i=a.estresses[k+'_inversa']
    perto(d.pi,i.pi)
    perto(d.pi,a.estresses.constante.pi)
    assert.notEqual(d.exigido,i.exigido)
  }
  const {quedaInicial,quedaFinal,maisDozeSaques,retornoZero,deflacao,constante}=a.estresses
  perto(quedaInicial.r,quedaFinal.r)
  assert(quedaInicial.primeira<quedaFinal.primeira)
  assert.equal(maisDozeSaques.primeira,61)
  assert(retornoZero.exigido>constante.exigido&&deflacao.exigido<constante.exigido)
})

test('I23 · custo por direção e independência de qualquer observação futura',()=>{
  execFileSync(process.platform==='win32'?'python':'python3',['-I','-B','-c',`
import sys
sys.path.insert(0,'scripts/estudo')
from perfis import perda,cortes,aprovar
for natureza in ('inflacao','custo','longevidade'):
    assert perda(-.01,natureza,4)==.04 and perda(.01,natureza,2)==.01
assert perda(.01,'retorno',2)==.02 and perda(-.01,'retorno',4)==.01
y=[.003,.008,.012,.006]*36
assert cortes(y,'retorno',[120])==cortes(y[:120]+[.8]*24,'retorno',[120])
assert not cortes(y,'retorno',[60])[60]['pesos']
assert not aprovar([([.02]*12,[.03]*12)],'retorno',2)
assert not aprovar([([.02]*12,[-.01]*12)],'inflacao',2)
assert aprovar([([.02]*12,[.01]*12)],'inflacao',2)
# Mesmo número de falhas e viés ainda favorável, com maior prejuízo na cauda.
pares=[([-.05,.01]*6,[-.035,.02]*6)]
assert aprovar(pares,'retorno',1) and not aprovar(pares,'retorno',2)
assert not aprovar(pares,'retorno',4)
for v in [-1,1.1,float('nan'),float('inf')]:
    try: cortes([v]*120,'retorno',[120])
    except ValueError: pass
    else: raise AssertionError()
`])
})

test('I25 · contraprova independente com 50 dígitos e o centavo imediatamente anterior',()=>{
  const b=JSON.parse(readFileSync('src/web/public/indicadores.json'))
  const historico=b.h===a.hash?b:JSON.parse(execFileSync('git',['show','c8ff586:src/web/public/indicadores.json']))
  execFileSync(process.platform==='win32'?'python':'python3',['-I','-B','-c',`
import sys,json
from decimal import Decimal as D,getcontext
getcontext().prec=50
x=json.load(sys.stdin,parse_float=D)
def fluxo(pm):
    b=D(0)
    f=D(1)
    falha=None
    ultimo=D(0)
    for j in range(120):
        if j%12==0: reajuste=f
        b*=1+D(r[j])/10000
        f*=1+D(p[j])/10000
        if j<60: b+=pm*reajuste
        else:
            ultimo=min(D(3000),b/f)
            if ultimo<3000 and not falha: falha=j-59
            b=max(D(0),b-3000*f)
    return falha,ultimo
for plano in x['planos']:
    ano=int(plano['inicio'][:4])
    t=(ano-1995)*12
    r,p=[x[k][t:t+120] for k in ('r','p')]
    assert fluxo(plano['exigido'])[0] is None
    assert fluxo(plano['exigido']-D('.01'))[0] is not None
    for k in ('constante','atual','novo','reserva','estresse'):
        item=plano[k]
        f,u=fluxo(item['pm'])
        assert f==item['primeira'] and abs(u-item['ultima'])<=D('.005')
`],{input:JSON.stringify({planos:a.renda,r:historico.d['4391'].a,p:historico.d['433'].a})})
})

test('I25 · reproduzir a evidência versionada, a errata e a tabela de trajetórias',()=>{
  const esperado=JSON.parse(readFileSync('docs/estudo-trajetorias-evidencias.json'))
  function comparar(x,y){
    if(typeof x==='number'){
      assert.equal(typeof y,'number')
      perto(x,y,1e-9)
    }else if(x&&typeof x==='object'){
      assert.deepEqual(Object.keys(x),Object.keys(y))
      for(const k of Object.keys(x))comparar(x[k],y[k])
    }else assert.equal(x,y)
  }
  comparar(esperado,a)
  function conferir(p,titulo,metodo,ordem){
    const linhas=readFileSync('docs/'+p,'utf8').split(titulo)[1].split(/\r?\n/).filter(x=>/^\| \d+ \|/.test(x)).slice(0,12)
    assert.equal(linhas.length,12)
    for(const [i,linha] of linhas.entries()){
      const valores=linha.split('|').slice(2,-1).map(v=>v.trim().replace('−','-'))
      const calculado=ordem.map(k=>(a.planos[k][metodo].meses[i]*100).toFixed(2).replace('.',',')+'%')
      assert.deepEqual(valores,calculado)
    }
  }
  conferir('estudo-trajetorias-original.md','### Série mensal conferida','atual',['4391','195','ibov','idiv','sp500'])
  conferir('estudo-trajetorias.md','## 2. Primeiros 12 meses','novo',['4391','195','4390','433','ibov','idiv','sp500'])
})
