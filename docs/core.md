# Integrar o CORE

Este guia descreve a v0.1.22 publicada. Consulte as [instruções do candidato](candidato.md) para a ABI por pedido e o build independente em TS.

Use `import {projetar, evoluir} from 'https://cdn.livra.me/v0.1.22/livra.js'` em módulo ES2022. Passe o objeto Pedido conforme livra.d.ts. O perfil 2.2 mantém o motor decimal. Para instalar offline, confira o SHA-256 do ZIP na release e extraia todos os arquivos lado a lado. As licenças de decimal.js e decimal.js-light acompanham os módulos.

Para v2, importe iniciarMotor de motor.js e use `const motor = await iniciarMotor()`. A fachada confere tamanho e SHA-256 de motor.wasm e admite falha com execução TS. Os módulos não recebem dados de identificação. Nenhum parâmetro financeiro sai do processo de cálculo.

Se uma borda ainda servir um erro armazenado antes da implantação, repita a consulta com o digest do mesmo arquivo como chave. Por exemplo, use [livra.js da v0.1.22 com SHA-256](https://cdn.livra.me/v0.1.22/livra.js?sha256=51d928c3a8d7a020ea02ddc956d2a277a5d35c7f1aed795ac9a357be02247253). Confira o hash dos bytes recebidos. O parâmetro separa entradas do cache e não comprova integridade sozinho. Para ensaiar a publicação atual, execute `node tests/biblioteca.mjs --online`, com `--pin` para essa repetição.

## Código nativo

Cada ZIP nativo leva livra.h, licença e a biblioteca do destino. No Windows inclui a biblioteca de importação. A função comum é fase(saldo, pagamento, meses, taxa, ajuste, observar). Taxas fracionárias, pagamento negativo para saques, reajuste no mês 13 e a cada 12 meses seguintes. O observador opcional recebe saldo, juros e fluxo em cada mês. Valores monetários double no perfil v2. Use a fachada decimal JS para inversão, validação de pedidos e projeção 2.2. x86 corresponde a AMD86, x64 a AMD64. Consulte a matriz em config/alvos-core.json.

## Reprodução e reversão

Use Node 24, npm ci, Python 3, Chrome e rustc 1.90.0 com rust-lld e rust-std de wasm32-unknown-unknown e dos alvos da matriz. LIVRA_SYSROOT permite apontar para um sysroot com as bibliotecas cruzadas. Execute npm test e npm run build:pacotes. A matriz de CI verifica os arquivos de distribuição e executa a ABI do hospedeiro. A compilação cruzada só verifica formato e símbolos nos demais destinos.

O ciclo npm run release recebe a versão PATCH. A cadeia oficial confere o manifesto, gera a tag e atualiza Pages com os pacotes de navegador do histórico. Para reverter o consumidor, restaure o pin anterior com seus hashes e refaça o build. Não reutilize uma versão.
