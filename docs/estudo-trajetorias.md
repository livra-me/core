<!-- Livra.me · JeanCarloEM.com · RCF I23–25 · FT-010 e FT-005 · adendo 31 -->
# Trajetórias com risco assimétrico

[Dados e rentabilidade](indicadores.md) · [Estudo complementar](estudo-trajetorias-original.md) · [Contrato I23–25](../_RCF/dados.md) · [Mandato](../.ia.rules/state/requests/FT-010/adendo-31.md)

Referência da implementação em [c8ff586](https://github.com/livra-me/core/commit/c8ff586). O boletim de novembro de 2026 acompanha o código. O experimento permanece isolado da distribuição.

## Veredito

**Manter o método experimental fora da calculadora pública.** A mediana de cinco trajetórias melhorou o erro absoluto anual de IPCA, Ibovespa e IDIV em relação ao método vigente. Piorou nos outros quatro indicadores. O intervalo dos cinco caminhos não incluiu o CDI observado em nenhum dos 36 cortes. Os 12 planos de aposentadoria ficaram aquém dos 60 resgates integrais, inclusive com a margem adicional testada. O método vigente também falhou nesses 12 casos. Os ensaios não demonstram que a referência atual seja segura para dimensionar sozinha uma aposentadoria.

[Análise anterior na íntegra, com errata de sete taxas](estudo-trajetorias-original.md) · [Resultados completos em JSON](estudo-trajetorias-evidencias.json) · [Regimes persistentes e juro real](estudo-regimes.md) · [Código](../scripts/estudo/comparar.mjs) · [Testes](../tests/estudo.node.mjs)

## 1. O que mudou no experimento

| Recomendação | Implementação e limite |
|---|---|
| Tratar erros de forma assimétrica | [perfis.py](../scripts/estudo/perfis.py) usa perda absoluta em dobro para retorno superestimado ou inflação, custo e longevidade subestimados. Pesos 1 e 4 testam sensibilidade. Longevidade é um teste de extensão do prazo, sem inferência atuarial. |
| Reverter gradualmente | [trajetorias.mjs](../scripts/estudo/trajetorias.mjs) elimina a obrigação de zerar o desvio no aniversário do plano. Preserva os limites por mês e impõe teto acumulado, inclusive sobre o sinal. |
| Usar múltiplas trajetórias | Cinco sequências determinísticas, uma síntese central e ensaios adicionais de ordem. Para a aposentadoria, testa-se ainda o maior aporte entre os cinco e o central. Nenhum caminho tem probabilidade atribuída. |
| Avaliar o objetivo | [comparar.mjs](../scripts/estudo/comparar.mjs) usa o motor 2.2 e confere os centavos. Compara saldo nominal, poder de compra, contribuição mínima, primeiro resgate incompleto e último saque. [Contraprova](../tests/estudo.node.mjs) com 50 dígitos e o centavo anterior. |

**Como o sinal é escolhido.** O [ajuste robusto original](../scripts/aprender.py) extrai centro, dispersão, persistência e impulso inicial da série até o corte. Para cada origem de teste, uma segunda sequência de até 36 cortes mais antigos avalia a previsão condicional sem choques, com horizontes de 1 e 12 meses já realizados. Exigem-se ao menos 12 cortes. O candidato precisa reduzir estritamente a perda ponderada em ambos os horizontes sem aumentar erro absoluto médio, número de erros perigosos ou parte prejudicial do viés médio. Sem evidência suficiente, zera-se o impulso. Isso não valida a trajetória inteira. O teste externo mede o conjunto pronto.

**Como se produz cada mês.** Seja L o menor entre MAD, desvio padrão robusto e folga para os extremos do contrato em log. Para cada semente fixa do código, a persistência histórica modula inovações uniformes centradas. A transformação tangente hiperbólica restringe a oscilação. A atualização do desvio logarítmico acumulado D segue esta regra.

```text
z[t] = rho × z[t−1] + sqrt(1−rho²) × inovação[t]
impulso[t] = sinal × rho^(t−1) somente se aprovado e t ≤ 12
d[t] = limitar(L × tanh(z[t]) − (1−exp(−1/12)) × D[t−1] + impulso[t], ±L)
D[t] = limitar(D[t−1] + d[t], ±sqrt(12) × L)
retorno[t] = exp(log(1+centro) + D[t] − D[t−1]) − 1
```

O caminho central usa a mediana dos cinco D em cada mês e então converte a diferença mensal em taxa. Pode alternar de trajetória ao longo do tempo. Não representa o saldo mediano. O movimento de reversão dissipa aproximadamente 63% de um desvio em um ano na ausência de novos choques e limites ativos. A constante de 12 meses, o teto de raiz de 12, os pesos, as cinco sementes e o deslocamento entre inflação e retorno são hipóteses experimentais de baixo custo. Não foram calibrados para representar probabilidades. O teto limita a dispersão acumulada mesmo em décadas, o que ajuda a explicar a fraca cobertura.

## 2. Primeiros 12 meses da simulação nova

Janela de dezembro de 2016 a novembro de 2026. O IPCA+ de 4% a.a. usa o perfil do IPCA como retorno, mantendo o adicional real. Em outro papel, como deflator, o IPCA tem perda assimétrica oposta. Percentuais arredondados ao mais próximo para leitura. O motor recebe frações com 12 casas. O exemplo de 20 anos mantém a inflação constante para isolar o efeito da rentabilidade.

| Mês | CDI | Poupança | Selic | IPCA + 4% | Ibovespa | IDIV | S&P 500 BRL |
|---|---:|---:|---:|---:|---:|---:|---:|
| 1 | 0,72% | 0,48% | 0,72% | 0,70% | -0,21% | 0,21% | 0,58% |
| 2 | 0,70% | 0,47% | 0,70% | 0,67% | 0,14% | 0,60% | 0,95% |
| 3 | 0,73% | 0,48% | 0,73% | 0,83% | 3,25% | 3,05% | 3,19% |
| 4 | 0,83% | 0,52% | 0,83% | 0,82% | 1,49% | 1,51% | 1,78% |
| 5 | 0,70% | 0,47% | 0,70% | 0,60% | -2,04% | -1,35% | -0,84% |
| 6 | 0,69% | 0,46% | 0,69% | 0,65% | 0,22% | 0,69% | 1,03% |
| 7 | 0,70% | 0,47% | 0,70% | 0,71% | 1,07% | 1,31% | 1,60% |
| 8 | 0,73% | 0,48% | 0,73% | 0,79% | 1,90% | 1,94% | 2,17% |
| 9 | 0,80% | 0,50% | 0,80% | 0,86% | 2,66% | 2,67% | 2,84% |
| 10 | 0,81% | 0,51% | 0,81% | 0,62% | 0,12% | 0,57% | 0,92% |
| 11 | 0,80% | 0,51% | 0,80% | 0,77% | 1,10% | 1,16% | 1,46% |
| 12 | 0,74% | 0,49% | 0,74% | 0,83% | 1,16% | 1,25% | 1,54% |

## 3. Efeito no saldo e no poder aquisitivo

### Investimento único de R$ 10.000

Sem impostos, novos aportes ou saques. Saldos nominais em reais.

| Referência | Mês | Constante | Vigente | Novo | Novo − constante |
|---|---:|---:|---:|---:|---:|
| CDI | 1 | 10.074,69 | 10.067,88 | 10.072,24 | -2,45 |
| CDI | 3 | 10.225,74 | 10.215,86 | 10.217,21 | -8,53 |
| CDI | 6 | 10.456,58 | 10.464,51 | 10.445,05 | -11,53 |
| CDI | 9 | 10.692,63 | 10.703,40 | 10.679,30 | -13,33 |
| CDI | 12 | 10.934,01 | 10.934,01 | 10.931,79 | -2,22 |
| CDI | 240 | 59.647,22 | 59.647,22 | 59.997,19 | 349,97 |
| Ibovespa | 1 | 10.088,55 | 9.837,38 | 9.979,42 | -109,13 |
| Ibovespa | 3 | 10.268,01 | 10.346,12 | 10.318,38 | 50,37 |
| Ibovespa | 6 | 10.543,20 | 10.751,40 | 10.280,93 | -262,27 |
| Ibovespa | 9 | 10.825,77 | 10.973,19 | 10.869,97 | 44,20 |
| Ibovespa | 12 | 11.115,91 | 11.115,91 | 11.130,37 | 14,46 |
| Ibovespa | 240 | 82.965,32 | 82.965,32 | 82.550,68 | -414,64 |

### Aportes por 20 anos

Saldo inicial zero, R$ 500 ao fim de cada mês, primeira correção anual no mês 13, IPCA equivalente a 4,97% a.a. e sem tributos. Valores em reais. A diferença real desconta o nível de preços antes de arredondar.

| Referência | Constante | Vigente | Novo | Δ nominal vs. constante | Δ real vs. constante | Menor dos cinco | Maior dos cinco |
|---|---:|---:|---:|---:|---:|---:|---:|
| CDI | 475.988,11 | 476.028,03 | 477.375,28 | 1.387,17 | 525,73 | 471.392,78 | 480.038,36 |
| Poupança | 339.982,53 | 339.996,10 | 340.457,85 | 475,32 | 180,14 | 338.606,07 | 341.279,16 |
| Selic | 476.148,31 | 476.188,50 | 477.542,98 | 1.394,67 | 528,57 | 471.536,25 | 480.220,38 |
| IPCA + 4% | 467.681,89 | 467.711,42 | 467.375,58 | -306,31 | -116,09 | 465.830,73 | 469.506,79 |
| Ibovespa | 576.104,89 | 577.402,92 | 568.522,13 | -7.582,76 | -2.873,81 | 542.863,47 | 610.687,38 |
| IDIV | 817.885,88 | 819.274,38 | 808.528,33 | -9.357,55 | -3.546,44 | 778.114,26 | 855.673,78 |
| S&P 500 BRL | 1.310.050,90 | 1.311.697,14 | 1.296.173,31 | -13.877,59 | -5.259,50 | 1.249.389,31 | 1.362.707,04 |

Os extremos são cenários. Não são quantis nem limites garantidos. O caso único ilustra que o saldo pode divergir mesmo após anos completos. Na acumulação, o sinal da diferença também depende do calendário de depósitos.

## 4. CDI observado em 2025

Simulação com o histórico conhecido até dezembro de 2024. Os parâmetros usam os 120 meses anteriores e a validação interna usa cortes mais antigos. A fonte das realizações é a [série 4391 do BCB preservada](../dados/originais/4391.json.gz).

| 2025 | Constante | Vigente | Novo | Observado |
|---|---:|---:|---:|---:|
| 1 | 0,74% | 0,68% | 0,72% | 1,01% |
| 2 | 0,74% | 0,69% | 0,70% | 0,99% |
| 3 | 0,74% | 0,76% | 0,72% | 0,96% |
| 4 | 0,74% | 0,82% | 0,81% | 1,06% |
| 5 | 0,74% | 0,78% | 0,69% | 1,14% |
| 6 | 0,74% | 0,78% | 0,69% | 1,10% |
| 7 | 0,74% | 0,76% | 0,69% | 1,28% |
| 8 | 0,74% | 0,72% | 0,72% | 1,16% |
| 9 | 0,74% | 0,76% | 0,78% | 1,22% |
| 10 | 0,74% | 0,70% | 0,79% | 1,28% |
| 11 | 0,74% | 0,71% | 0,79% | 1,05% |
| 12 | 0,74% | 0,72% | 0,74% | 1,22% |
| Acumulado | 9,23% | 9,23% | 9,21% | 14,33% |
| Saldo (R$) | 17.173,31 | 17.172,57 | 17.174,64 | 17.834,27 |
| Erro absoluto mensal médio (p.p.) | 0,38 | 0,38 | 0,39 | 0,00 |

R$ 10.000 iniciais e R$ 500 no fim de cada mês. O novo saldo ficou R$ 1,33 acima da constante e R$ 659,63 abaixo do observado. Apesar da redução do erro monetário nesse fluxo, o rendimento anual ficou ainda mais distante do observado.

## 5. Os 36 testes do IPCA

Projetar acima do realizado significa que a meta nominal corrigida fica maior que o custo realizado por esse índice. As 36 origens mensais vão de janeiro de 2023 a dezembro de 2025 e terminam entre dezembro de 2023 e novembro de 2026. Duas origens consecutivas compartilham 11 meses. A contagem não expressa 36 anos independentes nem a probabilidade de erro futuro.

O impulso bruto original é aquele antes do veto de I22. O deflator vigente de um plano normal é constante, mesmo quando a rentabilidade varia. O novo deflator usa os filtros disponíveis em cada corte e a mediana das trajetórias. O desempenho do impulso bruto sem veto, conhecido agora, não é uma escolha disponível retroativamente.

| Início | Constante / vigente | Impulso bruto antigo | Novo | IPCA observado | Excesso novo (p.p.) |
|---|---:|---:|---:|---:|---:|
| 2023-01 | 6,04% | 6,11% | 6,00% | 4,62% | 1,38 |
| 2023-02 | 6,00% | 6,05% | 5,98% | 4,51% | 1,48 |
| 2023-03 | 6,03% | 6,28% | 6,10% | 4,50% | 1,60 |
| 2023-04 | 6,05% | 6,35% | 6,14% | 3,93% | 2,22 |
| 2023-05 | 6,06% | 6,39% | 6,17% | 3,69% | 2,48 |
| 2023-06 | 6,04% | 6,08% | 6,02% | 3,93% | 2,09 |
| 2023-07 | 6,01% | 5,67% | 5,82% | 4,23% | 1,60 |
| 2023-08 | 6,02% | 5,44% | 5,81% | 4,50% | 1,31 |
| 2023-09 | 6,02% | 5,43% | 5,81% | 4,24% | 1,57 |
| 2023-10 | 6,01% | 5,59% | 5,80% | 4,42% | 1,38 |
| 2023-11 | 5,97% | 5,61% | 5,78% | 4,76% | 1,02 |
| 2023-12 | 5,95% | 5,62% | 5,76% | 4,87% | 0,89 |
| 2024-01 | 5,91% | 5,73% | 5,78% | 4,83% | 0,95 |
| 2024-02 | 5,89% | 5,81% | 5,81% | 4,56% | 1,25 |
| 2024-03 | 5,91% | 6,09% | 5,95% | 5,06% | 0,89 |
| 2024-04 | 5,83% | 5,82% | 5,79% | 5,48% | 0,31 |
| 2024-05 | 5,80% | 5,78% | 5,75% | 5,53% | 0,22 |
| 2024-06 | 5,80% | 5,60% | 5,67% | 5,32% | 0,35 |
| 2024-07 | 5,78% | 5,61% | 5,67% | 5,35% | 0,32 |
| 2024-08 | 5,82% | 5,65% | 5,70% | 5,23% | 0,48 |
| 2024-09 | 5,79% | 5,39% | 5,60% | 5,13% | 0,47 |
| 2024-10 | 5,77% | 5,49% | 5,62% | 5,17% | 0,45 |
| 2024-11 | 5,79% | 5,59% | 5,66% | 4,68% | 0,98 |
| 2024-12 | 5,78% | 5,77% | 5,74% | 4,46% | 1,28 |
| 2025-01 | 5,75% | 5,78% | 5,74% | 4,26% | 1,47 |
| 2025-02 | 5,64% | 5,51% | 5,56% | 4,44% | 1,12 |
| 2025-03 | 5,65% | 5,87% | 5,74% | 3,81% | 1,93 |
| 2025-04 | 5,57% | 5,80% | 5,67% | 4,14% | 1,53 |
| 2025-05 | 5,54% | 5,87% | 5,69% | 4,39% | 1,30 |
| 2025-06 | 5,49% | 5,46% | 5,49% | 4,72% | 0,77 |
| 2025-07 | 5,43% | 5,29% | 5,43% | 4,64% | 0,79 |
| 2025-08 | 5,39% | 5,19% | 5,39% | 4,44% | 0,95 |
| 2025-09 | 5,36% | 5,02% | 5,36% | 4,22% | 1,13 |
| 2025-10 | 5,35% | 5,12% | 5,35% | 4,58% | 0,78 |
| 2025-11 | 5,27% | 5,00% | 5,28% | 4,63% | 0,65 |
| 2025-12 | 5,19% | 5,02% | 5,20% | 4,82% | 0,38 |


A inflação observada média foi 4,61%. A tabela seguinte mostra os excessos em pontos percentuais.

| Método | Projeção média | Erro absoluto médio | Mínimo | Máximo | Acima | Mais perto que constante |
|---|---:|---:|---:|---:|---:|---:|
| Constante / vigente | 5,77% | 1,15 | 0,27 | 2,37 | 36 | 0 |
| Impulso bruto | 5,66% | 1,05 | 0,20 | 2,70 | 36 | 25 |
| Novo | 5,72% | 1,10 | 0,22 | 2,48 | 36 | 22 |

O novo método ficou mais próximo em 22 cortes. Ainda superestimou em todos. O erro absoluto médio caiu 4,37% frente à constante. O excesso máximo aumentou.

## 6. Tradução para poder de compra

Quanto custaria em dezembro de 2025 uma cesta geral cotada em dezembro de 2024? Comparação em reais com base nas taxas mensais preservadas, antes de arredondar o acumulado.

| Valor inicial | Constante / vigente | Antigo bruto | Novo | Observado | Margem do novo |
|---|---:|---:|---:|---:|---:|
| 10.000,00 | 10.574,94 | 10.578,05 | 10.573,62 | 10.426,44 | 147,18 |
| 3.000,00 | 3.172,48 | 3.173,41 | 3.172,09 | 3.127,93 | 44,15 |


Margem positiva da meta de preço não assegura suficiência da reserva. Se o retorno também for superestimado, o aporte indicado pode continuar baixo demais.

### Sete indicadores e 252 pares de série e corte

Cada linha reúne os 36 períodos descritos acima. A janela estimada cobre 120 meses para SGS. Para as três referências da bolsa, há de 73 a 108 meses anteriores ao início de cada realização. Apenas para esta análise, usa-se janela expansiva. Esse trecho não demonstra capacidade preditiva com 120 meses de treino para bolsa. Não há série IFIX compatível. IPCA nesta comparação mede inflação pura. As linhas de bolsa medem benchmarks em reais das lâminas da CVM, com o câmbio já incorporado no S&P 500 BR.

Erro absoluto médio de retorno acumulado em pontos percentuais. A coluna de cobertura conta quantas vezes a realização ficou entre os extremos dos cinco caminhos. A coluna de sinal conta ativações do impulso calibrado. O último controle desliga o impulso, preservando a dispersão.

| Série | Constante | Vigente | Novo | Novo sem sinal | Sinal / 36 | Cobertura / 36 | Melhor que vigente / 36 |
|---|---:|---:|---:|---:|---:|---:|---:|
| CDI | 3,69 | 2,97 | 3,23 | 3,71 | 18 | 0 | 8 |
| Poupança | 1,82 | 1,37 | 1,59 | 1,83 | 18 | 0 | 4 |
| Selic | 3,68 | 2,96 | 3,22 | 3,70 | 18 | 0 | 8 |
| IPCA | 1,15 | 1,15 | 1,10 | 1,13 | 28 | 9 | 22 |
| Ibovespa | 12,90 | 12,90 | 12,80 | 12,80 | 0 | 16 | 26 |
| IDIV | 9,76 | 9,76 | 9,72 | 9,72 | 0 | 15 | 23 |
| S&P 500 BRL | 14,32 | 14,32 | 14,35 | 14,35 | 0 | 15 | 4 |

Os pesos 1, 2 e 4 tomaram as mesmas decisões nos cortes observados. O teste artificial de cauda em estudo.node.mjs confirma que o peso pode inverter a decisão. Não há evidência que permita escolher o melhor peso para produção.

Erros absolutos médios de saldo em reais, com R$ 10.000 iniciais e R$ 500 mensais por 12 meses. A referência é a aplicação dos retornos e do IPCA observados. O saldo real de cada projeção usa a inflação daquela própria hipótese. A linha IPCA é um controle matemático de indexação pura, sem presumir um produto investível.

| Série | Nominal constante | Nominal vigente | Nominal novo | Real constante | Real vigente | Real novo |
|---|---:|---:|---:|---:|---:|---:|
| CDI | 468,40 | 379,56 | 415,27 | 627,26 | 511,97 | 569,33 |
| Poupança | 231,44 | 174,93 | 204,22 | 396,33 | 335,56 | 363,07 |
| Selic | 466,50 | 379,02 | 413,36 | 625,46 | 509,85 | 567,53 |
| IPCA | 145,36 | 145,36 | 144,80 | 37,08 | 37,08 | 33,00 |
| Ibovespa | 1.618,54 | 1.626,35 | 1.589,32 | 1.638,21 | 1.645,59 | 1.611,94 |
| IDIV | 1.234,11 | 1.239,28 | 1.216,32 | 1.270,52 | 1.276,39 | 1.254,12 |
| S&P 500 BRL | 1.804,75 | 1.799,87 | 1.820,41 | 1.729,47 | 1.726,84 | 1.739,28 |

Para evitar atribuir independência às janelas, segue uma leitura adicional restrita a três anos civis sem sobreposição (2023, 2024 e 2025). Amostra muito pequena. Erro absoluto médio do acumulado em pontos percentuais.

| Série | Constante | Vigente | Novo |
|---|---:|---:|---:|
| CDI | 3,68 | 2,35 | 3,04 |
| Poupança | 1,88 | 1,10 | 1,56 |
| Selic | 3,66 | 2,34 | 3,02 |
| IPCA | 1,33 | 1,33 | 1,26 |
| Ibovespa | 19,90 | 19,90 | 19,81 |
| IDIV | 16,03 | 16,03 | 15,97 |
| S&P 500 BRL | 20,45 | 20,45 | 20,45 |


## 7. Validação pelo objetivo de aposentadoria

Exercício curto por disponibilidade de dados, sem extrapolar uma vida. Doze inícios em janeiro, de 2005 a 2016. Cada ensaio usa os 120 meses anteriores ao início e testa os 120 seguintes. Os exercícios compartilham até nove anos. Capital inicial zero, 60 depósitos corrigidos anualmente, depois 60 saques mensais com poder de compra de R$ 3.000 da data inicial. Retorno bruto CDI, deflator IPCA, sem tributos ou taxas. O motor 2.2 resolve o menor aporte em centavos. Para cada recomendação, os fluxos posteriores são reexecutados com CDI e inflação que se realizaram. A diferença de contribuições segue a evolução linear do saldo sem tributos. Uma segunda implementação com aritmética decimal percorre os movimentos do zero e confirma a cobertura de cada pagamento.

**Reserva** é o maior aporte da mediana central e dos cinco pares de caminhos. Para não impor choques idênticos a CDI e IPCA, a inflação é pareada com deslocamento circular de duas posições, sem estimar correlação. **Estresse** é uma verificação exploratória acrescentada depois de conhecidos os primeiros resultados. Considera também o aporte exigido se a menor média geométrica de juros reais em 36 meses consecutivos do treino persistisse por todo o plano, com o deflator constante. Usa o maior entre essa necessidade e a reserva. Não houve uma nova amostra intocada para testar a escolha da regra. Os dois acréscimos são hipóteses de prudência, sem garantia de cobertura.

| Início | Mínimo observado | Constante | Vigente | Novo | Reserva | Estresse |
|---|---:|---:|---:|---:|---:|---:|
| 2005-01 | 2.382,46 | 1.594,14 | 1.596,29 | 1.588,64 | 1.605,86 | 2.195,81 |
| 2006-01 | 2.487,90 | 1.667,36 | 1.668,16 | 1.663,43 | 1.675,37 | 2.178,81 |
| 2007-01 | 2.563,24 | 1.695,09 | 1.694,64 | 1.691,14 | 1.702,33 | 2.171,85 |
| 2008-01 | 2.592,20 | 1.782,24 | 1.781,76 | 1.778,32 | 1.789,69 | 2.171,01 |
| 2009-01 | 2.581,63 | 1.950,21 | 1.949,70 | 1.945,76 | 1.958,50 | 2.175,72 |
| 2010-01 | 2.562,43 | 2.031,92 | 2.031,21 | 2.026,53 | 2.043,70 | 2.302,44 |
| 2011-01 | 2.551,29 | 2.100,18 | 2.099,27 | 2.094,00 | 2.115,78 | 2.438,08 |
| 2012-01 | 2.580,47 | 2.139,91 | 2.139,01 | 2.134,37 | 2.154,81 | 2.480,56 |
| 2013-01 | 2.668,91 | 2.168,14 | 2.167,36 | 2.162,90 | 2.181,18 | 2.590,39 |
| 2014-01 | 2.753,34 | 2.275,70 | 2.275,03 | 2.270,95 | 2.287,35 | 2.654,24 |
| 2015-01 | 2.812,97 | 2.315,53 | 2.315,11 | 2.314,91 | 2.326,96 | 2.679,52 |
| 2016-01 | 2.815,71 | 2.434,80 | 2.433,53 | 2.437,20 | 2.446,40 | 2.797,00 |

Primeira parcela de saque com pagamento incompleto, contando a partir do primeiro resgate. Uma falha no mês 60 pode significar pagamento parcial. Se a reserva acaba antes, o último saque vale zero.

| Início | Constante | Vigente | Novo | Reserva | Estresse | Último saque real no estresse |
|---|---:|---:|---:|---:|---:|---:|
| 2005-01 | 40 | 40 | 40 | 40 | 55 | 0,00 |
| 2006-01 | 40 | 40 | 40 | 40 | 53 | 0,00 |
| 2007-01 | 39 | 39 | 39 | 39 | 51 | 0,00 |
| 2008-01 | 40 | 40 | 40 | 40 | 50 | 0,00 |
| 2009-01 | 44 | 44 | 44 | 44 | 50 | 0,00 |
| 2010-01 | 47 | 47 | 47 | 47 | 54 | 0,00 |
| 2011-01 | 49 | 49 | 49 | 50 | 58 | 0,00 |
| 2012-01 | 50 | 50 | 50 | 51 | 58 | 0,00 |
| 2013-01 | 50 | 49 | 49 | 50 | 59 | 0,00 |
| 2014-01 | 50 | 50 | 49 | 50 | 58 | 0,00 |
| 2015-01 | 49 | 49 | 49 | 49 | 57 | 0,00 |
| 2016-01 | 51 | 51 | 51 | 51 | 60 | 1.567,61 |


| Método | Aporte médio | Erro absoluto médio | Aportes insuficientes | Saques integrais de 720 | Último saque real médio |
|---|---:|---:|---:|---:|---:|
| constante | 2.012,93 | 599,78 | 12 | 537 | 0,00 |
| atual | 2.012,59 | 600,12 | 12 | 536 | 0,00 |
| novo | 2.009,01 | 603,70 | 12 | 535 | 0,00 |
| reserva | 2.023,99 | 588,72 | 12 | 539 | 0,00 |
| estresse | 2.402,95 | 209,76 | 12 | 651 | 130,63 |

A reserva adicional não compensou a distância entre os juros reais do passado e os realizados nas décadas seguintes. As 12 faltas não são uma estimativa da probabilidade de insolvência de uma pessoa. A experiência testa a suficiência de um plano hipotético em um recorte específico.

## 8. Cenários inventados e formas regionais

Referência de novembro de 2026, CDI e IPCA constantes equivalentes aos 120 meses. O aporte de R$ 2.511,11 da referência é mantido inclusive nos choques. O campo “exigido” mostra quanto seria necessário se o cenário fosse conhecido. O plano começa com 60 aportes e segue com 60 retiradas, salvo o teste explícito de longevidade.

- Retorno zero, inflação mensal dobrada, deflação de 0,20% ao mês ou mais um ano de retiradas testam limites distintos. O aumento de prazo não altera tábuas.
- Queda de 2% ao mês durante doze meses no início ou no fim dos saques. O retorno acumulado é o mesmo nas duas ordens.
- A forma argentina parte das variações nacionais mensais de janeiro a dezembro do [INDEC, dezembro de 2024, p. 4](https://biblioteca.indec.gob.ar/bases/minde/ipc_01_25.pdf), conferidas com a [série de nível geral](https://apis.datos.gob.ar/series/api/series/?ids=148.3_INIVELNAL_DICI_M_26&start_date=2024-01&end_date=2024-12&format=json). A forma peruana é o IPC de Lima Metropolitana, sem extrapolação para o Peru inteiro, na [série PN01271PM do BCRP](https://estadisticas.bcrp.gob.pe/estadisticas/series/api/PN01271PM/json/2024-1/2024-12).
- As [12 variações de cada origem](../scripts/estudo/trajetorias.mjs) são centradas pela média e divididas pelo maior desvio absoluto. O desenho resultante multiplica o limite robusto brasileiro em log e modifica somente o primeiro ano de resgates. Manter o mesmo acumulado anual aqui é um controle experimental para isolar a ordem. O candidato geral não faz essa compensação. A ordem inversa é um contrafactual. Nenhum nível estrangeiro participa de ajuste, seleção de sinal ou boletim.

| Teste | Aporte exigido | Primeiro saque incompleto | Último saque real |
|---|---:|---:|---:|
| Controle | 2.511,11 | Integral | 3.000,00 |
| Retorno zero | 3.925,71 | 41 | 0,00 |
| Inflação dobrada | 3.281,87 | 47 | 0,00 |
| Deflação | 1.680,71 | Integral | 3.000,00 |
| 72 saques | 2.954,76 | 61 | 0,00 |
| Queda inicial | 3.394,23 | 44 | 0,00 |
| Queda final | 2.603,97 | 59 | 0,00 |
| Argentina | 2.512,36 | 60 | 2.901,01 |
| Argentina invertida | 2.509,87 | Integral | 3.000,00 |
| Lima | 2.511,68 | 60 | 2.955,20 |
| Lima invertida | 2.510,54 | Integral | 3.000,00 |


A queda inicial antecipou a primeira falta em 15 meses, mesmo com o mesmo retorno composto. Essa diferença é um efeito concreto da ordem de rendimentos sobre a renda. A variação dos preços também alterou o último saque, mesmo com o mesmo acumulado anual e com as variações mensais estrangeiras reescaladas.

## 9. Custo, reprodução e limites

A implementação é um ensaio executável sob demanda em Node e Python, fora dos imports do produto, do fluxo semanal e do Pages. Usa o gerador robusto Python existente, o esbuild disponível no ambiente de desenvolvimento e as fontes do motor TypeScript em memória. Nenhum pacote instalado, histórico remoto em tempo de execução, serviço adicional ou modificação do núcleo. Os scripts devem ser executados na raiz com as ferramentas do projeto já instaladas.

```sh
node scripts/estudo/comparar.mjs > resultado.json
node --test tests/estudo.node.mjs
```

As origens são alinhadas por competência encerrada. Os ensaios não recuperam versões históricas anteriores a revisões nem simulam a defasagem de publicação. A data de referência do pedido técnico é fixa, sem sazonalidade ou efeito tributário, e a coluna de início identifica os meses efetivos de cada recorte.

O primeiro comando escreve JSON em UTF-8 na saída padrão e tempo na saída de erro. O nome resultado.json é opcional. Compare o conteúdo desserializado com o arquivo de evidência, tolerando diferenças de ponto flutuante de plataforma e terminadores de linha. O boletim é fixado pelo hash interno e pode ser recuperado de c8ff586 pelo Git. Para reproduzir também o código exato, use a revisão deste estudo. O controle publicado é reconstruído com [aprender.py](../scripts/aprender.py), [trajetoria.ts](../src/integracoes/trajetoria.ts) e [projecao.ts](../src/core/ts/projecao.ts).

No JSON, historico reúne as 36 origens por série. taxa e real são os alvos observados, bruto é o impulso original sem veto, alternativas segue os pesos 1, 2 e 4, e erroMensal segue constante, atual e novo. planos guarda os dois casos de 20 anos, incluindo os meses 1, 3, 6, 9, 12 e 240 para o capital único. Na chave 433, planos simula IPCA+ e historico mede o IPCA puro. cdi2025, renda e estresses reúnem os três experimentos específicos. Taxas são frações, valores monetários em reais. As observações vêm do [boletim da revisão](https://github.com/livra-me/core/blob/c8ff586/src/web/public/indicadores.json) e têm [origens e ressalvas documentadas](indicadores.md).

Na máquina local, duas execuções completas produziram bytes idênticos em 9,75 e 10,69 segundos. Uma medição separada de todos os perfis retrospectivos levou 1,45 s. A geração dos cinco caminhos e da síntese para oito perfis de 240 meses, sem o motor financeiro, teve mediana de 12,46 ms e percentil 95 de 22,77 ms em 61 repetições após aquecimento. A medição inclui um perfil adicional para os dois papéis do IPCA. Não foi medido o tempo do experimento em runner do Actions nem em telefone. O ajuste de 147 ms da versão publicada mede outro trabalho.

### Decisão técnica

Preservar o estudo como contraprova. Conservar a avaliação assimétrica, os diagnósticos de cobertura e os controles de ordem nos próximos experimentos. Não promover estas cinco trajetórias nem o estresse de 36 meses a premissa automática. Para reavaliar, reservar períodos inéditos, confrontar regimes de juros reais persistentes e exigir melhora monetária e de suficiência fora da calibração, inclusive com tributação e prazos de aposentadoria maiores. A frequência observada é descritiva. Nenhum resultado deste arquivo constitui garantia de poder de compra.

SHA-256 dos bytes locais das [evidências](estudo-trajetorias-evidencias.json) em UTF-8 com LF, incluindo quebra final, `71207885b6ad108a8b2942ab301b1fb1e37648f974b76b3ef15bfce8e60ddf55`.
