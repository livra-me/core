<!-- Livra.me · JeanCarloEM.com · RCF I26–27 · FT-010 e FT-005 · adendo 32 -->
# Regimes persistentes e poder de compra

[Contrato](../_RCF/dados.md) · [Hipótese anterior](estudo-trajetorias.md) · [Mandato](../.ia.rules/state/requests/FT-010/adendo-32.md)

[Evidências completas](estudo-regimes-evidencias.json) · [Revisão periódica dos aportes](estudo-aportes.md) · [Simulador experimental](../scripts/estudo/regimes.mjs) · [Testes independentes](../tests/regimes.node.mjs) · [Controles](../scripts/estudo/comparar.mjs)

## Decisão

**Manter a hipótese fora da calculadora.** O regime persistente aproximou o retorno nominal do CDI observado, mas o erro em juro real ainda superou ligeiramente o do método vigente. Em 12 planos de cinco anos de saques, pagou oito parcelas integrais adicionais no conjunto. Nenhum dos 12 planos dimensionados pelo persistente chegou ao fim com todos os pagamentos completos. Uma reserva dimensionada também para juro real bruto zero cobriu esses 12 históricos com R$ 490,47 mensais acima do mínimo observado, em média. Mesmo essa proteção falhou sob retorno nominal nulo.

A diferença importa para quem quer preservar uma renda. Um ajuste que aumenta a estimativa de rendimento reduz o esforço de poupança sugerido. Se os juros caírem, sobram menos recursos justamente quando começam as retiradas. Em dezembro de 2026, no cenário de 60 aportes e 60 retiradas, o novo método reduziria o aporte inicial de R$ 2.509,54 no vigente para R$ 2.330,43. O cenário de proteção elevaria o mesmo aporte para R$ 3.421,21. São hipóteses de bancada.

## 1. Protocolo e limites

