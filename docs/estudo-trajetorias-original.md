<!-- Livra.me · JeanCarloEM.com · RCF I23–25 · FT-010 e FT-005 · adendo 31 -->
# Controle publicado e interpretação dos 36 cortes

[Dados e rentabilidade](indicadores.md) · [Estudo complementar](estudo-trajetorias.md) · [Contrato I23–25](../_RCF/dados.md) · [Mandato](../.ia.rules/state/requests/FT-010/adendo-31.md)

Referência da implementação em [c8ff586](https://github.com/livra-me/core/commit/c8ff586). O boletim de novembro de 2026 acompanha o código. O experimento permanece isolado da distribuição.

[Evidências e notas de reprodução](#evidências-e-notas-de-reprodução) · [Resultados por corte](estudo-trajetorias-evidencias.json)

A transcrição mantém a resposta anterior ao adendo 31, inclusive os tempos verbais e a avaliação daquela ocasião. As notas finais distinguem o registro histórico da interpretação posterior.

## Errata da tabela de oscilações mensais

**Use a tabela conferida abaixo para cálculos e citações.** Na seção 2 da transcrição, houve quatro arredondamentos incorretos e três erros de transcrição. Confrontei os 60 valores com as taxas antes de exibir duas casas. As parcelas e saldos monetários das simulações foram calculados com as frações internas e permanecem válidos.

| Indicador | Mês | Na resposta | Valor conferido |
|---|---:|---:|---:|
| Ibovespa | 6 | 0,96% | 0,95% |
| IDIV | 7 | 0,54% | 0,53% |
| Poupança | 9 | 0,50% | 0,49% |
| IDIV | 9 | 2,54% | 2,64% |
| S&P 500 | 9 | 2,82% | 2,81% |
| IDIV | 10 | −1,24% | −0,97% |
| IDIV | 11 | 1,36% | 1,52% |

### Série mensal conferida

| Mês | CDI | Poupança | Ibovespa | IDIV | S&P 500 |
|---|---:|---:|---:|---:|---:|
| 1 | 0,68% | 0,46% | −1,63% | −1,01% | −0,53% |
| 2 | 0,70% | 0,47% | 1,55% | 1,78% | 2,03% |
| 3 | 0,77% | 0,49% | 3,56% | 3,35% | 3,47% |
| 4 | 0,84% | 0,52% | 3,94% | 3,63% | 3,72% |
| 5 | 0,79% | 0,50% | −0,97% | −0,55% | −0,10% |
| 6 | 0,79% | 0,50% | 0,95% | 1,24% | 1,53% |
| 7 | 0,77% | 0,49% | 0,20% | 0,53% | 0,89% |
| 8 | 0,73% | 0,48% | −0,76% | −0,25% | 0,16% |
| 9 | 0,77% | 0,49% | 2,64% | 2,64% | 2,81% |
| 10 | 0,70% | 0,47% | −1,55% | −0,97% | −0,50% |
| 11 | 0,71% | 0,47% | 1,25% | 1,52% | 1,79% |
| 12 | 0,73% | 0,48% | 1,62% | 1,73% | 1,98% |

## Resposta original na íntegra

Há uma distinção fundamental entre **aprender como um indicador oscila** e **conseguir prever em qual direção ele oscilará**.

O Livra.me atualmente consegue caracterizar estatisticamente as oscilações dos sete indicadores. O que foi rejeitado, na janela de 120 meses, foi a tentativa de prever uma tendência adicional para os próximos meses.

Reproduzi os cálculos utilizando o motor financeiro efetivamente publicado, o [consolidado de indicadores](https://livra.me/indicadores.json) e os históricos preservados no repositório.

Os resultados revelaram, inclusive, uma limitação importante da implementação atual.

## 1. Como as oscilações são calculadas atualmente?

O GitHub Actions extrai do histórico de cada indicador quatro parâmetros principais.

| Parâmetro | Finalidade |
|---|---|
| Média geométrica | Determinar a rentabilidade mensal equivalente ao crescimento histórico acumulado. |
| Desvio padrão | Medir a intensidade das oscilações. |
| Desvio absoluto mediano (MAD) | Estabelecer limites resistentes a valores extremos. |
| Persistência | Identificar quanto a oscilação de um mês tende a influenciar o seguinte. |

Adicionalmente, tenta aprender um sinal direcional de curto prazo, submetido aos filtros de aprovação.

Os parâmetros reais da janela de 120 meses são os seguintes.

| Indicador | Referência mensal¹ | Desvio padrão² | MAD² | Persistência |
|---|---:|---:|---:|---:|
| CDI | 0,74% | 0,33% | 0,27% | 0,95 |
| Selic | 0,74% | 0,33% | 0,27% | 0,95 |
| Poupança | 0,48% | 0,18% | 0,12% | 0,96 |
| IPCA | 0,40% | 0,38% | 0,20% | 0,44 |
| Ibovespa | 0,88% | 5,50% | 3,84% | 0,06 |
| IDIV | 1,12% | 5,09% | 3,22% | 0,02 |
| S&P 500 em reais | 1,42% | 4,72% | 2,94% | 0,02 |

¹ Rentabilidades apresentadas conservadoramente.
² Medidas de dispersão dos retornos logarítmicos.

Observe como o comportamento é diferente entre os indicadores.

- **CDI e Selic** apresentam elevada persistência. Uma alteração tende a permanecer por algum tempo.
- **Poupança** apresenta comportamento semelhante, com menor amplitude.
- **Ibovespa** apresenta grande volatilidade e baixa persistência mensal.
- **IPCA** ocupa uma posição intermediária nessa amostra.

O algoritmo utiliza essas características para gerar oscilações sintéticas, determinísticas e reproduzíveis.

Existe uma sequência matemática de perturbações, de semente fixa, que é modulada pela volatilidade e pela persistência de cada indicador. Os filtros limitam a intensidade dessas perturbações.

Consequentemente, repetir exatamente o mesmo cálculo sempre produz o mesmo resultado.

## 2. Exemplo real das oscilações geradas

Estes são os primeiros 12 meses produzidos pelo algoritmo atualmente publicado, utilizando a janela histórica de dezembro de 2016 a novembro de 2026.

As taxas abaixo são **simuladas a partir dos históricos reais**, arredondadas para facilitar a leitura.

| Mês | CDI | Poupança | Ibovespa | IDIV | S&P 500 |
|---|---:|---:|---:|---:|---:|
| 1 | 0,68% | 0,46% | −1,63% | −1,01% | −0,53% |
| 2 | 0,70% | 0,47% | 1,55% | 1,78% | 2,03% |
| 3 | 0,77% | 0,49% | 3,56% | 3,35% | 3,47% |
| 4 | 0,84% | 0,52% | 3,94% | 3,63% | 3,72% |
| 5 | 0,79% | 0,50% | −0,97% | −0,55% | −0,10% |
| 6 | 0,79% | 0,50% | 0,96% | 1,24% | 1,53% |
| 7 | 0,77% | 0,49% | 0,20% | 0,54% | 0,89% |
| 8 | 0,73% | 0,48% | −0,76% | −0,25% | 0,16% |
| 9 | 0,77% | 0,50% | 2,64% | 2,54% | 2,82% |
| 10 | 0,70% | 0,47% | −1,55% | −1,24% | −0,50% |
| 11 | 0,71% | 0,47% | 1,25% | 1,36% | 1,79% |
| 12 | 0,73% | 0,48% | 1,62% | 1,73% | 1,98% |

Já é possível perceber que a renda fixa apresenta oscilações menores e mais suaves, enquanto a renda variável admite meses de perdas.

Entretanto, existe uma proteção matemática importante. **O algoritmo força a compensação das oscilações ilustrativas a cada 12 meses.**

Isso tem consequências relevantes.

## 3. Comparação prática com a taxa constante

### Cenário A — investimento único de R$ 10.000

Sem aportes adicionais, impostos ou retiradas.

#### 100% CDI

| Mês | Taxa constante | Com oscilações | Diferença |
|---|---:|---:|---:|
| 1 | R$ 10.074,69 | R$ 10.067,88 | −R$ 6,81 |
| 3 | R$ 10.225,74 | R$ 10.215,86 | −R$ 9,88 |
| 6 | R$ 10.456,58 | R$ 10.464,51 | +R$ 7,93 |
| 9 | R$ 10.692,63 | R$ 10.703,40 | +R$ 10,77 |
| 12 | R$ 10.934,01 | R$ 10.934,01 | R$ 0,00 |
| 240 | R$ 59.647,22 | R$ 59.647,22 | R$ 0,00 |

#### Ibovespa

| Mês | Taxa constante | Com oscilações | Diferença |
|---|---:|---:|---:|
| 1 | R$ 10.088,55 | R$ 9.837,38 | −R$ 251,17 |
| 3 | R$ 10.268,01 | R$ 10.346,12 | +R$ 78,11 |
| 6 | R$ 10.543,20 | R$ 10.751,40 | +R$ 208,20 |
| 9 | R$ 10.825,77 | R$ 10.973,19 | +R$ 147,42 |
| 12 | R$ 11.115,91 | R$ 11.115,91 | R$ 0,00 |
| 240 | R$ 82.965,32 | R$ 82.965,32 | R$ 0,00 |

Observe que durante o ano existem diferenças, mas elas desaparecem no encerramento de cada período anual completo.

Essa é uma proteção deliberada contra a criação artificial de riqueza ou prejuízo pelo gerador de oscilações.

### Cenário B — acumulação durante 20 anos

Simulei diretamente no motor do Livra.me as seguintes condições.

- Capital inicial de R$ 0.
- Aporte mensal inicial de R$ 500.
- Correção anual dos aportes pela inflação.
- Prazo de 240 meses.
- Inflação histórica equivalente a aproximadamente 4,97% ao ano.
- Sem dedução de impostos.

| Rentabilidade | Taxa constante | Com oscilações | Diferença |
|---|---:|---:|---:|
| Poupança | R$ 339.982,53 | R$ 339.996,10 | +R$ 13,57 |
| CDI | R$ 475.988,11 | R$ 476.028,03 | +R$ 39,92 |
| Selic | R$ 476.148,31 | R$ 476.188,50 | +R$ 40,19 |
| IPCA + 4% | R$ 467.681,89 | R$ 467.711,42 | +R$ 29,53 |
| Ibovespa | R$ 576.104,89 | R$ 577.402,92 | +R$ 1.298,03 |
| IDIV | R$ 817.885,88 | R$ 819.274,38 | +R$ 1.388,50 |
| S&P 500 | R$ 1.310.050,90 | R$ 1.311.697,14 | +R$ 1.646,24 |

Agora existem diferenças permanentes porque os aportes entram em momentos distintos.

Um depósito efetuado imediatamente antes de uma valorização terá um resultado diferente daquele efetuado depois dela. O mesmo princípio vale para as retiradas durante a aposentadoria.

### Quanto isso representa em poder aquisitivo?

Descontando a inflação do período, os resultados do cenário anterior apresentam estas diferenças em dinheiro de hoje.

| Rentabilidade | Diferença real |
|---|---:|
| Poupança | +R$ 5,14 |
| CDI | +R$ 15,13 |
| Selic | +R$ 15,23 |
| IPCA + 4% | +R$ 11,19 |
| Ibovespa | +R$ 491,94 |
| IDIV | +R$ 526,23 |
| S&P 500 | +R$ 623,91 |

**Minha avaliação técnica é que o impacto atual é excessivamente pequeno para representar adequadamente décadas de volatilidade econômica.**

Além disso, todas as diferenças desse cenário específico foram favoráveis. Isso evidencia outra limitação da utilização de uma única sequência sintética comum e fixa.

## 4. Como o algoritmo teria se comportado diante de um ano real?

Fiz uma verificação retrospectiva adicional.

Utilizei somente os dados de janeiro de 2015 a dezembro de 2024 para simular o CDI de 2025. Depois confrontei a simulação com as taxas mensais efetivamente observadas em 2025, preservadas na série SGS 4391 do Banco Central.

| Mês de 2025 | Constante | Oscilação simulada | CDI observado |
|---|---:|---:|---:|
| Janeiro | 0,74% | 0,68% | 1,01% |
| Fevereiro | 0,74% | 0,69% | 0,99% |
| Março | 0,74% | 0,76% | 0,96% |
| Abril | 0,74% | 0,82% | 1,06% |
| Maio | 0,74% | 0,78% | 1,14% |
| Junho | 0,74% | 0,78% | 1,10% |
| Julho | 0,74% | 0,76% | 1,28% |
| Agosto | 0,74% | 0,72% | 1,16% |
| Setembro | 0,74% | 0,76% | 1,22% |
| Outubro | 0,74% | 0,70% | 1,28% |
| Novembro | 0,74% | 0,71% | 1,05% |
| Dezembro | 0,74% | 0,72% | 1,22% |
| **Acumulado** | **9,23%** | **9,23%** | **14,33%** |

Com investimento inicial de R$ 10.000 e depósitos mensais de R$ 500, sem impostos, o resultado seria:

| Método | Saldo final |
|---|---:|
| Taxa constante | R$ 17.173,31 |
| Oscilações simuladas | R$ 17.172,57 |
| Rentabilidade observada | R$ 17.834,27 |

O algoritmo atual praticamente não melhorou a precisão nesse exemplo.

Ele conseguiu produzir oscilações, mas não conseguiu antecipar que o mercado permaneceria durante todo o ano em um patamar superior à média histórica.

Isso demonstra a diferença entre simular volatilidade e conseguir antecipar mudanças de regime econômico.

## 5. O que significa ter superestimado o IPCA em 36 de 36 avaliações?

Significa que, nas 36 oportunidades retrospectivas avaliadas, **a inflação projetada para os 12 meses seguintes foi superior à inflação efetivamente observada nesses mesmos 12 meses**.

Não significa que a inflação tenha sido superestimada em 100%. Os 100% representam a frequência com que o erro ocorreu na mesma direção.

### Exemplos reais das avaliações

| Período avaliado | Média histórica | Modelo candidato | IPCA observado | Excesso do modelo |
|---|---:|---:|---:|---:|
| Jan–dez/2023 | 6,04% | 6,11% | 4,62% | +1,49 p.p. |
| Mai/2023–abr/2024 | 6,06% | 6,39% | 3,69% | +2,70 p.p. |
| Jan–dez/2024 | 5,91% | 5,73% | 4,83% | +0,90 p.p. |
| Jan–dez/2025 | 5,75% | 5,78% | 4,26% | +1,52 p.p. |
| Dez/2025–nov/2026 | 5,19% | 5,02% | 4,82% | +0,20 p.p. |

Reproduzi esses resultados com as observações mensais preservadas no repositório. O resultado de 2025 também coincide, após arredondamento, com a [divulgação oficial do IBGE](https://agenciadenoticias.ibge.gov.br/agencia-sala-de-imprensa/2013-agencia-de-noticias/releases/45612-ipca-vai-a-0-33-em-dezembro-e-fecha-o-ano-em-4-26).

### Resultado consolidado das 36 avaliações

| Métrica | Média histórica | Modelo candidato |
|---|---:|---:|
| Inflação média projetada | 5,77% | 5,66% |
| Inflação média observada | 4,61% | 4,61% |
| Erro absoluto médio | 1,15 p.p. | 1,05 p.p. |
| Menor superestimação | 0,27 p.p. | 0,20 p.p. |
| Maior superestimação | 2,37 p.p. | 2,70 p.p. |
| Superestimações | 36 de 36 | 36 de 36 |
| Subestimações | 0 de 36 | 0 de 36 |

Há três descobertas importantes aqui.

- O aprendizado reduziu o erro absoluto médio em aproximadamente **9,09%**.
- O aprendizado foi mais preciso que a média histórica em **25 das 36 avaliações**, aproximadamente 69,44%.
- A própria média histórica, utilizada como referência de segurança, também superestimou a inflação em todas as avaliações.

Outro detalhe relevante é que esses 36 testes são janelas móveis de 12 meses. Duas avaliações consecutivas compartilham 11 meses. Portanto, não representam 36 anos independentes de evidências.

## 6. O que essa superestimação representa para o usuário?

Imagine que, em dezembro de 2024, o usuário desejasse preservar o poder aquisitivo equivalente a R$ 10.000 durante 2025.

| Referência | Valor necessário ao final de 2025 |
|---|---:|
| Média histórica | R$ 10.574,94 |
| Aprendizado candidato | R$ 10.578,05 |
| Inflação efetivamente observada | R$ 10.426,44 |

O modelo candidato teria orientado o usuário a acumular **R$ 151,61 além do necessário** para acompanhar a inflação geral daquele período.

Para uma aposentadoria de R$ 3.000 mensais, a mesma diferença representaria aproximadamente R$ 45,48 mensais de margem adicional após aquele ano.

A interpretação depende diretamente da natureza do indicador.

| Indicador | Superestimar | Subestimar |
|---|---|---|
| Inflação | Pode exigir uma reserva maior que a necessária. | Pode comprometer o poder aquisitivo futuro. |
| Rentabilidade | Pode induzir aportes insuficientes. | Pode exigir aportes maiores e produzir margem adicional. |
| Longevidade | Pode formar uma reserva para mais anos. | Pode ocasionar esgotamento prematuro da reserva. |

Para o propósito do Livra.me, os erros possuem consequências assimétricas.

**Superestimar moderadamente a inflação pode ser financeiramente prudente. Superestimar a rentabilidade pode ser particularmente perigoso.**

## 7. Minha avaliação sobre o mecanismo implementado

Após essa análise, considero que algumas proteções atuais merecem revisão.

O mecanismo é matematicamente controlado e reproduzível, mas está excessivamente restritivo em determinados aspectos.

### O que recomendo manter

- Histórico de 120 meses como referência padrão.
- Aprendizado no GitHub Actions.
- Biblioteca estatística leve.
- Filtros de valores extremos.
- Persistência e dispersão específicas de cada indicador.
- Reprodutibilidade dos resultados.
- Separação entre previsão, simulação e dados observados.
- Possibilidade de utilizar taxa constante.

### O que recomendo aprimorar

**1. Tornar a avaliação de erros assimétrica**

O algoritmo deve continuar agnóstico quanto à marca e ao produto comercial. Entretanto, precisa receber uma configuração que identifique a natureza econômica da variável.

Uma configuração centralizada poderia estabelecer a direção de risco.

| Natureza | Direção mais prejudicial |
|---|---|
| Rentabilidade | Superestimação |
| Inflação | Subestimação |
| Custos | Subestimação |
| Longevidade | Subestimação |

Isso permitiria penalizar mais fortemente os erros que efetivamente ameaçam o objetivo financeiro.

**2. Rever a compensação obrigatória a cada 12 meses**

Essa proteção elimina a possibilidade de simular adequadamente períodos prolongados de juros baixos, inflação elevada, crises ou valorização extraordinária.

Recomendo permitir oscilações acumuladas durante períodos maiores, submetidas a limites estatísticos validados e à reversão gradual para a referência de longo prazo.

**3. Substituir a dependência de uma única trajetória**

Uma única sequência determinística pode beneficiar sistematicamente determinados calendários de aportes ou retiradas.

O Actions poderia preparar parâmetros para um pequeno conjunto de trajetórias representativas, incluindo cenários desfavoráveis, centrais e favoráveis, com especial atenção às perdas durante os primeiros anos de aposentadoria.

**4. Avaliar a precisão pelo objetivo financeiro**

Além de medir o erro da taxa, o processo de validação deveria medir:

- Erro no patrimônio acumulado.
- Erro no poder aquisitivo alcançado.
- Insuficiência dos aportes recomendados.
- Capacidade de sustentar os resgates.
- Frequência de esgotamento prematuro da reserva.
- Impacto das oscilações sobre o último resgate.

Esses critérios estão diretamente ligados à finalidade do Livra.me.

---

**Minha conclusão é que o mecanismo atual constitui uma boa base estatística, mas ainda não demonstra uma melhoria consistente de precisão financeira em relação à taxa constante.**

Também reconsideraria o veto automático ao aprendizado baseado exclusivamente em erros unilaterais. Os resultados do IPCA demonstram que um modelo pode errar sistematicamente para cima e, ainda assim, ser mais preciso que a referência utilizada e potencialmente mais prudente para o objetivo do produto.

O critério central deveria ser a capacidade de preservar o poder aquisitivo desejado, considerando tanto a magnitude quanto as consequências econômicas dos erros.

Nesta análise, executei os cálculos e as verificações retrospectivas sem alterar o produto, o RCF ou a versão publicada.

## Evidências e notas de reprodução

A transcrição termina acima. Os valores foram conferidos com o [boletim congelado](https://github.com/livra-me/core/blob/c8ff586/src/web/public/indicadores.json), SHA-256 interno `a7fe2d7742ad61fe6effdcf7120c4dc511355044d92be185f0e2fedcf752e4c2`. O link público pode passar a servir outras competências. Os [documentos das fontes](indicadores.md) descrevem as séries internacionais, o tratamento do câmbio, as licenças e o IFIX indisponível.

| Seções | Fonte e caminho de conferência |
|---|---|
| 1–2 | Em [aprender.py](../scripts/aprender.py), ajustar e avaliar. No boletim, j contém os equivalentes e o contém desvio, MAD, persistência e sinal. O desvio é calculado após limitação robusta. Em [trajetoria.ts](../src/integracoes/trajetoria.ts), a sequência central usa a mesma semente. Ver planos → atual → meses no [JSON](estudo-trajetorias-evidencias.json). |
| 3 | [Motor 2.2](../src/core/ts/projecao.ts), mesma composição e lançamentos após o retorno mensal. Em planos, comparar constante e atual pelos campos unico, nominal e real. As diferenças reais são calculadas antes de arredondar as parcelas. |
| 4 | [SGS 4391](../dados/originais/4391.json.gz) e cdi2025. A média e o perfil de retorno usam janeiro de 2015 a dezembro de 2024. Para testar o sinal, o produtor dispõe de origens de treino anteriores a 2015. Nenhum dado de 2025 entrou na previsão. |
| 5–6 | [SGS 433](../dados/originais/433.json.gz) e historico → 433. Em cada corte, comparar bruto com taxa, a inflação realizada. O impulso bruto excede a realização nos 36 cortes. constante.taxa também. O termo “candidato” na transcrição significa o impulso anterior ao veto original. Não confundir com novo.taxa, a hipótese posterior do adendo 31. |
| 7 | As quatro recomendações são hipóteses de estudo em [I23–25](../_RCF/dados.md). O [novo relatório](estudo-trajetorias.md) confronta os resultados favoráveis e desfavoráveis. |

A igualdade anual descrita na seção 3 vale para o cenário central de 120 meses sem sinal, sem imposto, sem movimentos intermediários e dentro da precisão aplicada. A persistência estimada descreve a amostra. Ela não confirma previsibilidade causal. Impulso, trajetórias e cenários de estresse têm propósitos distintos. O ganho aparente em uma única sequência não comprova viés universal. A proteção do poder de compra é uma meta do plano, sem garantia de realização.

Para reproduzir as duas análises, execute `node scripts/estudo/comparar.mjs` e `node --test tests/estudo.node.mjs`. Ver [protocolo, colunas e tempos](estudo-trajetorias.md#9-custo-reprodução-e-limites).
