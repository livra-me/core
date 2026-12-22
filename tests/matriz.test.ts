/*! Livra.me · JeanCarloEM.com · https://github.com/livra-me/core · Proprietário · RCF.md FT-005 */
import {test,expect} from 'vitest'
import {copiarCapitalizacao} from '../src/web/comparar'
import {evoluir,projetar,type Pedido} from '../src/core/ts/projecao'
import {independentes,type Campo,type Relacao} from '../src/core/ts/contrato'
import {fechar} from '../src/core/ts/fechamento'

const perfil:Pedido={perfil:'2.2',versao:2,aporte:'proprio',base:'hoje',relacao:'patrimonio',serie:true,
  data:'2026-12',criterio:'igual',inflacaoMensal:'0',dados:{}}
for(const relacao of ['patrimonio','renda','retirada'] as Relacao[]){
  for(const alvo of [...independentes(relacao,true),'pi' as Campo]){
    test('C7 · ida e volta '+relacao+' / '+alvo,()=>{
      const padrao={mi:relacao==='retirada'?'3600':'1200',pm:'100',nm:24,cm:'0',pa:'100',na:relacao==='renda'?36:24,ca:'0',
        mf:relacao==='retirada'?'1200':'3600',ir:'0',i:'0',pi:'0'}
      const dados=Object.fromEntries(independentes(relacao,true).filter(k=>k!==alvo).map(k=>[k,padrao[k]]))
      const r=projetar({...perfil,horizonteMeses:60,relacao,alvo,dados,liquido:true,inflacaoMensal:alvo==='pi'?undefined:'0'})
      expect(r.estado,r.codigo).toBe('unico')
      expect(r.valor).toBe(Number(padrao[alvo]))
      if(relacao==='retirada')expect(()=>copiarCapitalizacao(r,'0.01')).toThrow()
      else{
        const mesmos=evoluir(copiarCapitalizacao(r,'0'))
        expect(mesmos.avaliacoes).toBe(1)
        expect(mesmos.passos).toBe(24)
        expect(mesmos.serie).toEqual(r.serie!.slice(0,25))
        const outros=evoluir(copiarCapitalizacao(r,'0.01'))
        expect(outros.serie!.map(x=>x.mov)).toEqual(mesmos.serie!.map(x=>x.mov))
        expect(outros.final!).toBeGreaterThan(mesmos.final!)
      }
      expect(fechar(r.serie!,relacao==='retirada'?0:24).final).toBe(relacao==='renda'?0:100*Number(padrao.mf))
    })
  }
}
/** Oráculo racional independente. Capital em centavos, denominador 100^(m+4). */
function par(n:bigint,d:bigint){
  const r=n%d,q=n/d
  return Number(q+BigInt(2n*r>d||2n*r===d&&q%2n===1n))
}
test('C3–4 e C8 · oráculo inteiro por lançamento, 81 combinações de sinais',()=>{
  const taxas=[-1,0,1]
  for(const i of taxas)for(const pi of taxas)for(const cm of taxas)for(const ca of taxas){
    const pct=(a:number)=>String(a/100)
    const r=projetar({...perfil,relacao:'retirada',inflacaoMensal:pct(pi),base:'hoje',
      dados:{mi:'10000',pa:'10',na:30,i:pct(i),ca:pct(ca)}})
    const a=projetar({...perfil,base:'futura',inflacaoMensal:pct(pi),aporte:ca===1?'anual':ca===0?'mensal':'proprio',
      dados:{mi:'10000',pm:'10',nm:30,i:pct(i),cm:ca===-1?pct(cm):'0'}})
    for(const z of [a,r]){
      expect(z.estado).toBe('unico')
      let d=100n**4n,n=1000000n*d
      for(let m=1;m<=30;m++){
        const bloco=Math.floor((m-1)/12)
        const meses=z===r||ca===0?m:ca===1?12*bloco:0
        const anos=z===r||ca===-1?bloco:0
        const fluxo=(z===r?-1000n:1000n)*BigInt(100+pi)**BigInt(meses)*BigInt(100+(z===r?ca:cm))**BigInt(anos)
        d*=100n
        n=n*BigInt(100+i)+fluxo*(d/100n**BigInt(meses+anos))
        expect(z.serie![m]!.fim).toBe(par(n,d))
      }
    }
  }
})
test('N · 1.440 meses vinculados, fronteira e custo da busca',()=>{
  const r=projetar({...perfil,relacao:'renda',aporte:'anual',horizonteMeses:1440,vincular:true,minimoRenda:1,
    criterio:'primeiro',dados:{mi:'0',pm:'100',i:'0',cm:'0',pa:'100',ca:'0'}})
  expect(r.valor).toBe(720)
  expect(r.avaliacoes).toBeLessThanOrEqual(13)
  expect(r.pontos.find(p=>p.valor===719)?.viavel).toBe(false)
  expect(r.serie!.at(-1)!.fim).toBe(0)
})

test('N11 · déficit no último vencimento conserva o mês e a insuficiência',()=>{
  const r=projetar({...perfil,relacao:'retirada',criterio:'ultimo',dados:{mi:'1200',ca:'0',na:12,i:'0',mf:'0'}})
  expect(r.valor).toBe(100)
  expect(r.pontos.find(v=>v.valor===100.01)?.deficit).toEqual({mes:12,falta:.12})
})
