<!-- Livra.me · FT-005 e FT-010 · RCF.md · proprietário -->
# Equivalência do cliente e do núcleo em 21/12/2026

O [adendo 03](../.ia.rules/state/requests/FT-010/adendo-03.md) parte de 75694ad, após o contrato de gestor de 5b9b589. O plano bc2ec0e precede o código. A consulta paginada de Issues abertas e fechadas devolveu zero registros. O TODO não trouxe outro item acionável. A raiz da entrega é a dev privada de livra-me/core. Primeiro envio confirmado até a0ef262, sem tags, release ou implantação no site público.

## O que foi confrontado

A [matriz das 124 telas](telas-cliente.md) permite conferir a finalidade, a quantidade de controles e os destinos de cada tela com o estudo aberto. Abertura, mapa e perguntas usam seções. A distribuição reúne configurações no formulário e respostas no mesmo resultado. A classificação automática distinguiu 14 seções, nove exemplos e 101 orientações com ação, incluindo exemplos curtos. O protótipo navega também por casos fictícios. No cliente abrir uma dessas rotas não autentica a pessoa, não entrega um cálculo e não concede direitos.

| Regra e percurso | Divergência e ajuste | Evidência local |
|---|---|---|
| X1–4, X7–8, U1–4 · abertura e objetivos | Foto deslocava a comparação no celular. A abertura recupera os dois valores, marca, pergunta, menu e caminhos para renda, reserva e sonho. O guia oferece perguntas por objetivo, exemplos de depósitos e saques e retorno ao formulário. | 2923329, 55923d7 e cae0619. Capturas pareadas em 390 px e testes de navegação |
| C1–3, C7, U2 · pergunta e inversão | Distinguir preço de hoje e preço já fixado no vencimento. Escolher origem manual sem criar uma taxa. Preservar valores ao mudar o alvo. O IPCA e a Selic têm consulta própria. | matriz.test.ts, navegacao.mjs, precisao22.test.ts. Sete perguntas e livre com alvo direto e omissão |
| C4–5, U3 · custo real e cobertura | Informar data, saldo e cotação comparável. Mostrar previsto, observado, cobertura e diferença. O novo plano parte do saldo observado, preserva a versão anterior na aba e só recalcula por decisão explícita. | 2923329 e a0ef262. Preço 6.600, saldo 6.300, diferença −300, revisão de prazo sem débito |
| C3b, C8–11, X9 · evolução | A tabela mensal só materializa linhas quando aberta. O resumo anual usa a mesma consolidação do PDF. O resultado mostra vizinhos dos saques se houver perda de paridade em centavos. | 2937a5f e 55923d7. Extratos em tela, exportação e três downloads PDF no Chrome |
| A3, X5–6 · armazenamento | Separar o rascunho, a lista da aba e as premissas opcionais no aparelho. Reabrir exige mesma conta e nova resolução. | locais.test.ts e navegacao.mjs. Migração, duas gravações concorrentes, duplicidade, recusa, expiração, exclusão e arquivo inválido |
| P3–4, P9–10, V1–4 e V6–8, X10 | O botão de verificação passa a usar a API v1 quando homologada. Consulta por cálculo, vigência exclusiva, revisão e sessão na entrega. A perda de conexão conserva a escolha do gratuito na mesma conta. | 4bcea34. direitos.test.ts e ensaio local com sucesso, 429 e franquia preservada. V5 continua bloqueado |
| D3, X10–13 · compartilhamento | Seis redes e três formatos por rede. Preparação sob demanda. O retorno oferece orientação e verificação sem crédito fictício. | navegacao.mjs verifica imagens e abertura sem tráfego de terceiros. Não prova aceitação do conteúdo pela rede |

## Núcleo e limites da comparação

- C1–C7 e N2. O contrato distingue omissão e zero, rejeita conflito de inflação e conserva diagnóstico, unidade e déficit. A matriz cobre inversões nas três relações. Em uma meta nominal o preço não se move com a inflação. O valor depositado cresce com o índice quando a contribuição é corrigida. Sem correção, a identidade e a impossibilidade são resultados diferentes. Em dois meses, depósitos de R$ 100 corrigidos mensalmente a 1% alcançam R$ 203,01 sem juros.
- C3–C11 e N11. Em fronteiras.test.ts, o valor presente dos 51 fluxos é calculado com 96 dígitos, independentemente da busca. Cada um dos três cenários tem 25 depósitos programados com pausas e reforços e 26 retiradas. Alternam retorno, inflação e deflação. O teste verifica o centavo anterior, o saldo de cada período, os R$ 850 líquidos planejados sob a hipótese de 15%, o saque efetivamente publicável e a conciliação. precisao22.test.ts também cobre o desvio de um centavo após deflação. A margem estatística continua condicionada à tábua e à validação da política.
- N3. A camada 57e9817 recebe executor do consumidor, sem importar o servidor no navegador. As sete amostras fixam a ordem dos parâmetros, a tripla com sugestão explícita, campos opcionais e erros. A leitura distingue a posição inicial extra e o remapeamento xai. Na amostra na, o legado usa mf zero para estimar prazo zero e falha em toFixed. O cliente apura 13 meses com 12 depósitos de R$ 100, juros de 1% ao mês e saque de R$ 100. O erro histórico permanece documentado. A equivalência semântica de toda a base e a migração por consumidor continuam abertas. Reversão por manutenção do executor original, sem substituição no cliente.
- N1 e N4–10. A referência decimal 2.2 é o caminho do cliente. Os vetores TS e Rust/WASM do experimento passam em seu domínio. Não se extrapola o resultado para paridade 2.2, seleção de motor ou vantagem de desempenho. A9 exige medições físicas e repetidas antes dessa escolha.

