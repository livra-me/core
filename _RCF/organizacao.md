<!-- Livra.me | Origem local FT-001 e FT-002 | RCF.md | Sem licença global declarada na raiz -->
# Organização do repositório

## Fronteiras e reservas

Contrato de integração FT-002, autorizado pelo adendo 03. Um repositório em livra.me, branch de trabalho dev. As duas árvores históricas são referências privadas, integrais apenas nos originais locais, fora da fonte nova e do artefato distribuído. Reserva livre confirmada na raiz original.

| Origem | Destino | Identidade a conservar |
|---|---|---|
| site | legado/www | dfd2ba8299efd4a594880aa3c1d4f8d1162fc635 |
| backedn | legado/backend | 60a6ffc7ac00e8a812c58fae98d1e545f651d929 |
| Norma recebida | raiz, .ia.rules e scripts/.agents | consumidor, bootstrap e manifestos sem edição |
| Documentação | RCF.md, _RCF e docs | requisitos separados das evidências |

A organização mantém a árvore PHP indivisa e o par de irmãos esperado por calculadora.server.js linhas 14 e 21. A primeira referência resolve a partir do módulo, a segunda depende de iniciar no diretório backend e de gerar dados. A reorganização por si só não atesta operação do servidor. Planilhas, estudos, imagens-fonte e derivados permanecem em seu contexto histórico. A árvore Git de cada componente e os bytes de trabalho são critérios independentes de preservação. Colisão ou divergência suspende a incorporação daquele componente sem sobrescrita. Reserva alternativa para nova decisão do DEV em caso de colisão é historico/ com o mesmo par www e backend.

## Evolução reservada

Fontes de produto em src/web, src/core/ts, src/core/rust e src/integracoes. Configuração compartilhada em config, testes em tests, medições em benchmarks, distribuição em dist/web. Implementação reativada pela FT-010, sem merge de branches locais ou implantação pública. O gestor multiproduto tem repositório, dados, implantação e ciclo de aprovação próprios. Aqui residem somente a especificação do consumo, a futura integração cliente e o [RCF portátil do gestor](../docs/gestor/RCF.md) como entrega documental externa ao produto. Sem submódulo, checkout aninhado, banco ou dependência de repositório de assinantes. A raiz do artefato web é o / público. A raiz do repositório nunca é raiz de hospedagem.


A FT-003 substituiu onze valores em seis arquivos na dev saneada. A identidade da FT-002 refere-se ao material anterior ao saneamento. Os hashes acima identificam as origens e não ancestrais da dev. Consultar [verificações](../docs/verificacoes.md). docs/prototipos/livra preserva a especificação visual, evidências e demonstrações sem vínculo com a distribuição. A12 delimita repositórios futuros.

O1. Na transição A15, o CORE DEVE reger C, N, projeções e contratos de entrada. A UI assume U, X, D3, P, V, M, conteúdo e consumo dos indicadores I30. G, privacidade, distribuição e equivalência atravessam a fronteira porque protegem as mesmas entradas e respostas. Conservar aqui os contratos da UI vigente até migração comprovada de cada capacidade, FT, issue e pendência, com governança independente e RCF próprio no destino. [#7](../.ia.rules/state/requests/FT-015/adendo-04.md). [PENDENTE-CODIGO]
