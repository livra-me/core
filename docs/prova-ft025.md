<!-- Livra.me · JeanCarloEM.com · https://github.com/livra-me/core · MPL-2.0 · FT-025 -->
# Prova funcional do candidato Rust

## Candidato 566b359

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
