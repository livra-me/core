<!-- Livra.me · JeanCarloEM.com · github.com/livra-me/core · RCF.md · FT-010/005 -->
# Campanha de implementação de 20/12/2026

A [revisão de 21/12](equivalencia.md) atualiza os resultados e a situação das pendências após a FT-011.

O [pedido](../.ia.rules/state/requests/FT-010/adendo-01.md) reativa a implementação. O [plano prévio](../.ia.rules/state/contexts/FT-010/mestre.md) separa a reconciliação normativa FT-010 e a entrega integrada FT-005. UI, worker, dados e acesso compartilham contratos e cenários de teste. Nenhuma equivalência global com o legado foi aprovada.

A [retomada](../.ia.rules/state/requests/FT-010/adendo-02.md) atualiza as evidências no [balanço da integração](#balanço-da-integração). Os números da primeira entrega abaixo são a linha de base.

## Inventário

A consulta autenticada ao [repositório privado](https://github.com/livra-me/core) confirmou Issues habilitadas, branch padrão dev e upstream/dev em `2c267865facb84037be9066274f583b03a47cde6` na linha de base. O conector do GitHub não tinha visibilidade, então foi usada a CLI com paginação automática.

```sh
git remote -v
git status --short --branch
gh api repos/livra-me/core --jq '{private,default_branch,has_issues,open_issues_count}'
gh api --paginate 'repos/livra-me/core/issues?state=all&per_page=100'
git ls-remote upstream refs/heads/dev
```

Nas duas consultas, a única página devolveu `[]`. Zero Issues abertas ou encerradas e, portanto, zero descrições, anexos, comentários, dependências ou históricos individuais a reconciliar. [TODO](../TODO.ia.md) sem itens operacionais. O Equalizer é instrução permanente, não aplicável como item a encerrar. Sem duplicatas ou transições remotas. Toda implementação abaixo decorre do pedido direto e do [RCF](../RCF.md).

## Classificação e evidência

| Frente | Antes → agora | Material e critério |
|---|---|---|
| Inventário e precedência FT-010 | Pendente → concluída tecnicamente | `934647a` e `38e4f0e`. A FT-005 volta a desenvolvimento. Produção não autorizada. |
| C1–C9 e N1–N11 | Ausente em dev → parcial | `3925f01`, [motor](../src/core/ts/projecao.ts), [vetores](../tests/projecao.test.ts). Série decimal com 55 dígitos, base contínua, contribuição fixa, anual, mensal ou própria, transição, retorno variável por contrato, imposto simplificado, prazos inteiros, extremos e vizinhos. O teste do aporte distingue 78,84 e 78,85. O teste de renda confere 120 saques, do primeiro de R$ 7.992,32 ao último de R$ 12.965,83. A prova de centavos da parcela é exibida à parte. |
| Motores | Experimento local → parcial | Fontes próprias recuperadas seletivamente de `7975265` e `8bea0f6`, sem aplicar o stash nem mesclar ramos. [Testes](../tests/motores.test.ts) com 128 fluxos gerados e vetores fixos, oráculo e cancelamento. Rust/WASM e TS numérico são referências anteriores, sem paridade afirmada com 2.2. O build web usa somente o perfil decimal. O ensaio de lotes grava `dist/core/amostras.json`, fora da distribuição. |
| Login e gratuidade D3 | Pendente → parcial | [Acesso](../src/integracoes/acesso.ts) e [testes](../tests/acesso.test.ts). Perfil Google somente leitura. A cota é 3 por hora e 7 em 24 horas móveis, por UID e origem. Verificados cancelamento, duas conexões, reenvio, recuo de relógio, troca de conta e prova sintética. Sem configuração não se calcula. Falta login real, restauração com prazo aprovado, revogação e operação nativa. |
| Divulgação D3.11–14 | Apenas estudo → implementada localmente | [Componente](../src/web/compartilhar.tsx), [catálogo](../config/divulgacao.json) e seis imagens para 18 escolhas. Cópia, download e entrega pelo aparelho independem da cota. Nenhuma prova instalada. Confirmação nativa em cada aplicativo não validada. |
| Aquisição e educação | Dependente de decisão | [Avaliação](descoberta.md#atividade-educativa-em-avaliação) de uma resolução adicional local, sem exigência de acerto. Nenhum crédito por concluir, recomendar, avaliar, clicar ou retornar. Não prova aquisição. A indicação também não foi habilitada. |
| Planos P1–11 e V1–8 | Pendente → parcial e dependente | [Adaptadores](../src/integracoes/planos.ts) e [testes](../tests/integracao.test.ts). Verificam calendário ausente, PTAX Fechamento, empate, preço, origem do link, frescor e vigência em entradas de teste. USD 12/ano equivale a USD 1/mês e economiza 50% sobre doze parcelas de USD 2. Sem calendário aprovado a UI omite cifras em USD, com conversão indisponível. Portal externo em preparação. Sem emissor, vínculo privado, chave ou tempo confiável, sem leitura de registros ou direito pago. Ausência de verificador criptográfico operacional. |
| Séries I1–11 | Estudo → parcial | Cache e composição de séries mensais por adaptador. Referência editorial de dezembro de 2026 com [consulta IBGE](../src/integracoes/referencia.ts) a partir de fevereiro de 2027. Testes de deflação, arredondamento, lacuna, repetição e futuro. Competências ainda futuras não têm homologação real. Taxas financeiras manuais. |
| A/U/X | Protótipo → parcial | `bf2cc83`, [web](../src/web/index.tsx) e [formulário](../src/web/simulador.tsx). Sete perguntas e livre, temas, ajuda, comparação associada, quatro vistas de evolução, tabela, conta, preços, compartilhamento e metadados estáticos. Formulário e login em módulos separados. O estudo continua independente. |
| X9 e C9 | Exemplos → implementada em cenários testados | [Extrato](../src/web/relatorio.ts) do resultado selecionado, por mês ou ano civil. Movimento bruto assinado, juros, ajuste e saldo. Soma dos 480 meses conferida por ano. Alteração de um lançamento rejeitada. Chrome baixou seis folhas mensais em duas colunas e duas anuais A4 de 595,28 × 841,89 pontos no cenário sintético. Impressão física não ensaiada. |
| M1–6 | Pendente → dependente | [Configuração experimental](../capacitor.config.ts) para o mesmo `dist/web`. Identidade provisória. Sem SDK Android no local convencional ou variáveis de SDK, Java localizado na versão 8. Sem build nativo, assinatura, loja, comparação Cordova, emulador ou aparelho físico. |

## Reprodução

Node 22.21.0, npm 10.9.4, Chrome 159.0.8154.110, ambiente Windows. [Configuração](../config/produto.json) versionada. `compartilhar` controla a ação pública e `gratuito` controla a franquia. Desligar a franquia sem emissor ativo impede novos cálculos. A lista `provas` deve continuar vazia até homologação. Não instalar credenciais privadas. O provedor de conta requer app Web e domínio de autenticação registrados segundo a [documentação Firebase](https://firebase.google.com/docs/auth/web/google-signin).

```sh
npm ci --ignore-scripts
npm run build
npm run typecheck
npm run agent:typecheck
npm run lint
npm test
npm run test:ui
npm audit
npm run agent:security
npm run check
npm run agent:rcf
node docs/prototipos/livra/validar-seo.cjs
node docs/prototipos/livra/validar-social.cjs
node docs/prototipos/livra/validacao.cjs
```

O ambiente já continha dependências. Foi usado npm install com versões explícitas e sem scripts de terceiros. Instalação limpa por ci ainda não reproduzida. O teste Rust requer rustc com alvo wasm32-unknown-unknown. Nesta máquina usou a ferramenta portátil existente 1.90.0. O teste UI usa Chrome instalado, porta local 4185 e dados sintéticos. Artefatos em `tmp/campanha`, inclusive `anual.pdf`, `mensal.pdf`, capturas e build de teste isolado, nunca em `dist/web`.

- Na base, lint, check e agent:rcf passavam. O teste e build chamavam ferramentas da governança sem módulo ou manifesto aplicável ao produto. O typecheck da governança exigia config/tsconfig.json. Mantidos os comandos agent:* e adicionadas entradas do cliente, incluindo verificação TS estrita e auditoria da distribuição. A raiz segue consumidora da governança.
- Após a implementação, 42 testes passaram. Build do cliente, typecheck direto e oficial, lint, check e RCF passaram. O lint da governança cobre dois scripts e check verifica o consumidor, sem certificar a aplicação. npm audit passou com zero avisos após substituir o pacote agregado Firebase por App e Auth e atualizar Sharp e Vitest. agent:security continua degradado por nomes de scripts históricos nas linhas 10 de auditoria e 14–15 de poder-de-compra. Não foi desabilitado.
- Chrome em 320, 390, 768 e 1366 px, 820 px de altura. Verificados abertura clara, reabertura escura, edição, seleção de objetivo, menus de divulgação, 18 combinações de mídia, verificação sem emissor, bloqueio de login e largura. Na sessão isolada em 390 px, comparação, rendimento, retirada, quatro gráficos, dois downloads e logout. A versão distribuível não contém a conta de teste. Abertura sem solicitar motor, PDF, SDK ou redes. A imagem do hero passou de 123.328 bytes WebP para 16.049 AVIF com fallback. O gráfico e o PDF preservam a mesma série. A revisão visual conferiu hero, rótulos do formulário, tabela anual e duas colunas mensais. Falta validação assistiva e de impressão real.
- Regressão do estudo separada do cliente. 124 telas, 2.728 combinações, 471 vínculos e zero rotas órfãs no ensaio. SEO de sete páginas e compartilhamento com cancelamentos e falhas simulados. Essa contagem não mede a cobertura da aplicação nova.
- O worker mede 16.511 bytes gzip e 14.511 bytes Brotli localmente. Gzip excede o teto A11 de 15 KB. Não há medição de entrega ou p95 de produção, 2G, React comparativo ou decisão definitiva de motor.
- `30ae1c9` atualiza o mapa RCF. O finalizador oficial avalia todas as pendências em conjunto. Ao receber bf2cc83 recusou RCF_COMMIT_SEM_ARTEFATO_CAUSAL porque o commit web não altera todos os artefatos. Mantidos 110 marcadores sem assinatura global. Os commits e testes acima registram o progresso real.

## Ordem proposta na primeira entrega, antes da retomada

1. Fechar C/N com equivalência independente de toda a matriz, inversão de inflação e idades, sazonalidade, oráculo amplo, casos extremos, migração v1 e horizonte atuarial aprovado. Confirmar política de correção para preços observados e todas as modalidades. A interface atual expõe taxa constante e horizonte manual.
2. Homologar conta, consentimento, armazenamento privado, expurgo, restauração offline e acessibilidade. Completar correspondência de rotas, histórico de cenários, importação e exportação, índices, termos e direitos dos ativos. O protótipo permanece como referência.
3. Validar fontes e licenças, calendário, cache PTAX, domínio comercial, autoridade de prova e registros assinados fora deste repositório. Não ativar incentivos ou assinatura por meio de exemplos.
4. Medir o artefato web e as alternativas de motor e hospedeiro nos dispositivos previstos, conferir segurança, sincronizar obrigações efetivamente atendidas e submeter ao aceite humano antes de qualquer publicação.


## Balanço da integração

O GitHub privado confirmou os envios a dev em 482e21f e 5fcfe93. O inventário paginado repetido antes do envio continuou vazio. O segundo envio inclui o commit de planejamento 3006cc5 da FT-011 autorizado pelo DEV. A revisão do RCF da outra sessão em edição ficou de fora. O contrato da campanha é o [RCF de 482e21f](https://github.com/livra-me/core/blob/482e21f/RCF.md). A distribuição web local para teste é dist/web. Publicação nesta frente significa enviar ao Git privado, sem implantação em domínio, release ou loja.

### Evidência por requisito

| Requisito | O que mudou | Como conferir |
|---|---|---|
| C1–4 e C7–11 | a8a25f8 e 482e21f. Inversões da inflação e demais taxas, prazo e idades ligadas, mês inicial, sazonalidade, desconto opcional sobre ganhos positivos, opção de informar retorno líquido e séries por mês. O fluxo de saque preserva a base da acumulação. | [Equivalência](../tests/equivalencia.test.ts) e [matriz](../tests/matriz.test.ts). 26 inversões em três relações. Conferência independente por aritmética inteira em 81 combinações de sinais, 30 movimentos de acumulação e 30 de retirada por combinação. Soma descontada a 90 dígitos para 780 meses. |
| C2b e I8 | O cálculo condicional recebe tábua e parâmetros justificados. O aplicativo oferece duração manual ou idade final. | Meses até o aniversário seguinte, grupo aberto, horizonte de 100 anos, extensão e prazo máximo. Os vetores são sintéticos. Sem política atuarial aprovada, o cliente não escolhe uma duração estatística. |
| N10–11 e A11 | 482e21f e 6c8b00e. Busca pelo limite monetário com confirmação dos vizinhos. Com prazo vinculado, renda sem aumento real e data final fixa, adiar o primeiro saque substitui uma saída por uma entrada não negativa e mantém os demais fluxos. Esse caso admite busca binária. Os demais preservam a varredura quando necessário. | No vetor de 1.440 posições, resposta de 720 meses com no máximo 13 avaliações. O mês anterior não financia o plano. Outro vetor expõe a falta de R$ 0,12 no último saque. Decimal.js Light 2.5.1 com 72 dígitos no worker. Decimal.js completo permanece nas verificações independentes e na comparação anterior. Worker passou de 18.391 para 11.109 bytes gzip com conversão anual local ao worker. O [build](../scripts/distribuicao.mjs) rejeita acima de 15.000. |
| I1–7 e I9 | 3a25f5f e 482e21f. Séries públicas mensais, equivalente geométrica, média aritmética, tendência de dois anos e escolha manual. Comparações por retorno ou inflação. | [Adaptador](../src/integracoes/mercado.ts), [testes](../tests/mercado.test.ts), [painel](../src/web/serie.tsx). No Chrome, clicar em Consultar IPCA ou Selic, escolher novembro de 2026 e 60 meses, consultar cada indicador. As duas fontes retornaram HTTP 200 com JSON. |
| U1–5 e X1–8 | Mapa com sete atalhos e livre, exemplos antes do login, duas unidades de tempo, hipóteses anuais ou mensais, seleção de alvo ou omissão, revisão e histórico da sessão. Ajuda acessível por botão e foco, Escape, erro de formato associado ao campo e controles de preferências. | [Navegação](../tests/navegacao.mjs) no Chrome em 320, 390, 610, 768, 880, 1.024, 1.366 e 1.440 px, com rotação e ampliação da fonte raiz. 16 cálculos completos nas duas formas de escolha com autenticação isolada de teste. Cliques reais no cliente, sem enviar conta ou valores financeiros a terceiros. |
| A3 e A10, D3 | Guardar até dez resultados na aba, reabrir sem novo débito, exportar premissas sem UID, importar como rascunho, apagar ao sair. Sessão restaurada pode usar a franquia local. | [Intercâmbio](../src/web/arquivo.ts). Chrome verificou a ida e volta de prazo e reforço, ausência do identificador da conta e mudança sintética de conectividade. O SDK do Google e a restauração após reinício real continuam dependentes de homologação. |
| C4b, C9 e X9 | Revisão da compra com preço observado e saldo disponível na mesma data. O saldo previsto não confirma uma compra. [Fechamento](../src/core/ts/fechamento.ts) comum à tela e ao PDF. | R$ 6.600 observados contra R$ 6.300 disponíveis e insuficiência de R$ 300. PDF da meta com uma página anual. Aposentadoria de 480 meses com duas anuais ou seis mensais. Todas A4 com paginação conferida por pypdf, capas e extrato renderizados por Poppler. Capital inicial zero, depósitos de R$ 259.049,88, saques de R$ 1.088.864,64, juros de R$ 829.825,50, ajuste de −R$ 0,09 e saldo de R$ 10,65. |

### Fontes e limites da consulta

A consulta usa GET HTTPS com janela fechada em São Paulo, até 120 meses desde 1995, corpo limitado a 128 KiB por fonte, dez segundos por chamada, sem credenciais ou redirecionamento. BCB SGS em percentuais mensais convertidos a frações, índice nacional IBGE para conferir o IPCA, cache v2 até 30 dias em IndexedDB ou memória. O caminho de últimos valores recusou 61 observações. Usar datas explícitas. A diferença admissível decorre de meio centésimo em cada número-índice publicado, propagado pelo fator do mês. Na indisponibilidade, editar a hipótese ou escolher outra janela explicitamente.

- O [SGS 433](https://api.bcb.gov.br/dados/serie/bcdata.sgs.433/dados?formato=json&dataInicial=01/12/2021&dataFinal=30/11/2026) foi confrontado com 61 números-índices do [IPCA Brasil, SIDRA 1737](https://sidra.ibge.gov.br/tabela/1737). A taxa mensal equivalente observada na execução foi de 0,403098%. A série aceita as casas decimais finais zeradas do IBGE.
- A [Selic mensal SGS 4390](https://dadosabertos.bcb.gov.br/dataset/4390-taxa-de-juros---selic-acumulada-no-mes) resultou em 1,012241% ao mês na mesma janela. As duas estatísticas descrevem o passado, sem prometer rendimentos ou preços específicos.
- O [SGS 195](https://dadosabertos.bcb.gov.br/dataset/195-depositos-de-poupanca-a-partir-de-04052012---rentabilidade-no-periodo) exige cuidado com a data de aniversário. A resposta HTTP do CDI 4391 não basta para confirmar todos os metadados. Poupança, CDI e ações continuam manuais. Revisão de direitos e validação em outros navegadores pendentes.

### Verificação e pendências

Os comandos de reprodução acima permanecem válidos. 81 testes em nove arquivos, incluindo o experimento Rust/WASM. O build roda o TypeScript do produto. O verificador da governança declarou zero fontes e o lint cobriu dois scripts. npm audit sem achados, agent:security em modo degradado nos dois documentos históricos já identificados. A inspeção de padrões de credenciais em 120 objetos novos até 482e21f não encontrou correspondências. Ela não comprova rotação das credenciais já removidas do histórico publicado.

O validador do estudo percorreu 124 telas, 2.728 combinações, 471 vínculos e 37 ações. A validação de compartilhamento cobriu seis redes e 18 escolhas com falhas simuladas. O cliente usa apenas recursos efetivamente disponíveis. Não incorpora os estados fictícios do estudo. A conferência das 112 entradas do RCF passou antes da edição simultânea da FT-011. O mapa preservou identificadores, textos, estados e vínculos anteriores, com artefatos adicionais em 43 entradas. A validação do diretório em edição apontou primeiro o documento do gestor em produção e depois uma nova sentença de D3 ainda sem mapeamento na FT-011. A comparação dos objetos Git de 482e21f e 5fcfe93 confirmou textos idênticos nos 11 módulos e no RCF de entrada, os 112 identificadores com seus hashes e estados preservados e a existência dos novos artefatos. A validação oficial exige a raiz vinculada. Não houve finalização global dos marcadores.

1. Validar a compatibilidade de C.run por operação e a reversão do consumidor antes de substituir o legado. Medir Rust/WASM com o perfil integral e comparar desempenho em dispositivos reais. O experimento anterior não está habilitado como alternativa automática.
2. Conferir as 124 rotas e estados do estudo contra o cliente, incluindo consentimento, persistência privada entre sessões, recuperação de falhas, teclado virtual, zoom efetivo, leitores de tela, impressão e edição de planos observados. A ampliação de fonte testada não cobre todos esses casos.
3. Homologar tábua, calendário PTAX, integrações externas, direitos dos ativos e CORS por plataforma. A configuração Firebase permanece vazia por decisão do DEV. Sem login real não há cálculo pessoal. Assinatura e comprovação social seguem bloqueadas. Não há cadastro, pagamento, crédito por clique nem bônus educativo.
4. Concluir a medição de rede 2G, p95, comparação de hospedeiros, testes móveis e homologação humana. A entrega é parcial perante G1, G2 e N11. Não houve autorização para substituir produção ou enviar arquivos em edição da FT-011.
