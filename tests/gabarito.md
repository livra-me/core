# Gabarito v1 · memória de cálculo manual

A fonte dos resultados é a aritmética abaixo e os contratos C1–C11. O gerador [gabarito.py](gabarito.py) transcreve as respostas e expande os casos de prazo. O ESM, o WASM e as bibliotecas são examinados só depois de congelar as expectativas. Nenhuma execução do produto alimenta o gabarito. O SHA-256 dos casos serializados em UTF-8, com chaves em ordem e sem espaços, está em [suite-v1.sha256](suite-v1.sha256).

| ID | Derivação independente e resultado esperado |
| --- | --- |
| prazo-0000 … prazo-1440 | Saldo inicial zero. Sem juros, reajuste ou imposto, somar n parcelas de 100 equivale a escrever n seguido de dois zeros em reais. Em centavos, 10.000 × n. Para 0, 1, 12, 360, 840 e 1.440, esperar respectivamente 0, 100, 1.200, 36.000, 84.000 e 144.000 reais. |
| aporte, zero, inicial, duracao | 1.200 ÷ 12 = 100. Com zero informado, 12 × 0 = 0. Para saldo final 1.300, o inicial é 1.300 − 1.200 = 100. A duração é 1.200 ÷ 100 = 12. |
| anual-12/13/24/25 | 100 + 10 = 110. Depois 110 + 11 = 121. Os totais são 12 × 100 = 1.200, 1.200 + 110 = 1.310, 1.200 + 12 × 110 = 2.520 e 2.520 + 121 = 2.641. |
| juros, v2, inverter-i, taxa-negativa | 100 + 1 + 10 = 111. Depois 111 + 1,11 + 10 = 122,11. Para passar de 100 a 101 em um mês, (101 − 100) ÷ 100 = 0,01. Com −10%, 100 − 10 = 90. |
| empate-0.005/0.015 | 1,005 está entre 100 e 101 centavos, o par é 100. Para 1,015, o par é 102. |
| direto | Cada saldo em centavos é o mês × 10.000, da abertura 0 ao mês 12 com 120.000. |
| retirada, deficit, renda | 1.200 − 12 × 100 = 0. Com um centavo a menos, após onze saques restam 99,99. O primeiro déficit é de 0,01 no mês 12. Doze depósitos financiam doze retiradas de 100. |
| imposto, variavel, reforco, precos | 100 + 10 − 2 = 108. Fevereiro recebe 100, março tem pausa e rende 10, total 110. Com reforço de 50 e sem juros, total 150. Indexação mensal resulta em 110 + 110 × 0,9 = 209. |
| identidade, multiplo | Sem fluxo e juros, os prazos 0, 1 e 2 satisfazem a meta 100. No caso v2 a meta dobra anualmente. Os saldos 1.200, 2.400 e 4.800 coincidem em 0, 12, 24. Entre aniversários a linha de depósitos é a corda da exponencial estritamente convexa e supera a meta. |
| negativo, fracionario, limite, tipo | Prazo é número inteiro de 0 a 1.440. Rejeitar −1, 1,5, 1.441 e texto com código nm. |
| nulo, vazio, porcentagem, taxa, precisao | Rejeitar aporte nulo ou vazio (pm), taxa com % ou igual a −1 (i) e capital de três casas (mi). |
| sem-*, versao | A ausência de versão, relação, data, perfil ou inflação e a versão 3 violam o contrato. Código contrato. |
| omissoes, conflito, calendario, serie-curta | Sem pm e mf, duas incógnitas causam indeterminação (faltam-dados). Declarar alvo presente gera conflito. Pausa duplicada gera calendario. Um retorno para doze meses gera serie. Apenas estado único admite valor. |

## Poder de compra da issue 8

Os aportes vencem no fim do mês. O primeiro rende onze meses e o último não rende. Pela soma geométrica, o multiplicador é (101¹² − 100¹²) ÷ 100¹¹ = 12,6825030131969720661201. A meta futura é 1.000 × 201¹² ÷ 200¹² = 1.061,677811864499568789707617431640625, portanto 106.168 centavos.

- 83,71 × multiplicador = 1.061,652327234718531654913571. Faltam três centavos publicados.
- 83,72 × multiplicador = 1.061,779152264850501375574772. Resultado de 106.178 centavos.
- 83,73 × multiplicador = 1.061,905977294982471096235973. Também viável, mas maior.

