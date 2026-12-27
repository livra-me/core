<!-- Livra.me · JeanCarloEM.com · https://github.com/livra-me/core · MPL-2.0 · FT-025 -->
# Prova funcional do candidato Rust

## Revalidação de 27/12/2026 · d36e0db

**Homologação parcial, sem release.** A [execução 52158169358](https://github.com/livra-me/core/actions/runs/52158169358) aprovou 23 de 23 trabalhos na [revisão d36e0db](https://github.com/livra-me/core/commit/d36e0dbd3d83a643ac962a6bdb815321e06a7da1). Ela acrescenta à fonte f81bf79 os mesmos 14 ZIPs de 696ce84. A tabela abaixo continua descrevendo a medição anterior. Os resultados desta rodada estão nos relatórios próprios.

- A [comparação](https://github.com/livra-me/core/actions/runs/52158169358/job/161286662628) e a revalidação local conferiram 25 relatórios, com 1.607 casos v5 e 82 auxiliares em cada um. Os 21 ensaios nativos incluem ainda sete regressões cada. A comparação direta com a execução 52080998509 encontrou igualdade dos casos completos, inclusive séries, motores e contadores, auxiliares, legados, assinaturas e hashes de pacote. Tempos, memória e revisões são medições distintas. A conferência por frações agora verifica 20 campos mensais de nove séries financeiras. Os gabaritos não mudaram.
- [Pressão de memória](https://github.com/livra-me/core/actions/runs/52158169358/job/161284600141). O [cliente C](../tests/pressao.py) recebeu oito vezes 1 MiB, calculou 1.440 aportes de R$ 100 sem juros, devolveu séries idênticas de 1.441 posições, fechou em R$ 144.000 e respondeu 360 à chamada curta. No Linux x64 o limite virtual foi 64 MiB e o pico informado pelo processo foi 42.799.104 bytes. A recusa da reserva inicial, a recuperação, 40 mil ciclos e 480 mil reentradas passaram. Memcheck e Helgrind reportaram zero erros. No Windows x64 e x86 a mesma série passou sem impor limite, com picos de 11.804.672 e 11.362.304 bytes. Falta comprovar a recuperação de esgotamento posterior à reserva durante análise ou cálculo.
- Controles locais. Passaram 12 testes da barreira A18–19. O verificador recusou o pacote antigo v0.1.22 sem tentar publicar. O tipo da evidência, aceite vinculado, revisão independente e resultado da CI nos 17 canais são obrigatórios. Os controles estruturais não autenticam um parecer. Manteve-se a versão v0.1.22 com 16 anexos. Os 17 arquivos públicos da CDN coincidiram com a cópia preservada, com CORS aberto.
- Node 22.21.0 e 24.24.0 passaram nos 48 testes, inclusive os dois modos de potência no Node 24. Passaram os 17 estudos, tipos, autonomia e distribuição. Em [ensaio local](../benchmarks/candidato.mjs) com 100 amostras quentes por cenário e motor, o p95 de `vinculado-1440` foi 35,949 ms em TS e 9,999 ms em WASM. Em `direto` foi 0,323 e 0,404 ms, respectivamente. A diferença nesse caso desfavorece o WASM. Manter TS ativo até a prova pareada A9/N5 em dispositivos e jornadas.
- Evidência local fora da distribuição. O arquivo `dist/evidencias-52158169358.zip` contém o índice de hashes, os 25 relatórios de `dist/matriz-52158169358` e o ensaio local de f81bf79. SHA-256 `be30b548a2b5721a4f8093c26852428287f345e5a25da533d7667dbbce48d509`. Revalidar com `python -B tests/matriz.py dist/matriz-52158169358 d36e0dbd3d83a643ac962a6bdb815321e06a7da1` e os 14 ZIPs correspondentes em `dist/core`. O arquivo não autoriza publicação.

As [pendências para #7 e #8](#pendências-para-7-e-8) seguem abertas. As decisões humanas estão consolidadas no [mestre da FT-025](../.ia.rules/state/contexts/FT-025/mestre.md).

## Histórico do candidato 696ce84 · v5, A1 e A2

**Homologação parcial. Publicação bloqueada.** A [execução 52080998509](https://github.com/livra-me/core/actions/runs/52080998509) aprovou 23 de 23 jobs. A [revisão de teste](https://github.com/livra-me/core/commit/696ce84af8d2710001d1649c679fc0de707ccd77) acrescenta somente os 14 ZIPs à [fonte cc70836](https://github.com/livra-me/core/commit/cc70836). A [comparação](https://github.com/livra-me/core/actions/runs/52080998509/job/161039445367) revalidou 25 relatórios com 1.607 casos e 82 auxiliares cada. Há 21 execuções nativas, contando repetições nos pisos de biblioteca, cada uma com sete regressões adicionais. O Rust direto usa o código da revisão. Os picos e tempos são do processo de teste, incluem o hospedeiro e podem incluir emulação, instalação e transporte. Traço indica ausência de medição. As linhas não constituem um comparativo de desempenho entre plataformas.

| Canal | Casos v5 | SHA-256 do ZIP | Pico em bytes | Tempo em s |
| --- | ---: | --- | ---: | ---: |
| ts | 1607 | `2f4d9f7c7b0b92c0330f83d98ab0560631462ee952ff917c2438325583703d84` | — | — |
| arm32-android | 1607 | `9553e70d2b66bbb16b88fce89c72070fb311c49c4bfaa9efc9a38ac9266e351b` | 136777728 | 32,118 |
| arm32-android-21 | 1607 | `9553e70d2b66bbb16b88fce89c72070fb311c49c4bfaa9efc9a38ac9266e351b` | 16293888 | 22,834 |
| arm32-linux | 1607 | `23efdfd8c0e40e63bbf150d9f8daf60b9fe59f0b1d39d446c4a0fe8d462cd85f` | 28598272 | 4,960 |
| arm32-linux-217 | 1607 | `23efdfd8c0e40e63bbf150d9f8daf60b9fe59f0b1d39d446c4a0fe8d462cd85f` | 53460992 | 6,660 |
| arm64-android | 1607 | `70d0e33d466baa7f875c248dc1a1a0ecb4ae0ed6f6f2eb354d08e8cc8dca8513` | 146055168 | 29,478 |
| arm64-android-21 | 1607 | `70d0e33d466baa7f875c248dc1a1a0ecb4ae0ed6f6f2eb354d08e8cc8dca8513` | 16158720 | 10,300 |
| arm64-linux | 1607 | `e2a768f7e197b8c21f42e6d9a42748cb2a51db32722bc5e7a39c5f58e462695c` | 25903104 | 0,437 |
| arm64-linux-217 | 1607 | `e2a768f7e197b8c21f42e6d9a42748cb2a51db32722bc5e7a39c5f58e462695c` | 53460992 | 3,962 |
| arm64-macos | 1607 | `f89ea79b92ecca39a1cce1cb1d5ecdfb869499220d76592b836268e8cdb07fff` | 3178496 | 0,348 |
| arm64-windows | 1607 | `a880d467cebaa6d2b3dd566181ebaad8a8ee0e3013a347ee12593cfbb9c2f840` | 5783552 | 0,344 |
| rust | 1607 | fonte Rust | — | — |
| wasm | 1607 | `2f4d9f7c7b0b92c0330f83d98ab0560631462ee952ff917c2438325583703d84` | — | — |
| worker | 1607 | `2f4d9f7c7b0b92c0330f83d98ab0560631462ee952ff917c2438325583703d84` | — | — |
| x64-android | 1607 | `680d7f795005d040e4bd33babf5a6e4316814844b4d6eccd65712740147c783f` | 129708032 | 22,855 |
| x64-android-21 | 1607 | `680d7f795005d040e4bd33babf5a6e4316814844b4d6eccd65712740147c783f` | 1708032 | 5,642 |
| x64-linux | 1607 | `f41e816ba33cba348c9966c9ee657ba91d6a195ccdfe51b276b705ef41f631fd` | 27443200 | 0,452 |
| x64-linux-217 | 1607 | `f41e816ba33cba348c9966c9ee657ba91d6a195ccdfe51b276b705ef41f631fd` | 36945920 | 0,453 |
| x64-macos | 1607 | `723d4dce61f20ea010ec61d64fb496ca861720ab6ba15bb66f2319905df4eae9` | 1925120 | 0,651 |
| x64-windows | 1607 | `da4f8106a044cf28a6a23e0dc9f687bc987bd5eab792ddec125ef2b82a80ca69` | 4816896 | 0,594 |
| x86-android | 1607 | `bb6d22560c06a0c1eab036c454636fe2889eff425e0276ea3e96b1a24138ad11` | 125997056 | 15,479 |
| x86-android-21 | 1607 | `bb6d22560c06a0c1eab036c454636fe2889eff425e0276ea3e96b1a24138ad11` | 1536000 | 7,975 |
| x86-linux | 1607 | `dec675d4316c7bb19b2455d64b0d891811f16baa6316f3105712ea3f97b32e00` | 29261824 | 0,919 |
| x86-linux-217 | 1607 | `dec675d4316c7bb19b2455d64b0d891811f16baa6316f3105712ea3f97b32e00` | 53460992 | 6,299 |
| x86-windows | 1607 | `643cdbdbd524aceffa5ea5fc2444e6f6c692b9c14e9cf5f67420d2cc151195c2` | 5836800 | 0,719 |

### O que foi verificado

- O [caderno](../tests/gabarito.md) e a [conferência por frações](../tests/conferencia.py) usam expectativas manuais, separadas dos snapshots históricos. A v5 tem 1.441 prazos de depósitos constantes entre os 1.607 casos. SHA-256 da v5 `6f02608ddc7bd79bca28de62adbccd325a6125da4ed244ed5b1669654bdb5705`. SHA-256 conjunto das fichas A1 e A2 `3a299f999edcf3577b4317fb23fa6d899052ff3d4ef2bc312234e348ff5c0679`. O comparador exige igualdade nas respostas públicas, exceto identificação de motor e contadores de custo. A concordância não valida por si só campos sem conta independente.
- O Linux ARMv7 anterior falhava ao carregar com glibc 2.17. Separar as tabelas de relocação por uma seção de exceções era incompatível com esse carregador. O linker agora agrupa as tabelas e o verificador inspeciona o ELF. O [ensaio de glibc](https://github.com/livra-me/core/actions/runs/52080998509/job/161037467559) carregou os mesmos ZIPs com a libc 2.17 em quatro arquiteturas. O Android 21 usou emuladores x86 e x64 e o carregador e a Bionic das imagens oficiais ARMv7 e ARM64 em QEMU de espaço de usuário. Android 30 usou APK, com tradução nas ABIs ARM. Os sufixos `-217` e `-21` indicam esses ensaios adicionais.
- Em `xai` a recusa prematura de prazo foi reproduzida antes da correção. A2 verifica quatro casos do refinamento de parcela de 1% da v1, inclusive o limite de 500 e o desempate. Mantido o erro original de `na` no legado. A duração em 2.2 usa a operação própria. A prova de troca e retorno com cliente C sintético da v0.1.22 cobre as 13 ABIs.
- O [teste web](https://github.com/livra-me/core/actions/runs/52080998509/job/161037467499) passou no Chrome 158.0.8127.88 com Workers TS puro e WASM, cada um com 1.607 casos e 82 auxiliares. O módulo isolado não delegou o cálculo ao hospedeiro. A memória linear ficou em 6.160.384 bytes após aquecimento e 16 lotes. O relatório `worker` é o do WASM integrado. A interface local passou nos 102 testes e nos seis ensaios de integração, inclusive adulteração, ausência do módulo e reversão ao pin 0.1.22.
- No [ensaio Linux x64](https://github.com/livra-me/core/actions/runs/52080998509/job/161037467181), o filho que antes encerrava com SIGABRT recusou um pedido de 1 MiB com ponteiro nulo sob limite de espaço virtual e voltou a calcular 360 após a restauração do limite. O pai também calculou 360. A prova cobre a reserva inicial. Ainda há risco de aborto por esgotamento posterior dentro do parser ou do cálculo. A carga de 40 mil ciclos sob 64 MiB teve 480 mil reentradas. Memcheck registrou 10.096 alocações e liberações, sem erro. Helgrind passou com inicialização prévia. O [ThreadSanitizer](https://github.com/livra-me/core/actions/runs/52080998509/job/161037467595) verificou a primeira chamada concorrente em oito threads no Rust instrumentado com a biblioteca padrão, separadamente da biblioteca nativa de produção.
- Os artefatos de CI têm retenção de sete dias. A cópia local fica em `dist/matriz-52080998509`. Os 25 relatórios foram revalidados no Windows contra os 14 ZIPs. O arquivo de evidências `dist/evidencias-52080998509.zip` reúne os relatórios e a lista de hashes, sem bibliotecas ou autorização de publicação. Para [reproduzir](candidato.md), use os scripts e bytes da própria revisão. As matrizes anteriores têm outros conjuntos de canais. A [rodada intermediária](https://github.com/livra-me/core/actions/runs/52079565479) comprovou a correção dos testes de tempo de 32 bits e de instrumentação, antes da A2 e da nova reserva.

### Pendências para #7 e #8

1. Obter revisão independente das contas e da abrangência, inclusive saques, correções e variantes históricas, e formalizar a aprovação N14. A validação técnica já executada não comprova aprovação prévia. Repetir a qualificação após o aceite e toda mudança relevante. Complementar a prova sintética com consumidores antigos disponíveis.
2. Executar nos mínimos Windows 10 e macOS 11, nos kernels Linux 3.2 e 4.1 conforme A17 e no ambiente Android ARM completo. Completar A9 e N5 em equipamentos representativos, inclusive Android de entrada e Safari no iOS, com redes livre e 2G, jornadas e lotes frios e quentes. Qualificar a falha de memória além da reserva inicial. Manter TS como escolha vigente.
3. O responsável pelo repositório precisa decidir as restrições administrativas de `dev`, tags e publicação, inclusive exceções. Provar o bloqueio de todas as rotas e a recuperação completa, reunir manifesto e evidências A18 e anexar a decisão às duas issues antes do encerramento. Nenhum efeito de publicação nesta campanha.

## Histórico do candidato 4871e1a · gabarito v5

**Homologação parcial. Publicação bloqueada.** A [execução 52059840534](https://github.com/livra-me/core/actions/runs/52059840534) passou em **19 de 19 jobs** com os mesmos 14 ZIPs da [revisão 4871e1a](https://github.com/livra-me/core/commit/4871e1afe219d2e1239aac616edbb6870e9a04ee). Fonte de referência [87b12f3](https://github.com/livra-me/core/commit/87b12f3). A [conferência cruzada](https://github.com/livra-me/core/actions/runs/52059840534/job/160970817722) leu **18 relatórios com 1.607 IDs cada**. Os hashes abaixo são dos pacotes, com repetição quando o mesmo arquivo serve a dois ensaios. O teste Rust direto usa o código-fonte da revisão. Tempo e pico referem-se ao processo de teste nativo, incluindo o hospedeiro. No Android o tempo inclui a instalação e a comunicação. Os traços indicam medições ausentes nesta matriz.

| Canal | Casos | SHA-256 do ZIP | Pico em bytes | Tempo em s |
| --- | ---: | --- | ---: | ---: |
| ts | 1607 | `5627186085f47d45f5e6eba8c7c686188094f457e21476f2b1a59c3ca573fd3d` | — | — |
| arm32-android | 1607 | `8cafc6282be1d900f85047aac91dc7714f7c4f30c115badec1a7956b1ccc9806` | 133140480 | 36,786 |
| arm32-linux | 1607 | `f685f09464b3448c668bfe858e583eb756fc489f0ee33856f1db40f541c296d7` | 28196864 | 5,067 |
| arm64-android | 1607 | `1d76e66dba27a079752509ecd6731060d801fa3a7a607871b94d48142a9bfdc6` | 145989632 | 45,084 |
| arm64-linux | 1607 | `2afa9147d03634de12fd977a8f4e93d20720b2253c63b8852afa4721005a1c5d` | 25837568 | 0,318 |
| arm64-macos | 1607 | `26cd8417fa555c73917d9be9f43b6aab03d36ec0634cad9b8c5744f5f13b0c98` | 3112960 | 0,454 |
| arm64-windows | 1607 | `90d7840c0bcb79a62e58c60a27d3a5d2d03fbb528be621fc0324ec8c8012d5e3` | 5713920 | 0,453 |
| rust | 1607 | fonte Rust | — | — |
| wasm | 1607 | `5627186085f47d45f5e6eba8c7c686188094f457e21476f2b1a59c3ca573fd3d` | — | — |
| x64-android | 1607 | `25ae51ceea45deac3dab511fdad0f821464fb388160aed80525823f45b31917f` | 133672960 | 20,437 |
| x64-android-21 | 1607 | `25ae51ceea45deac3dab511fdad0f821464fb388160aed80525823f45b31917f` | 1671168 | 10,863 |
| x64-linux | 1607 | `773b5102371d0f03fd6b95181de2e015ba083229f9b455b3fb59b8e36ad5b797` | 27541504 | 0,303 |
| x64-macos | 1607 | `2a835f9578f2fb3b5bbcd647644ba5b80a5453d6db5d6ea1261988bf1363384f` | 2125824 | 1,536 |
| x64-windows | 1607 | `bdd0cd89675ef9452c3ff4da38cb2ffa3a5783ed37b9bdb18b701fb4cb0d4c87` | 4800512 | 0,578 |
| x86-android | 1607 | `e1e067a43ec0b4e5fe5bb1a242e991bb9a0aa105543ccd4d3bc1adb78a3c38a2` | 121757696 | 27,083 |
| x86-android-21 | 1607 | `e1e067a43ec0b4e5fe5bb1a242e991bb9a0aa105543ccd4d3bc1adb78a3c38a2` | 1499136 | 5,337 |
| x86-linux | 1607 | `358496426ac917d4de7b8f1a29b854640164dae3b55e0e5be1af44ebd5d0ac3d` | 28577792 | 0,940 |
| x86-windows | 1607 | `880cce11f787f7f8483bc0d1dedfadc9570cbc717d2dcaf20d14f5c9b8ceaca7` | 5881856 | 0,984 |

### Evidências e limites

- A [memória manual](../tests/gabarito.md) registra as 88 adições e as duas classificações de erro revistas na v5. O SHA-256 da suíte é `6f02608ddc7bd79bca28de62adbccd325a6125da4ed244ed5b1669654bdb5705`. A prova compara os campos definidos no gabarito e exige igualdade dos demais campos JSON entre implementações, exceto identificação e dois contadores de custo. São evidências distintas. A identidade entre implementações não comprova por si só o acerto dos campos sem cálculo manual. Dos 1.607 casos, 1.441 são prazos para depósitos constantes. O gabarito requer revisão independente.
- A ficha anual detectou ganho real indevido de −10⁻⁷⁴ no quinto mês. A identidade mensal corrigiu o problema em Rust e TS sem tolerância nova. Os dois modos de potência do Node 24 passaram nos 48 testes, com os snapshots originais. Para a versão 0.1.22, os 15 arquivos do pin e o WASM e módulos JS do ZIP coincidiram com o CDN, incluindo CORS e tipos de conteúdo de JS e WASM. Quatro caminhos não publicados responderam 404.
- A matriz executou a ABI nas 13 arquiteturas, sete regressões históricas por biblioteca e o cliente C sintético compilado uma vez contra a 0.1.22 por destino. Android API 30 usou APK em emulador com tradução para ARM. As duas provas adicionais em API 21 usaram cliente PIE no emulador x86 e x64. Linux ARMv7 usou QEMU. O Chrome local executou os Workers de TS puro e TS + WASM, com a mesma coleção do WASM isolado. A interface passou em 102 testes e nos seis cenários de integração e retorno. O pin permanece em 0.1.22.
- Em [Linux x64](https://github.com/livra-me/core/actions/runs/52059840534/job/160970123683), 40 mil ciclos em quatro threads sob limite virtual de 64 MiB, 480 mil reentradas e uma entrada de 4 MiB. O Memcheck registrou 10.095 alocações, 10.095 liberações e zero bytes em uso ao sair. Na [primeira prova](https://github.com/livra-me/core/actions/runs/52059279954/job/160968287505) o runner falhou em criar uma thread. A reserva de pilha passou a ser explícita, 2 MiB por thread. Na [segunda](https://github.com/livra-me/core/actions/runs/52059636631/job/160969449321), o Helgrind apontou acessos aos dois ponteiros atômicos de seleção de função de `memchr` 2.8.4, em `memrchr_raw` e `count_raw`. A prova final do Helgrind inicializou esses caminhos em uma thread antes da concorrência e reportou zero erros, sem supressões adicionais. Não extrapolar para a primeira inicialização concorrente. Memcheck e a carga limitada preservaram essa condição.
- O [ensaio exploratório](../benchmarks/candidato.mjs) em Node 24 no Windows x64 mediu p95 quente de 42,455 ms em TS e 11,129 ms em WASM no prazo vinculado de 1.440 meses. Na evolução direta foram 0,330 e 0,412 ms. Cem amostras após dez aquecimentos. Isso não determina a escolha web em aparelhos Android. O artefato WASM ocupa 575.430 bytes gzip.
- Os relatórios brutos baixados ficam em `dist/matriz-52059840534`, fora do Git. Os artefatos do CI foram configurados para sete dias. A [reprodução](candidato.md) exige os bytes desta revisão. Não há tag de produto, liberação administrativa ou autorização para promover o candidato.

### Pendências identificadas naquela revisão

1. Revisão independente de todas as expectativas e cobertura de campos auxiliares e do legado fora das sete regressões, incluindo refinamento de prazo. Ainda faltam consumidores históricos reais para complementar a prova sintética.
2. Executar nos pisos Windows 10, macOS 11, Linux glibc 2.17 com kernels mínimos e Android API 21 ARMv7 e ARM64. Completar os ensaios físicos exigidos em A9 e N5, inclusive rede, memória, energia quando aplicável, dispersão e jornadas frias. A carga com limite não prova recuperação de uma falha real de alocação.
3. A auditoria de leitura no GitHub encontrou `dev` sem proteção, nenhuma regra de repositório listada e permissão padrão de leitura nos workflows. O verificador local e o fluxo de release rejeitam o contrato antigo. Restringir rotas administrativas e provar a recuperação completa requerem controles adicionais do mantenedor. Preservar o pin e manter [#7](https://github.com/livra-me/core/issues/7) e [#8](https://github.com/livra-me/core/issues/8) abertas até o aceite. Nenhuma publicação nesta etapa.

## Histórico do candidato 566b359

**Publicação bloqueada.** A [revisão 566b359](https://github.com/livra-me/core/commit/566b359921c1a3e863523ff0d1da910f36774954) acrescenta somente os 14 ZIPs à fonte [2172453](https://github.com/livra-me/core/commit/21724535a66572e8479f70d4e0f1828a00e11f3c). A [execução 52055781836](https://github.com/livra-me/core/actions/runs/52055781836) terminou com **15 de 15 jobs aprovados**. A primeira tentativa aprovou 14 jobs. O GitHub cancelou o de macOS ARM64 por falta de runner, antes de qualquer etapa. Na [segunda tentativa](https://github.com/livra-me/core/actions/runs/52055781836/job/160962353376) só esse job rodou, com os mesmos bytes. Os 14 SHA-256 locais coincidiram com os logs das duas tentativas. Cada um dos 13 clientes nativos conferiu 1.519 casos e sete regressões. A [execução 52054681399](https://github.com/livra-me/core/actions/runs/52054681399) pertence ao candidato anterior, antes da correção da busca de taxas.

### O que mudou

- O [caderno manual](../tests/gabarito.md) demonstra a fronteira de oito inversões de imposto, inflação e reajuste de saques. Ao inverter o sentido da busca, o Rust tratava o zero negativo como menor que a raiz. O resultado principal coincidia, mas havia um vizinho indevido. A busca agora preserva a igualdade. As verificações também distinguem juros de movimentos mesmo quando o saldo fecha.
- O [consumidor C](../tests/cliente_anterior.c) foi compilado contra o cabeçalho e a biblioteca de v0.1.22. Em cada destino a mesma compilação conferiu quatro exemplos com e sem observador antes da troca, com a candidata e após retornar à anterior. Android usa uma ponte única e três processos do mesmo APK. O ensaio sintético cobre a API antiga de `fase`. Ainda faltam executáveis históricos de consumidores reais.
- A suíte v3 preserva a assinatura `c984baaf88589bd39a8c7a1659b96b42b6c178670777946049b5daff52b70309`. Dos 1.519 casos, 1.441 verificam os prazos de 0 a 1.440 com aportes constantes. As sete regressões de migração são comparações históricas separadas do gabarito. No Node 24 padrão, `pm` e `pa` continuam divergentes nos snapshots da referência, conforme o [guia](candidato.md).
- Em Windows local, seis testes diretos em Rust passaram e o cliente x64 interrompeu uma busca já iniciada. O WASM isolado em Node e os Workers TS puro e TS + WASM no Chrome foram comparados nos 1.519 pedidos. A interface passou em 102 testes e nos cenários de Worker com versão vigente, TS, WASM, adulteração, indisponibilidade do WASM e reversão. A aplicação mantém o pin 0.1.22.

### Verificações locais complementares

A revisão local `e8666e2` acrescenta testes, documentação e um controle de promoção sem alterar os pacotes. O [comparador](../tests/paridade.mjs) conferiu os campos públicos dos 1.519 pedidos em TS, WASM e seis clientes nativos, Windows x86 e x64 e Linux x86, x64, ARMv7 e ARM64. No Linux local foi usado WSL com QEMU para os três alvos diferentes de x64. Foram excluídos da igualdade apenas `motor`, `passos` e `avaliacoes`. O verificador de promoção passa a exigir a mesma comparação entre todos os destinos. As sete provas do verificador passaram e a versão 0.1.22 foi recusada no cabeçalho Android ARM32.

O [teste de autonomia](../tests/autonomia.mjs) encerrou um Worker após o primeiro resultado de um lote de cem buscas e uma nova instância calculou novamente 720 meses. No WASM isolado a memória linear ficou em 1.900.544 bytes após a suíte. Após aquecimento com entradas inválidas de 4 MiB, ficou em 6.160.384 bytes por 16 lotes de erros, cancelamentos e pedidos válidos. A observação cobre o reaproveitamento de páginas nesse ensaio. Faltam medições de memória total, detectores de vazamentos, pressão e esgotamento do alocador.

### Alcance da aprovação

A homologação integral depende ainda da revisão independente e ampliação do gabarito, da cobertura do legado, dos pisos de SO e das medições A9/N5 em aparelhos representativos, dos testes de memória, dos controles administrativos e da reversão completa. A matriz usa QEMU para Linux ARMv7 e emulador Android API 30 com tradução em ARM. As [issues 7](https://github.com/livra-me/core/issues/7) e [8](https://github.com/livra-me/core/issues/8) continuam abertas. Sem autorização de release.

### Pacotes deste candidato

| Arquivo | SHA-256 |
| --- | --- |
| livra-arm32-android.zip | `9adcee136ec81191f3e2986ea37e8d1627469b3f52e4d13962c914280060a10c` |
| livra-arm32-linux.zip | `67475dc04dd90f5b28475b04601c73a04b00c8639fab5e4d35f7c1e93a2d43af` |
| livra-arm64-android.zip | `03ca2bfbfa7b70a6421e9304f48b5fe4fa0b2e77ddcf8315c25e79c85504ecb5` |
| livra-arm64-linux.zip | `201fc51fc59ec6155edb96a41fc29b2e5cddd49ad620c944b4393d26f2366ba6` |
| livra-arm64-macos.zip | `658b25c5eab7a7c1bb39f85e985d6a266dc6c083de3f33befe4e48bd273f5e60` |
| livra-arm64-windows.zip | `1dfb1799f5a226a76d62d33e666f86f75fb1d1de95bcc2cf36c7e8140e51143b` |
| livra-wasm32-browser.zip | `3d796469ec1d68d423b60b041129c1fee14c4ab3b9a30d39e88e6b98fc8bb294` |
| livra-x64-android.zip | `508639abf06033783bef986826c49893857006e4cbd2cfaadd71fa0552cfd83b` |
| livra-x64-linux.zip | `f9363429db555d01f896a11009c33aee7a8154458c4cf02b0932a612f97dc383` |
| livra-x64-macos.zip | `f1392a074867fe770894eaa9463e59b501ef96d9ae137fab00295cda76b6fddd` |
| livra-x64-windows.zip | `1d799c60b327cac16b0b36ec469dcfe1e7cc5c8c205019106b8e282e12bbf697` |
| livra-x86-android.zip | `b204218b196ede78f61fdda2d59591c348b0dadb5d28d77f42c9e8d7356dd03b` |
| livra-x86-linux.zip | `bbca29497d48946dd08e0d20b0fd809e1fcf6c9dcc6edfb672869f636677c660` |
| livra-x86-windows.zip | `acffe84f8f6c0a1578ce0712951ff637af1229c3582b689a48e5f37a7852a317` |

## Histórico da revisão 9e72f30

**Publicação bloqueada.** A [execução 52048742966](https://github.com/livra-me/core/actions/runs/52048742966) da [revisão 9e72f30](https://github.com/livra-me/core/commit/9e72f30105a9caa025da2be3a7956b14cc376d74) passou em 15 de 15 jobs. A fonte correspondente é aaa73a9. A diferença da branch de homologação consiste nos 14 ZIPs. O log registrou os mesmos 14 SHA-256 conferidos localmente.

- Rust direto em Linux no CI e Windows local. Seis testes, incluindo a suíte, o contrato de migração, os limites, a ABI, 4.096 buffers inválidos com semente 1947 e o isolamento entre threads. O cliente Windows x64 também interrompeu uma busca após o início.
- Windows x86, x64 e ARM64, macOS Intel e Apple Silicon, Linux x86, x64, ARMv7 e ARM64, Android x86, x64, ARMv7 e ARM64. Cada cliente C carregou a biblioteca do próprio ZIP, exercitou o callback antigo e comparou 1.519 casos e sete regressões históricas. Linux ARMv7 usou QEMU. Android usou emulador API 30 com ABI específica e tradução para ARM.
- Web em Node, WASM isolado e Workers locais no Chrome. TS puro e Rust passaram nos 1.519 casos. O teste do WASM isolado rejeita invocação do callback de fase durante a resolução. A suíte da interface passou em 102 de 102 testes com o adaptador WASM. Houve ensaio do Worker com o pin anterior, o candidato, adulteração, indisponibilidade e retorno ao pin.
- O [caderno](../tests/gabarito.md) registra as derivações. A assinatura da v3 é `c984baaf88589bd39a8c7a1659b96b42b6c178670777946049b5daff52b70309`. Dos 1.519 casos, 1.441 exercitam a identidade de depósitos por prazo. Os snapshots antigos são provas de compatibilidade separadas.

### Evidência de desempenho exploratória em 9e72f30

O [ensaio local](../benchmarks/candidato.mjs) alterna as implementações e confere cada resposta fora do relógio. São dez aquecimentos e cem amostras quentes por cenário em Node 24.24.0, Windows x64. No prazo vinculado de 1.440 meses, o p95 foi de 91,742 ms em TS e 23,641 ms em WASM. Na evolução direta de doze meses, foi de 0,842 ms e 1,054 ms respectivamente. O WASM tem 575.065 bytes gzip. O teste local não mede rede ou o aparelho Android de referência. Manter o pin e a seleção atual de TS.

### Limites da conclusão em 9e72f30

Faltam revisão independente integral do gabarito, cobertura de todos os campos e famílias do legado, provas com binários consumidores anteriores, pisos de SO, A9/N5 em aparelhos representativos, memória sob pressão, detectores, falhas de alocação e reversão completa. O [guia](candidato.md) descreve a divergência da potência no Node 24 padrão e o alcance do perfil histórico. A matriz de testes não produz sozinha o manifesto de promoção. Sem autorização de release ou alteração de controles administrativos.

### Pacotes verificados em 9e72f30

| Arquivo | SHA-256 |
| --- | --- |
| livra-arm32-android.zip | `5b1887f61fb21f7819431b8dad9253aeb46f3512366b7f764075a67e80b21b39` |
| livra-arm32-linux.zip | `0e77b50314b0e1e55f9b4e3ee0ed7a0023a274f444ef1dde1aa2536f73ca79a9` |
| livra-arm64-android.zip | `afa671dc450bd4928e954df9a16e1db4d12ef68c3759e23a940be127826032ee` |
| livra-arm64-linux.zip | `d712f117fc928429da51f4101e963ccd2a94e974fff49834555195ee409b2d33` |
| livra-arm64-macos.zip | `0e707d31fb4a8132d1ae7113234af9f77545d79e80a537bb78c9d3dc695433eb` |
| livra-arm64-windows.zip | `1f95ece3211d7f88f4f91fa349beb0f3401f6e5e2e5c1a6c05e05f381c1d9479` |
| livra-wasm32-browser.zip | `292c0558f0032d69281e0ce3db579f3d409c9cd23dba8b03ca7c2a2f4626184a` |
| livra-x64-android.zip | `bc7d83decbb2430dc6a5779c2908e327ddc4551f19d733f67a83c3490641e9c1` |
| livra-x64-linux.zip | `d8c9e2624bcedb530deb60f0f8151f9594bea9c83d86c99340f096e3c162ebd3` |
| livra-x64-macos.zip | `ad96e85f4dc33c1e9e50274466b307271a95b5f10bc64396c9d18a5864a65d03` |
| livra-x64-windows.zip | `2ee3c4761c4c9d458648dbcf85f5aca1332a629430ee4ec0830423fa4493dec4` |
| livra-x86-android.zip | `da8995c59cd6ebd214013b35e4bddd02d3094a0ad71aa1665411e3550ebcb6a0` |
| livra-x86-linux.zip | `54587eeac09554b1f6a15b9515a07a50c8a70e9bd5044f48a4ce287b541a144e` |
| livra-x86-windows.zip | `57ba7e72038d98eb4b71dee8bf93b52acecc290d25b0c4fbca4e8c78430a240a` |
