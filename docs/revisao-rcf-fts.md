<!-- Livra.me | FT-007 | Parecer consultivo sobre a base 76a6ba9 -->
# Revisão do RCF e das frentes de trabalho

19 de dezembro de 2026 · [Pedido da revisão](../.ia.rules/state/requests/FT-007/request.md) · [Índice normativo](../RCF.md) · [Estado canônico](../.ia.rules/continue.ia)

**Atualização posterior.** O [DEV aprovou D6–D11](../.ia.rules/state/requests/FT-008/request.md). Abaixo fica o parecer original da base indicada. O RCF vigente rege as decisões.

**Parecer.** Manter a FT-005 suspensa. O acervo permite decidir a próxima revisão normativa. Há perguntas para as quais duas implementações poderiam produzir respostas divergentes e ainda alegar conformidade. Priorizar a semântica financeira e a demonstração dos direitos de uso antes de escolher tecnologias.

Este documento registra recomendações. A decisão continua com o DEV. O escopo não contempla aprovar mudanças, implementar, publicar o produto, editar outros repositórios ou atestar conformidade jurídica.

## 1. Resultado da conferência

A base de comparação é o commit 76a6ba9 do core. Foram confrontados os pedidos e adendos, as seis frentes anteriores, seus planos e projeções, o índice, os dez módulos, as evidências de auditoria e o contrato [R1–R12 de assinantes](https://github.com/livra-me/assinantes/blob/5af03cfc075260c3cdfe94ddcdcf01ff47f600f3/RCF.md) fixado em V1–V5. A FT-007 registra esta revisão.

| Objeto | Constatação | Consequência |
|---|---|---|
| [Mapa](../.ia.rules/state/traceability/rcf-map.json) | 70 IDs distintos e 70 entradas pendentes, todas vinculadas à FT-005 | Há rastreio por linha. Não há comprovação funcional nem divisão de responsabilidade por entrega. |
| Escopo | 2 globais, 11 de arquitetura, 5 de interface, 7 de acesso, 9 comerciais, 5 de registro, 6 de dados, 11 de cálculos, 9 de núcleo e 5 móveis | [Organização](../_RCF/organizacao.md), linhas subordinadas de tabelas e R1–R12 externos precisam de correlação complementar. Não somar essas referências à contagem oficial. |
| Estado | As seis projeções individuais correspondem ao canônico após remover linhas vazias e espaços periféricos | As divergências de interpretação estão no significado dos estados e no resumo. |
| Fontes | [Verificações](verificacoes.md) registram 45 itens, FT-004 registra 56 e FT-006 registra 70 | São fotografias sequenciais. Identificar revisão em cada evidência histórica. |
| Aprovação | D1, D2, D4 e D5 aprovadas. D3 revista pela FT-004 e posteriormente pela FT-006 | Manter identidade obrigatória, ausência de anúncios, cota básica, preço-base USD, direito pago e separação entre simulação e cobrança. |

**Classificação.** Contradição indica obrigações incompatíveis no mesmo caso. Lacuna indica que falta uma regra para decidir. Dependência exige evidência externa ou homologação. Proposta é uma escolha técnica ainda sujeita a aprovação.

## 2. Decisões prioritárias do DEV

| Prioridade | Decisão | Recomendação e efeito |
|---|---|---|
| Antes de fechar C e N | Qual índice preserva o poder de compra? | Separar inflação dos reajustes dos aportes e saques. Permitir vinculação explícita. Corrige a interpretação de “reais de hoje”. |
| Antes de fechar C e N | Qual resultado pode preencher um alvo? | Exigir igualdade na grade declarada ou objetivo explícito de mínimo/máximo. Fornecer vizinhos e resíduo em ausência de igualdade. |
| Antes de fechar D3 | A cota é local ou global? | Ratificar a cota local por UID, instalação e origem como limite de conveniência. Exigir garantia global implicaria nova decisão arquitetural. |
| Antes de habilitar o bônus | O que a prova social comprova? | Manter posse do desafio, verificada online uma vez. Explicitar que o autor da postagem pode ser diferente do titular. Fixar a política de exclusão posterior do post. |
| Antes de admitir o pago | Quem vincula a conta, comprova vigência e recupera acesso? | Exigir emissor externo, vínculo seguro e recuperação demonstráveis. Manter o modelo pago documentado e desativado enquanto faltarem. |
| Antes do aceite móvel | Quais canais de distribuição estão em escopo? | Separar web, pacote Android instalável, Google Play e eventual App Store. Preservar o mesmo motor. Revisar identidade, exclusão e regras comerciais por canal. |

## 3. Núcleo financeiro

Evidências em [C1–C6](../_RCF/calculos.md), [N1–N9](../_RCF/nucleo.md), [A4](../_RCF/arquitetura.md) e [ensaios T2–T5](algoritmos.md).

### 3.1. Definição do valor real e das séries

- **Ambiguidade em C3b e C4.** O retorno real usa inflação mensal π. Uma meta em poder de compra de hoje usa cm, e a renda usa ca. As duas taxas também reajustam fluxos e podem representar decisões pessoais. Com inflação anual de 5%, cm de 10% e meta atual de R$ 1.000 por um ano, os dois conceitos produzem R$ 1.050 e R$ 1.100. Proponho usar o fator de inflação acumulada até a data da meta para poder de compra. Reservar cm e ca aos fluxos. Se o objetivo for uma meta indexada por outro índice, nomeá-lo e manter o vínculo visível. Versionar a transição de C4 segundo G1.
- **Lacuna em C4 e xai.** A retirada isolada com saldo residual futuro usa na, mas a fórmula geral só menciona nm e cm. Definir datas de início, transição e encerramento. Meta de patrimônio ao fim de A usa nm, saldo residual ao fim de R isolada usa na, e renda inicial na aposentadoria usa nm. Tratar explicitamente “hoje”, “na aposentadoria” e “no encerramento”. Imposto simplificado incide uma única vez na grandeza líquida marcada. Determinar se o residual também admite líquido.
- **Lacuna em C3b e U3.** Com capital 100, juros de −10% e depósito zero, o saldo vale 90 e a série de aportes conserva 100. Definir se “principal remanescente” é custo aportado ou parcela efetivamente recuperável. Recomendo separar capital aportado, saldo e perda. Definir principal no início de R, totais por fase e consolidados, deflator por data e ganho de poder aquisitivo sob deflação. Exigir reconciliação na fronteira das fases.

### 3.2. Alvos e igualdade

- **C1, C2a e N1.** Fixar a unidade canônica de idade, aposentadoria e horizonte em meses inteiros. Exibir anos e meses. Distinguir taxa anual equivalente de reajuste anual. Por exemplo, 10% ao mês equivalem a aproximadamente 213,84% ao ano e não violam o teto mensal. Validar a representação convertida e declarar tolerância para representações redundantes. Separar limites de entrada de valores projetados e de alvos invertidos.
- **U2, C2 e C2a.** São sete atalhos porque pm possui dois ramos. Publicar matriz de relações com entradas exigidas, proibidas, derivadas e alvos legais. No livre aplicar a mesma matriz. Se i for incógnita, a comparação de A4 não pode substituí-la por uma taxa conhecida mantendo o mesmo problema inverso. Recomendo comparar saldo direto com prazo e fluxos fixos, em painel identificado, ou indicar comparação inaplicável.
- **C4a, C5, C5a e T5.** A regra para primeiro ou último mês não resolve a pergunta sobre depósito mínimo. A 1% ao mês, por 12 meses, sem capital inicial ou reajuste, R$ 78,84 produzem R$ 999,88853756 e R$ 78,85 produzem R$ 1.000,01536259. Igualdade em centavos não existe. Para “pelo menos R$ 1.000”, R$ 78,85 é o mínimo. Declarar o operador por pergunta e a ordem de otimização. Para igualdade monetária comparar os dois totais arredondados separadamente, conservar o resíduo bruto e distinguir igualdade de apresentação de igualdade matemática. Não permitir que o arredondamento esconda insolvência. Exigir prova do vizinho na grade para mínimos e máximos.
- **C5a e C6.** Diferenciar múltiplos candidatos, identidade em todo o domínio, dados insuficientes e cobertura não demonstrada. Só uma solução verificada autoriza preenchimento. Em C6, com horizonte de 24 meses e a meta corrigida por cm conforme o texto atual, os meses 0, 12 e 24 satisfazem a igualdade com saldos 1.200, 2.400 e 4.800. O exemplo que menciona 0 e 12 é verdadeiro e incompleto. Fixar horizonte, lista esperada e perfil. A frase “sem correção” também introduz vetores com reajuste de 10%. Separar as famílias. Reajuste antes do mês 13 só é indeterminado quando não afeta outra parte da relação, pois C4 hoje pode torná-lo identificável.
- **C1, C4a e N9.** R$ 1 a 100% ao mês por 1.440 meses resulta em 2 elevado a 1.440, com 434 dígitos inteiros. O intervalo admite entradas que excedem f64. Definir se resultados extremos serão classificados como inconclusivos por precisão ou calculados excepcionalmente com precisão ampliada. Recomendo a primeira opção até haver caso de uso e orçamento. Nunca declarar ausência de solução por falha de representação.

### 3.3. Contrato e dimensão do motor

- **Tensão A7, A8 e N1.** A7 exige toda lógica própria em TS e N1 exige também Rust/WASM. Reservar TS estrito à fachada, orquestração e aplicação, com exceção nominal para o motor Rust. Resolver a tensão entre a série exigida em N2 e a emissão opcional em N7 por um campo de solicitação. Informar saldo e diagnóstico sempre que aplicáveis e série apenas sob demanda.
- **N1–N4, N7–N9.** Fixar quais operações são comuns e qual parte será realmente comparada. Recomendo uma única fachada, validação e classificação compartilhadas, recorrência mensal por linguagem, propagação afim, enumeração de prazos e um refinador protegido para raízes isoladas. Declarar a fronteira de execução e um oráculo independente das rotinas comuns. Para 0 a 1.440 meses são 1.441 posições possíveis antes de verificações adicionais. Definir limites separados de avaliações, passos mensais e memória por família. Não confundir número de prazos com custo total.
- **G1, N3 e N4.** Especificar quais consumidores ainda exigem a tripla legada. Congelar amostras permitidas por operação, erros e campos opcionais. Separar cenários v1 de referência e divergências v2 aceitas. Manter compatibilidade em adaptador isolado com critério de retirada e prova de reversão. Os ensaios antigos, inclusive mês 12, não homologam o perfil v2.

## 4. Identidade, franquia e assinatura

Evidências em [D3.1–7](../_RCF/acesso.md), [P1–P9](../_RCF/planos.md), [V1–V5](../_RCF/registro.md), [casos comerciais](planos.md) e [contrato R1–R12](https://github.com/livra-me/assinantes/blob/5af03cfc075260c3cdfe94ddcdcf01ff47f600f3/RCF.md).

### 4.1. Gratuito e conta

1. **Regra preservada.** Login em qualquer cálculo, 3 sucessos por hora e 7 por 24 horas em janelas móveis, postagem comprovada para 240 horas sem limite. Os limites coexistem. Não exigir compartilhamento para a franquia básica. Não há conflito entre abrir o aplicativo em modo avião e exigir rede no primeiro login. M3 precisa distinguir abertura, restauração, cálculo e validação externa.
2. **Sessão sem persistência.** A3 permite memória, D3.4 exige débito atômico entre abas e D3.5 não confia em estado corrompido. Sem armazenamento e coordenação compartilhados, as três propriedades não se sustentam simultaneamente. Recomendo preservar rascunho e leitura, exigir coordenação para consumir cota e oferecer nova tentativa sem débito. Se o DEV optar por franquia por sessão nesse caso, registrar a exceção e a perda de garantia. Definir também relógio regressivo, troca de dispositivo, falha após reserva, cancelamento e repetição da mesma solicitação. Um débito por identificador de resolução concluída, com reenvio idempotente.
3. **Prova social.** A matriz menciona publicação sob outro titular. D3.6 só comprova publicação do desafio. Distinguir troca de UID local, que invalida a prova, de autoria em outra rede, que não está comprovada. Recomendo rejeitar código reciclado ou desafio de outro UID, exigir postagem pública no instante da consulta e manter bônus até a expiração sem monitorar a postagem. Invalidar desafio anterior ao emitir novo. Sem rede que autorize o incentivo, preservar a franquia e a espera gratuita, com bônus indisponível.
4. **Offline e validade.** P4 autoriza bônus já concedido quando o prazo puder ser confirmado. Definir idade máxima da sessão restaurada, limite de confiança no relógio local e comportamento após reinício. Na dúvida preservar dados, pedir revalidação do benefício e oferecer a franquia apenas por escolha explícita. Separar perfil restaurado de sessão revalidada. A [persistência do Firebase](https://firebase.google.com/docs/auth/web/auth-state-persistence) e a [revogação de sessões](https://firebase.google.com/docs/auth/admin/manage-sessions) são operações distintas.
5. **Ciclo de vida.** O [primeiro login Google cria conta](https://firebase.google.com/docs/auth/web/google-signin). Sair, apagar dados locais, excluir a conta Firebase, desvincular um provedor e eliminar dados sob custódia de terceiros têm efeitos diferentes. Recomendo preservar o perfil em leitura e planejar caminho explícito de exclusão com [reautenticação](https://firebase.google.com/docs/auth/web/manage-users), incluindo confirmação, dados residuais e canal de suporte. A exclusão da conta não cancela automaticamente uma assinatura externa.

### 4.2. Pago e registro estático

**Preço revisto pelo [adendo 02](../.ia.rules/state/requests/FT-006/adendo-02.md)** de USD 12 por ano e USD 2 por mês, preços independentes em reais, sem anúncios, sem cota nem compartilhamento na vigência comprovada. O aplicativo só consulta direitos. Crédito, renovação, estorno, recibo de pagamento e cobrança permanecem externos.

| Ponto de bloqueio | Risco e recomendação | Evidência de saída |
|---|---|---|
| V1–V4, R1–R4 | Login isolado não entrega localizador, chave ou vínculo. Identificar autoridade emissora, canal de entrega privado e recuperação em segundo aparelho. Preservar os oito campos do evento. | Um titular autorizado recupera acesso. Outro UID com o mesmo endereço não obtém o registro. Perda de chave tem recuperação ou recusa segura. |
| R3, R5, R7 e R10 | Retirar uma folha revogada torna a ausência indistinguível de vínculo que nunca existiu. Uma projeção só vigente também pode omitir períodos futuros ou vencidos. | Definir quais estados têm prova autenticada independente. Sem ela, mostrar “direito não confirmado”, nunca inferir vencimento ou revogação. Não publicar cadastro negativo. |
| P3, V3 e R8–R9 | Consulta online por uso não garante dados novos se a edição ainda for válida por até 300 s. Há dependência de publicação recorrente, referência de tempo e recuperação após falha. | Aprovar explicitamente o atraso máximo de revogação. Exigir instante confiável, validade restante, política de indisponibilidade e demonstração de atualização mesmo sem vendas. |
| R4–R8, R11 | Um caminho estável pode ser correlacionado em logs. O cliente precisa de abertura restrita ao titular. A mera assinatura de origem não dá confidencialidade. | Revisão de ameaça e privacidade, operadores identificados, prazo de retenção, eliminação nas réplicas, recuperação e incidente. Não colocar eventos reais em Git. |
| P3, U5 e D3.4 | Uma prova pode expirar entre a consulta e a entrega. Um usuário pode alternar conta, concluir duas abas ou cancelar. | Definir uma decisão final por pedido. Revalidar o direito sem recalcular, não exibir para outro UID e não debitar a franquia silenciosamente. |
| V5 e R12 | O Pages documental não comprova permissão para distribuir registros comerciais. | Manter documentação separada e exigir destino permitido, modelo de custos, disponibilidade e avaliação de risco antes da operação. Ver [limites do Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits). |

**Decisão arquitetural.** Recomendo manter o cliente sem backend próprio e exigir prova de viabilidade do emissor externo antes de contratar a disponibilidade comercial. Se não houver emissor e vínculo confiáveis, conservar a especificação e desabilitar o benefício pago. Não enfraquecer a privacidade para tornar a distribuição viável. A análise de risco e a definição de responsabilidades devem preceder qualquer tratamento real, conforme a [LGPD](https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709.htm). Este parecer não certifica conformidade legal.

### 4.3. Orçamento incompatível no extremo de 2G

R6 permite raiz de 16 KiB e resposta de 64 KiB com prazo total de 10 s. Se os dois objetos usarem o máximo permitido no transporte, serão 81.920 bytes. No perfil de 50 kbit/s de A9, a transferência ideal leva **13,1072 s**, antes de latência, negociação, parsing ou repetição. O caso máximo não cabe no prazo. O cálculo não afirma que toda resposta terá esse tamanho.

Recomendo manter os tetos de segurança e definir meta operacional menor para a soma transferida. Com duas viagens sequenciais de 800 ms restam no máximo 52.500 bytes antes de outros custos. Começar com hipótese de **32 KiB combinados** e medir. Condicionar a repetição ao tempo restante. Em P8, 64 KiB de PTAX sozinhos consumiriam 10,49 s no mesmo perfil. Aplicar a mesma distinção entre teto de defesa e resposta normal. Nunca bloquear o motor por indisponibilidade de cotação.

## 5. Dados, experiência e distribuição

### 5.1. Dados e preço

- [I1–I6](../_RCF/dados.md) e P5–P8. Manter três políticas distintas. Séries públicas duram até 30 dias conforme competência. PTAX comercial vence até a próxima meia-noite de São Paulo, vinculada à competência anterior. Assinatura exige nova consulta por uso. Não unificar os três caches. Documentar por fonte unidade, frequência, calendário, chave, transformação, validade, licença, CORS e fallback.
- **Reprodução histórica.** I2 descarta dados reutilizáveis vencidos, N1 pede instantâneo e A3 guarda simulações. Recomendo preservar sob autorização os parâmetros efetivos, versão, intervalos, origem e referência de integridade necessários à reprodução, respeitando a licença. Se faltar insumo, abrir como histórico e impedir recálculo silencioso. Não promover um instantâneo antigo a cotação atual.
- **Comparabilidade.** Em I5–I6 fixar interseção de meses completos e a versão das séries. Uma janela de 60 retornos a partir de preços requer 61 preços consecutivos. Definir mês ainda não publicado, lacuna, revisão retroativa, dia de aniversário de poupança sem correspondência e divergência IPCA versus IBGE. Não homologar CDI 4391, B3 ou fonte de ações sem as evidências previstas. Definir comparação v2 por escolha explícita ou padrão identificado, sem importar por acidente o padrão legado de A4.
- **PTAX.** A [API do BCB](https://dadosabertos.bcb.gov.br/dataset/taxas-de-cambio-todos-os-boletins-diarios) resolve a consulta. Continua pendente a fonte operacional do calendário e de suspensões. Declarar política para correção de boletim e competência repetida em fins de semana. Com o preço revisto, o empate da matriz é 2 × 5,0125 = 10,0250, publicado como R$ 10,02. Manter BRL em destaque e a base USD secundária, sem cifra isolada na falha.

### 5.2. Interface e segurança

- [U1–U5](../_RCF/interface.md), [A1–A6 e A10](../_RCF/arquitetura.md). Inventariar rota antiga, destino, operação sem JavaScript, controle de acesso e motivo de retirada. Definir estados de entrada, carregamento, recusa, cálculo, cancelamento, edição e expiração. U5 deve impedir que uma resposta obsoleta capture foco ou gere débito. Selecionar o resultado único apenas após confirmar a submissão e o direito. Recomendo usar [WCAG 2.2 nível AA](https://www.w3.org/TR/WCAG22/) como referência objetiva e validar o gráfico pela mesma série da tabela.
- **Preservação.** A1 e U3 preservam doação e ações sociais. A10 exclui movimentação financeira e telemetria. Delimitar doação como informação ou link externo voluntário sem transferência de dados. Não reintroduzir as integrações excluídas. Documentar a decisão de cada capacidade antiga e a prova visual autorizada das telas. A6 deve distinguir arquivos históricos de ativos aprovados para reuso em U1.
- **Sigilo e direitos.** D4 e A10 continuam pendentes de inventário individual de licenças e evidência de revogação ou rotação. O [saneamento](verificacoes.md) prova remoção de valores conhecidos na árvore enviada. Não prova revogação nem concede direito de publicação. Separar a autenticação necessária de avatar opcional e detalhar por origem externa os dados mínimos, finalidade e efeito de indisponibilidade.

### 5.3. Plataforma e medição

- [M1–M5](../_RCF/movel.md). Manter web como fonte comum, Android prioritário e iOS potencial. APK/AAB reproduzíveis, instalação, distribuição em loja e aprovação comercial são aceites diferentes. Verificar por canal autenticação, permissões, restauração, exclusão de conta, regras de incentivo e pagamento antes de investir na distribuição. Nenhuma alteração automática da obrigatoriedade do login.
- No Google Play, examinar [exclusão de conta](https://support.google.com/googleplay/android-developer/answer/13327111?hl=en) e [política de pagamentos](https://support.google.com/googleplay/android-developer/answer/9858738?hl=en). Para iOS, confrontar login Google exclusivo, alternativa equivalente, relevância da conta, exclusão e acesso a assinatura externa com as [diretrizes Apple, seções 3.1, 4.8 e 5.1.1](https://developer.apple.com/app-store/review/guidelines/). Não presumir exceção, rejeição ou permissão geral. Eventual adaptação exige decisão de produto por canal.
- **A9, A11, N5, N6, N9 e M4.** Distinguir abertura pública, autenticação inicial, sessão restaurada, autorização paga e tempo puro do motor. Excluir tempo de digitação do orçamento técnico e relatá-lo separadamente. Separar as 30 execuções de jornada das 100 amostras quentes de motor. Definir dispositivos, tamanho comprimido, versão, margem de incerteza e repetição. A9 exige decisão para qualquer regressão, enquanto A11 fixa investigação acima de 5% e bloqueio acima de 10%. Usar A9 como regra de aprovação e A11 como intensidade de análise. Nenhum ganho autoriza divergência de precisão.
- **Escolhas condicionais.** Preact, Vite, TS, Rust/WASM, Capacitor e Cordova são candidatos ou obrigações de comparação conforme o contrato. A ausência de medições não reabre D5. Aplicar seleção por conformidade, custo total da jornada e manutenção, nessa ordem. Não declarar vencedor antecipado.

## 6. Revisão das FTs e reestruturação proposta

O [resumo gerado](../handoff.md) apresenta a FT-005 sob “Implementações em andamento”. O [estado canônico](../.ia.rules/continue.ia) registra pendência e suspensão. Prevalece o segundo. O [índice de recusas](../.ia.rules/state/decisions/refused/index.json) ainda menciona login em implementação. O [registro da decisão](../.ia.rules/state/decisions/refused/DEC-20261219-001.md) já reconhece a alternativa paga. Preservar a decisão original e corrigir sua situação corrente na próxima conciliação autorizada.

| Frente anterior | Diagnóstico | Recomendação para aceite |
|---|---|---|
| [FT-001](../.ia.rules/state/fronts/FT-001.ia) | Seis linhas de plano concluídas. Os 45 itens e hipóteses de D1–D5 descrevem a primeira versão. | Registrar a revisão histórica e o aceite dos inventários pelo DEV. Manter descobertas originais, vinculando correções em D1–D5 e P/V. |
| [FT-002](../.ia.rules/state/fronts/FT-002.ia) | Três linhas concluídas. Marcada como implementação de código, embora o objeto tenha sido a unificação estrutural. A identidade das 728 entradas precede o saneamento. | Registrar a natureza estrutural no objetivo e confirmar a recuperabilidade local. Não exigir identidade com o retrato saneado nem mesclar históricos. |
| [FT-003](../.ia.rules/state/fronts/FT-003.ia) | Cinco linhas concluídas. A prova do envio está em fca5c34 e em verificações. A ausência de plano mestre próprio não invalida o plano contido na FT. | Separar aceite do envio privado, rotação e autorização de distribuição. Vincular as evidências pelo documento canônico. |
| [FT-004](../.ia.rules/state/fronts/FT-004.ia) | Três linhas concluídas. A versão de 56 itens foi superada apenas nos pontos revistos. O título “Homologação” pode sugerir aceite de serviços. | Registrar aprovação normativa por versão e separar testes futuros de provedor. Evidenciar D3 revisada, sem reabrir a opção anônima recusada. |
| [FT-005](../.ia.rules/state/fronts/FT-005.ia) | Doze linhas pendentes. A suspensão está na dependência. A FT concentra todo o mapa, mas seu roteiro anterior não nomeia PTAX, consulta paga e custódia. | Antepor “Suspensa por decisão do DEV” no objetivo canônico, regenerar projeções e exigir autorização explícita para retomar. Reorganizar por entregas após decidir os contratos. Não incorporar o protótipo local. |
| [FT-006](../.ia.rules/state/fronts/FT-006.ia) | Seis linhas concluídas. A existência do contrato público e a configuração de Pages estão demonstradas. HTTPS e implantação de direitos têm aceites distintos. | Submeter o documento ao DEV e separar a pendência do domínio da viabilidade futura do emissor. Não transformar o aceite da documentação em permissão para operar. |

Os cinco estados em andamento são compatíveis com aceite humano ainda pendente. A [organização](../_RCF/organizacao.md) descreve as duas origens como referências integrais. A FT-003 modificou seis arquivos do retrato saneado. Indicar explicitamente que a integridade byte a byte se aplica aos originais locais e que a dev enviada preserva a estrutura com as substituições listadas em [verificações](verificacoes.md). Os identificadores de origem na tabela não são ancestrais da dev saneada.

Recomendo conservar os estados permitidos pela governança e tornar visíveis, no objetivo e no resultado, a evidência, o responsável pelo aceite, o próximo ato autorizado e o bloqueio. Não editar o handoff ou as projeções manualmente. O [plano mestre inicial](../.ia.rules/state/contexts/FT-001/mestre.md) ainda descreve etapas pendentes no momento do planejamento. Identificá-las como históricas e apontar para o estado canônico.

### Rastreabilidade

O índice atribui a cada ID a situação e a prova da [auditoria original](auditoria.md). Os títulos históricos não abrangem individualmente A10–A11, N7–N9, I6, P1–P9 ou V1–V5. A [ata de decisões](decisoes.md) e a [matriz de planos](planos.md) preenchem parte dessa lacuna. Recomendo distinguir evidência histórica de origem normativa posterior. Para cada contrato, indicar fonte, revisão, ID, FT responsável, critério de aceite e prova ainda ausente. Preservar o mapa oficial e vincular o aceite das tabelas ao ID que as rege. Manter a revisão externa fixada até decisão de atualização.

### Sequência proposta, sem ativação de implementação

| Ordem | Objeto de planejamento | Saída verificável e dependência |
|---|---|---|
| 1 | Governança e pendências | Reconciliação dos seis estados, fontes por revisão, FT-005 visivelmente suspensa e separação entre homologação documental e operacional. |
| 2 | Matemática e compatibilidade | Matriz de modos, unidades, datas, deflator, impostos, operadores, vetores e divergências v1/v2. Depende da decisão financeira. |
| 3 | Identidade, gratuidade e privacidade | Matriz de sessão, persistência, conta, bônus, expiração e indisponibilidade. Independente da escolha de motor. |
| 4 | Plano pago, preço e publicação | Autoridade, vínculo, recuperação, tempo confiável, viabilidade em 2G, fonte de calendário e critérios de desligamento. Depende da identidade e de análise jurídica e operacional. |
| 5 | Experiência, dados e plataformas | Catálogo de fontes, componentes, estados, rotas, licenças, critérios por loja e protocolo de comparação. Depende dos contratos de uso. |
| 6 | Decisão do DEV | Fechar apenas os itens aceitos. Reavaliar as dependências restantes. Manter o bloqueio da implementação até ordem explícita. |

## 7. Evidência de publicação e reprodução

**Verificação em 19/12/2026, 13h37 e 13h40 de São Paulo.** O repositório público retornou main em 5659df5708af889b90a32ebe27c8e50145086cd6. O Pages indicou publicação construída para assinantes.livra.me. A consulta CNAME retornou jeancarlo.github.io em vez de livra-me.github.io previsto por V5. A primeira consulta de saúde indicou elegibilidade para HTTPS e proxy desligado. O certificado do Pages constava ausente e a exigência de HTTPS estava desativada. HTTP respondeu 200. Em HTTPS, curl e Invoke-WebRequest rejeitaram o nome do certificado. O sucesso anterior por meio da Cloudflare é histórico. Não se demonstrou relação causal exclusiva entre o destino DNS e a falha.

Recomendo ao administrador alinhar o destino ao domínio padrão da organização, validar titularidade e aguardar a emissão. O aceite exige HTTPS válido para o nome correto, conteúdo esperado e redirecionamento de HTTP para HTTPS. Conferir as orientações do GitHub sobre [CNAME](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site) e [diagnóstico de domínio](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/troubleshooting-custom-domains-and-github-pages). A revisão não alterou DNS ou Pages.

**Procedimentos de conferência.** Resultados relativos à base citada, salvo as consultas externas datadas.

- Ler a revisão com git show 76a6ba9:<caminho>. Comparar cada bloco FT anterior com o arquivo correspondente em .ia.rules/state/fronts, desconsiderando linhas vazias e espaços periféricos. Todos os seis coincidem. O resumo conserva o objetivo de FT-005 sem a condição de suspensão.
- Executar npm run agent:rcf e npm run agent:rcf:trace -- validate. Conferir em cada entrada do mapa o caminho, a linha, o ID e a marca terminal. O número de linhas é cobertura estrutural. Não mede completude semântica.
- Conferir os exemplos financeiros por progressão composta e somas anuais de C3. Para T5, multiplicar cada depósito por ((1,01 elevado a 12) − 1) / 0,01 sem arredondamento mensal. Para C6, acumular 12 depósitos de 100 e 12 de 200 sobre 1.200. Para o custo em rede, dividir bits úteis por 50.000 e contabilizar latência separadamente.
- Consultar via GitHub a revisão fixada do RCF público e o estado de Pages. Comparar com Resolve-DnsName em modo CNAME e com requisições HTTP e HTTPS sem desabilitar validação de certificado. Um status de build não comprova a identidade TLS.
- Não se executaram motores ou fluxos de produto nesta revisão. Aderência de lojas, homologação de fontes, permissão de incentivo, rotação de segredos, comportamento em dispositivo e viabilidade de um emissor permanecem sem comprovação. O parecer não reutiliza o job anterior como evidência de conclusão.
