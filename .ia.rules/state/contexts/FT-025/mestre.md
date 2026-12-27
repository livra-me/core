# FT-025 · Convergência das issues #7 e #8

DEV, 27/12/2026, [adendo 08](../../requests/FT-024/adendo-08.md), SHA-256 739cbfff544fa732a5d3778c6aea8373839549be7af8a3dd5f05937b1ddf4ac1. Recusas vazias. Manter a [sequência aprovada](../../../../docs/plano-rust.md), N12–15, A17–20 e a proibição de release. Base local 485a685, remoto dev 7cde496, matriz 696ce84. A execução é do CORE. Interface, integrações comerciais e índices mantêm autoridade própria.

1. Conferir o que já foi entregue pelas FTs 001–016, 022 e 024, sem ressuscitar tarefas aprovadas nem inferir aceite do histórico. TODO sem demanda abaixo do marcador. Issues 1 a 6 fechadas. O encerramento histórico da FT-016 cobre a separação. A reabertura da #7 e o bloqueio da #8 convergem na FT-025. A validação anterior da FT-007 está no histórico. Conferência determinística Localworker ee3c57d1-c5ef-4f34-b415-6e825e0b4766 sobre a base, independente das provas seguintes.
2. Conferir o gabarito congelado por contas independentes com saques, correções e perfis. Verificar consistência dos relatórios e reforçar a recusa de evidência insuficiente no validador A18–19. Executar controles positivos e negativos sem promoção. Manter os IDs, contratos e artefatos originais. Separar as provas do produto de decisões administrativas.
3. Revalidar a matriz arquivada e a compatibilidade disponível, verificar as suítes e limites de ambiente. Reutilizar provas de bytes idênticos, sem atribuí-las a outra revisão. Consolidar pendências por responsável, histórico e decisões restantes. Não mudar tags, CDN, permissões, pin ou distribuição.

## Memória da conciliação de 27/12/2026

Base recuperável [485a685](https://github.com/livra-me/core/tree/485a685290365bc5597574e31d13b8679246303d/.ia.rules). Mapa anterior à síntese, com IDs e ordem mantidos. Cada resultado e cada subtarefa histórica continuam disponíveis em `git show 485a685:.ia.rules/continue.ia` ou por ID na árvore original. A retomada usa o estado vigente. Datas, quantidades e resultados das versões antigas descrevem apenas a respectiva revisão.

| Origem na base | Objeto Git ou prova | Destino e tratamento |
| --- | --- | --- |
| .ia.rules/continue.ia | f99645668a2832fafddcbf9431080f1b1e4213f3 | Mesmos 17 IDs em ordem. Manter 13 em andamento e quatro entregues sem baixa humana. Projetar handoff pelo gerador. |
| .ia.rules/state/fronts | 793bea0eb36d104b617890be80af3e4391cd1f0d | 19 fichas. Reindexar as 17 vigentes. Preservar FT-024 aprovada pelo adendo 02. Para FT-007 prevalece o histórico validado sobre a projeção anterior. |
| .ia.rules/state/history/FT-007.ia | SHA-256 e3a5ce950ff2e73e98a212460e9d50f3ac4eb097b26cfae7e2684220cb0d90cb | Conferir com o índice e replicar na ficha de consulta sem reabrir o parecer. A suspensão de FT-005 naquele momento foi superada pela retomada em FT-010. |
| TODO.ia.md | 7979c339c253886223264b186db54791ed901908 | Nenhum item abaixo do marcador. Manter a regra permanente em seu lugar. |

## Aceites e responsáveis

Aplicar as [fronteiras dos produtos](../../../../docs/separacao.md). No GitHub, #1–6 encerradas. A entrega de arquitetura na FT-016 continua válida. A reabertura da [#7](https://github.com/livra-me/core/issues/7) exige também equivalência funcional. Ela e a [#8](https://github.com/livra-me/core/issues/8) usam uma única qualificação na FT-025.

| Frentes | Decisão humana ainda sem baixa registrada | Execução e limites |
| --- | --- | --- |
| 001–003 | Aceitar a [auditoria](../../../../docs/auditoria.md), a unificação 709e49a e o [saneamento histórico](../../../../docs/verificacoes.md) de fca5c34 ou apontar a divergência. Confirmar a rotação apenas se ainda houver credenciais antigas válidas, sem fornecê-las. | Os originais privados ficam preservados localmente. O repositório atual é público. O inventário inicial de 45 itens precede a divisão dos produtos. |
| 004, 008, 013 | Validar o registro de [D1–D11](../../../../docs/decisoes.md), [descoberta e reciprocidade](../../../../docs/descoberta.md) e os contratos U6, A14 e I30 da revisão 47ee162. | As decisões já tomadas continuam válidas. A validação de 143 vínculos na árvore conjunta é histórica. No CORE são 46 vínculos. Fechamento de issue e assinatura documental têm efeitos distintos. |
| 006, 011 | Aceitar o escopo documental dos planos e do [gestor](../../../../docs/gestor/RCF.md). | Portal, identidade, incentivo, recuperação, pagamentos, direitos, cadastro e acessos pertencem à aplicação e aos respectivos serviços. Este aceite não ativa nenhum deles. |
| 009, 012 | Aceitar o protótipo e a [experiência entregue](../../../../docs/experiencia-cliente.md) ou indicar a tela e o ajuste. | Dispositivos físicos, prévias sociais, navegação, distribuição móvel e lojas pertencem ao cliente. |
| 014–016, 022 | Reconhecer a entrega delimitada das issues 1–6, da separação dos produtos e da apresentação do CORE. | Sem reconfirmar #7 integralmente. Não repetir a migração, a publicação ou o encerramento de issue. |
| 005, 010, 025 | Atestar equivalência apenas ao final das provas. Agora indicar um revisor independente e deliberar sobre a proteção de dev, tags, publicadores e exceções. | Os estudos 31–33 continuam isolados. Reunir cálculo, retrocompatibilidade e desempenho do CORE em FT-025. A aplicação responde pela experiência e pelo motor adotado. |

## Ordem de retomada de #7 e #8

1. Submeter [v5 e A1/A2](../../../../tests/gabarito.md) à revisão das contas e da cobertura de famílias, inclusive variantes históricas. Registrar revisor, parecer, hashes e decisão N14. Se houver ajuste, versionar o caderno antes de requalificar. A aprovação do plano não antecipou esse aceite.
2. Registrar disponibilidade de clientes binários anteriores e dos ambientes que faltam na [prova](../../../../docs/prova-ft025.md). O DEV só precisa viabilizar acesso restrito ou custo previamente autorizado. A equipe executa os testes, trata memória sob falha tardia e mede A9/N5. A falta de acesso não diminui a matriz.
3. Com autorização administrativa, proteger dev e tags e restringir a publicação ao fluxo qualificado, com exceções explícitas. Testar bloqueio e recuperação sem produzir uma release. Repetir a matriz sobre os bytes exatos após aprovação, conferir relatórios e elaborar o manifesto A18. Registrar evidências nas duas issues quando autorizado. Só então avaliar encerramento e aceite global. Não há autorização de release.