O multiplicador é positivo. R$ 83,72 é o menor aporte na grade de centavos que cobre a meta. A conferência adicional por somatório de frações exatas em [conferencia.py](conferencia.py) não depende do cálculo decimal do produto.

## Limite da evidência

A versão 1 cobre 1.485 casos, dos quais 1.441 são prazos. Não comprova por si só a cobertura integral de N13–15, a equivalência de todos os campos das séries ou a execução em cada arquitetura. Uma mudança de expectativas exige outra versão acompanhada de revisão.

## Ampliação v2 para revisão

Cada inversão omite um único dado da linha correspondente. Valores em reais, durações em meses. Os juros, a inflação, os reajustes e o imposto são zero. Em cada caso o valor esperado é a posição omitida. Com saldo positivo e depósitos ou saques em dois ou mais anos, mudar qualquer uma das taxas afeta a igualdade. O sinal do efeito é dado pelo fluxo em que incide. As quantias e os prazos decorrem das três contas abaixo.

- Patrimônio de 1.200 + 24 × 100 = 3.600. Na série, o saldo do mês m em centavos é 120.000 + 10.000 × m.
- Retirada de 3.600 − 24 × 100 = 1.200. Na série, o saldo é 360.000 − 10.000 × m.
- Renda de 1.200 + 24 × 100 − 36 × 100 = 0. Até o mês 24 vale a linha do patrimônio, depois 360.000 − 10.000 × (m − 24).

Nas três idades, 1.200 iniciais e doze aportes de 100 financiam 24 retiradas de 100. A idade inicial de 720 meses leva a 732 na aposentadoria e 756 no último saque. Com prazo vinculado de 1.440 meses e saldo inicial zero, 720 depósitos de 100 pagam exatamente 720 retiradas. Apenas 719 depósitos deixariam dois saques descobertos. A evolução direta em dois meses termina com 200. Retorno líquido com nova tributação deve falhar com imposto-duplicado. A v2 mantém todos os IDs e a assinatura da v1 em separado. A revisão independente da extensão permanece pendente.

## Conferência separada do perfil histórico

A série v1 tem uma posição inicial em pm. No exemplo fv com inicial 100, aporte 10, juros de 1% e um mês, o fim é 111, o capital 110 e o juro 1. A posição inicial do aporte é repetida. Na comparação com 2%, o saldo é 112 e o juro 2. Em xai o sinal de uma retirada de 100 é negativo e a primeira posição não é um movimento. Para uma retirada única de 101 após um mês a 1%, o valor presente é 100. O saldo final é zero.

As sequências esperadas para os valores artificiais mi=1, i=2, cm=3, pm=4, nm=5, ca=6, na=7, pa=8, mf=9, idade=10, x0=11, corrigir=0 servem unicamente para conferir a ordem. fv recebe 1,2,3,4,5. pm recebe 1,2,3,5,6,7,8,9. na recebe 1,2,3,4,5,6,8. pa recebe 1,2,3,6,7,4,5. xai recebe 1,9,7,2,6,8. nmx recebe 1,9,2,3,4,0,9. nmflex recebe 10,11,2,3,4,6,8,7,true,0. Uma omissão invalida a tripla. O arquivo histórico de snapshots é teste de regressão separado e não gera os valores financeiros de referência.

## Conversão anual em teste unitário

A taxa mensal de 12% efetivos ao ano é a solução positiva de (1 + i)¹² = 112/100, isto é, i = (112/100)^(1/12) − 1. Para a grade de 12 casas, compare os dois pontos médios vizinhos por multiplicação inteira. Com D = 2.000.000.000.000, vale 100 × 2.018.977.585.869¹² < 112 × D¹² < 100 × 2.018.977.585.871¹². A potência é crescente nesse intervalo. Logo 0,0094887929345 < i < 0,0094887929355 e o resultado é **0,009488792935**. A expectativa inicial 0,009488792934 descartava a fração após o cinco. Esta correção afeta o teste auxiliar, fora das três suítes congeladas.

## Conferência de movimentos e juros

