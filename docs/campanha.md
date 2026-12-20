<!-- Livra.me · JeanCarloEM.com · github.com/livra-me/core · RCF.md · FT-010/005 -->
# Campanha de implementação de 20/12/2026

O [pedido](../.ia.rules/state/requests/FT-010/adendo-01.md) reativa a implementação. O [plano prévio](../.ia.rules/state/contexts/FT-010/mestre.md) separa a reconciliação normativa FT-010 e a entrega integrada FT-005. UI, worker, dados e acesso compartilham contratos e cenários de teste. Nenhuma equivalência global com o legado foi aprovada.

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

## Ordem de continuidade

1. Fechar C/N com equivalência independente de toda a matriz, inversão de inflação e idades, sazonalidade, oráculo amplo, casos extremos, migração v1 e horizonte atuarial aprovado. Confirmar política de correção para preços observados e todas as modalidades. A interface atual expõe taxa constante e horizonte manual.
2. Homologar conta, consentimento, armazenamento privado, expurgo, restauração offline e acessibilidade. Completar correspondência de rotas, histórico de cenários, importação e exportação, índices, termos e direitos dos ativos. O protótipo permanece como referência.
3. Validar fontes e licenças, calendário, cache PTAX, domínio comercial, autoridade de prova e registros assinados fora deste repositório. Não ativar incentivos ou assinatura por meio de exemplos.
4. Medir o artefato web e as alternativas de motor e hospedeiro nos dispositivos previstos, conferir segurança, sincronizar obrigações efetivamente atendidas e submeter ao aceite humano antes de qualquer publicação.
