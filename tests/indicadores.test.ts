/*! Livra.me · JeanCarloEM.com · https://github.com/livra-me/core · Proprietário · RCF.md FT-005 */
import {adicionalSelic,compor,nomeIPCA} from '../src/integracoes/ipca-mais'
import {test,expect,vi} from 'vitest'
import {readFileSync} from 'node:fs'
import {memoria} from '../src/integracoes/banco'
import {conferir,hash,type Consolidado} from '../src/integracoes/consolidado'
import {leitor} from '../src/integracoes/boletim'
import {referencias,validarCatalogo} from '../src/integracoes/rentabilidade'
import {validarSerie} from '../src/integracoes/mercado'
const dados=():Consolidado=>JSON.parse(readFileSync('src/web/public/indicadores.json','utf8'))
test('I14 · valida conteúdo, conjunto e assinatura da distribuição',async()=>{
  const b=dados()
  await conferir(b)
  b.d['4391'].j[60]![0]+=.01
  await expect(conferir(b)).rejects.toThrow()
  const {h,...vazio}=dados()
  Reflect.deleteProperty(vazio.d,'433')
  await expect(conferir({...vazio,h:await hash(vazio)})).rejects.toThrow()
})
test('I15 · medições de 60 meses conferem com composição independente e mediana central',()=>{
  for(const [k,x] of Object.entries({...dados().d,...dados().b})){
    const valores=x.a.slice(-60).map(n=>n/(k==='195'?1e6:1e4))
    const [mensal,anual,media,mediana,,,perda,mais]=x.j[60]!
    const fator=valores.reduce((a,b)=>a*(1+b),1)
    expect(mensal).toBeCloseTo(fator**(1/60)-1,11)
    expect(anual).toBeCloseTo(fator**.2-1,11)
    expect(perda).toBeCloseTo(1-fator**(-.2),11)
    expect(media).toBeCloseTo(valores.reduce((a,b)=>a+b,0)/60,11)
    valores.sort((a,b)=>a-b)
    expect(mediana).toBeCloseTo((valores[29]!+valores[30]!)/2,11)
    if(k==='433'){
      const b=dados(),[pontos,mensal]=b.s![60]!
      expect(mais).toBe(x.j[60]![0])
      expect(pontos).toBe(Math.floor(b.d['4390'].j[60]![1]*180)*25)
      expect(mensal).toBeCloseTo((fator**.2*(1+pontos/10000))**(1/12)-1,11)
    }
  }
})
test('I13 · vinte chamadas, adulteração com hash recalculado, indisponibilidade e expiração',async()=>{
  const b=dados()
  let t=Math.max(...Object.values({...b.d,...b.b}).map(x=>x.t))+5000
  const rede=vi.fn(async()=>structuredClone(b))
  const banco=memoria<{b:Consolidado;t:number;selo:string}>()
  const ler=leitor(banco,rede,()=>t)
  await Promise.all(Array.from({length:20},ler))
  expect(rede).toHaveBeenCalledOnce()
  const {h,...v}=dados()
  v.d['4390'].a[0]=500
  const falso={...v,h:await hash(v)}
  await banco('indicadores-v3',x=>[{...x!,b:falso},undefined])
  expect((await ler()).h).toBe(h)
  expect(rede).toHaveBeenCalledTimes(2)
  t+=86400000
  rede.mockRejectedValue(Error('offline'))
  expect((await ler()).h).toBe(h)
  t+=29*86400000
  await expect(ler()).rejects.toThrow('offline')
})
test('série 195 usa o aniversário mensal e exige a data final correspondente',()=>{
  const csv='"data";"dataFim";"valor"\r\n"01/02/2024";"01/03/2024";"0,6100"\r\n"02/02/2024";"02/03/2024";"0,6300"'
  const q={serie:'195' as const,fim:'2024-02',meses:1}
  expect(validarSerie(q,csv)).toEqual([{mes:q.fim,taxa:.0061}])
  expect(()=>validarSerie(q,csv.replace('01/03','02/03'))).toThrow()
})
test('X15 · cadastro múltiplo, sem destino ativo ou imagem remota maliciosa',()=>{
  const p={id:'instituicao',nome:'Exemplo',modalidade:'cdi',aviso:'**Teste**',url:'https://example.org/',logo:'/produtos/exemplo.webp'}
  const outro={...p,id:'segundo',modalidade:'selic',padrao:true}
  for(const base of ['cdi','selic','ipca','poupanca','manual'])expect(validarCatalogo([],base)).toBe(base)
  const {logo,...semIcone}=p
  expect(validarCatalogo([semIcone])).toBe(p.id)
  expect(validarCatalogo([p],'selic')).toBe(p.id)
  expect(validarCatalogo([p,{...outro,padrao:false}])).toBe(p.id)
  expect(validarCatalogo([p,outro])).toBe(outro.id)
  expect(()=>validarCatalogo([p],'inexistente')).toThrow(/padrão inválida/)
  expect(()=>validarCatalogo([{...p,padrao:true},outro])).toThrow(/apenas um/)
  expect(()=>validarCatalogo([{...p,padrao:'true' as unknown as boolean}])).toThrow(/true ou false/)
  for(const dado of [{id:referencias[0]!.id},{url:'javascript:alert(1)'},{logo:'https://example.org/1.png'},{logo:''},{logo:null as unknown as string},{aviso:'<script>'},{modalidade:'outra'}])
    expect(()=>validarCatalogo([{...p,...dado}])).toThrow()
})

test('I18 · adicional sempre para baixo em degraus de 25 pontos-base e composição exata',()=>{
  for(const [anual,esperado] of [[0,0],[.149999999999,650],[.15,675],[.1501,675],[.14,625],[.135,600]] as const)
    expect(adicionalSelic(anual)).toBe(esperado)
  expect(nomeIPCA(600)).toBe('IPCA + 6,00% a.a.')
  expect(nomeIPCA(675)).toBe('IPCA + 6,75% a.a.')
  const b=dados(),x=b.d['4390']
  const [pontos,taxa]=compor(.003,x,x.m,17)!
  const fator=x.a.slice(-17).reduce((v,n)=>v*(1+n/10000),1)
  expect(pontos).toBe(Math.floor((fator**(12/17)-1)*180)*25)
  expect(taxa).toBeCloseTo(1.003*(1+pontos/10000)**(1/12)-1,11)
  expect(compor(.003,x,'2099-01',17)).toBeUndefined()
  expect(compor(.003,x,'1995-01',17)).toBeUndefined()
})