Hipótese registrada antes da medição em [3dc3b2f](https://github.com/livra-me/core/commit/3dc3b2f), norma em bd94b58. Mantivemos código, dados e resultados de fb810ad como controle, com extensão das funções compartilhadas para receber novos cortes, desconto e ensaios. O teste de equivalência reproduz os resultados antigos. O protocolo exige melhorar erro e insuficiência sem aumentar excesso também nos recortes adicionais. Esse critério não foi cumprido. Nenhum parâmetro foi otimizado com os desfechos.

O [boletim congelado](https://github.com/livra-me/core/blob/c8ff586/src/web/public/indicadores.json) termina em novembro de 2026. Hash interno `a7fe2d7742ad61fe6effdcf7120c4dc511355044d92be185f0e2fedcf752e4c2`. Consulte as [fontes e escalas](indicadores.md). As competências são alinhadas pelo fim comum. O treino termina no mês anterior ao primeiro mês avaliado. Seguimos a lógica de [validação com origem móvel](https://otexts.com/fpp3/tscv.html). Os dados disponíveis hoje podem incluir revisões. Não reproduzimos a defasagem de divulgação nem tentamos recuperar cada boletim publicado na época.

- **Constante** mantém a média geométrica do histórico de até 120 meses. **Vigente** reproduz o controle I19–22 de c8ff586 com inflação constante. **Mediana** é a síntese das cinco trajetórias do [adendo 31](estudo-trajetorias.md), com os mesmos sinais, filtros, pesos e sementes.
- **Persistente** acrescenta ao caminho da mediana dois deslocamentos estimados separadamente. Para um retorno mensal r e inflação p, o juro real composto é (1 + r)/(1 + p) − 1. O indicador mede poder de compra realizado quando os dois valores são históricos. Veja a [distinção entre juro realizado e esperado no Banco Central](https://www.bcb.gov.br/content/ri/inflationreport/201703/INFREP201703-ri201703c2i.pdf#page=13). A regra de mudança de regime é uma hipótese própria.
- Para cada série, somamos os logaritmos dos fatores mensais em blocos de 12 meses contíguos, de trás para frente. Usamos de 5 a 10 blocos completos. Os dois últimos ficam para confirmação. Nos demais calculamos mediana e dispersão robusta L = mediana dos desvios absolutos em torno da mediana dividida por 0,67448975. Sem cinco blocos, sem dispersão mensurável ou sem confirmação, o deslocamento é zero. Os controles permanecem sujeitos à sua própria cobertura mínima.
- Seja d a média dos dois últimos blocos menos a média de todos os blocos. Os dois últimos precisam superar, no sentido de d, a distância L da mediana anterior. O ajuste anual é o sinal de d multiplicado pelo menor entre |d|/2 e L. O ajuste mensal equivale a 1/12 desse valor em escala logarítmica nos primeiros 36 meses. A partir do mês 37 multiplicamos por 2 elevado a −(mês − 36)/36. No mês 72 resta metade do ajuste inicial. A convergência das taxas não desfaz ganhos ou perdas já acumulados.
- Aplicamos ao IPCA só o ajuste de preços e ao retorno nominal a soma dos ajustes de preços e juro real. Ao deflacionar, o primeiro cancela. Na série IPCA puro, o sinal real é zero. Em IPCA+ a parcela adicional do boletim permanece fixa. A taxa ajustada passa pelo contrato numérico do motor. Uma entrada inválida interrompe o estudo. Não há arredondamento intermediário além da precisão de 12 casas do contrato das trajetórias.
- **Reserva** exige o maior aporte entre mediana e os cinco pares de caminhos anteriores. **Estresse** conserva o maior entre reserva e o cenário em que se repete o pior juro real composto de 36 meses dentre os 120 anteriores, com IPCA constante. **Proteção** escolhe o máximo entre estresse, persistente e um caminho de paridade bruta com o IPCA persistente. O desconto, quando aplicado, pode tornar essa paridade negativa em termos reais líquidos. Esses três critérios dimensionam reservas e não geram previsões concorrentes de taxa.

## 2. Retrospectivas de 12 meses

As médias dos controles estão em [resultados anteriores](estudo-trajetorias.md). São 36 origens mensais por série, de janeiro de 2023 a dezembro de 2025. A última termina em novembro de 2026. As 62 observações adicionais usam origens a cada janeiro de 2005 a 2022 quando há pelo menos 60 meses prévios. Há 18 para cada uma de CDI, Selic e IPCA, cinco para poupança e apenas uma por índice de ações. Essas últimas observações isoladas não sustentam generalização. Os desfechos adicionais antecedem os 252 principais, mas há períodos compartilhados com o treino e as aposentadorias. Não existe aqui uma amostra prospectiva independente.

Erro absoluto médio da taxa acumulada em pontos percentuais. A coluna final conta em quantas origens a projeção persistente excedeu a taxa realizada. Para inflação, o risco de perda de poder de compra é subestimá-la. Para rendimentos, o risco é superestimá-los. As médias não indicam probabilidade.

### Origens principais

| Série | N | Constante | Vigente | Mediana | Persistente | Acima |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Poupança | 36 | 1,82 | 1,37 | 1,59 | 1,38 | 3 |
| IPCA | 36 | 1,15 | 1,15 | 1,10 | 1,10 | 36 |
| Selic | 36 | 3,68 | 2,96 | 3,22 | 2,93 | 5 |
| CDI | 36 | 3,69 | 2,97 | 3,23 | 2,95 | 5 |
| Ibovespa | 36 | 12,90 | 12,90 | 12,80 | 13,88 | 10 |
| IDIV | 36 | 9,76 | 9,76 | 9,72 | 10,42 | 13 |
| S&P 500 BRL | 36 | 14,32 | 14,32 | 14,35 | 16,47 | 19 |

### Origens adicionais

| Série | N | Constante | Vigente | Mediana | Persistente | Acima |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Poupança | 5 | 2,83 | 2,83 | 2,69 | 2,86 | 4 |
| IPCA | 18 | 1,92 | 1,92 | 1,87 | 1,83 | 13 |
| Selic | 18 | 4,95 | 4,66 | 4,47 | 4,17 | 14 |
| CDI | 18 | 4,93 | 4,64 | 4,45 | 4,15 | 14 |
| Ibovespa | 1 | 6,24 | 6,24 | 6,77 | 2,95 | 1 |
| IDIV | 1 | 1,23 | 1,23 | 1,78 | 8,72 | 0 |
| S&P 500 BRL | 1 | 53,08 | 53,08 | 52,82 | 52,82 | 1 |

Nos 36 cortes do CDI, a mudança real entrou em dez, de fevereiro a outubro de 2024 e em setembro de 2025. O ajuste persistente da inflação ficou desligado nos 36. O IPCA continuou acima do observado 36 vezes. Nas 18 origens anteriores o ajuste de inflação entrou cinco vezes.

### Poder aquisitivo e erro direcional

R$ 10.000 iniciais e R$ 500 ao fim de cada mês durante 12 meses. Cada método usa a própria inflação. Para cada uma das 252 observações calculamos o erro absoluto do juro real em pontos percentuais, o erro absoluto do saldo real em reais e a perda assimétrica da taxa nominal. Nesta última, um erro para o lado perigoso vale o dobro. As três linhas de cada indicador são médias nas mesmas 36 origens.

| Série | Métrica | Constante | Vigente | Mediana | Persistente |
| --- | ---: | ---: | ---: | ---: | ---: |
| Poupança | Juro real (p.p.) | 2,85 | 2,36 | 2,58 | 2,34 |
| Poupança | Saldo real (R$) | 396,33 | 335,56 | 363,07 | 330,84 |
| Poupança | Perda (p.p.) | 1,82 | 1,40 | 1,59 | 1,44 |
| IPCA | Juro real (p.p.) | 0,00 | 0,00 | 0,00 | 0,00 |
| IPCA | Saldo real (R$) | 37,08 | 37,08 | 33,00 | 33,00 |
| IPCA | Perda (p.p.) | 1,15 | 1,15 | 1,10 | 1,10 |
| Selic | Juro real (p.p.) | 4,66 | 3,73 | 4,18 | 3,74 |
| Selic | Saldo real (R$) | 625,46 | 509,85 | 567,53 | 504,05 |
| Selic | Perda (p.p.) | 3,68 | 3,10 | 3,22 | 3,10 |
| CDI | Juro real (p.p.) | 4,67 | 3,74 | 4,19 | 3,75 |
| CDI | Saldo real (R$) | 627,26 | 511,97 | 569,33 | 505,79 |
| CDI | Perda (p.p.) | 3,69 | 3,10 | 3,23 | 3,11 |
| Ibovespa | Juro real (p.p.) | 12,97 | 12,97 | 12,89 | 13,91 |
| Ibovespa | Saldo real (R$) | 1.638,21 | 1.645,59 | 1.611,94 | 1.741,67 |
| Ibovespa | Perda (p.p.) | 15,59 | 15,59 | 15,56 | 16,64 |
| IDIV | Juro real (p.p.) | 9,90 | 9,90 | 9,88 | 10,54 |
| IDIV | Saldo real (R$) | 1.270,52 | 1.276,39 | 1.254,12 | 1.337,19 |
| IDIV | Perda (p.p.) | 12,11 | 12,11 | 12,12 | 12,96 |
| S&P 500 BRL | Juro real (p.p.) | 13,72 | 13,72 | 13,73 | 15,81 |
| S&P 500 BRL | Saldo real (R$) | 1.729,47 | 1.726,84 | 1.739,28 | 2.009,61 |
| S&P 500 BRL | Perda (p.p.) | 19,70 | 19,70 | 19,74 | 21,79 |

No IPCA puro, aplicar a própria inflação como retorno e deflator dá juro real zero por construção. Os aportes em datas diferentes ainda geram diferenças de saldo real. No CDI, o erro nominal cai de 2,97 para 2,95 p.p. frente ao vigente, o erro em juro real sobe de 3,74 para 3,75 p.p. e o erro monetário cai de R$ 511,97 para R$ 505,79. Os três índices de ações pioram em erro nominal ante o vigente.

### CDI de 2025

A origem de janeiro de 2025 não confirmou o deslocamento. O persistente replica a mediana. Taxas mensais em porcentagem, saldo nominal ao fim do ano em reais.

| Mês | Constante | Vigente | Mediana | Persistente | Realizado |
| --- | ---: | ---: | ---: | ---: | ---: |
| 1 | 0,74 | 0,68 | 0,72 | 0,72 | 1,01 |
| 2 | 0,74 | 0,69 | 0,70 | 0,70 | 0,99 |
| 3 | 0,74 | 0,76 | 0,72 | 0,72 | 0,96 |
| 4 | 0,74 | 0,82 | 0,81 | 0,81 | 1,06 |
| 5 | 0,74 | 0,78 | 0,69 | 0,69 | 1,14 |
| 6 | 0,74 | 0,78 | 0,69 | 0,69 | 1,10 |
| 7 | 0,74 | 0,76 | 0,69 | 0,69 | 1,28 |
| 8 | 0,74 | 0,72 | 0,72 | 0,72 | 1,16 |
| 9 | 0,74 | 0,76 | 0,78 | 0,78 | 1,22 |
| 10 | 0,74 | 0,70 | 0,79 | 0,79 | 1,28 |
| 11 | 0,74 | 0,71 | 0,79 | 0,79 | 1,05 |
| 12 | 0,74 | 0,72 | 0,74 | 0,74 | 1,22 |
| Saldo | 17.173,31 | 17.172,57 | 17.174,64 | 17.174,64 | 17.834,27 |

## 3. Cenário de 20 anos

Projeção a partir de dezembro de 2026 sem histórico futuro para confronto. Referência de R$ 500 ao fim do mês, atualizada anualmente, sem capital inicial. Mantemos a inflação constante do boletim para isolar o retorno, como no primeiro estudo. A última coluna inclui também a inflação variável do experimento nos aportes e no deflator. Aqui a linha de IPCA representa IPCA + 4,00% a.a. Todas as colunas em reais.

| Série | Constante nominal | Vigente nominal | Mediana nominal | Persistente nominal | Persistente real | Real conjunto |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Poupança | 339.982,53 | 339.996,10 | 340.457,85 | 340.457,85 | 129.030,95 | 129.154,85 |
| IPCA+ | 467.681,89 | 467.711,42 | 467.375,58 | 467.375,58 | 177.131,80 | 177.303,28 |
| Selic | 476.148,31 | 476.188,50 | 477.542,98 | 501.646,99 | 190.120,41 | 190.304,70 |
| CDI | 475.988,11 | 476.028,03 | 477.375,28 | 501.483,55 | 190.058,47 | 190.242,70 |
| Ibovespa | 576.104,89 | 577.402,92 | 568.522,13 | 568.522,13 | 215.465,58 | 215.672,52 |
| IDIV | 817.885,88 | 819.274,38 | 808.528,33 | 808.528,33 | 306.426,11 | 306.724,39 |
| S&P 500 BRL | 1.310.050,90 | 1.311.697,14 | 1.296.173,31 | 1.296.173,31 | 491.239,86 | 491.723,54 |

No CDI, a taxa real recente alta aumenta a estimativa nominal em R$ 25.455,52 ante o vigente. Esse aumento ilustra o risco de projetar uma fase favorável. As taxas dos primeiros 12 meses do persistente estão em porcentagem.

| Mês | Poupança | IPCA+ | Selic | CDI | Ibovespa | IDIV | S&P 500 BRL |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | 0,48 | 0,70 | 0,91 | 0,91 | -0,21 | 0,21 | 0,58 |
| 2 | 0,47 | 0,67 | 0,89 | 0,89 | 0,14 | 0,60 | 0,95 |
| 3 | 0,48 | 0,83 | 0,92 | 0,92 | 3,25 | 3,05 | 3,19 |
| 4 | 0,52 | 0,82 | 1,02 | 1,02 | 1,49 | 1,51 | 1,78 |
| 5 | 0,47 | 0,60 | 0,89 | 0,89 | -2,04 | -1,35 | -0,84 |
| 6 | 0,46 | 0,65 | 0,88 | 0,88 | 0,22 | 0,69 | 1,03 |
| 7 | 0,47 | 0,71 | 0,89 | 0,89 | 1,07 | 1,31 | 1,60 |
| 8 | 0,48 | 0,79 | 0,92 | 0,92 | 1,90 | 1,94 | 2,17 |
| 9 | 0,50 | 0,86 | 0,99 | 0,99 | 2,66 | 2,67 | 2,84 |
| 10 | 0,51 | 0,62 | 1,00 | 1,00 | 0,12 | 0,57 | 0,92 |
| 11 | 0,51 | 0,77 | 0,99 | 0,99 | 1,10 | 1,16 | 1,46 |
| 12 | 0,49 | 0,83 | 0,93 | 0,93 | 1,16 | 1,25 | 1,54 |

Capital único de R$ 10.000 sem reforços. Saldos nominais no persistente e referências no último mês.

| Série | 1 | 3 | 6 | 9 | 12 | 240 | Constante 240 | Vigente 240 | Mediana 240 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Poupança | 10.047,60 | 10.143,00 | 10.290,40 | 10.440,27 | 10.597,68 | 32.070,27 | 31.981,37 | 31.981,37 | 32.070,27 |
| IPCA+ | 10.069,83 | 10.222,00 | 10.435,64 | 10.682,85 | 10.920,89 | 57.818,24 | 57.814,43 | 57.814,43 | 57.818,24 |
| Selic | 10.091,39 | 10.275,59 | 10.564,75 | 10.863,38 | 11.183,75 | 70.725,89 | 59.682,73 | 59.682,73 | 60.034,33 |
| CDI | 10.091,37 | 10.275,54 | 10.564,66 | 10.863,25 | 11.183,57 | 70.689,71 | 59.647,22 | 59.647,22 | 59.997,19 |
| Ibovespa | 9.979,42 | 10.318,38 | 10.280,93 | 10.869,97 | 11.130,37 | 82.550,68 | 82.965,32 | 82.965,32 | 82.550,68 |
| IDIV | 10.020,56 | 10.388,90 | 10.475,62 | 11.107,08 | 11.441,01 | 146.192,21 | 146.899,82 | 146.899,82 | 146.192,21 |
| S&P 500 BRL | 10.058,38 | 10.477,85 | 10.683,39 | 11.404,26 | 11.857,02 | 298.789,79 | 300.106,22 | 300.106,22 | 298.789,79 |

## 4. Aposentadoria e suficiência

Partimos de zero. São 60 aportes mensais com reajuste anual seguidos de 60, 120 ou 180 retiradas de R$ 3.000 em poder de compra da origem, corrigidas mensalmente. O retorno incide antes do fluxo. Os indicadores são CDI e IPCA. O [motor do produto](../src/core/ts/projecao.ts) resolve o aporte inicial mínimo de cada hipótese. Congelamos esse valor antes de executar o cenário realizado. O mínimo calculado com o histórico futuro serve apenas como referência de conferência.

Para 60 saques repetimos janeiro de 2005 a janeiro de 2016. Para 120 saques há sete origens até janeiro de 2011. Para 180 saques, somente janeiro de 2005 e janeiro de 2006. Cada uma das 21 combinações foi testada sem desconto e com dedução hipotética de 15% de cada ganho mensal positivo no contrato impostoGanho do motor. Não reproduz o regime tributário de um ativo específico. Os 42 ensaios compartilham dados e não são observações independentes.

### Valores iniciais dos 12 planos originais

Aportes em reais. A última coluna identifica a primeira retirada incompleta no persistente, contando o primeiro saque como 1.

| Início | Mínimo observado | Constante | Vigente | Mediana | Persistente | Reserva | Estresse | Proteção | Falha |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 2005-01 | 2.382,46 | 1.594,14 | 1.596,29 | 1.588,64 | 1.588,64 | 1.605,86 | 2.195,81 | 3.141,44 | 40 |
| 2006-01 | 2.487,90 | 1.667,36 | 1.668,16 | 1.663,43 | 1.663,43 | 1.675,37 | 2.178,81 | 3.115,90 | 40 |
| 2007-01 | 2.563,24 | 1.695,09 | 1.694,64 | 1.691,14 | 1.691,14 | 1.702,33 | 2.171,85 | 3.106,06 | 39 |
| 2008-01 | 2.592,20 | 1.782,24 | 1.781,76 | 1.778,32 | 1.766,36 | 1.789,69 | 2.171,01 | 3.084,05 | 40 |
| 2009-01 | 2.581,63 | 1.950,21 | 1.949,70 | 1.945,76 | 2.044,36 | 1.958,50 | 2.175,72 | 3.111,41 | 47 |
| 2010-01 | 2.562,43 | 2.031,92 | 2.031,21 | 2.026,53 | 2.126,90 | 2.043,70 | 2.302,44 | 3.104,48 | 49 |
| 2011-01 | 2.551,29 | 2.100,18 | 2.099,27 | 2.094,00 | 2.094,00 | 2.115,78 | 2.438,08 | 3.104,86 | 49 |
| 2012-01 | 2.580,47 | 2.139,91 | 2.139,01 | 2.134,37 | 2.134,37 | 2.154,81 | 2.480,56 | 3.103,30 | 50 |
| 2013-01 | 2.668,91 | 2.168,14 | 2.167,36 | 2.162,90 | 2.162,90 | 2.181,18 | 2.590,39 | 3.092,69 | 49 |
| 2014-01 | 2.753,34 | 2.275,70 | 2.275,03 | 2.270,95 | 2.421,12 | 2.287,35 | 2.654,24 | 3.087,48 | 53 |
| 2015-01 | 2.812,97 | 2.315,53 | 2.315,11 | 2.314,91 | 2.314,91 | 2.326,96 | 2.679,52 | 3.085,55 | 49 |
| 2016-01 | 2.815,71 | 2.434,80 | 2.433,53 | 2.437,20 | 2.442,91 | 2.446,40 | 2.797,00 | 3.100,95 | 51 |

Em janeiro de 2014, o persistente sugeriu R$ 2.421,12 em vez de R$ 2.275,03 do vigente. Ainda faltavam R$ 332,22 por mês diante do mínimo observado. Em janeiro de 2008 o sinal moveu o aporte para baixo, agravando o erro da mediana. O aporte de proteção excedeu o mínimo nos 12 casos. Sobrou em média o equivalente a R$ 37.149,49 na data-base após o último saque. Essa sobra quantifica capital adicional imobilizado, sem estimar o seu custo de oportunidade.

### Todos os horizontes

Falta e excesso são médias das diferenças mensais em reais, com zero quando o erro está no sentido oposto. A soma das duas colunas é o erro absoluto médio do aporte. Cobertura conta parcelas integralmente pagas. O total pago inclui a parcela parcial e é expresso em poder aquisitivo inicial, assim como o último saque e a sobra final. As colunas monetárias são médias por plano.

#### 60 saques com desconto de 0%

12 planos. Mínimo histórico médio de R$ 2.612,71.

| Método | Aporte | Falta | Excesso | Planos completos | Cobertura | Total pago | Último | Sobra |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Constante | 2.012,93 | 599,78 | 0,00 | 0 | 537/720 | 135.705,14 | 0,00 | 0,00 |
| Vigente | 2.012,59 | 600,12 | 0,00 | 0 | 536/720 | 135.682,02 | 0,00 | 0,00 |
| Mediana | 2.009,01 | 603,70 | 0,00 | 0 | 535/720 | 135.423,21 | 0,00 | 0,00 |
| Persistente | 2.037,59 | 575,13 | 0,00 | 0 | 544/720 | 137.477,40 | 0,00 | 0,00 |
| Reserva | 2.023,99 | 588,72 | 0,00 | 0 | 539/720 | 136.492,46 | 0,00 | 0,00 |
| Estresse | 2.402,95 | 209,76 | 0,00 | 0 | 651/720 | 164.047,57 | 130,63 | 0,00 |
| Proteção | 3.103,18 | 0,00 | 490,47 | 12 | 720/720 | 180.000,00 | 3.000,00 | 37.149,49 |

#### 60 saques com desconto de 15%

12 planos. Mínimo histórico médio de R$ 2.795,99.

| Método | Aporte | Falta | Excesso | Planos completos | Cobertura | Total pago | Último | Sobra |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Constante | 2.248,40 | 547,59 | 0,00 | 0 | 565/720 | 143.113,80 | 0,00 | 0,00 |
| Vigente | 2.248,07 | 547,92 | 0,00 | 0 | 565/720 | 143.094,02 | 0,00 | 0,00 |
| Mediana | 2.244,64 | 551,35 | 0,00 | 0 | 565/720 | 142.865,03 | 0,00 | 0,00 |
| Persistente | 2.270,56 | 525,43 | 0,00 | 0 | 572/720 | 144.578,00 | 0,00 | 0,00 |
| Reserva | 2.258,98 | 537,01 | 0,00 | 0 | 569/720 | 143.810,10 | 0,00 | 0,00 |
| Estresse | 2.616,46 | 179,53 | 0,00 | 0 | 664/720 | 167.680,76 | 220,97 | 0,00 |
| Proteção | 3.254,20 | 0,00 | 458,20 | 12 | 720/720 | 180.000,00 | 3.000,00 | 31.301,85 |

#### 120 saques com desconto de 0%

7 planos. Mínimo histórico médio de R$ 4.717,99.

| Método | Aporte | Falta | Excesso | Planos completos | Cobertura | Total pago | Último | Sobra |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Constante | 2.920,75 | 1.797,24 | 0,00 | 0 | 484/840 | 209.315,89 | 0,00 | 0,00 |
| Vigente | 2.921,56 | 1.796,43 | 0,00 | 0 | 484/840 | 209.381,37 | 0,00 | 0,00 |
| Mediana | 2.915,18 | 1.802,81 | 0,00 | 0 | 484/840 | 208.882,42 | 0,00 | 0,00 |
| Persistente | 2.965,57 | 1.752,42 | 0,00 | 0 | 493/840 | 212.720,87 | 0,00 | 0,00 |
| Reserva | 2.930,73 | 1.787,26 | 0,00 | 0 | 486/840 | 210.090,06 | 0,00 | 0,00 |
| Estresse | 3.838,97 | 879,02 | 0,00 | 0 | 662/840 | 285.254,52 | 0,00 | 0,00 |
| Proteção | 6.219,48 | 0,00 | 1.501,49 | 7 | 840/840 | 360.000,00 | 3.000,00 | 133.846,76 |

#### 120 saques com desconto de 15%

7 planos. Mínimo histórico médio de R$ 5.236,77.

| Método | Aporte | Falta | Excesso | Planos completos | Cobertura | Total pago | Último | Sobra |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Constante | 3.491,93 | 1.744,83 | 0,00 | 0 | 539/840 | 232.453,86 | 0,00 | 0,00 |
| Vigente | 3.492,79 | 1.743,97 | 0,00 | 0 | 539/840 | 232.516,99 | 0,00 | 0,00 |
| Mediana | 3.486,17 | 1.750,60 | 0,00 | 0 | 538/840 | 232.050,04 | 0,00 | 0,00 |
| Persistente | 3.532,32 | 1.704,45 | 0,00 | 0 | 546/840 | 235.054,63 | 0,00 | 0,00 |
| Reserva | 3.504,39 | 1.732,38 | 0,00 | 0 | 541/840 | 233.329,02 | 0,00 | 0,00 |
| Estresse | 4.434,47 | 802,29 | 0,00 | 0 | 701/840 | 301.680,40 | 0,00 | 0,00 |
| Proteção | 6.715,62 | 0,00 | 1.478,85 | 7 | 840/840 | 360.000,00 | 3.000,00 | 111.541,18 |

#### 180 saques com desconto de 0%

2 planos. Mínimo histórico médio de R$ 6.266,75.

| Método | Aporte | Falta | Excesso | Planos completos | Cobertura | Total pago | Último | Sobra |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Constante | 2.926,24 | 3.340,51 | 0,00 | 0 | 145/360 | 220.046,64 | 0,00 | 0,00 |
| Vigente | 2.929,73 | 3.337,03 | 0,00 | 0 | 146/360 | 220.339,93 | 0,00 | 0,00 |
| Mediana | 2.919,05 | 3.347,70 | 0,00 | 0 | 145/360 | 219.438,67 | 0,00 | 0,00 |
| Persistente | 2.919,05 | 3.347,70 | 0,00 | 0 | 145/360 | 219.438,67 | 0,00 | 0,00 |
| Reserva | 2.938,70 | 3.328,05 | 0,00 | 0 | 147/360 | 221.099,22 | 0,00 | 0,00 |
| Estresse | 4.786,22 | 1.480,53 | 0,00 | 0 | 262/360 | 393.527,57 | 0,00 | 0,00 |
| Proteção | 9.385,99 | 0,00 | 3.119,24 | 2 | 360/360 | 540.000,00 | 3.000,00 | 356.557,39 |

#### 180 saques com desconto de 15%

2 planos. Mínimo histórico médio de R$ 7.202,26.

| Método | Aporte | Falta | Excesso | Planos completos | Cobertura | Total pago | Último | Sobra |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Constante | 3.773,17 | 3.429,09 | 0,00 | 0 | 176/360 | 264.711,63 | 0,00 | 0,00 |
| Vigente | 3.776,82 | 3.425,43 | 0,00 | 0 | 176/360 | 264.997,71 | 0,00 | 0,00 |
| Mediana | 3.765,23 | 3.437,02 | 0,00 | 0 | 175/360 | 264.090,95 | 0,00 | 0,00 |
| Persistente | 3.765,23 | 3.437,02 | 0,00 | 0 | 175/360 | 264.090,95 | 0,00 | 0,00 |
| Reserva | 3.792,27 | 3.409,99 | 0,00 | 0 | 176/360 | 266.204,20 | 0,00 | 0,00 |
| Estresse | 5.857,55 | 1.344,71 | 0,00 | 0 | 286/360 | 429.791,98 | 0,00 | 0,00 |
| Proteção | 10.569,26 | 0,00 | 3.367,00 | 2 | 360/360 | 540.000,00 | 3.000,00 | 300.854,58 |

Nos dois horizontes mais longos, a proteção preservou todos os saques ao custo de maior esforço de poupança. Nos dois planos de 180 saques, o persistente e a mediana coincidiram. A pouca cobertura histórica impede inferir suficiência vitalícia. Não extrapolamos para trinta anos de saques. A janela completa de treino, aportes e retiradas ultrapassaria a série disponível.

## 5. Estresses e inversões

Usamos em todos os cenários os mesmos aportes estimados na origem de dezembro de 2026 para 60 saques. Na extensão para 72 saques o compromisso aumenta depois da decisão. Os 11 primeiros casos repetem o adendo 31, inclusive um choque de −2% nominal ao mês por 12 meses no começo ou no fim dos saques. São as mesmas sequências normalizadas do [INDEC](https://biblioteca.indec.gob.ar/bases/minde/ipc_01_25.pdf) e do [BCRP para Lima Metropolitana](https://estadisticas.bcrp.gob.pe/estadisticas/series/api/PN01271PM/json/2024-1/2024-12), na ordem direta e invertida, descritas no [primeiro estudo](estudo-trajetorias.md). Alteram exclusivamente a forma temporal da inflação do primeiro ano de saques. Os cinco últimos casos aplicam juros reais compostos anuais nos intervalos indicados, preservando as taxas constantes de referência nos demais meses. Nenhum desses casos entra no treino.

| Método | Aporte inicial (R$) |
| --- | ---: |
| Constante | 2.511,11 |
| Vigente | 2.509,54 |
| Mediana | 2.512,05 |
| Persistente | 2.330,43 |
| Reserva | 2.537,96 |
| Estresse | 3.421,21 |
| Proteção | 3.421,21 |

Primeira retirada incompleta em cada cenário. O traço significa que todas foram pagas. Mínimo em reais.

| Caso | Mínimo | Constante | Vigente | Mediana | Persistente | Reserva | Estresse | Proteção |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Constante | 2.511,11 | — | 60 | — | 56 | — | — | — |
| Retorno nominal zero | 3.925,71 | 41 | 40 | 41 | 38 | 41 | 54 | 54 |
| IPCA mensal dobrado | 3.281,87 | 47 | 47 | 47 | 43 | 47 | — | — |
| Deflação de 0,2% a.m. | 1.680,71 | — | — | — | — | — | — | — |
| Mais 12 saques | 2.954,76 | 61 | 60 | 61 | 56 | 61 | — | — |
| Queda inicial | 3.394,23 | 44 | 44 | 44 | 41 | 45 | — | — |
| Queda final | 2.603,97 | 59 | 59 | 59 | 55 | 59 | — | — |
| Argentina | 2.512,36 | 60 | 60 | 60 | 56 | — | — | — |
| Argentina invertida | 2.509,87 | — | 60 | — | 56 | — | — | — |
| Lima | 2.511,68 | 60 | 60 | — | 56 | — | — | — |
| Lima invertida | 2.510,54 | — | 60 | — | 56 | — | — | — |
| −3% na acumulação | 2.994,89 | 50 | 50 | 50 | 46 | 51 | — | — |
| −3% nos saques | 3.007,26 | 51 | 51 | 51 | 48 | 52 | — | — |
| Paridade bruta | 3.079,58 | 49 | 49 | 49 | 46 | 50 | — | — |
| −3% nos primeiros 36 saques | 2.917,42 | 52 | 52 | 52 | 48 | 52 | — | — |
| +3% nos saques | 2.581,64 | 59 | 59 | 59 | 54 | 59 | — | — |

Na origem mais recente, o pior juro real anualizado dos blocos de 36 meses foi −2,08%. Por isso o estresse já supera a paridade, que isoladamente pede R$ 3.078,16. Com retorno nominal zero, mesmo a proteção paga apenas R$ 169,74 reais no saque 54 e nada depois dele. O momento das perdas também importa. Com o mesmo retorno composto, o persistente falha no saque 41 quando a perda vem cedo e no 55 quando ela vem tarde.

### Quando o regime acaba

Teste isolado do detector, sem os choques da mediana. Oito anos alternam 2%, 3%, 4% e 5% duas vezes. Seguem dois anos de −0,50% ou 7,50%. O ano seguinte mantém o regime, volta a 3,50% ou muda para o extremo oposto. Taxas anuais em porcentagem.

| Dois últimos anos | Ano seguinte | Constante | Persistente | Realizado |
| --- | ---: | ---: | ---: | ---: |
| Baixa | continua | 2,68 | 1,23 | -0,50 |
| Baixa | reverte | 2,68 | 1,23 | 7,50 |
| Baixa | normaliza | 2,68 | 1,23 | 3,50 |
| Alta | continua | 4,28 | 5,78 | 7,50 |
| Alta | reverte | 4,28 | 5,78 | -0,50 |
| Alta | normaliza | 4,28 | 5,78 | 3,50 |

A persistência melhora os dois casos de continuidade e piora os quatro de reversão ou normalização. Esse conjunto foi construído para revelar o mecanismo de erro. A razão de dois em seis não mede a frequência de regimes na economia.

## 6. Reprodução e auditoria

Na raiz, com as ferramentas de desenvolvimento existentes e Python 3.10 ou superior, execute os comandos abaixo. A saída padrão do primeiro comando é o JSON completo e a saída de erro contém o tempo de execução.

```sh
node scripts/estudo/regimes.mjs > resultado-regimes.json
node --test tests/estudo.node.mjs tests/regimes.node.mjs
```

O [arquivo de evidência](estudo-regimes-evidencias.json) usa frações para taxas, logaritmos naturais para os sinais e reais para dinheiro. Os nomes internos atual, novo e persistente representam vigente, mediana e regime persistente. Em historico e anteriores, real na raiz de cada observação descreve o sinal de juro real, enquanto real dentro de cada método é o saldo deflacionado. Os campos n, centro, limite, recentes e delta registram anos disponíveis, mediana anterior, dispersão, dois blocos de confirmação e deslocamento anual. As chaves 195, 433, 4390 e 4391 identificam poupança, IPCA, Selic e CDI. As demais estão em nomes.

Em planos, meses registra o primeiro ano e unico contém os meses 1, 3, 6, 9, 12 e 240. Em renda e choques, primeira e parcial são nulos se houver cobertura integral. pago acumula o poder de compra entregue, ultima informa a renda real efetiva no fim, sobra registra o saldo final deflacionado. diferenca é o aporte escolhido menos o mínimo necessário. viradas separa os testes sintéticos de persistência dos históricos. As médias usam a precisão armazenada antes da formatação das tabelas.

A contraprova em Python Decimal com 50 dígitos refaz os fluxos históricos de 42 planos nos sete métodos. Para cada plano verifica também o mínimo realizado e o projetado pelo persistente, além do fracasso com um centavo a menos nos dois. As 84 fronteiras foram confirmadas. O motor confere o fechamento contábil de cada linha. Verificamos o reaproveitamento dos controles, dissipação, prefixos, dados insuficientes, sinal ausente, composição real e nominal, direção, retornos inválidos e reprodução da evidência. Os 12 testes específicos passaram, incluindo a conferência de taxas e cobertura nas tabelas deste documento.

Duas execuções locais produziram 438.270 bytes idênticos em 19,85 e 20,60 segundos, com concorrência de testes. SHA-256 em UTF-8 com LF e quebra final `75be018769a676c1f2bd28e3136eb841dc1305eb16e1e744666e8c4c96b70c89`. Para ambientes diferentes o teste compara números com tolerância absoluta de 10⁻⁹. O custo adicional isolado de detectar uma inflação e sete retornos reais e deslocar sete séries de 240 meses foi de 1,33 ms na mediana e 1,57 ms no percentil 95, em 101 repetições após dez aquecimentos com os primeiros 12 meses da mediana repetidos 20 vezes. Essa medição exclui solver, I/O e treino dos controles. O algoritmo percorre até 120 observações e depois cada mês projetado uma vez por série. Não medimos telefone nem runner do Actions. Não há novas dependências, consultas ou processamento no cliente.

**Próxima decisão técnica.** Manter a proteção como cenário de sensibilidade. Para nova avaliação, congelar hipóteses antes da chegada de observações novas, medir a queda de renda e o esforço de poupança simultaneamente e testar revisões periódicas sem recalcular o passado. Os resultados não autorizam tornar nenhum dos métodos uma promessa de cobertura ou alterar a regra pública.
