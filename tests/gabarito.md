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