Nas inversões com taxas zero e na evolução direta, o movimento em centavos é a diferença dos saldos manuais e o juro é zero. Nos dois casos de arredondamento com um mês, o movimento é zero e o juro publicado é um centavo. Na meta de poder de compra, cada movimento vale 8.372 centavos e o juro do mês m vale 8.372 × ((101/100)^(m−1) − 1) centavos antes do arredondamento. O ajuste reconcilia o fechamento com essas parcelas arredondadas em separado. Na abertura todos os movimentos, juros e ajustes são nulos.

## Raiz nula nas inversões decrescentes

Na ficha v2, o saldo de R$ 3.600 cobre a meta de R$ 3.600 exatamente com imposto zero. Na retirada e na renda a taxa zero também resolve a igualdade por subtração dos fluxos. Para imposto, zero é o limite inferior da grade e o único ponto a registrar na igualdade. Para inflação da meta em valor de hoje ou reajuste de saques, há um vizinho admissível à esquerda. A fronteira da busca é a própria taxa zero e o par em ordem crescente é [−0,000000000001, 0]. O zero com sinal trocado continua uma igualdade. Aplicar aos três casos de imposto, aos três de inflação e aos dois de reajuste de saques.

## Regressão v3 de arredondamento

Um real com taxa de 0,56% por um mês vale R$ 1,0056, ou 100,56 centavos. Está acima do meio centavo, então o saldo é 101 centavos. Um real com taxa de 1,49% vale 101,49 centavos e também resulta em 101 centavos. Apenas 100,50 e 101,50 centavos são empates nesses intervalos. A regra do par os leva a 100 e 102. Descartar as casas após o cinco criaria um empate falso.

## Gabarito v4 · conferência manual anterior à execução

Os valores abaixo são aritmética em reais. Para o livro mensal, escrever cada número em centavos. Todas as divisões monetárias desta ficha são exatas. Repetir as fichas com e sem série, mantendo o mesmo valor e resíduo zero. A série começa com o capital inicial, sem juros nem movimento.

| Ficha | Memória de cálculo |
| --- | --- |
| virada | Partindo de novembro, dezembro recebe 100, janeiro tem pausa e reforço de 50, fevereiro recebe 100. Saldos 100, 150, 250. |
| queda | Capital de 100 rende 10, com desconto de 2. No segundo mês, 108 perde 10%, sem imposto na perda. Saldos 108 e 97,20. |
| indice | Os fatores de preços 1,1 e 0,9 produzem fatores acumulados de 1,1 e 0,99. Os aportes de 110 e 99 somam 209. |
| real | Com deflação de 10%, dois saques de 100 de hoje custam 90 e 81. De 200 restam 110 e 29. |
| liquido | Dois saques de 80 líquidos com retenção de 20% custam 100 cada. De 200 restam 100 e 0. |
| passagem | Dois depósitos de 100 e dois resgates de 100. Saldos 100, 200, 100, 0. A incógnita é o saque de 200 ÷ 2. |
| reajuste | Doze saques de 100 e um de 110 consomem exatamente 1.310. |
| anual | Alta única de 10% no primeiro mês. Doze depósitos de 100 e um de 110 somam 1.310. |
| tabua | Aos 98 anos, doze depósitos de 100 levam ao aniversário de 99 anos. Vida média de meio ano e margem mínima de seis meses coincidem com o horizonte de 100 anos. Dez sobreviventes em cem dão risco de 0,1. Os doze saques valem 100 cada. Sem a linha de 100 anos não há limite demonstrável, logo a resposta é inconclusiva. |
| extremos | Com capital de um trilhão e seis duplicações, o saldo chegaria a 64 trilhões, acima do limite de 40 trilhões da publicação em centavos. A resposta deve indicar precisão insuficiente. |
| deficit antecipado | Com 150 iniciais e três saques de 100, a primeira falta é de 50 no segundo mês. |

Para as inversões sem série, copiar as identidades das fichas v2 e retirar apenas a emissão das linhas. Nas falhas de forma, violar um único campo por pedido, mantendo os demais válidos. Rejeitar representações não canônicas, frações de mês, data inexistente, séries incompletas, versões desconhecidas e valores acima do limite. Nenhum desses erros pode apresentar um valor. Um cancelamento prévio termina antes de qualquer avaliação.

## Revisão v5 · precedência de dois erros da proposta v4

