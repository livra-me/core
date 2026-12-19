<!-- Livra.me | Origem local FT-001 e FT-002 | RCF.md | Sem licença global declarada na raiz -->
# Qual núcleo vale construir?

[Mandato adicional](../.ia.rules/state/requests/FT-001/adendo-04.md) · [Cálculos](../_RCF/calculos.md) · [Aceite N4–N8](../_RCF/nucleo.md)

A melhor primeira experiência a prototipar é **um único percurso mensal com emissão opcional de séries**. No teste de saldo isolado, preservar os arredondamentos e dispensar as séries reduziu o tempo mediano nos quatro cenários. A seguir, usar a própria recorrência para calcular a sensibilidade ao parâmetro omitido quando a relação for linear mais uma constante. Reservar a busca numérica para onde ela é necessária. Essa prioridade é uma recomendação de estudo, sem homologação de motor.

## Inventário de decisões

| Destino | Trecho de legado em legado/backend/calc.js | Fundamento e condição |
|---|---|---|
| Manter | FV:45–104 e nmod12:8–10 | Conservar a ordem juros → movimento, o sinal e o calendário observado no perfil compatível. Mesma passagem para depósito e retirada. |
| Manter com adaptador | normalizeOrdem:549–587, __pa, __fv, __xai, __pm, __nm, __nmFlex, __nmX e __na | Preservar campos, perguntas e formas válidas. Separar preparação, núcleo, SQL e apresentação. Não reproduzir cada callback como algoritmo distinto. |
| Trocar | pmt e _vp:141–148 | Limite em zero e fator de anuidade estável. Resultado T3. Reutilizar o mesmo fator em ambos os sentidos. |
| Trocar | estimarFluxo:203–484 | Não criar seis vetores por tentativa. Separar orçamento de passos da tolerância monetária. Propagar saldo e coeficiente quando a relação permitir, senão verificar raiz limitada. |
| Trocar | :378–457,478–482 e __nmFlex:821–918 | Não variar parcela conhecida para encontrar prazo, descartar saldo negativo ou ocultar impossibilidade. Testar mês inteiro e vizinhos e respeitar o horizonte. |
| Trocar | check:496–544 e validador do navegador | Uma regra de domínio por contrato com fixtures comuns. Ver T1 nas [verificações](verificacoes.md). |
| Estudar | FV:63–129 por blocos | Reduz passos nos intervalos constantes. Perde equivalência com arredondamento mensal. Ganho variável em T2. |
| Estudar | __nmX:963–1031 e taxa desconhecida | Comparar bisseção com Brent em intervalos válidos. Escolher um refinador. Não manter Newton, secante e Brent como três caminhos de produção. |
| Estudar sob condição | Precisão de C4a | Manter decimal de alta precisão no oráculo. Levar ao runtime apenas se os erros de representação afetarem a grade de saída e a alternativa passar em custo e paridade. |

## Por que reduzir a busca

**Derivação a partir de C3.** Se somente x é desconhecido, cada fluxo tem forma uₜ + vₜx e q é conhecido, escrever Bₜ = aₜ + bₜx. Inicializar (a₀,b₀)=(0,1) para capital incógnito, (mi,0) nos demais casos. Propagar aₜ = qaₜ₋₁ + uₜ e bₜ = qbₜ₋₁ + vₜ, incluindo o sinal e reajuste no fluxo. Na troca de fase carregar o par. Subtrair também os coeficientes da meta. Uma passagem fornece o resíduo a + bx. Para b diferente de zero, testar −a/b no domínio original. Para b zero há identidade se a também for zero, ou incompatibilidade. Se b for numericamente indistinguível de zero, confirmar com maior precisão. Uma restrição de saldo intermediário ainda pode eliminar candidatos.

Isto cobre capitais e parcelas com taxas e prazos fixos, sem arredondamento por passo. Custo O(n) e memória auxiliar O(1), contra O(kn) para k tentativas de FV que também geram vetores de tamanho O(n) por tentativa. Exemplo para meta 1000 de T1, com mi=0 e i=1% em 12 meses, fator ((1,01)^12−1)/0,01. Depósito ideal fica entre 78,84 e 78,85. Validar ambos no contrato monetário antes de publicar uma parcela. O arredondamento mensal quebra a afinidade. Nesse perfil a inversa fornece candidato, nunca certificado de exatidão.

Para prazo com fluxos independentes do vencimento, um único percurso de 0 até H oferece todos os prefixos, inclusive se a meta variar com o mês. Se o prazo redefinir a segunda fase ou o valor de cada fluxo, validar essa hipótese novamente. Sem reuso provado, enumerar cenários completos dentro do orçamento ou informar inconclusivo. Com os parâmetros finais de C6, a enumeração de 0 a 24 encontra os pares mês/saldo (0,1300), (12,2600), (24,5200). Não inferir monotonicidade do resíduo só porque o saldo cresce.

