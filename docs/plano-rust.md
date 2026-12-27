<!-- Livra.me CORE · JeanCarloEM.com · https://github.com/livra-me/core · MPL-2.0 · FT-024/025 -->
# Plano de homologação do CORE em Rust

**Aguardando aprovação do DEV.** A [#7](https://github.com/livra-me/core/issues/7) continua aberta pela equivalência incompleta. A [#8](https://github.com/livra-me/core/issues/8) torna essa equivalência condição para publicar. Esta revisão cobre a norma e o plano. A implementação, os testes executáveis novos, a alteração de permissões e a publicação ainda não começaram.

A decisão solicitada é aprovar o [contrato de cálculo](../_RCF/nucleo.md), a [matriz e o bloqueio de release](../_RCF/arquitetura.md), a fronteira de consumo W2–3 e as seis etapas abaixo. A FT-024 responde pelo RCF do CORE e a FT-026 pelo da interface. Após aprovação, a FT-025 executará o trabalho do CORE e a FT-027 cuidará do consumidor. A aprovação do plano não homologa gabaritos ainda inexistentes nem autoriza publicar.

## Ponto de partida

A [v0.1.22](https://github.com/livra-me/core/releases/tag/v0.1.22) mantém JS decimal 2.2 e resolução v2 em TS. O [Rust](../src/core/rust/src/lib.rs) compartilha apenas `fase`. O [adaptador](../src/core/ts/wasm.ts) ainda resolve em TS. O [teste nativo](../tests/nativos.py) verifica formatos e executa só essa função no hospedeiro. O [encerramento anterior](https://github.com/livra-me/core/issues/7#issuecomment-8108268042) registrou execução em quatro ambientes. **Nenhum destino tem prova da suíte integral.** Os dados antigos servem para comparar e reproduzir a lacuna.

A separação e o histórico de entrega continuam válidos. Preservar o [inventário de responsabilidades](separacao.md), capacidades, pendências, repositórios e governança próprios, MPL-2.0, direitos de terceiros, distribuição da UI em www.livra.me e CDN do CORE. N10 passa a exigir cálculo dentro de cada motor. A16 deixa de reservar a API integral ao JS. N6 e N9 orientam a seleção web. Uma medição desfavorável ao WASM jamais reduz o conjunto distribuído.

## Matriz de aceitação

Cada linha de domínio se desdobra em **operação × perfil × caso × destino**. D significa Rust direto, cada um dos 13 binários de A17, WASM isolado, WASM via Worker e referência TS. O cliente de teste só traduz a representação. Funções de carregamento específicas da plataforma têm testes adicionais. Nenhuma transformação de domínio pode ficar a cargo do teste.

| Regras | Operações e superfícies | Destinos e prova exigida | Responsável |
| --- | --- | --- | --- |
| G1–2, C1–2a, C7, C11 | `campos`, `independentes`, `validar`, `ler`, `faixa`, `prazo`, `taxa`, `duracao` | D · campos ativos, vínculos, omissões, data, unidades, limites, versões, precedência e erros | FT-025 |
| C3–4b, C8–10, N7, N11 | `fase`, `mensal`, `evoluir`, `longevidade`, `fechar` | D · conferir início, cada mês, fechamento, poder de compra, impostos, reforços, pausas, retornos, preços e tábua | FT-025 |
| C2–7, C11, N1–2 | `resolver` v2 e `projetar` 2.2 | D · patrimônio, retirada, renda, cada variável independente, idade e inflação aplicáveis, direto/inverso, vizinhos, resíduos, diagnósticos e cancelamento | FT-025 |
| N3, N13 | `argumentos`, `fases`, `executarCompatibilidade` e mapeamento de `fv`, `pm`, `na`, `pa`, `xai`, `nmx`, `nmflex` | D · preservar ordem, opcionais, tripla, erros, posições e sinais. Adaptar o executor legado sem exigir cálculo externo no Rust | FT-025 |
| N10, N12–15 | ABI C, callback de `fase`, `criarWasm`, `iniciarMotor`, ESM e declarações | Cada ponte · antigo binário, cabeçalho, módulos e consumidor TS. Provar chamada completa sem ida ao JS por mês | FT-025 |
| A8, A15–20, O1 | Empacotamento, qualificação, publicação, CDN e reversão | Cada ZIP final, manifesto, tag, anexos, histórico, MIME, CORS, integridade e controles negativos | FT-025 |
| N5–6, N9–11, W1–3 | Worker, comparação, cache, planos e relatórios | Navegadores A9 · versão antiga e candidata, erros, offline, latência, preservação dos planos e retorno | FT-027 com FT-025 |

### Riscos e decisões antes de avançar

| Risco | Controle e ponto de parada |
| --- | --- |
| Bloqueio de uma release urgente enquanto a matriz estiver incompleta | Manter o pin estável. Nenhuma exceção automática para PATCH. Priorizar os ambientes mais difíceis na etapa 2 |
| Dependência circular entre publicação do CORE e homologação da UI | Testar os bytes candidatos em instalação isolada antes da release. Na produção consumir exclusivamente os mesmos bytes pelo CDN após autorização |
| Perda de precisão, memória insuficiente em 32 bits ou crescimento do WASM | Medir antes de adotar dependências. Rejeitar o candidato se o contrato ou o orçamento não forem atendidos |
| Ferramenta de rastreabilidade com pendências de várias FTs | Verificar a seleção causal antes de sincronizar. O comando oficial de finalização percorre todas as pendências. Se não houver seleção segura, manter pendência e tratar a lacuna na governança antes da sincronização |
| Suporte adicional, custo de CI ou alteração de acesso | Obter decisão prévia antes de contratar recursos, elevar permissões ou alterar a matriz. Sem comprovação do destino, suspender a entrega |


## 1. Congelar o contrato e o gabarito

**Entrada** · aprovação do plano. **Entrega** · inventário assinado por versão e suíte aprovada antes de implementar as operações.

1. Extrair nomes, símbolos, tipos, perfis, consumidores e formatos dos pacotes antigos e das fontes. Cruzar [contratos públicos](../src/core/ts/livra.ts), [API v2](../src/core/ts/motor.ts), [ABI](../src/core/rust/livra.h) e C1–11. Toda diferença entre promessa, exportação e comportamento vira linha verificável. Registrar a regra prevalente e a decisão de compatibilidade.
2. Preparar casos portáveis com os campos de N14. Distinguir ausente, nulo, vazio e zero. Usar decimais canônicos, meses inteiros e unidades explícitas. Validar os valores por derivação manual ou oráculo independente de pelo menos 34 dígitos. O [oráculo atual](../tests/oraculo.ts) só cobre uma fase. Ampliar a prova independente para inversões, séries e erros sem chamar o motor sob teste.
3. Conferir C4a, C5a e C6. Centavos e meses idênticos, taxa com erro absoluto máximo de 10⁻¹², empate para o par e classificação idêntica. Verificar decisão sem arredondamento de tela. Reproduzir e explicar as diferenças históricas de `pm` e `pa` entre Node 22.21 e 24.24 antes de congelar o legado. Nenhuma atualização automática de snapshots.
4. Submeter o gabarito e a justificativa de cada divergência à revisão independente. Congelar IDs, versão e SHA-256 após aceite. Qualquer alteração exige nova revisão e reexecução de todos os destinos.

### Amostra proposta para revisão

Dados em reais, meses e taxas fracionárias. Nos casos simples, perfil 2.2, patrimônio, base futura, contribuição fixa mensal no fim do mês, sem imposto, inflação, juros ou reajuste, salvo indicação. Cada ficha final explicitará o pedido completo, o critério e o resultado por campo. Estes exemplos ainda não constituem o gabarito aprovado.

| ID | Situação | Expectativa a confirmar |
| --- | --- | --- |
| P01 | `mi=0, pm=100, nm=12`, omitir `mf` | R$ 1.200,00, soma de 12 depósitos |
| P02 | Meta de P01, omitir apenas `pm` | R$ 100,00. Para a meta mínima, R$ 99,99 resulta em R$ 1.199,88 |
| P03 | P01 com `pm=0` informado | Saldo zero. Não inferir aporte |
| P04 | P01 com 13 meses e aporte reajustado anualmente em 10% | Mês 12 com R$ 1.200,00 e mês 13 com R$ 1.310,00 |
| P05 | Retirada de R$ 100 por 12 meses a partir de R$ 1.200 | Saldo zero sem déficit. Com R$ 1.199,99 iniciais, falta R$ 0,01 no mês 12 |
| P06 | Exemplo da #8, meta de R$ 1.000 de hoje, 12 meses, inflação 0,5% e juros 1% ao mês, primeiro aporte viável | Recalcular por soma geométrica e testar os dois vizinhos. Referência observada de R$ 83,72 e saldo de R$ 1.061,78 |
| E01 | P01 omitindo também `pm` | Indeterminado, `faltam-dados`, sem valor inventado |
| E02 | P01 sem versão, com versão desconhecida ou sem relação, um caso por vez | Inválido, `contrato`, sem série |
| E03 | P01 com taxa malformada ou prazo negativo, fracionário ou 1.441 | Rejeição do campo correspondente antes de alocar série |
| E04 | Solicitar meta incompatível, prazo não único, identidade ou interromper a resolução | Separar nenhuma solução, múltiplas, indeterminado e cancelado. Testar também orçamento esgotado como inconclusivo |

Expandir por C6 e N15, inclusive 0–1.440, fronteiras de ano e de fase, inflação negativa, saques reais, séries variáveis, tributação, idades, longevidade e limites numéricos. Exigir o conjunto exato de IDs, independentemente de linguagem ou ambiente. Propriedades, fuzzing e carga são provas adicionais.

## 2. Bloquear entregas incompletas antes da migração

**Entrada** · inventário e suíte congelados. **Entrega** · ensaio de publicação que rejeita o pacote antigo, sem qualquer efeito remoto.

1. Mapear [scripts e metadados](../package.json), [compilação](../scripts/motor.mjs), [pacotes](../scripts/pacotes.py), [Actions](../.github/workflows/release.yml), gatilho, retomada manual, credenciais e caminho de Pages. Integrar o verificador ao ciclo oficial e aos pontos de extensão disponíveis. Não criar publicador paralelo nem alterar a governança recebida.
2. Definir um candidato por revisão e hashes imutáveis. Montar uma vez em área de teste. Entregar os mesmos ZIPs aos ambientes. Comparar a lista de IDs esperada, as operações e os destinos com os relatórios recebidos. Validar origem, versão, hash e resultado de cada um antes de liberar a fase com escrita. Invalidar aprovações se os bytes mudarem.
3. Exigir a mesma autorização para gatilho, execução manual e retomada. Restringir a criação de tags e a escrita de releases e Pages à rota verificada. Auditar permissões e desvios administrativos. Se um token ou uma rota direta permitir contornar a conferência, registrar a lacuna e bloquear a homologação até configurar os controles com autorização do mantenedor. Uma regra no workflow isoladamente não cobre uma publicação manual pelo CLI.
4. Ensaiar sem escrita externa a v0.1.22, alvo removido, ABI incompleta, ZIP trocado após teste, suíte alterada, relatório antigo, ID duplicado, pulado ou ausente, falha de CI, substituição silenciosa por TS e interrupção em cada etapa. Verificar ausência de tag, upload, alteração de `latest` e CDN. Simular também aprovação completa e retomada idempotente. Reservar os ambientes da etapa 5 antes de avançar.

## 3. Implementar o domínio uma só vez em Rust

**Entrada** · bloqueio demonstrado e gabarito aprovado para cada família. **Entrega** · testes unitários em Rust e prova diferencial por família.

1. Começar por representação, esquema, calendário, validação e política numérica. Avaliar aritmética decimal ou multiprecisão compatível com 32/64 bits e WASM. O caminho atual usa `rustc` 1.90, `no_std` nativo, ligação direta e `panic=abort`. Provar viabilidade para alocação, tratamento de falhas, licença, dependências e compilação cruzada antes de fixar a biblioteca ou mudar de ferramenta. Não assumir que `f64` atende C4a.
2. Construir evolução mensal, fatores de preços, eventos e fechamento compartilhados. Separar avaliação sem série da emissão opcional. Cobrir transição de fases, tributação, déficits, longevidade e poder de compra por data.
3. Resolver cada alvo, classificar soluções e provar a resposta publicável com vizinhos e resíduo. Aplicar N7–8. Manter limites reproduzíveis de [configuração](../config/produto.json), hoje 1.440 meses, 1.500 avaliações e 2.200.000 passos. Não fabricar sucesso quando faltar prova. Executar cancelamento cooperativo em buscas e séries.
4. Rodar os casos válidos, inválidos e omitidos, testes de propriedades, fuzzing e regressões a cada família. Comparar com o oráculo e com a referência TS separadamente. Diferença financeira exige diagnóstico e nova prova antes de prosseguir.

## 4. Entregar ABI, WASM e retrocompatibilidade

**Entrada** · domínio validado. **Entrega** · artefatos candidatos com exemplos de integração e provas de compatibilidade.

- Preservar `fase` e seu observador opcional. Planejar uma operação adicional versionada sobre buffers de pedido e resposta, tamanho explícito e erros estruturados, com cabeçalho para C/C++. Especificar codificação, limites, propriedade, descarte e cancelamento antes de estabilizar a ABI. Validar alinhamento e comprimentos sem induzir comportamento indefinido. Não depender de callbacks financeiros no cliente.
- Ligar WASM ao mesmo domínio. Usar uma chamada lógica por resolução. Reservar o callback mensal legado à chamada explícita de `fase`. Provar que a execução integral funciona sem solver JS, inclusive no perfil decimal. Controlar cópias e liberar memória após erro e cancelamento. Testar interrupção durante a execução efetiva do Worker.
- Manter módulos e tipos antigos. Executar clientes nativos binários da versão anterior, clientes recompilados com o novo cabeçalho, ESM e consumidores TS. Validar ordem, precisão, séries, diagnósticos, reentrada, concorrência e ausência de duplicação de efeitos em contingência. Documentar diferenças inevitáveis e obter decisão antes de romper qualquer contrato.

## 5. Executar e comparar os artefatos finais

**Entrada** · candidato imutável e ambientes disponíveis. **Entrega** · manifesto de evidências por alvo, caso e operação, mais decisão da FT-027 sobre o motor ativo.

| Destinos de A17 | Ambiente a providenciar | Prova mínima |
| --- | --- | --- |
| Windows x86, x64 e ARM64 | Processos x86 e x64 no Windows compatível e host Windows ARM64 | Carregar a DLL da arquitetura, testar importação, callback e ABI completa |
| Linux x86, x64, ARMv7 e ARM64 | Sistemas GNU correspondentes, máquina virtual ou emulação de sistema documentada | Executar o cliente ELF de cada ABI, incluindo hard-float e os pisos de kernel e libc |
| macOS x64 e ARM64 | Hosts Intel e Apple Silicon com sistema compatível | Executar ambos os clientes Mach-O com a respectiva dylib |
| Android x86, x64, ARMv7 e ARM64 | Emulador ou dispositivo com cada ABI e nível de API declarado | Carregar a biblioteca pelo ambiente Android, registrar ABI real do processo e executar o cliente sem JS |
| WASM e ESM | Runtime isolado e Worker de navegador, com TS como execução separada | Conferir imports, provar ausência de cálculo delegado, verificar carregamento, cancelamento e falhas |

Os mínimos de A17 são **propostas de suporte a homologar**, sem garantia prévia. As bases de comparação são a [matriz Rust](https://doc.rust-lang.org/rustc/platform-support.html), [MSVC](https://doc.rust-lang.org/rustc/platform-support/windows-msvc.html), [Darwin](https://doc.rust-lang.org/rustc/platform-support/apple-darwin.html), [Android](https://doc.rust-lang.org/rustc/platform-support/android.html) e as [ABIs do NDK](https://developer.android.com/ndk/guides/abis). O piso macOS 11 acompanha o linker atual. API 21 é uma meta de projeto a verificar com o NDK fixado. Testar a versão mínima declarada e um ambiente corrente por ABI quando disponível. Falta de ambiente fica pendente. Sem extrapolar quatro hospedeiros para treze destinos.

Medir memória, vazamentos, concorrência, falhas de alocação, tempo, tamanho e cópias nos alvos. Registrar revisão, perfil, toolchain, flags, hardware e emulação. Comparar otimizações com o mesmo corpus e testar os arquivos distribuídos após minificação e empacotamento. Publicar os dados brutos reproduzíveis sem dados pessoais.

Na aplicação, comparar o pin vigente e o candidato em ambiente isolado. Seguir N5–6, N9 e A9/A11. Medir a jornada em 30 execuções frias e 30 quentes por combinação, separada dos lotes de 30 inicializações frias e 100 amostras quentes após 10 aquecimentos. No Android de entrada, metas/limites de p95 em ms para direta 1/5, inversa algébrica 2/10, numérica 10/50, série 5/20 e simulação 20/100. Memória auxiliar 1/4 MB. Comparar em 2G e sem limitação. Só ativar WASM em geral com ganho reproduzível de pelo menos 10% no p95 quente das perguntas pesadas, acima da incerteza e sem regressão material. Se o benefício ocorrer apenas em lotes, restringir a eles. Preservar TS se faltar evidência, sem retirar o WASM da release.

## 6. Homologar, migrar e reverter

**Entrada** · provas completas e revisão dos controles. **Entrega** · decisão documentada de liberar ou bloquear.

1. Confirmar 100% dos IDs em todos os destinos, hashes, relatórios e ausência de falha aberta. Reexecutar a matriz após correções. Atualizar guia, README e exemplos conforme o que foi demonstrado. Associar cada requisito ao commit material, sem atribuir a um único commit pendências de outras frentes.
2. Somente após autorização de publicação, distribuir os mesmos pacotes verificados. Conferir a correspondência remota antes de promover `latest` e o CDN. Servir apenas artefatos web versionados em cdn.livra.me, com MIME, CORS e integridade verificados. Em falha, interromper a promoção, preservar a versão anterior e retomar somente após reconciliar os hashes. Não regravar o histórico.
3. Na FT-027, validar a versão publicada e só então atualizar o pin, o Worker e o cache de forma coerente. Comparar simulações, relatórios, navegação, acessibilidade, autenticação, cache offline, reabertura e redirecionamento do domínio. Simular indisponibilidade e bytes adulterados. Reverter por novo commit ao último pin e pacote íntegros, preservando dados locais. Sem publicação do cliente enquanto a prova falhar.
4. Antes de encerrar #7 e #8, anexar às duas a matriz executada, gabarito aprovado, resultados, limitações, retrocompatibilidade, decisão de adoção web e ensaio de reversão. Conferir separadamente os critérios de cada issue. Um pacote íntegro com funções ausentes continua reprovado.
