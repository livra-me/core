<!-- Livra.me | Origem local FT-001 e FT-002 | RCF.md | Sem licença global declarada na raiz -->
# Cálculos e inversão

Base C1–C6 e ensaio T1 da auditoria. O legado combina acumulação, retirada e buscas aproximadas. O contrato abaixo é o alvo verificável para ambos os motores. D1 delimita diferenças que exigem homologação antes de substituir resultados. As equações da tabela são parte de C2.

## C1 · Grandezas

C1. A validação compartilhada DEVE receber capitais mi (início) e mf (meta), depósito pm e retirada pa em BRL não negativos, duração de acumulação nm e de retirada na em meses inteiros, rendimento mensal i e reajustes anuais cm e ca em frações. Exibir anos convertidos por ×12 sem truncar mês, percentuais por ×100 e moeda com centavos. idade e idadeap são anos na UI. Quando ligadas, 12 × (idadeap − idade) = nm. ia = (1+i)^12 − 1 e i = (1+ia)^(1/12) − 1. Cada representação é alternativa do mesmo dado. Rejeitar contradição, vazio indevido, formato ambíguo, NaN, infinito, capital ou pagamento negativo e domínio excedido antes de calcular. Omissão explícita difere de valor nulo inválido e de zero. Aceitar zero como taxa. Perfil v2 com idade de 0 a 120 anos, horizonte de 100 anos configurável até 120 e duração total até 1440 meses respeitando a idade final. Capitais de 0 a 10¹² e pagamentos de 0 a 10⁹, inclusive, até dois decimais. Taxas mensais e reajustes anuais no intervalo (−1,1], até 12 decimais fracionários, inclusive deflação. Sinalizar extremos e impedir publicação em caso de estouro ou perda de precisão. [PENDENTE-CODIGO]

## C2 · Relações e alvos

C2. Cada linha DEVE oferecer inversão de **qualquer** grandeza independente da relação, incluindo taxas e reajustes, em cada guiado e no livre. A coluna usual define apenas a pergunta inicial. Em todos os casos converter base e imposto conforme C4. Variável dependente, perfil, rótulo, seletor de cenário e preferência não são incógnitas financeiras. [PENDENTE-CODIGO]

| Atalho e função legada | Relação do perfil de referência | Alvo usual |
|---|---|---|
| xmf → fv | A(mi,pm,nm,i,cm) = mf | mf |
| nmo → nmx | A(mi,pm,nm,i,cm) = meta futura de mf | nm |
| pm → pm, patrimônio | mesma relação de nmo, sem retirada | pm |
| xai → xai | R(mi,pa,na,i,ca) = saldo residual mf, zero se explicitamente escolhido | mi na data de aposentadoria |
| pa → pa | R(A(mi,pm,nm,i,cm),pa,na,i,ca) = 0 | pa inicial na aposentadoria |
| pm → pm, renda | mesma relação de pa com renda desejada convertida | pm |
| na → na | mesma relação de renda com duração desconhecida | na |
| nma → nmflex | mesma relação de renda com na fixo ou na = H − 12 × idade − nm | nm e duração derivada |
| full | qualquer relação acima escolhida ou identificada de forma única | único campo omitido |

C2a. A entrada DEVE explicitar em pm patrimônio ou renda, sem aceitar ambos como alvos simultâneos. Em nma, H é a idade limite em meses, hipótese legada de 1200 exibida e substituível. No ramo vinculado, inverter também idade ou H quando independentes e conhecidos os demais. Para idadeap ou idade usar a igualdade de C1. Em full e em cada guiado preencher automaticamente o único parâmetro independente ausente após validação, sem presumir zero, taxa padrão ou horizonte no lugar do alvo. Com nenhuma falta, verificar consistência ou pedir alvo. Com duas ou mais, indicar as faltas. Se houver mais de uma relação aplicável, pedir escolha. Testar cada linha, cada alternativa e troca de alvo com os mesmos dados. [PENDENTE-CODIGO]

## C3 · Evolução mensal

C3. O perfil de referência DEVE calcular A e R por B₀ = capital inicial, Pₜ = p × (1+c)^floor((t−1)/12), Jₜ = i × Bₜ₋₁ e Bₜ = Bₜ₋₁ + Jₜ + s × Pₜ, para t de 1 a n. Em A usar (p,c,s) = (pm,cm,+1), em R usar (pa,ca,−1). R inicia no saldo final de A, reiniciando a contagem de reajustes. Taxa e parcela constantes entre reajustes. Reajustar nos meses 13, 25 e assim sucessivamente em cada fase. Mês 12 apenas em compatibilidade explícita v1 com nmod12. Não antecipar ao início do mês. Não ocultar saldo insuficiente removendo o último elemento. Para n=0 o saldo permanece e não há fluxo. Verificar meses 1, 11, 12, 13, 24 e transição de fases. [PENDENTE-CODIGO]

C3a. Para conferência independente sem reajuste e sem arredondamento intermediário o motor DEVE satisfazer Bₙ = B₀qⁿ + s × p × F, q=1+i, F=(qⁿ−1)/i se i≠0 e F=n se i=0. Para n>0, p=(Bₙ−B₀qⁿ)/(sF), B₀=(Bₙ−s×p×F)/qⁿ. Retirada para zerar é B₀qⁿ/F. Com p=0 e capitais positivos, n=log(Bₙ/B₀)/log(q) requer i≠0 e i=(Bₙ/B₀)^(1/n)−1 requer n>0. Revalidar domínio, integralidade e resíduo no fluxo direto. Tratar casos degenerados pela equação original sem divisão inválida. [PENDENTE-CODIGO]