A primeira conferência apontou duas classificações incorretas na proposta. Manter o hash v4 para reprodução. Em `dados-4`, o objeto vazio satisfaz o tipo mapa e deixa seis campos independentes ausentes em patrimônio. Por C2a, cabe `indeterminado/faltam-dados`. Em `cobertura-invalida`, o campo `nm=12` já excede o horizonte de 11. Por C1, verificar o domínio de cada campo antes da soma das fases e retornar `invalido/nm`. Nenhum resultado monetário ou série mudou. A v5 incorpora somente essas duas revisões para conferência independente.

## Ganho real acumulado na ficha anual

Para o fator de preços F no mês e a variação π, o fator anterior é F/(1+π). Do saldo novo dividido por F, subtrair o fluxo dividido por F e o saldo anterior dividido pelo fator anterior. A variação do ganho real é (juros líquidos − saldo anterior × π)/F. Na ficha anual a única variação de preços ocorre antes do primeiro aporte, com saldo anterior zero. Todos os juros são zero. Assim o ganho real é exatamente zero em cada uma das 14 linhas, mesmo quando a divisão dos aportes por 1,1 resulta em dízima. Este controle específico complementa as assinaturas anteriores.

## Operações auxiliares e migração · ficha independente A1

Os campos são mi, pm, nm, i, cm, pa, na, ca, mf, ir, pi, nesta ordem. Só nm e na são prazos, em meses inteiros de 0 a 24 na ficha. As taxas i, cm, ca e pi vão de −1 mais 10⁻¹² a 1. O imposto ir vai de 0 a 1 menos 10⁻¹². Para valores monetários, o mínimo é zero e o máximo é 10¹² para capital e meta ou 10⁹ para parcelas. Um centavo e o limite mensal de 24 são válidos. Milésimo monetário, porcentagem escrita e mês 25 são inválidos. Entre as idades em meses 120 e 480 contam-se 360 meses. As idades iguais não caracterizam um intervalo.

Por capitalização, zero permanece zero e (1+1)¹²−1 = 4095. Uma perda anual de 100% está excluída. A taxa de 12% usa a demonstração inteira anterior. A tábua manual v4 aplica-se à aposentadoria de 1.188 meses. Sem a última linha não há percentil observável.

Fechamento em centavos com tempo de aporte de um mês. Abertura 10.000, depósito 1.000, juros 100, fechamento 11.100. No mês seguinte, saque 2.000 e juros 111 dão saldo 9.211. Totais de juros 211 e de ajustes zero. Testar abertura divergente, lançamento que não fecha e prazo maior do que a série.

Usar as sete ordens de argumentos já demonstradas. Para nmx corrigido, a posição seis recebe a idade 10. As listas de movimento das duas fases excluem a posição zero e preservam o sinal. Em xai a primeira lista é retirada. Divergência de comprimentos é inválida. Para cada função, omitir o primeiro argumento obrigatório invalida a tripla. Para fv com um mês, 100 iniciais e parcela de 10, comparar 1% e 2%. Saldos de 111 e 112, principal de 110, juros e lucros de 1 e 2. Não há reajuste nem perda de poder de compra. A sugestão permanece 0,02.

## Refinamento de prazo histórico · ficha A2

Conta manual anterior ao teste. Em xai com saldo inicial zero, sem correção, prazo desconhecido e meta positiva inferior à parcela, basta um mês. A parcela entra no fim do mês. Tanto a 1% quanto a 2%, saldo e principal terminam iguais ao depósito, e juros, lucro nominal e real são zero. O intervalo inteiro cai de [0, 3] para [0, 1] quando a sobra excede 500. Só no perfil antigo, refinar a parcela em passos de 1% em cada direção.

- 10.000 para meta de 9.400 deixa sobra de 600. Reduzir 100 dá 9.900, sobra de 500, inclusiva.
- Para meta de 9.350, 9.900 ainda excede em 550. Outra redução de 99 dá 9.801, sobra de 451.
- Para 200.000 e meta de 199.000, 198.000 e 200.000 distam igualmente da meta, fora da faixa. Ao cruzar nos dois sentidos o critério histórico escolhe a menor mudança da parcela original, portanto 200.000.
- Para 10.000 e meta de 9.500 a sobra inicial já é 500. Não alterar a parcela.
