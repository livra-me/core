/*! Livra.me · JeanCarloEM.com · https://github.com/livra-me/core · Proprietário · RCF.md FT-005 */
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {hash} from '../src/integracoes/consolidado.ts'
import {spawnSync} from 'node:child_process'
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {combinar,executar,resumir} from '../scripts/indicadores.mjs'
const anterior=JSON.parse(readFileSync('src/web/public/indicadores.json'))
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
    assert.equal(dados.b[k].j[120],undefined)
  }
})

test('I18 · rejeitar composto adulterado e conciliar a edição anterior sem importar seu adicional',async()=>{
  const pasta='tmp/campanha/conciliacao',a=pasta+'/novo.json',b=pasta+'/anterior.json'
  const gravar=async(p,{h,...d})=>writeFileSync(p,JSON.stringify({...d,h:await hash(d)})+'\n')
  await gravar(a,anterior)
  const antigo=structuredClone(anterior)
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