C3b. As séries DEVEM separar saldo, principal remanescente, fluxo assinado, juros do mês, juros acumulados e métrica real identificada. Principal inicia em B₀ e soma depósitos ou, nas retiradas, apenas min(0,Jₜ−Pₜ). Juros acumulados somam Jₜ desde o início da fase. Diferença legada i−((1+c)^(1/12)−1) é aproximação, distinta da taxa real composta (1+i)/(1+c)^(1/12)−1. Usar no v2 (1+i)/(1+π)−1 com inflação mensal π da base declarada. Informar patrimônio nominal e em poder de compra da data-base, depósitos, saques, rendimentos nominais e reais e perda de poder de compra. Para ganho real descontar cada fluxo à sua data e subtrair do saldo real o capital e os fluxos assinados descontados. Verificar reconciliação do saldo com juros e fluxos, n+1 saldos e principais, n eventos e continuidade sem contar a fronteira duas vezes. [PENDENTE-CODIGO]

## C4 · Base e precisão

C4. O contrato DEVE informar data-base para cada meta. mf de xmf é futuro. Para meta em poder de compra de hoje usar mf × (1+cm)^(nm/12), para renda desejada hoje usar pa × (1+ca)^(nm/12). Inversão divide pelo mesmo fator. Não repetir correção na passagem de fases. Quando marcado líquido na entrada de meta ou renda desejada, aplicar bruto = líquido/(1−ir) uma vez, com 0≤ir<1. Inversa líquido = bruto × (1−ir). Identificar como hipótese simplificada, sem inferir legislação. Padrão bruto sem imposto. Regimes por produto exigem novas regras homologadas. Se ir for alvo, exigir base identificável e testar indeterminação com valores nulos. Mostrar que 85 líquidos a 15% correspondem a 100 brutos. [PENDENTE-CODIGO]

C4a. Para o perfil de referência os motores DEVEM operar sem arredondamento intermediário de apresentação, comparar dinheiro no centavo com empates para o par e taxas em fração a 12 casas com a mesma regra. Conservar precisão interna suficiente para confirmar a última casa. Conferir contra oráculo decimal independente de pelo menos 34 dígitos, aumentando precisão se necessário. Centavos e meses publicados idênticos, erro absoluto de taxa ≤ 10⁻¹², condições de classificação idênticas. Na inversão reprocessar a resposta publicável e informar resíduo e precisão. Se a grade impedir atingir a meta, indicar ausência exata e vizinhos simulados, sem vender aproximação como solução. Testar centavos 1,005 e 1,015, cancelamento numérico em i próximo de zero e estouro. Perfil legado conserva arredondamentos observados somente nos casos homologados por D1. [PENDENTE-CODIGO]

## C5 · Soluções

C5. Para cada alvo o motor DEVE formar o resíduo do saldo final menos a meta na mesma base. Verificar soluções em todo o domínio admissível, inclusive extremidades, sem saldo negativo intermediário nas retiradas. Para prazos enumerar meses inteiros válidos ou demonstrar equivalência. Para variáveis contínuas preferir inversa algébrica válida. Senão provar monotonicidade ou isolar todos os intervalos, inclusive tangências e descontinuidades de arredondamento, antes de refinar raízes com salvaguarda. Registrar intervalos, tolerância, avaliações, limites e motivo de parada. Não presumir unicidade por mudança de sinal. Limite de execução, falha de precisão ou cobertura incompleta gera inconclusivo. [PENDENTE-CODIGO]

C5a. O resultado DEVE distinguir único verificado, nenhuma solução comprovada, múltiplas soluções, indeterminado por identidade ou dados insuficientes, entrada inválida, inconclusivo e cancelado. Apenas único autoriza preenchimento automático. Nos demais estados preservar dados, explicar causa e apresentar candidatos ou intervalos comprovados quando existirem. Para pergunta sobre primeiro mês em que se atinge uma meta ou último financiável, distinguir explicitamente desigualdade da igualdade, mostrar vizinho anterior ou seguinte e demonstrar minimalidade ou maximalidade. Não selecionar arbitrariamente uma raiz. [PENDENTE-CODIGO]

C6. A homologação DEVE cobrir ida e volta por campo e por ramo de C2, propriedades C3, limites inclusivos e imediatamente externos, fases vazias, todas as combinações de taxa e reajuste negativo, zero ou positivo, fronteiras anuais, resíduos, arredondamento e séries. Vetores mínimos sem correção nem imposto incluem A(100,10,2,0.01,0)=122,11, R(1200,100,12,0,0)=0, A(0,100,12,0,0.1)=1200, A(0,100,13,0,0.1)=1310, meta 90 a partir de 100 sem saques a taxa zero impossível, taxa indeterminada com capital e pagamentos zero e reajuste indeterminado antes do mês 13. Com mi=100, pm=0, i=cm=0 e mf=100, qualquer prazo vale. Com mi=1200, pm=100, i=0, cm=1 e meta de hoje 1200, os meses 0 e 12 satisfazem a igualdade. Confirmar que não há preenchimento automático nesses casos. [PENDENTE-CODIGO]
