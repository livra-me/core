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
