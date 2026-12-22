<!-- Livra.me · JeanCarloEM.com · https://github.com/livra-me/core · Proprietário · FT-005 FT-010 FT-014 -->
# Verificação da entrega de 22/12/2026

A revisão privada 643323e gerou a [distribuição f8414b4](https://github.com/livra-me/livra-me.github.io/commit/f8414b407feec1e5bc2db3978cead4c20c219611) pelo comando `npm run publish -- --enviar`. O [workflow de Pages](https://github.com/livra-me/livra-me.github.io/actions/runs/51173701660) concluiu com sucesso. O hook conferiu a árvore de 44 arquivos e repetiu em [livra.me](https://livra.me/) a simulação anônima de 12 aportes de R$ 100 a taxa e inflação zero. O saldo de R$ 1.200,00 permaneceu igual após usar os dois links de participação e abrir as leituras.

A Home, o [índice](https://livra.me/leituras/), o [artigo](https://livra.me/artigos/poder-de-compra/), o [guia](https://livra.me/ajuda/primeira-meta/), o sitemap e os indicadores responderam HTTP 200 via HTTPS e coincidiram byte a byte com a árvore publicada. A conciliação do hook preservou os indicadores mais recentes na hospedagem. O ZIP local contém a versão de desenvolvimento. Para reverter, republicar a revisão validada pelo mesmo comando. O domínio usa proxy. O Pages indicou `https_enforced=false` e certificado ausente na API. O endereço HTTP respondeu 200 e a página redireciona por script. A imposição de HTTPS na borda permanece sem comprovação.

## A9 no desktop com o perfil público

Reproduzir com `npm run build` e `node tests/jornada.mjs 30 5`. O [ensaio](../tests/jornada.mjs) gera `tmp/campanha/jornada-30.json`. A [série registrada](../benchmarks/jornada-20261222.json) agrega as listas idênticas de recursos em um dicionário com índices iniciados em zero. O SHA-256 da Home em a509a14 coincide com a entrega de 643323e. Chrome 159.0.8154.113, Windows 10.0.26100 x64, Xeon E5-2699 v3. Janela de 390 × 844, movimento reduzido e cinco contextos em paralelo. Pares com novo contexto na primeira visita e nova página no mesmo contexto na segunda. Perfis alternados com e sem limitação desde a navegação. O perfil 2G usa 6.250 B/s de descida, 2.500 B/s de subida e 800 ms de latência.

As 120 simulações com a seleção padrão e os dados locais, R$ 100 por mês durante 12 meses, devolveram R$ 1.250,37. Nenhuma requisição externa, envio de premissas, mídia inicial ou corpo repetido apareceu no registro. O navegador revalidou o ícone. A segunda visita dispensou a transferência dos indicadores. A tabela mostra mediana e p95 pelo posto superior, sem cortar extremos. Tempos em milissegundos.

| Rede e visita | Primeira pintura | Formulário | Resultado | Interação | Envio até resposta | Técnico | Tarefas | Heap JS em MB |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Livre, fria | 212 / 1696 | 429 / 1875 | 704 / 2090 | 151 / 231 | 69 / 149 | 535 / 1938 | 557 / 583 | 5,33 / 5,44 |
| Livre, quente | 204 / 244 | 403 / 510 | 676 / 986 | 145 / 455 | 67 / 187 | 488 / 586 | 535 / 571 | 5,29 / 5,40 |
| 2G, fria | 6128 / 6164 | 18051 / 18114 | 22323 / 22375 | 124 / 136 | 4088 / 4212 | 22198 / 22257 | 686 / 745 | 4,58 / 4,61 |
| 2G, quente | 2328 / 2372 | 5111 / 5249 | 6293 / 6515 | 125 / 307 | 1067 / 1142 | 6175 / 6256 | 618 / 718 | 4,24 / 5,42 |

O tempo técnico exclui a interação automatizada. A primeira pintura é FCP, a disponibilidade do formulário exige a rentabilidade habilitada e o resultado corresponde à alteração do DOM. Tarefas mede a duração acumulada no processo da página. Heap registra o máximo observado em pontos de controle. Esses dois valores não representam a CPU e o pico de memória de todos os processos.

| Visita em ambos os perfis | Pedidos | HTML | Scripts | Imagens | CSS | Fetch | Outros | Bytes totais |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Fria | 14 | 5878 | 60330 | 19787 | 9179 | 4548 | 10278 | 110000 |
| Quente | 13 | 127 | 1195 | 254 | 358 | 0 | 254 | 2188 |

Mediana e p95 coincidiram para volumes e contagens até o resultado. A abertura isolada em gzip somou 5.597 bytes de HTML, 6.233 de CSS e 14.632 de JS, mais 109 bytes sobre a base de 26.353 (+0,41%). O Worker sob demanda mede 11.564 bytes gzip. O teste local usa o servidor de prévia, com processamento compartilhado e cache próprio. Faltam a comparação temporal pareada com a versão anterior, condições de energia controladas e os aparelhos ARM64 de entrada Android e iOS para homologar A9.

## N4 e N5 no domínio comum v2

O [ensaio de perguntas completas](../benchmarks/motores.ts) usa o mesmo conjunto fixo nas duas linguagens, sem sorteio. Rodar `npm run build:wasm` e depois `$env:LIVRA_BENCHMARK='1'; node node_modules/vitest/vitest.mjs run benchmarks/motores.ts` no PowerShell. A saída `dist/core/perguntas.json` contém as [amostras, parâmetros e hashes desta execução](../benchmarks/perguntas-20261222.json). Node 22.21.0, Vitest 5.1.2, compilação por [motor.mjs](../scripts/motor.mjs). No mesmo desktop, 14 perguntas × 2 implementações × 2 lotes, com 10 aquecimentos seguidos de 100 amostras por combinação e ordem alternada dos motores. Os valores abaixo são p95 em ms. Os contadores por pergunta foram calculados fora da cronometragem.

| Pergunta | Avaliações | Meses percorridos | Travessias do WASM | TS | WASM | TS × 100 | WASM × 100 |
|---|---:|---:|---:|---:|---:|---:|---:|
| Taxa | 57 | 114 | 114 | 0,086 | 0,107 | 2,280 | 2,280 |
| Prazo até 1.440 meses | 1.442 | 1.037.532 | 2.884 | 11,086 | 6,535 | 1.156,831 | 645,673 |
| Saldo em 840 meses | 3 | 2.520 | 6 | 0,059 | 0,047 | 4,610 | 2,810 |
| Duas fases, série de 1.320 meses | 3 | 3.960 | 1.326 | 0,202 | 0,235 | 21,942 | 25,095 |
| Duas fases, série de 1.440 meses | 3 | 4.320 | 1.446 | 0,192 | 0,231 | 23,364 | 23,333 |

A busca de prazo avaliou 1.441 posições e reconferiu o mês 12. O resultado de cada cenário coincidiu nas implementações, inclusive séries, cancelamento prévio, entrada inválida, caso múltiplo e ausência de solução. Para juros quase nulos a referência independente soma pagamentos com aritmética decimal. Para as séries sem juros, depósitos e retiradas de mesmo valor e duração deixam saldo final zero.

O menor p95 do WASM na busca extensa não se repetiu nas séries individuais. A interface experimental atravessa a ponte por fase e por linha emitida. A coleta coincidiu em parte com tarefas de validação da distribuição. São observações locais a quente. A decisão de produção depende de equivalência 2.2, matriz histórica T6, ponte por resolução, ensaios frios, repetições com incerteza e dispositivos de A9. O motor decimal do cliente continua ativo.

## Preservação da entrega

- O teste de abertura local em [publico.mjs](../tests/publico.mjs) observa o Chrome antes da simulação. A [verificação A11](../tests/abertura.mjs) soma 29.089 bytes de imagens a 26.462 de HTML, CSS e JS. São 55.551 bytes em seis requisições, sem cabeçalhos. A comparação mantém o código de 993df8d como base e inclui as mesmas imagens no total de referência de 55.442 bytes. Investigar aumentos acumulados acima de 5%. O teste recusa mais de 10% ou a violação dos tetos individuais. O teste negativo simula acréscimo abaixo dos 60 KB totais, mas acima de 10% no código.
- `node tests/publico.mjs --pacote` inicia o Chrome sem rede, sem servidor, sem cache prévio e com interceptação apenas dos arquivos de `dist/web` sob origem local. Confirmou o Worker, o cálculo de R$ 1.200,00, os links de participação, a leitura em outra aba, a mudança de tema e o retorno à Home. O teste não cobre a ponte nativa. A comparação de hospedeiros e a instalação de APK e AAB dependem de JDK, Gradle, SDK, assinatura e identidade homologados, emulador e aparelho físico. O identificador de desenvolvimento continua reservado ao estudo.
- `npm run check` validou o consumidor. O lint oficial cobre zero scripts nesta árvore. A verificação de tipos e o build exercitam TS, e o teste público exerce a saída do build. O RCF validou 11 módulos e 143 vínculos. A assinatura causal em lote continua limitada pelas pendências anteriores de FT-005. A verificação de segurança manteve o aviso em [auditoria](auditoria.md#L10) e [poder de compra](poder-de-compra.md#L14) por referências ao script principal do cliente legado. A auditoria de dependências apontou cinco alertas altos preexistentes na cadeia de plist do Capacitor. A distribuição aberta passa pela lista positiva, verificação de credenciais e exclusão do SDK de autenticação.
- A aprovação humana, leitores de tela, dispositivos físicos, dados atuariais, sessão de conta real, emissor de direitos, homologação comercial e lojas dependem de evidência própria. A [matriz de equivalência](equivalencia.md) e o [protocolo dos indicadores](transferencia-indices.md) separam esses limites das alterações públicas. A entrega mantém a conta opcional desativada e a mesma fonte de indicadores.
