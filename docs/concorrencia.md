<!-- Livra.me | FT-008 e FT-009 | X7 -->
# O que diferencia o Livra.me?

**Há concorrentes diretos.** A inversão da pergunta, o planejamento da aposentadoria, as metas em dinheiro de hoje e a conferência do centavo anterior já aparecem no mercado. A oportunidade é acompanhar o que a reserva compra desde a escolha até a última retirada, mostrar o custo de cada decisão e permitir conferir a resposta.

[Pedido](../.ia.rules/state/requests/FT-008/adendo-08.md) · [Experiência X7](../_RCF/experiencia.md) · [Demonstração](prototipos/livra/index.html#porque)

## Comparação em 19/12/2026

Pesquisa dirigida em português e inglês por simuladores de metas, independência financeira, acumulação, duração da renda e menor depósito em centavos. Seleção de produtos com sobreposição funcional observável. Foram examinados textos, formulários e exemplos das fontes indicadas. Trata-se de leitura de escopo anunciado, sem auditoria dos motores, criação de contas ou medição de desempenho. A ausência de menção não indica ausência da função. Não há base para afirmar exclusividade mundial ou superioridade numérica.

| Alternativa | Sobreposição documentada | Implicação para o Livra.me |
|---|---|---|
| [éoguru](https://www.eoguru.com.br/) | Meta por prazo ou depósito, comparação de cenários, renda dos rendimentos ou consumo do patrimônio, duração do saldo. Anuncia calculadora gratuita sem cadastro e acompanhamento para quem cria conta. | É uma alternativa brasileira direta. Login obrigatório e cota são atritos relativos. Mostrar a utilidade antes do primeiro login e manter os dados da tentativa ao voltar. |
| [Meu Patrimônio](https://www.meupatrimonio.com/educacao/projetos-de-vida-e-aposentadoria/) | Combina projetos e aposentadoria, mostra o esforço mensal em poder de compra atual, considera preservação e consumo da reserva. | Projetos e inflação já são atendidos. Destacar a pergunta que o usuário pode mudar e explicar o efeito da data e da renda nas duas fases. |
| [JILHUB](https://jilhub.com.br/ferramentas-mapa-objetivo-investimento/) | Compara metas corrigidas, cenários, depósito mínimo arredondado para cima e impacto de mais 12 meses. | O mínimo em centavos isolado não sustenta exclusividade. Levar também a renda de saída e a duração da reserva para a comparação. |
| [EverydayCalc](https://everydaycalc.org/calculators/savings-goal-calculator/) | O exemplo indexado descreve a busca pelo menor depósito em centavos e a insuficiência de um centavo a menos, com taxa constante. | Contraexemplo direto para exclusividade de T5. O acesso direto falhou nesta consulta. Evidência limitada ao texto indexado do próprio produto, sem execução. |
| [Calculator.net](https://www.calculator.net/retirement-calculator.html) | Projeta o necessário para aposentadoria, retiradas mensais e duração do patrimônio, com inflação. | Várias perguntas na mesma ferramenta já existem. Testar se é mais fácil alternar as decisões mantendo as premissas visíveis em pt-BR. |
| [Investor.gov](https://www.investor.gov/financial-tools-calculators/calculators/savings-goal-calculator) | Calculadora pública de parcela mensal a partir de meta, reserva, tempo e juros. | Referência de simplicidade para uma pergunta. Não exigir conhecer termos técnicos nem configurar séries para abrir o exemplo. |

## Todos mantêm o poder de compra nas duas fases?

A evidência pública não sustenta essa generalização. Valores reais podem ser calculados por taxa real ou indexando explicitamente os fluxos. Para verificar equivalência é preciso conhecer o índice, o calendário, a base e a série de retiradas. Um campo de inflação sozinho é insuficiente.

| Fonte | Acumulação | Retiradas e limite da evidência |
|---|---|---|
| [éoguru](https://www.eoguru.com.br/) | Rentabilidade acima da inflação. | Há renda e horizontes de consumo. Não foi comprovada a paridade mensal do primeiro ao último saque. |
| [Meu Patrimônio](https://www.meupatrimonio.com/educacao/projetos-de-vida-e-aposentadoria/) | Valores reais e relação de Fisher. | Trabalha com valores de hoje e consumo ou preservação de patrimônio. É uma referência próxima. Faltam vetores para verificar todos os pagamentos. |
| [Calculator.net](https://www.calculator.net/retirement-calculator.html) | Inflação na preparação para aposentadoria. | Inclui inflação em cenários de retirada. A seção de duração não evidencia por si só o mesmo calendário de indexação. |
| [JILHUB](https://jilhub.com.br/ferramentas-mapa-objetivo-investimento/) | Correção opcional da meta. | Não encontramos demonstração da fase de saques nesta ferramenta. |
| [EverydayCalc](https://everydaycalc.org/calculators/savings-goal-calculator/) | O conteúdo indexado delimita o exemplo de poupança sem inflação. | Retiradas fora do exemplo. A verificação limita-se ao texto indexado. |
| [Investor.gov](https://www.investor.gov/financial-tools-calculators/calculators/savings-goal-calculator) | Meta de poupança sem ajuste explícito no formulário consultado. | Sem trajetória de renda visível nessa calculadora. |

A [HP 12c, seção 6 do manual](https://h10032.www1.hp.com/ctg/Manual/bpia5239.pdf#page=84) tem estatística, regressão e estimativa linear. O diferencial proposto é que o usuário possa escolher uma viagem ou uma renda e acompanhar em um só percurso a origem da inflação, a tendência, as hipóteses e a suficiência da reserva. Não há fundamento para afirmar incapacidade matemática do equipamento.

**Teste comparativo recomendado.** Repetir o [caso de R$ 3 mil](poder-de-compra.md) com taxas equivalentes, 240 meses de acumulação e 120 retiradas. Comparar os pagamentos reais em todos os meses, inclusive o 1º, 12º, 13º e 120º. Repetir com um choque na transição, deflação e horizonte ampliado. Se a ferramenta não expuser fluxos ou não permitir as premissas, registrar “não verificável”. O resultado de um teste em um produto não se estende aos demais.

## Proposta de valor verificável

**De que adianta juntar o dinheiro da viagem se ele já não paga a viagem?** O Livra.me parte do que você quer comprar hoje. Veja quanto pode custar na data escolhida, quanto guardar e o que rever se os preços mudarem. Na aposentadoria, confira quanto a última retirada precisaria comprar para manter a vida que você escolheu.

**O que você prefere preservar, a data em que para de trabalhar ou a renda que vai receber?** O Livra.me propõe mostrar como a resposta muda se a pessoa puder ajustar só um elemento. A comparação pública parte do mesmo déficit e mantém as duas outras condições. O exemplo não exige conta nem coleta dados pessoais.

| Decisão | Valores mantidos | Consequência ilustrativa |
|---|---|---|
| Guardar mais | Saída em 20 anos e R$ 3 mil mensais por dez anos | Depósito de R$ 1.500, mais R$ 500 por mês. |
| Adiar a saída | Depósito de R$ 1 mil e R$ 3 mil mensais por dez anos | 30 anos de depósitos, dez a mais. |
| Reduzir a renda | Depósito de R$ 1 mil e saída em 20 anos | R$ 2 mil mensais por dez anos, R$ 1 mil a menos. |

Capital inicial zero, sem ganhos, impostos, inflação ou reajustes. R$ 240 mil acumulados diante de R$ 360 mil desejados. Não é recomendação financeira. O [teste T5](algoritmos.md) vem depois como prova local de uma decisão na grade de centavos. O produto planejado combina essa explicação com a inversão de variáveis independentes, resíduo e limites de precisão, separação de inflação e reajuste, cálculo local e consulta de direitos externa. Nenhuma dessas propriedades foi medida contra outros motores nesta etapa.

## Como testar a vantagem antes de anunciá-la

1. Aplicar o mesmo enunciado em cada solução compatível. Registrar data-base, moeda, período, taxa, momento dos fluxos, impostos e destino do saldo. Se as hipóteses divergirem, declarar o caso não comparável.
2. Pedir a participantes que encontrem as três saídas, mudem de pergunta, recuperem os dados e expliquem quanto falta. Registrar tempo, campos redigitados, erros de interpretação, necessidade de cadastro e conclusões sem ajuda. Incluir celular.
3. Separar exemplo e produção. Após autorização da FT-005, aferir o caso com o oráculo C4a, o vizinho de T5 e casos com inflação e reajuste independentes. Não inferir exatidão ou velocidade de interface a partir de material comercial.
4. Avaliar também desistência no login e entendimento da renovação gratuita. O pagamento remove a exigência social para uso ilimitado e não melhora a matemática. Só publicar comparação nominal, exclusividade ou superioridade com evidência reproduzível e datada.
