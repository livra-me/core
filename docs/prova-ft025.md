<!-- Livra.me · JeanCarloEM.com · https://github.com/livra-me/core · MPL-2.0 · FT-025 -->
# Prova funcional do candidato Rust

**Publicação bloqueada.** A [execução 52048742966](https://github.com/livra-me/core/actions/runs/52048742966) da [revisão 9e72f30](https://github.com/livra-me/core/commit/9e72f30105a9caa025da2be3a7956b14cc376d74) passou em 15 de 15 jobs. A fonte correspondente é aaa73a9. A diferença da branch de homologação consiste nos 14 ZIPs. O log registrou os mesmos 14 SHA-256 conferidos localmente.

- Rust direto em Linux no CI e Windows local. Seis testes, incluindo a suíte, o contrato de migração, os limites, a ABI, 4.096 buffers inválidos com semente 1947 e o isolamento entre threads. O cliente Windows x64 também interrompeu uma busca após o início.
- Windows x86, x64 e ARM64, macOS Intel e Apple Silicon, Linux x86, x64, ARMv7 e ARM64, Android x86, x64, ARMv7 e ARM64. Cada cliente C carregou a biblioteca do próprio ZIP, exercitou o callback antigo e comparou 1.519 casos e sete regressões históricas. Linux ARMv7 usou QEMU. Android usou emulador API 30 com ABI específica e tradução para ARM.
- Web em Node, WASM isolado e Workers locais no Chrome. TS puro e Rust passaram nos 1.519 casos. O teste do WASM isolado rejeita invocação do callback de fase durante a resolução. A suíte da interface passou em 102 de 102 testes com o adaptador WASM. Houve ensaio do Worker com o pin anterior, o candidato, adulteração, indisponibilidade e retorno ao pin.
- O [caderno](../tests/gabarito.md) registra as derivações. A assinatura da v3 é `c984baaf88589bd39a8c7a1659b96b42b6c178670777946049b5daff52b70309`. Dos 1.519 casos, 1.441 exercitam a identidade de depósitos por prazo. Os snapshots antigos são provas de compatibilidade separadas.

## Evidência de desempenho exploratória

O [ensaio local](../benchmarks/candidato.mjs) alterna as implementações e confere cada resposta fora do relógio. São dez aquecimentos e cem amostras quentes por cenário em Node 24.24.0, Windows x64. No prazo vinculado de 1.440 meses, o p95 foi de 91,742 ms em TS e 23,641 ms em WASM. Na evolução direta de doze meses, foi de 0,842 ms e 1,054 ms respectivamente. O WASM tem 575.065 bytes gzip. O teste local não mede rede ou o aparelho Android de referência. Manter o pin e a seleção atual de TS.

## Limites da conclusão

Faltam revisão independente integral do gabarito, cobertura de todos os campos e famílias do legado, provas com binários consumidores anteriores, pisos de SO, A9/N5 em aparelhos representativos, memória sob pressão, detectores, falhas de alocação e reversão completa. O [guia](candidato.md) descreve a divergência da potência no Node 24 padrão e o alcance do perfil histórico. A matriz de testes não produz sozinha o manifesto de promoção. Sem autorização de release ou alteração de controles administrativos.

## Pacotes verificados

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
