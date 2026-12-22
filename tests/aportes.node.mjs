/*! Livra.me · JeanCarloEM.com · https://github.com/livra-me/core · Proprietário · RCF.md FT-005 */
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {readFileSync} from 'node:fs'
import {estudarAportes,simular,historico,calcular,politicas} from '../scripts/estudo/aportes.mjs'
import {b,cdi,preco,decadas,preparar} from '../scripts/estudo/comparar.mjs'
import {choques} from '../scripts/estudo/regimes.mjs'

const a=estudarAportes()
const planos=Object.keys(politicas)
test('I28 · solução exata, capital suficiente, contrato e ausência de saques descobertos artificiais',()=>{
  const e={saldo:0,indice:1,restam:60,saques:60,r:0,p:0,ir:0}
  assert.equal(+calcular(e),3000)
  assert.equal(+calcular({...e,saldo:180000}),0)
  assert.equal(+calcular({...e,saldo:180001}),0)
  assert.equal(+calcular({...e,saldo:179999.99}),.01)
  assert.equal(+calcular({...e,indice:2,saques:0}),6000)
  for(const props of [{r:-1},{p:NaN},{restam:0},{restam:11},{saques:-1},{indice:0},{saldo:-1},{ir:.4}]){
    assert.throws(()=>calcular({...e,...props}))
  }
  const z=Array(120).fill(0),dados={r:z,p:z,treinoR:z,treinoP:z,ir:0,saques:60}
  for(const k of planos){
    const v=simular(dados,k)
    assert.equal(v.primeira,null)
    assert.equal(v.total,180000)
    assert.equal(v.pago,180000)
    assert.equal(v.sobra,0)
    assert.equal(v.ultima,3000)
  }
  assert.throws(()=>simular({...dados,treinoP:z.slice(1)},'anual'))
  assert.throws(()=>simular({...dados,p:z.slice(1)},'parAnual'))
})
test('I28 · cortes prospectivos, orçamento e surpresa de longevidade sem vazamento',()=>{
  const h=historico(decadas[0],60,0)
  for(const k of planos){
    const normal=simular(h,k)
    for(const corte of [0,12,24,36,48,60]){
      const substituir=(v,x)=>v.map((t,j)=>j<corte?t:x)
      const v=simular({...h,r:substituir(h.r,-.003),p:substituir(h.p,.02)},k)
      const antes=y=>y.decisoes.filter(d=>d.mes<=corte+1)
      assert.deepEqual(antes(v),antes(normal))
    }
    assert.deepEqual(a.casos.maisDozeSaques[k].decisoes,a.casos.constante[k].decisoes)
    assert.deepEqual(a.casos.quedaInicial[k].decisoes,a.casos.quedaFinal[k].decisoes)
    assert.equal(normal.decisoes.length,5)
    assert.equal(normal.decisoes.filter(d=>d.minimo!==undefined).length,k==='parFixa'?1:k==='parBienal'?3:5)
  }
  assert(a.renda.some(x=>x.limitada.decisoes.some(y=>y.falta>0)))
})
test('I29 · contraprova mensal independente dos mínimos, das decisões e dos pagamentos',()=>{
  const series={}
  choques(preparar(),(k,r,p)=>{series[k]={r,p}})
  const entrada={planos,a,series,r:b.d[cdi].a,p:b.d[preco].a}
  const registros=execFileSync(process.platform==='win32'?'python':'python3',['-I','-B','-c',`
import sys,json
from decimal import Decimal as D,getcontext,ROUND_FLOOR
getcontext().prec=60
data=json.load(sys.stdin,parse_float=D)
n=0
def perto(x,y):
    assert abs(x-y)<=D('.005'),(x,y)
def taxa(r):
    return 1+r-max(0,r)*ir
def geometrica(v):
    assert len(v)==120
    f=D(1)
    for x in v: f*=1+x
    return f**(D(1)/120)-1
def projetar(aporte):
    c,f=saldo,indice
    for u in range(j,60+saques):
        if u<60 and u%12==0: reajuste=f/indice
        c*=taxa(rr)
        f*=1+pp
        if u<60: c+=aporte*reajuste
        else: c-=3000*f
    return c if saques else c-180000*f
linhas=data['a']['renda']+data['a']['sonhos']+[dict(x,caso=k) for k,x in data['a']['casos'].items()]
for x in linhas:
    ir=x.get('desconto',0)
    saques=x.get('saques',60 if 'caso' in x else 0)
    if 'caso' in x:
        r,p=[[D(z)/10000 for z in data[k][-120:]]+list(map(D,data['series'][x['caso']][k])) for k in ('r','p')]
    else:
        t=(int(x['inicio'][:4])-1995)*12
        r,p=[[D(z)/10000 for z in data[k][t-120:t+60+saques]] for k in ('r','p')]
    for k in data['planos']:
        linha=x[k]
        saldo=total=pago=pico=real=D(0)
        indice=D(1)
        primeira=parcial=None
        for j,(rend,ipc) in enumerate(zip(r[120:],p[120:],strict=True)):
            if j<60 and j%12==0:
                d=linha['decisoes'][j//12]
                perto(d['saldo'],saldo)
                assert abs(d['indice']-indice)<D('1e-12')
                if 'minimo' in d:
                    rr,pp=D(d['r']),D(d['p'])
                    assert abs(pp-geometrica(p[j:j+120]))<=D('5.01e-13')
                    assert abs(rr-(pp if k.startswith('par') else geometrica(r[j:j+120])))<=D('5.01e-13')
                    v=D(d['minimo'])
                    assert projetar(v)>=0
                    if v: assert projetar(v-D('.01'))<0
                    n+=1
                    aporte=v
                    if j and k=='limitada':
                        aporte=min(v,(real*indice*D('1.1')).quantize(D('.01'),rounding=ROUND_FLOOR))
                    perto(d['falta'],v-aporte)
                    real=aporte/indice
                else:
                    aporte=real*indice
                perto(aporte,d['mensal'])
                perto(real,d['real'])
                pico=max(pico,real)
            saldo*=taxa(rend)
            indice*=1+ipc
            if j<60:
                saldo+=aporte
                total+=aporte/indice
                if j<59 or saques:continue
            alvo=3000 if saques else 180000
            ultima=min(D(alvo),saldo/indice)
            if saldo<alvo*indice and primeira is None:
                primeira=j-59 if saques else 1
                parcial=ultima
            pago+=ultima
            saldo=max(0,saldo-alvo*indice)
        assert primeira==linha['primeira']
        if primeira:perto(parcial,linha['parcial'])
        for campo,y in [('total',total),('pico',pico),('pago',pago),('ultima',ultima),('sobra',saldo/indice)]:
            perto(y,linha[campo])
print(n)
`],{input:JSON.stringify(entrada),encoding:'utf8'})
  assert.equal(+registros,70*(5+5+1+3+5))
})
test('I29 · reproduzir todas as tabelas de evidências',()=>{
  assert.equal(a.renda.length,42)
  assert.equal(a.sonhos.length,12)
  assert.equal(Object.keys(a.casos).length,16)
  const comparar=(v,w)=>{
    if(typeof v==='number')assert(Math.abs(v-w)<1e-10)
    else if(v&&typeof v==='object'){
      assert.deepEqual(Object.keys(v),Object.keys(w))
      for(const k of Object.keys(v))comparar(v[k],w[k])
    }else assert.equal(v,w)
  }
  comparar(a,JSON.parse(readFileSync('docs/estudo-aportes-evidencias.json')))
})