Uma taxa contínua desconhecida pode exigir refinamento. Bisseção reduz a largura inicial L à metade por passo, com teto ceil(log₂(L/δ)) para 0<δ<L sob aritmética exata. Brent combina interpolação e bisseção em intervalo com mudança de sinal. Nenhum desses critérios por si só localiza tangência ou garante que não haja outras raízes. Testar extremos, planícies, raiz dupla, eventos arredondados e troca de sinal sem raiz. Medir avaliações totais, inclusive isolamento e verificação final. Base técnica em [Brent, 1971](https://maths-people.anu.edu.au/brent/pd/rpb005.pdf).

## T2 · Medições exploratórias em 19/12/2026

Node 22.21.0, Windows x64, Xeon E5-2699 v3 2,30 GHz, mesma sessão. Comparação por chamada em microssegundos. Fonte de M em 709e49a. Microensaios em memória, sem instalação, rede ou alteração da aplicação. Tempo de lote dividido pelo número de chamadas, depois mediana de 31 lotes alternados por cenário. Resultados locais, sem inferência de latência do produto.

**Controle de arredondamento.** Cinco lotes de aquecimento. Para cada cenário e sete capitais consecutivos, o saldo final do percurso escalar coincidiu com o de FV nas 28 comparações. O percurso escalar não entrega gráficos. A economia interessa durante as tentativas internas.

| Meses | i mensal | c anual | FV completo µs | Só saldo µs | Saldo para 10000 |
|---:|---:|---:|---:|---:|---:|
| 12 | 0,01 | 0 | 65,79 | 20,13 | 12536,4936 |
| 360 | 0,005 | 0,04 | 1854,82 | 540,51 | 218880,645 |
| 840 | 10⁻¹² | 0,03 | 3563,64 | 1401,12 | 287397,46 |
| 360 | 0 | 0,04 | 1922,50 | 452,72 | 77522,82 |

**Perfil sem arredondamento intermediário.** Dez lotes de aquecimento. Em cada bloco de k meses com parcela constante, d = expm1(k log1p(i)), saldo final = saldo inicial × (1+d) + parcela × d/i, limite k para d/i em zero. Os blocos começam no mês 1 e a cada aniversário. Com reajuste anual são O(ceil(n/12)) blocos, ainda O(n) assintoticamente. As duas variantes coincidiram no centavo com a recorrência decimal de 70 dígitos nesses quatro casos. O desvio do legado combina política de arredondamento e representação. Não atribuir a diferença integralmente ao ponto flutuante.

| Meses, mesma ordem | FV µs | Mensal µs | Blocos µs | Referência em BRL |
|---|---:|---:|---:|---:|
| 12 | 62,290 | 0,074 | 0,153 | 12536,500603 |
| 360 | 1624,300 | 2,174 | 3,176 | 218885,155638 |
| 840 | 3717,347 | 4,880 | 4,093 | 287404,658763 |
| 360 | 1761,497 | 2,332 | 1,321 | 77526,265052 |

O ensaio não isola custo de JIT, coleta de lixo ou carga concorrente. A vantagem de blocos mudou de sinal. Antes de incorporá-los, medir reutilização de fatores de 12 meses, séries completas, retiradas e precisão na plataforma móvel. Ainda sem comparação Rust/WASM, cálculo de energia ou benchmark N5.

## T3 · Juros próximos de zero

Para valor presente 100000 e 360 meses, usar fator de valor presente F = −expm1(−n log1p(i))/i e F=n em zero. Parcela = presente/F e presente = parcela × F. Para n=0 tratar a equação vazia antes de dividir. A expressão evita a subtração direta de potências próximas de 1. A [especificação ECMAScript](https://tc39.es/ecma262/multipage/numbers-and-dates.html#sec-math.expm1) e a [documentação de f64 em Rust](https://doc.rust-lang.org/std/primitive.f64.html#method.ln_1p) descrevem as primitivas. Não pressupor resultados bit a bit entre plataformas. Consulte também [Goldberg sobre erros de ponto flutuante](https://docs.oracle.com/cd/E19957-01/806-3568/ncg_goldberg.html).

| i | pmt legado | Forma estável | Referência decimal aproximada |
|---:|---:|---:|---:|
| 0 | NaN | 277,777777777778 | 277,777777777778 |
| 10⁻¹⁶ | Infinity | 277,777777777783 | 277,777777777783 |
| 10⁻¹² | 277,753085466742 | 277,777777827917 | 277,777777827917 |
| 0,01 | 1028,612596925505 | 1028,612596925505 | 1028,612596925504 |

Taxas extremas exercitam o núcleo diretamente. A entrada histórica do servidor reduz casas antes do cálculo. Os vetores não demonstram reprodução dessas taxas via UI.

## Reprodução dos ensaios

Executar cada bloco isoladamente na raiz com Node ou Python, pela entrada padrão. Código de medição exclusivo deste registro. O primeiro bloco compara a mesma política de arredondamento, o segundo compara perfis e parcelas e o terceiro calcula a referência independente com [decimal](https://docs.python.org/3/library/decimal.html).

```js
const M=require('./legado/backend/calc.js')
const round=(x,n=2)=>Number(x.toFixed(n))
for(const [n,i,c] of [[12,.01,0],[360,.005,.04],[840,1e-12,.03],[360,0,.04]]){
  const scalar=x=>{
    let v=100
    for(let t=1;t<=n;t++){
      v=round(v*(t%12===0?1+c:1))
      x=x*(1+i)+v
      x=round(x,t===n?4:2)
    }
    return x
  }
  const full=x=>M.FV(x,i,c,100,n).xm.at(-1)
  for(let j=0;j<7;j++)
    if(scalar(10000+j)!==full(10000+j)) throw Error('divergência')
  let sum=0
  const batch=Math.ceil(3600/n), samples=[[],[]]
  for(let r=0;r<36;r++)for(const k of [r%2,1-r%2]){
    const f=k?scalar:full, t=performance.now()
    for(let j=0;j<batch;j++)sum+=f(10000+j%7)
    if(r>=5)samples[k].push((performance.now()-t)*1000/batch)
  }
  console.log(n,i,c,scalar(10000),samples.map(v=>v.sort((a,b)=>a-b)[15].toFixed(2)),Number.isFinite(sum))
}
```

## T5 · A grade de centavos importa

Para a meta de T1, a divisão direta dá 78,84878867834168. O ensaio abaixo testa os dois vizinhos. No perfil mensal histórico, R$ 78,84 produz saldo 999,8893 e R$ 78,85 produz 1000,0104. Sem arredondamento intermediário, os saldos foram 999,8885375604493 e 1000,0153625905812. Como o saldo cresce com a parcela nesse caso, nenhum depósito constante de centavos inteiros atinge exatamente R$ 1.000,00. R$ 78,85 serve para o objetivo “atingir pelo menos”, com sobra informada. Isso mostra por que a validação C5 separa igualdade, desigualdade e aproximação.

```js
const m = require('./legado/backend/calc.js')
for (const p of [78.84, 78.85]) {
  console.log(p, m.FV(0,.01,0,p,12).xm.at(-1), p*Math.expm1(12*Math.log1p(.01))/.01)
}
```

```js
const M = require('./legado/backend/calc.js')
const {performance} = require('node:perf_hooks')
let sum = 0
for (const [n,i,c] of [[12,.01,0],[360,.005,.04],[840,1e-12,.03],[360,0,.04]]) {
  const q = 1+i, x = 10000, p = 100
  const tests = [
    a => M.FV(a,i,c,p,n).xm.at(-1),
    a => {
      let v = p
      for (let t=1;t<=n;t++) {
        if (t%12===0) v *= 1+c
        a = a*q+v
      }
      return a
    },
    a => {
      let v=p
      for (let t=1;t<=n;) {
        if (t%12===0) v *= 1+c
        const k = Math.min(n-t+1,12-t%12)
        const d = Math.expm1(k*Math.log1p(i))
        a += a*d+v*(i===0?k:d/i)
        t += k
      }
      return a
    }
  ]
  const stats = tests.map(()=>[])
  const batch = Math.ceil(12000/n)
  for (let r=-10;r<31;r++) for (let j=0;j<3;j++) {
    const k = (j+r+12)%3, fn = tests[k]
    const t = performance.now()
    for (let z=0;z<batch;z++) sum += fn(x+z%7)
    if (r>=0) stats[k].push(1000*(performance.now()-t)/batch)
  }
  console.log(n,i,c,tests.map(f=>f(x)),stats.map(v=>v.sort((a,b)=>a-b)[15].toFixed(3)))
}
for(const i of [0,1e-16,1e-12,.01]) {
  const n=360
  console.log(i,M.pmt(100000,i,n),i===0?100000/n:100000*i/(-Math.expm1(-n*Math.log1p(i))))
}
console.log(Number.isFinite(sum))
```

```python
from decimal import Decimal as D, getcontext
getcontext().prec=70
for n,i,c in [(12,'.01','0'),(360,'.005','.04'),(840,'1e-12','.03'),(360,'0','.04')]:
 b,p=D(10000),D(100)
 for t in range(1,n+1):
  if t%12==0: p*=1+D(c)
  b=b*(1+D(i))+p
 print(n,b)
for rate in ['0','1e-16','1e-12','.01']:
 i=D(rate)
 print(rate,D(100000)*i/(1-(1+i)**(-360)) if i else D(100000)/360)
```
