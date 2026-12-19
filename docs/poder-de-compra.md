<!-- Livra.me | FT-008 e FT-009 | D1 e D6 -->
# O que a reserva vai comprar?

A meta é conquistar a mesma viagem na data marcada ou manter a mesma cesta de consumo ao longo da aposentadoria. O dinheiro representa o custo em cada data. A decisão sobre aporte, prazo e renda depende desse custo. [Contratos C1–C7](../_RCF/calculos.md) · [Dados I6–I9](../_RCF/dados.md) · [Protótipo](prototipos/livra/catalogo.html) · [Concorrência](concorrencia.md).

## O que já existia

A proposta consta da [apresentação original](../legado/www/index.php#L42). O texto descreve o poder de compra e a correção anual de depósitos e retiradas. Há suporte no código. Esta revisão preserva essa intenção e especifica o que precisa ser demonstrado na migração.

| Evidência examinada | Comportamento a preservar ou confrontar |
|---|---|
| [BCB](../legado/www/lib/bcb.php#L120), [SIDRA](../legado/www/lib/sidra.php#L137), [índices](../legado/www/lib/indices.php#L16) e [padrões](../legado/backend/calculadora.server.js#L97) | O legado compara média e equivalente, seleciona o maior entre referências e usa a taxa anual de inflação em cm e ca. O ramo BCB consulta 4447. D2 conserva a motivação histórica e passa ao IPCA amplo com cenário adverso separado. |
| [Objetivo](../legado/backend/calc.js#L987), [renda](../legado/backend/calc.js#L702) e [duração](../legado/backend/calc.js#L1054) | O objetivo já cresce com o tempo. FV2 projeta pa até a saída e FV aplica correções aos fluxos. A contagem de parcelas, os arredondamentos e a troca de cm por ca em alguns ramos exigem vetores específicos. |
| [Calendário](../legado/backend/calc.js#L5), [evolução](../legado/backend/calc.js#L45), [saída](../legado/backend/calc.js#L473) e [apresentação](../legado/www/assets/js/main.js#L1454) | Há série de retiradas e leitura em valor atual. nmod12 corrige nos meses 12, 24 e seguintes. Preservar a referência de compatibilidade. Não descartar a evidência de déficit no último mês. |
| [Prazo flexível](../legado/backend/calc.js#L837), [PHP](../legado/www/lib/calc.php#L40) e [UI](../legado/www/assets/js/main.js#L1872) | Referência de 100 anos, com tolerâncias na busca. O fator 0,015 é numérico. Nos caminhos inspecionados não foi identificado cálculo de margem temporal por tábua condicional. Isso não determina a origem histórica da escolha de 100 anos. |

### Ensaio isolado do legado

Em 19/12/2026, sem subir o serviço ou alterar seus arquivos, a chamada Node abaixo exercitou duas funções originais. O saldo elevado isola o calendário. A coluna de hoje usa a hipótese de preços uniformes no fim do mês. A leitura não verifica todas as rotas da aplicação.

```js
const m = require('./legado/backend/calc.js')
const base = m.FV2(3000, .05, 240 / 12)
const f = m.FV(5000000, .005, .05, -base, 120)
for (const t of [1, 11, 12, 13, 119, 120]) {
  const saque = -f.pm[t]
  console.log(t, saque, (saque / 1.05 ** (20 + t / 12)).toFixed(5))
}
```

| Saque | Legado nominal | Legado em reais de hoje | Meta nominal 2.2 |
|---|---:|---:|---:|
| 1 | 7.959,89 | 2.987,82605 | 7.992,32 |
| 12 | 8.357,88 | 2.999,99721 | 8.357,89 |
| 13 | 8.357,88 | 2.987,82444 | 8.391,94 |
| 120 | 12.965,81 | 2.999,99604 | 12.965,83 |

Cada saque de 2.2 tem como alvo R$ 3.000 de hoje. Na data de saída, após 240 meses, a referência é R$ 7.959,89. Um mês depois vence o primeiro saque. Cada saque t é 3000 × 1,05^((240+t)/12) antes de exibir centavos. Pela regra anual do perfil 2.1, com primeira correção no 13º saque, o 120º equivaleria a R$ 2.857,14 de hoje. A distinção depende da data e da frequência assumidas para os preços. Nenhum exemplo garante financiamento da série.

## A viagem que ainda cabe no bolso

Preço inicial de R$ 6.000, doze meses, saldo inicial, rendimento e impostos zero. Sem aumento, bastam R$ 500 por mês. Uma alta estimada de 5% requer R$ 525. Se a cotação comparável na data for R$ 6.600, os R$ 6.300 disponíveis cobrem 95,45%. Faltam R$ 300. A R$ 550 por mês a reserva teria coberto o preço final. O [IBGE explica](https://www.ibge.gov.br/explica/inflacao.php) por que a cesta pessoal pode diferir do IPCA. Acompanhar a mesma especificação e conferir o preço observado protege a interpretação do resultado.

## Como a série vira uma hipótese

O [IBGE publicou as variações do IPCA em 2024](https://agenciadenoticias.ibge.gov.br/agencia-sala-de-imprensa/2013-agencia-de-noticias/releases/42414-ipca-vai-a-0-52-em-dezembro-e-fecha-o-ano-em-4-83). De janeiro a dezembro, em porcentagem, foram 0,42 / 0,83 / 0,16 / 0,38 / 0,46 / 0,21 / 0,38 / −0,02 / 0,44 / 0,56 / 0,39 / 0,52. O produto dos fatores dá 1,048312957918596. A alta anual publicada passou de 4,62% em 2023 para 4,83% em 2024. A diferença de 0,21 ponto percentual descreve o passado.

Se esse recorte de doze meses se repetisse, uma cesta de R$ 6.000 passaria a R$ 6.289,88. Os mesmos R$ 6.000 comprariam o equivalente a R$ 5.723,48. Uma alta hipotética de 10% exigiria R$ 310,12 além da projeção. O [exemplo](prototipos/livra/index.html#inflacao) é um recorte didático distinto do padrão de 60 meses. A série histórica, a inflação manual de 5% da viagem e o teste adverso não se somam.

**Recomendação técnica.** Reutilizar um fator mensal composto, com origem e revisão rastreáveis. Medir a tendência recente separadamente. Comparar janelas de 12, 36 e 60 meses nos mesmos cortes históricos, prever 12, 36 e 60 meses à frente somente onde houver observação posterior e registrar erro absoluto mediano, pior falta de verba e frequência de insuficiência. Usar apenas dados conhecidos em cada corte. Sem versões históricas disponíveis, rotular o ensaio como retrospectivo com série revisada. Não inferir desempenho em 45 anos a partir de previsões de um ano. Considerar outro modelo só após I9 e N8. A garantia matemática se restringe à equivalência sob as premissas adotadas.

## Por que a média de vida não basta

Na [tábua IBGE de 2025 para ambos os sexos](https://ftp.ibge.gov.br/Tabuas_Completas_de_Mortalidade/Tabuas_Completas_de_Mortalidade_2025/xlsx/ambos_os_sexos.xlsx), a sobrevida média aos 60 é de 22,74 anos. A fração que alcança os 90 entre quem chegou aos 60 é 21.496,01 / 86.207,32, ou 24,94%. O grupo final aberto não informa quantos chegariam aos 105.

O [MPS publicou uma revisão da extrapolação para RPPS](https://www.gov.br/previdencia/pt-br/assuntos/rpps/destaques/atualizacao-das-tabuas-de-mortalidade-do-ibge-de-2025-extrapoladas-pelo-mps/). Na [planilha ajustada](https://www.gov.br/previdencia/pt-br/assuntos/rpps/documentos/tabua_ibge_extrapolada_drpps_2025_ajustada.xlsx), coluna H, l(60)=86.207,3164, l(100)=2.684,7707 e l(105)=150,8124. Condicionalmente aos 60, cerca de 3,11% atingem 100 e 0,175% atingem 105. Para 10 mil pessoas, são aproximadamente 311 e 17. A extensão usa hipóteses de mortalidade e não estima a duração de uma vida individual.

No [exemplo de longevidade](prototipos/livra/index.html#longevidade), 105 anos é uma hipótese de estresse. Há 540 retiradas após os 60. A margem sobre a duração média arredondada para cima é 540 − 273 = 267 meses. Com 20 anos anteriores de acumulação e inflação anual uniforme de 5%, o último saque de R$ 71.519,70 representa R$ 3.000 de hoje. Um plano com 100 anos cobriria 60 meses a menos. A homologação ainda exige aprovar tábua, adequação populacional, margem mínima e limite de risco residual, inclusive sob melhoria de longevidade. A idade ilustrada não estabelece um novo teto ou uma garantia.

Referências conferidas em 19/12/2026. SHA-256 da planilha IBGE `a92c26a614c0b736ca4b4a9ddfe538d3c2eb6b6ee21b55bbf8c9877b4dad4319` e da planilha MPS ajustada `2759585963c370bfe2892bfdd57ab8531da0562f065e25e54ce380f81d7be7d5`.

## Como aceitar um aprimoramento do núcleo

O [adendo 20](../.ia.rules/state/requests/FT-008/adendo-20.md) estabelece a prioridade do objetivo real em [G1](../RCF.md) e [N11](../_RCF/nucleo.md). Toda nova versão precisa demonstrar o benefício e passar pelos mesmos casos de aceitação, inclusive diante de respostas inviáveis.

| Prova independente | Decisão esperada |
|---|---|
| X de R$ 6.000, preço efetivo de R$ 6.600, reserva de R$ 6.300 | Reprovar a versão que declare sucesso. Exigir diferença de R$ 300 e identificação da base. |
| Renda de R$ 3.000 de hoje, primeiro e último saques corretos, mas um intermediário compra R$ 2.900 e o seguinte R$ 3.100 | Reprovar mesmo com média correta, saldo final suficiente ou redução de tempo. A data de consumo importa. |
| Meta real preservada em cada vencimento, inclusive na margem de longevidade, com novo valor nominal justificado pela correção de um erro | Admitir a correção após provar o benefício, documentar a diferença, versionar e oferecer transição reversível. |
| Saldo insuficiente no último resgate ou busca interrompida | Exigir identificação de inviabilidade demonstrada ou resultado inconclusivo, respectivamente. Não reduzir X para obter resposta positiva. |
| Parcela nominal fixa escolhida pelo usuário sob inflação | Manter os depósitos conforme escolhidos. Se a reserva for insuficiente, explicitar a diferença e propor alteração voluntária. Não congelar o preço do objetivo. |