test('I29 · conferir as seis tabelas de renda, os sonhos e a cobertura de estresse',()=>{
  const linhas=readFileSync('docs/estudo-aportes.md','utf8').split(/\r?\n/)
    .filter(l=>l.startsWith('| ')).map(l=>l.split('|').slice(1,-1).map(s=>s.trim()))
  const metodos=['constante','atual','novo','persistente','reserva','estresse','protecao',...planos]
  const tabela=linhas.flatMap((l,i)=>l[3]==='Planos'?[linhas.slice(i+2,i+14)]:[])
  assert.equal(tabela.length,6)
  const perto=(s,x)=>assert(Math.abs(Number(s.replaceAll('.','').replace(',','.'))-x)<.00501)
  for(const [i,bloco] of tabela.entries()){
    const n=60*(1+Math.floor(i/2))
    const v=a.renda.filter(x=>x.saques===n&&x.desconto===(i%2 ? .15 : 0))
    for(const [j,k] of metodos.entries()){
      const linha=bloco[j],q=v.map(x=>x[k])
      assert.equal(linha[3],q.filter(x=>!x.primeira).length+'/'+q.length)
      assert.equal(linha[4],q.reduce((s,x)=>s+(x.primeira??n+1)-1,0)+'/'+n*q.length)
      for(const [col,campo] of [[1,'total'],[2,'pico'],[5,'pago'],[6,'ultima'],[7,'sobra']]){
        perto(linha[col],q.reduce((s,x)=>s+x[campo],0)/q.length)
      }
    }
  }
  const totais=linhas.filter(l=>l[0]==='Planos completos').flatMap(l=>l.slice(1))
  assert.deepEqual(totais,metodos.map(k=>Object.values(a.casos).filter(x=>!x[k].primeira).length+'/16'))
  for(const x of a.sonhos){
    const linha=linhas.find(l=>l[0]===x.inicio)
    for(const [i,k] of ['constante',...planos].entries())perto(linha[i+1],x[k].pago+x[k].sobra)
  }
})