## Armazenamento opcional

O Livra.me usa a origem atual. A decisão é individual por conta neste navegador. A extensão não envia premissas ao gestor. O usuário deve evitar um perfil de navegador compartilhado. O isolamento pela aplicação não cifra os dados do aparelho.

| Finalidade e categoria | Ação ou fundamento funcional | Chave, tempo e descarte |
|---|---|---|
| Preferência de aparência | Escolha explícita no seletor, com alternativa só nesta visita | localStorage livra-tema até remoção manual |
| Registro da escolha de gravação, necessário ao controle | Só na abertura voluntária da seção de premissas e confirmação da escolha | localStorage livra-planos- mais resumo da conta e finalidade v1. vanilla-cookieconsent 3.3.1, MIT, versão e integridade no lockfile, sem nova dependência transitiva. Prazo de 30 dias, revisão ou limpeza |
| Premissas, opcional | Consentimento e ação individual de salvar | IndexedDB livra-v2 versão 2, planos por titular, dez entradas por conta. Somente entradas normalizadas, sem importar sessão ou resultado. Vencimento em 30 dias com expurgo na consulta. Exclusão individual, recusa ou limpeza local |
| Franquia necessária e índices públicos | Controle de uso após login e consulta voluntária de série | Lojas cotas e indices preservadas na migração. Usos em janela de 24 h, cache de série por até 30 dias. Ver D3 e I1–11 |

O prazo e o limite de premissas são escolhas locais desta revisão. A avaliação do armazenamento efetivo do SDK, da base jurídica, do expurgo após exclusão externa e do uso em WebView requer homologação.

## Reprodução e pendências

1. Executar `npm test` para compilar o experimento e rodar 121 testes em 14 arquivos. `npm run typecheck` e `npm run build` verificam o produto. O pacote estático local tem 1.333.904 bytes. Gzip em bytes para HTML 5.145, CSS 3.777, JS inicial 12.042 e worker financeiro 11.387. Esses tamanhos não medem o tráfego total até a primeira resolução.
2. Com Chrome local executar `node tests/telas.mjs` e `node tests/navegacao.mjs`. O primeiro testa 124 telas, 140 destinos e largura de página e seção nas 1.736 combinações de U4 com os dois temas. O segundo percorre oito larguras, orientação e ampliação de fonte, testa os fluxos protegidos em distribuição isolada com conta sintética e bloqueia rede externa. Evidências transitórias em tmp/campanha. Falta validar visualmente cada controle em aparelho, leitor de tela, teclado virtual, zoom efetivo, impressão física e paridade integral de todas as interações. O teste de largura não cobre toda sobreposição possível.
3. Executar `npm run check`, `npm run lint`, `npm run agent:rcf` e `npm run agent:security`. O check é de consumidor e o lint reportou zero scripts. O RCF tem 112 entradas, todas rastreadas. O mapa conserva estados e vínculos anteriores. O scanner retornou SECURITY_DEGRADED em docs/auditoria.md e docs/poder-de-compra.md. A busca complementar por padrões em 144 objetos novos até a0ef262 não achou credenciais. A instalação auditou 154 pacotes sem vulnerabilidade reportada. Isto não equivale a certificação de segurança.
4. O LocalWorker 23015e0e-e3fa-425f-9bf0-44acb4ecac17 leu contrato e testes, repetiu leituras e terminou em WORKER_INCOMPLETE no passo 5. A captura Git apontava 13 commits à frente em 4bcea34. Não havia arquivo delegado nem efeito a incorporar. Após revisão com recibo, a supervisão implementou e executou os três vetores de fronteira em a0ef262. Nenhum reinício.
5. Manter em homologação Firebase real, vínculo e tempo do gestor, redes e incentivos, calendário PTAX e preços em reais, tábua, fontes econômicas adicionais, revisão de privacidade, acessibilidade em dispositivos, A9, empacotamento e lojas. A publicação desta etapa alcança somente a branch dev privada.
