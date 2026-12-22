<!-- Livra.me · JeanCarloEM.com · RCF I28–29 · FT-010 e FT-005 · adendo 33 -->
# Revisão periódica dos aportes e poder de compra

[Mandato](../.ia.rules/state/requests/FT-010/adendo-33.md) · [Contrato](../_RCF/dados.md) · [Estudo anterior](estudo-regimes.md)

[Evidência integral](estudo-aportes-evidencias.json) · [Código](../scripts/estudo/aportes.mjs) · [Contraprova](../tests/aportes.node.mjs) · [Protocolo prévio](https://github.com/livra-me/core/commit/6187f9e)

## Decisão

**Manter a revisão em estudo.** Nos 42 cenários históricos de aposentadoria, as revisões anual e bienal sob paridade bruta com o IPCA exigiram menos aportes em todos os casos que a paridade fixa e entregaram as 3.840 retiradas integrais. Nos 12 planos originais sem desconto, a revisão bienal reduziu a soma média das contribuições em R$ 14.103,96 (7,81%). A primeira mensalidade continuou igual e o maior desembolso real mensal médio não caiu. A economia ocorreu ao longo do plano.

O mesmo critério de aceitação falhou nos sonhos e nos estresses. A paridade fixa cobriu 12 de 12 sonhos e 13 de 16 estresses. Com revisão anual ou bienal foram 11 e 10, respectivamente. O protocolo exige reduzir esforço sem perder cobertura sob a mesma premissa. O ganho na aposentadoria justifica nova validação específica. A evidência não autoriza substituir a regra pública ou afirmar que a meta estará garantida.

## 1. Pergunta e desenho

A cada aniversário, que contribuição mensal ainda é necessária para comprar o mesmo objetivo, na mesma data, dado o patrimônio de fato acumulado? A correção automática acompanha o nível de preços. A revisão também considera o desvio entre o saldo efetivo e o necessário, a projeção atualizada e o prazo que resta. Cada revisão resolve o plano até o fim como se não houvesse outra revisão. Rendimentos incidem antes dos movimentos. O mês da revisão ainda não foi observado.

O protocolo de 6187f9e e as regras I28–29 de 88f229a precedem as medições. Repetimos os [estudos de trajetórias](estudo-trajetorias.md) e [regimes](estudo-regimes.md) com o mesmo [boletim de novembro de 2026](https://github.com/livra-me/core/blob/c8ff586/src/web/public/indicadores.json), hash interno `a7fe2d7742ad61fe6effdcf7120c4dc511355044d92be185f0e2fedcf752e4c2`. CDI 4391 e IPCA 433, valores mensais em frações. [Fontes e limitações](indicadores.md). O controle temporal segue a lógica de [origens móveis](https://otexts.com/fpp3/tscv.html). A [distinção entre juros realizados e esperados](https://www.bcb.gov.br/content/ri/inflationreport/201703/INFREP201703-ri201703c2i.pdf#page=13) é importante para interpretar a projeção. As políticas testadas são hipóteses deste estudo.

**Cobertura.** Os 314 cortes anuais, seis inversões, CDI de 2025 e acumulação de 20 anos foram reexecutados pela suíte anterior, com confronto dos artefatos congelados. A revisão altera o fluxo de aportes. Por isso a comparação nova incide nos testes que têm compromisso de pagamento ou compra. O erro das projeções anteriores permanece registrado [nas tabelas originais](estudo-regimes.md). Não atribuímos ganho preditivo ao ajuste das contribuições.

- Aposentadoria a partir de saldo zero, 60 aportes e retiradas de R$ 3.000 em poder de compra inicial, reajustadas mensalmente. Origens em janeiro de 2005–2016 para 60 retiradas, 2005–2011 para 120 e 2005–2006 para 180. Cada combinação é testada sem desconto e com 15% sobre cada rendimento positivo, aplicados também às projeções. É uma sensibilidade do motor e não uma regra fiscal.
- Sonho de R$ 180.000 da data de origem, compra integral ao fechar o mês 60, sem desconto. O valor corresponde a 60 parcelas de R$ 3.000 em poder de compra. A data do desembolso muda o risco.
- Os 16 estresses repetem os caminhos do estudo de regimes. O aumento de 60 para 72 retiradas é uma surpresa. As decisões originais só conhecem 60.
- As janelas compartilham observações. As séries congeladas podem incorporar revisões. O teste usa competência encerrada e não simula a data efetiva de divulgação. As contagens descrevem os cenários disponíveis. Não representam chances de sucesso, validação prospectiva ou renda vitalícia.

## 2. Políticas e cálculo

Os sete controles preservam os valores iniciais do estudo anterior, com correção anual pelo IPCA realizado e sem revisão de esforço real. Constante usa a média geométrica, vigente reproduz I19–22, mediana sintetiza cinco caminhos e persistente acrescenta a mudança de regime. Reserva escolhe o maior aporte entre os cinco pares e a mediana. Estresse inclui também o pior juro real composto de 36 meses do histórico. Proteção toma o maior entre persistente, estresse e paridade com o IPCA persistente. A paridade fixa deste estudo é um controle adicional com IPCA geométrico, necessário para isolar a frequência de revisão.

| Política nova | Premissa para o restante do plano | Meses de decisão |
|---|---|---|
| CDI anual | Médias geométricas mensais móveis de CDI e IPCA | 1, 13, 25, 37, 49 |
| CDI limitado | Igual ao anual com teto de alta real de 10% por revisão | 1, 13, 25, 37, 49 |
| Paridade fixa | Rendimento nominal bruto igual ao IPCA projetado | 1 |
| Paridade bienal | Mesma paridade, saldo e preços revistos a cada dois anos | 1, 25, 49 |
| Paridade anual | Mesma paridade com revisão anual | 1, 13, 25, 37, 49 |

As projeções usam apenas os 120 meses imediatamente anteriores à decisão e taxas de 12 casas decimais. A paridade corresponde a juro real bruto zero. O desconto aplicado aos ganhos nominais pode torná-lo negativo em termos líquidos. Quando não há revisão, a mensalidade real pactuada no aniversário anterior é corrigida pelo IPCA observado, sem arredondar lançamentos internos, como no controle. Quando há revisão, o novo valor nominal é arredondado para cima ao centavo. O teto experimental é arredondado para baixo e vale somente a partir do segundo ano. Se a mensalidade anterior for zero, esse teto também é zero. A falta é registrada sem reduzir a meta nem deslocar a data.

### Solução do saldo restante

No instante da revisão, B é o saldo nominal, F o fator de preços acumulado desde o início, M os meses de contribuição restantes, N o número de saques e h o desconto. Com taxas projetadas de retorno r e inflação p, usamos R = 1 + r − h × max(r, 0), P = 1 + p e q = P/R. A soma geométrica S(x,n) equivale a 1 + x + … + x elevado a n−1 e vale n quando x = 1.

- Cada real mensal de aporte, corrigido a cada 12 meses, tem valor presente A = S(1/R,12) × S(q¹²,M/12) / R.
- O valor presente do sonho é V = 180.000 × F × qᴹ.
- Para a aposentadoria, V = 3.000 × F × qᴹ × q × S(q,N). O primeiro saque vence um mês depois do último aporte.
- O mínimo mensal é max(0, (V − B)/A) com arredondamento para cima a centavos. Sem novos aportes durante os saques. A insuficiência esgota o caixa e o saldo nunca fica negativo.

O cálculo usa Decimal com 72 dígitos e resolve diretamente o caso linear sem tentativa e erro. A execução realizada percorre os meses, credita rendimento líquido, atualiza o fator de preços e lança o aporte ou saque. A meta permanece indexada à origem, incluindo na passagem à aposentadoria. O teste independente confere o mínimo pelo fluxo completo, inclusive quando as taxas coincidem ou o patrimônio já é suficiente.

## 3. Aposentadoria

A coluna **Aportado** soma cada pagamento dividido pelo fator de preços no próprio vencimento. **Pico** é a maior mensalidade em poder de compra no início de cada ano de contribuição. **Pagos** conta saques completos. **Entregue** inclui a parcela parcial. **Último** e **Sobra** medem o poder aquisitivo do último saque e do capital final. Todos os valores monetários são médias em reais da origem de cada cenário. As contagens são totais. Os 42 cenários incluem 21 combinações de prazo e início repetidas com duas hipóteses de desconto.

### 60 retiradas com desconto de 0%

| Método | Aportado | Pico | Planos | Pagos | Entregue | Último | Sobra |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Constante | 116.998,43 | 2.012,93 | 0/12 | 537/720 | 135.705,14 | 0,00 | 0,00 |
| Vigente | 116.978,43 | 2.012,59 | 0/12 | 536/720 | 135.682,02 | 0,00 | 0,00 |
| Mediana | 116.770,82 | 2.009,01 | 0/12 | 535/720 | 135.423,21 | 0,00 | 0,00 |
| Persistente | 118.429,90 | 2.037,59 | 0/12 | 544/720 | 137.477,40 | 0,00 | 0,00 |
| Reserva | 117.640,90 | 2.023,99 | 0/12 | 539/720 | 136.492,46 | 0,00 | 0,00 |
| Estresse | 139.682,41 | 2.402,95 | 0/12 | 651/720 | 164.047,57 | 130,63 | 0,00 |
| Proteção | 180.398,96 | 3.103,18 | 12/12 | 720/720 | 180.000,00 | 3.000,00 | 37.149,49 |
| CDI anual | 137.899,41 | 2.994,83 | 0/12 | 634/720 | 160.406,23 | 0,00 | 0,00 |
| CDI limitado | 132.177,26 | 2.621,74 | 0/12 | 608/720 | 153.616,67 | 0,00 | 0,00 |
| Paridade fixa | 180.513,94 | 3.105,16 | 12/12 | 720/720 | 180.000,00 | 3.000,00 | 37.306,14 |
| Paridade bienal | 166.409,98 | 3.105,16 | 12/12 | 720/720 | 180.000,00 | 3.000,00 | 20.370,97 |
| Paridade anual | 166.494,09 | 3.106,61 | 12/12 | 720/720 | 180.000,00 | 3.000,00 | 20.332,91 |

### 60 retiradas com desconto de 15%

| Método | Aportado | Pico | Planos | Pagos | Entregue | Último | Sobra |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Constante | 130.688,16 | 2.248,40 | 0/12 | 565/720 | 143.113,80 | 0,00 | 0,00 |
| Vigente | 130.669,52 | 2.248,07 | 0/12 | 565/720 | 143.094,02 | 0,00 | 0,00 |
| Mediana | 130.470,04 | 2.244,64 | 0/12 | 565/720 | 142.865,03 | 0,00 | 0,00 |
| Persistente | 131.975,19 | 2.270,56 | 0/12 | 572/720 | 144.578,00 | 0,00 | 0,00 |
| Reserva | 131.303,15 | 2.258,98 | 0/12 | 569/720 | 143.810,10 | 0,00 | 0,00 |
| Estresse | 152.096,06 | 2.616,46 | 0/12 | 664/720 | 167.680,76 | 220,97 | 0,00 |
| Proteção | 189.180,34 | 3.254,20 | 12/12 | 720/720 | 180.000,00 | 3.000,00 | 31.301,85 |
| CDI anual | 149.307,14 | 3.125,32 | 0/12 | 649/720 | 163.663,18 | 70,70 | 0,00 |
| CDI limitado | 145.295,59 | 2.854,28 | 0/12 | 631/720 | 159.243,49 | 0,00 | 0,00 |
| Paridade fixa | 189.376,70 | 3.257,58 | 12/12 | 720/720 | 180.000,00 | 3.000,00 | 31.541,64 |
| Paridade bienal | 176.275,41 | 3.258,48 | 12/12 | 720/720 | 180.000,00 | 3.000,00 | 16.924,06 |
| Paridade anual | 176.322,61 | 3.261,85 | 12/12 | 720/720 | 180.000,00 | 3.000,00 | 16.896,38 |

### 120 retiradas com desconto de 0%

| Método | Aportado | Pico | Planos | Pagos | Entregue | Último | Sobra |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Constante | 169.858,41 | 2.920,75 | 0/7 | 484/840 | 209.315,89 | 0,00 | 0,00 |
| Vigente | 169.905,78 | 2.921,56 | 0/7 | 484/840 | 209.381,37 | 0,00 | 0,00 |
| Mediana | 169.534,36 | 2.915,18 | 0/7 | 484/840 | 208.882,42 | 0,00 | 0,00 |
| Persistente | 172.463,34 | 2.965,57 | 0/7 | 493/840 | 212.720,87 | 0,00 | 0,00 |
| Reserva | 170.438,64 | 2.930,73 | 0/7 | 486/840 | 210.090,06 | 0,00 | 0,00 |
| Estresse | 223.318,90 | 3.838,97 | 0/7 | 662/840 | 285.254,52 | 0,00 | 0,00 |
| Proteção | 361.872,87 | 6.219,48 | 7/7 | 840/840 | 360.000,00 | 3.000,00 | 133.846,76 |
| CDI anual | 224.216,01 | 5.530,66 | 0/7 | 650/840 | 280.332,03 | 0,00 | 0,00 |
| CDI limitado | 200.309,55 | 4.087,55 | 0/7 | 575/840 | 248.642,76 | 0,00 | 0,00 |
| Paridade fixa | 362.338,63 | 6.227,49 | 7/7 | 840/840 | 360.000,00 | 3.000,00 | 134.515,64 |
| Paridade bienal | 331.546,08 | 6.227,49 | 7/7 | 840/840 | 360.000,00 | 3.000,00 | 90.873,64 |
| Paridade anual | 331.747,14 | 6.227,49 | 7/7 | 840/840 | 360.000,00 | 3.000,00 | 90.752,87 |

### 120 retiradas com desconto de 15%

| Método | Aportado | Pico | Planos | Pagos | Entregue | Último | Sobra |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Constante | 203.092,79 | 3.491,93 | 0/7 | 539/840 | 232.453,86 | 0,00 | 0,00 |
| Vigente | 203.143,08 | 3.492,79 | 0/7 | 539/840 | 232.516,99 | 0,00 | 0,00 |
| Mediana | 202.757,41 | 3.486,17 | 0/7 | 538/840 | 232.050,04 | 0,00 | 0,00 |
| Persistente | 205.439,58 | 3.532,32 | 0/7 | 546/840 | 235.054,63 | 0,00 | 0,00 |
| Reserva | 203.817,43 | 3.504,39 | 0/7 | 541/840 | 233.329,02 | 0,00 | 0,00 |
| Estresse | 257.972,96 | 4.434,47 | 0/7 | 701/840 | 301.680,40 | 0,00 | 0,00 |
| Proteção | 390.749,07 | 6.715,62 | 7/7 | 840/840 | 360.000,00 | 3.000,00 | 111.541,18 |
| CDI anual | 254.120,45 | 5.935,73 | 0/7 | 680/840 | 292.922,31 | 0,00 | 0,00 |
| CDI limitado | 234.894,72 | 4.752,30 | 0/7 | 626/840 | 269.826,47 | 0,00 | 0,00 |
| Paridade fixa | 391.724,78 | 6.732,40 | 7/7 | 840/840 | 360.000,00 | 3.000,00 | 112.729,92 |
| Paridade bienal | 359.525,18 | 6.732,40 | 7/7 | 840/840 | 360.000,00 | 3.000,00 | 73.009,07 |
| Paridade anual | 359.669,58 | 6.732,73 | 7/7 | 840/840 | 360.000,00 | 3.000,00 | 72.913,97 |

### 180 retiradas com desconto de 0%

| Método | Aportado | Pico | Planos | Pagos | Entregue | Último | Sobra |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Constante | 171.051,87 | 2.926,24 | 0/2 | 145/360 | 220.046,64 | 0,00 | 0,00 |
| Vigente | 171.255,28 | 2.929,73 | 0/2 | 146/360 | 220.339,93 | 0,00 | 0,00 |
| Mediana | 170.631,00 | 2.919,05 | 0/2 | 145/360 | 219.438,67 | 0,00 | 0,00 |
| Persistente | 170.631,00 | 2.919,05 | 0/2 | 145/360 | 219.438,67 | 0,00 | 0,00 |
| Reserva | 171.779,91 | 2.938,70 | 0/2 | 147/360 | 221.099,22 | 0,00 | 0,00 |
| Estresse | 279.774,93 | 4.786,22 | 0/2 | 262/360 | 393.527,57 | 0,00 | 0,00 |
| Proteção | 548.651,36 | 9.385,99 | 2/2 | 360/360 | 540.000,00 | 3.000,00 | 356.557,39 |
| CDI anual | 254.597,98 | 7.452,10 | 0/2 | 224/360 | 338.343,83 | 0,00 | 0,00 |
| CDI limitado | 201.137,67 | 4.080,14 | 0/2 | 174/360 | 261.674,65 | 0,00 | 0,00 |
| Paridade fixa | 548.811,53 | 9.388,74 | 2/2 | 360/360 | 540.000,00 | 3.000,00 | 356.872,14 |
| Paridade bienal | 476.633,16 | 9.388,74 | 2/2 | 360/360 | 540.000,00 | 3.000,00 | 230.568,43 |
| Paridade anual | 477.357,31 | 9.388,74 | 2/2 | 360/360 | 540.000,00 | 3.000,00 | 230.274,36 |

### 180 retiradas com desconto de 15%

| Método | Aportado | Pico | Planos | Pagos | Entregue | Último | Sobra |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Constante | 220.558,19 | 3.773,17 | 0/2 | 176/360 | 264.711,63 | 0,00 | 0,00 |
| Vigente | 220.771,55 | 3.776,82 | 0/2 | 176/360 | 264.997,71 | 0,00 | 0,00 |
| Mediana | 220.094,07 | 3.765,23 | 0/2 | 175/360 | 264.090,95 | 0,00 | 0,00 |
| Persistente | 220.094,07 | 3.765,23 | 0/2 | 175/360 | 264.090,95 | 0,00 | 0,00 |
| Reserva | 221.674,66 | 3.792,27 | 0/2 | 176/360 | 266.204,20 | 0,00 | 0,00 |
| Estresse | 342.398,26 | 5.857,55 | 0/2 | 286/360 | 429.791,98 | 0,00 | 0,00 |
| Proteção | 617.817,56 | 10.569,26 | 2/2 | 360/360 | 540.000,00 | 3.000,00 | 300.854,58 |
| CDI anual | 304.462,32 | 8.398,14 | 0/2 | 246/360 | 371.070,14 | 0,00 | 0,00 |
| CDI limitado | 251.905,05 | 5.063,18 | 0/2 | 202/360 | 304.694,60 | 0,00 | 0,00 |
| Paridade fixa | 618.043,21 | 10.573,11 | 2/2 | 360/360 | 540.000,00 | 3.000,00 | 301.200,60 |
| Paridade bienal | 536.236,22 | 10.573,11 | 2/2 | 360/360 | 540.000,00 | 3.000,00 | 185.548,49 |
| Paridade anual | 536.972,72 | 10.573,11 | 2/2 | 360/360 | 540.000,00 | 3.000,00 | 185.347,72 |

### O que a frequência mudou

Nos 12 planos originais a paridade bienal economizou em média R$ 84,11 ante a anual em cinco anos. Essa pequena diferença não sustenta uma preferência geral. A anual teve menor desembolso em 6 dos 42 cenários. A bienal fez duas revisões após o início e a anual fez quatro. Nas 42 trajetórias, a maior redução de uma só vez foi de R$ 4.077,08 na bienal e R$ 2.210,28 na anual, em poder aquisitivo inicial. O menor número de decisões pode concentrar ajustes maiores.

O CDI anual elevou a cobertura de 2.446 para 3.083 saques completos em 3.840, frente à constante. Nenhum dos 42 planos fechou integralmente nessa política. A maior alta mensal real exigida em uma revisão foi de R$ 3.603,91. O teto de 10% restringiu 89 das 168 revisões em 41 planos e reduziu a cobertura para 2.816. O teto protege o orçamento imediato e deixa a insuficiência explícita.

### Exemplo de revisão bienal iniciada em janeiro de 2016

O saldo está em moeda de cada data, antes do rendimento e do aporte do mês. O valor real de referência é o da mensalidade no aniversário dividido pelo fator de preços acumulado. Nos anos intermediários muda apenas o valor nominal.

| Ano | Saldo nominal | Operação | Mensalidade nominal | Mensalidade real | Mudança real |
| --- | ---: | ---: | ---: | ---: | ---: |
| 2016 | 0,00 | Inicial | 3.094,03 | 3.094,03 | 0,00 |
| 2017 | 39.469,07 | Correção | 3.288,58 | 3.094,03 | 0,00 |
| 2018 | 84.404,75 | Revisão | 3.227,13 | 2.949,29 | -144,74 |
| 2019 | 129.654,53 | Correção | 3.348,00 | 2.949,29 | 0,00 |
| 2020 | 178.570,18 | Revisão | 2.969,69 | 2.508,03 | -441,25 |

## 4. Sonho com vencimento único

Cada plano precisa entregar o equivalente a R$ 180.000 no fim do quinto ano. A coluna entregue limita o pagamento ao preço do objetivo. O excedente fica na sobra. O comparador é a mesma premissa de cada política sem revisão.

| Método | Aportado | Pico | Compras integrais | Entregue | Sobra |
| --- | ---: | ---: | ---: | ---: | ---: |
| Constante | 144.236,24 | 2.481,38 | 0/12 | 159.786,11 | 0,00 |
| CDI anual | 159.463,59 | 3.232,51 | 2/12 | 175.167,14 | 617,64 |
| CDI limitado | 157.100,76 | 3.048,78 | 2/12 | 173.008,42 | 348,05 |
| Paridade fixa | 180.513,94 | 3.105,16 | 12/12 | 180.000,00 | 20.284,91 |
| Paridade bienal | 166.409,98 | 3.105,16 | 11/12 | 179.779,37 | 5.981,05 |
| Paridade anual | 166.494,09 | 3.106,61 | 11/12 | 179.781,08 | 5.946,30 |

Saldo disponível na data da compra, em reais da origem. Soma do valor efetivamente entregue e da sobra, ambos contabilizados a centavos.

| Início | Constante | CDI anual | CDI limitado | Paridade fixa | Paridade bienal | Paridade anual |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 2005-01 | 153.080,42 | 173.970,51 | 166.280,02 | 217.912,09 | 189.288,56 | 189.214,95 |
| 2006-01 | 150.338,84 | 172.644,60 | 166.469,09 | 207.914,80 | 186.281,10 | 186.237,28 |
| 2007-01 | 149.141,25 | 175.136,94 | 171.764,03 | 204.055,09 | 188.013,60 | 187.940,45 |
| 2008-01 | 149.270,38 | 172.172,46 | 171.191,89 | 198.731,35 | 184.045,97 | 184.020,81 |
| 2009-01 | 153.689,51 | 172.227,76 | 169.043,97 | 195.228,81 | 183.431,29 | 183.411,30 |
| 2010-01 | 157.626,92 | 176.698,82 | 172.535,39 | 195.684,12 | 186.709,20 | 186.675,77 |
| 2011-01 | 158.219,56 | 173.744,53 | 173.540,14 | 193.032,20 | 183.202,51 | 183.162,09 |
| 2012-01 | 165.750,64 | 183.468,54 | 180.233,52 | 200.182,10 | 191.837,61 | 191.759,92 |
| 2013-01 | 171.494,23 | 183.943,14 | 183.943,12 | 205.349,64 | 191.597,22 | 191.580,99 |
| 2014-01 | 172.700,54 | 177.368,78 | 177.368,78 | 201.478,20 | 184.581,47 | 184.574,23 |
| 2015-01 | 169.832,65 | 176.276,00 | 176.276,00 | 196.302,93 | 182.784,12 | 182.777,81 |
| 2016-01 | 166.288,38 | 171.765,29 | 171.631,79 | 187.547,62 | 177.352,46 | 177.372,95 |

**Por que 2016 falhou no sonho, mas pagou a aposentadoria?** Em paridade bruta sem desconto, 60 saques reais de R$ 3.000 e uma compra de R$ 180.000 têm o mesmo valor projetado no mês 60. As decisões de acumulação coincidem. No ano de 2020, após a última revisão, o CDI acumulou 2,75% e o IPCA 4,52%, uma perda real de 1,69%. Os saldos disponíveis na compra foram R$ 177.352,46 na bienal e R$ 177.372,95 na anual. Faltaram R$ 2.647,54 e R$ 2.627,05, respectivamente.

Na aposentadoria, o recurso que ainda não foi retirado continua investido. De janeiro de 2021 a dezembro de 2025, o fator acumulado do CDI dividido pelo do IPCA cresceu 26,32%. Essa sequência permitiu 60 saques completos e sobras reais de R$ 8.432,85 e R$ 8.458,74. Essa recuperação só é conhecida em retrospecto.

## 5. Estresses

Primeira retirada incompleta. O traço representa cobertura integral. O prazo planejado foi de 60 saques. A linha de longevidade acrescenta 12 retiradas sem aviso prévio. As formas normalizadas de Argentina e Lima, na ordem original e invertida, preservam a inflação acumulada do ano de referência. [Premissas e fontes regionais](estudo-trajetorias.md). As duas quedas aplicam −2% ao mês por 12 meses em posições distintas da fase de retiradas. Os demais testes seguem os [cenários do estudo de regimes](estudo-regimes.md).

A primeira tabela contém os sete controles. A segunda reúne as cinco políticas novas. Nenhum choque participa do histórico brasileiro de calibração. Em uma simulação de estresse, depois que um mês se encerra, sua observação simulada entra nas decisões seguintes do próprio cenário.

| Caso | Constante | Vigente | Mediana | Persistente | Reserva | Estresse | Proteção |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Constante | — | 60 | — | 56 | — | — | — |
| Retorno nominal zero | 41 | 40 | 41 | 38 | 41 | 54 | 54 |
| IPCA mensal dobrado | 47 | 47 | 47 | 43 | 47 | — | — |
| Deflação de 0,2% a.m. | — | — | — | — | — | — | — |
| Mais 12 saques | 61 | 60 | 61 | 56 | 61 | — | — |
| Queda inicial | 44 | 44 | 44 | 41 | 45 | — | — |
| Queda final | 59 | 59 | 59 | 55 | 59 | — | — |
| Argentina | 60 | 60 | 60 | 56 | — | — | — |
| Argentina invertida | — | 60 | — | 56 | — | — | — |
| Lima | 60 | 60 | — | 56 | — | — | — |
| Lima invertida | — | 60 | — | 56 | — | — | — |
| −3% a.a. na acumulação | 50 | 50 | 50 | 46 | 51 | — | — |
| −3% a.a. nos saques | 51 | 51 | 51 | 48 | 52 | — | — |
| Paridade bruta | 49 | 49 | 49 | 46 | 50 | — | — |
| −3% a.a. nos primeiros 36 saques | 52 | 52 | 52 | 48 | 52 | — | — |
| +3% a.a. nos saques | 59 | 59 | 59 | 54 | 59 | — | — |
| Planos completos | 4/16 | 1/16 | 5/16 | 1/16 | 6/16 | 15/16 | 15/16 |

| Caso | CDI anual | CDI limitado | Paridade fixa | Paridade bienal | Paridade anual |
| --- | ---: | ---: | ---: | ---: | ---: |
| Constante | 59 | 59 | — | — | — |
| Retorno nominal zero | 51 | 48 | 49 | 52 | 52 |
| IPCA mensal dobrado | 54 | 54 | 57 | 59 | 59 |
| Deflação de 0,2% a.m. | — | — | — | — | — |
| Mais 12 saques | 59 | 59 | — | 71 | 71 |
| Queda inicial | 43 | 43 | 55 | 51 | 51 |
| Queda final | 58 | 58 | — | — | — |
| Argentina | 59 | 59 | — | — | — |
| Argentina invertida | 59 | 59 | — | — | — |
| Lima | 59 | 59 | — | — | — |
| Lima invertida | 59 | 59 | — | — | — |
| −3% a.a. na acumulação | — | 60 | — | — | — |
| −3% a.a. nos saques | 50 | 50 | — | 58 | 58 |
| Paridade bruta | 55 | 55 | — | — | — |
| −3% a.a. nos primeiros 36 saques | 51 | 51 | — | 60 | 60 |
| +3% a.a. nos saques | 58 | 58 | — | — | — |
| Planos completos | 2/16 | 1/16 | 13/16 | 10/16 | 10/16 |

Na queda inicial, a paridade revista falha no saque 51, a fixa no 55 e a proteção anterior completa o plano. Com o mesmo choque no fim, todas essas políticas concluem os saques. O CDI anual também falha no caso de taxas futuras constantes. A cada revisão, o histórico móvel muda à medida que os meses antigos saem da janela. Um futuro constante não congela a estimativa móvel.

## 6. Evidência e reprodução

Na raiz do projeto, com as dependências de desenvolvimento existentes e Python 3.10 ou superior, execute os comandos abaixo.

```sh
node scripts/estudo/aportes.mjs > resultado-aportes.json
node --test tests/aportes.node.mjs tests/regimes.node.mjs tests/estudo.node.mjs
```

O arquivo [estudo-aportes-evidencias.json](estudo-aportes-evidencias.json) contém renda, sonhos e casos. Controles vêm da [evidência anterior](estudo-regimes-evidencias.json), conferida novamente contra o motor na suíte. Os campos atual, novo e protecao representam vigente, mediana e proteção. As chaves anual e limitada representam o CDI móvel. parFixa, parBienal e parAnual representam a paridade com o IPCA. Em cada série total soma aportes reais, pico mede o maior compromisso real no aniversário e primeira e parcial descrevem o primeiro pagamento incompleto, nulos se nenhum. Nos sonhos, o pagamento único tem posição 1.

Em decisoes constam o mês, saldo nominal anterior, fator acumulado de preços, mensalidade nominal, mensalidade real e mudança real. Nos meses de dimensionamento, r e p são taxas mensais em frações, minimo é o valor necessário projetado em moeda do mês e falta é quanto a restrição de orçamento impediu aportar por mês. Os valores monetários da evidência são exibidos em centavos. Os cálculos preservam precisão até a decisão ou apresentação.

A contraprova Python com 60 dígitos percorre mensalmente cada projeção, recompõe as médias geométricas e verifica suficiência e fracasso com um centavo a menos quando o mínimo é positivo. São 70 cenários, 350 trajetórias novas e 1.330 decisões de dimensionamento, incluindo a inicial. O teste também muda o futuro após cada corte, verifica a ausência de antecipação e cobre saldo suficiente, taxa zero, dados inválidos, insuficiência e longevidade. O solver do motor original permanece como controle dos sete métodos e seus pagamentos são conferidos novamente nas 58 trajetórias de aposentadoria e estresse.

Duas execuções locais produziram 360.878 bytes idênticos em 3,87 e 4,25 segundos. SHA-256 do JSON UTF-8 com LF final `aae5d25883960607c0d0dd7c840cf3420feabb7bf9e80aa9f0ea449b71dd4cf1`. O tempo inclui preparação dos cenários e conferência de controles. Para o plano de janeiro de 2005 com 180 retiradas e desconto, 101 execuções após dez aquecimentos tiveram medianas de 3,58 ms na paridade fixa, 4,42 ms na bienal, 4,45 ms na anual e 4,70 ms no CDI anual. O percentil 95 da bienal foi de 6,06 ms. São medições locais de simular, sem leitura de arquivos ou preparação do histórico. Sem estimativa para celular ou Actions. O experimento não adiciona dependências, trabalho ao cliente ou publicação.

## 7. Próxima hipótese

Investigar separadamente a proteção do último ano de acumulação e dos primeiros saques. Antes de reduzir o aporte, testar se o saldo ainda cobriria um cenário adverso já definido na data da revisão. Comparar o custo desse piso com o da paridade fixa, da proteção anterior e das revisões simples. Reservar observações futuras e medir os planos com pouca folga, sem escolher parâmetros pelo desfecho de 2016. Não houve implementação dessa nova hipótese nem mudança no produto.
