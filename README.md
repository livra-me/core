<!-- Livra.me CORE · https://github.com/livra-me/core · JeanCarloEM.com · MPL-2.0 (LICENSE) · RCF.md · Revisão com IA na FT-022 -->
<h1 align="center">
  <img src="docs/livra-core.svg" alt="Livra.me CORE" width="360">
</h1>

<p align="center"><strong>Motor de projeções financeiras que acompanha o poder de compra do primeiro depósito à última retirada.</strong></p>

<p align="center">
  <a href="https://github.com/livra-me/core/releases/tag/v0.1.22"><img src="https://img.shields.io/badge/CORE-v0.1.22-2378b6" alt="CORE v0.1.22"></a>
  <a href="https://github.com/livra-me/core/actions/workflows/release.yml?query=branch%3Adev"><img src="https://github.com/livra-me/core/actions/workflows/release.yml/badge.svg?branch=dev" alt="Release e CDN na branch dev"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/licen%C3%A7a-MPL--2.0-17375f" alt="Licença MPL-2.0"></a>
</p>

<p align="center">
  <a href="#primeira-projeção">Primeira projeção</a> ·
  <a href="docs/core.md">Guia de integração</a> ·
  <a href="https://github.com/livra-me/core/releases">Baixar pacotes</a> ·
  <a href="https://www.livra.me/">Experimentar no simulador</a>
</p>

**Quanto guardar por mês para comprar, daqui a um ano, o que custa R$ 1.000 hoje?** Com inflação de 0,5% ao mês, a mesma compra custaria cerca de R$ 1.061,68. O Livra.me CORE calcula o depósito necessário e mostra como o saldo e seu poder de compra evoluem mês a mês.

Use a biblioteca para incorporar essas projeções a um aplicativo, comparar cenários em um estudo ou conferir um plano por meio do extrato. A [interface Livra.me](https://github.com/livra-me/livra.me) é um exemplo de integração. Ela coleta as premissas e apresenta os resultados calculados pelo CORE.

## O que o CORE calcula

| Pergunta | O que informar | O que calcular |
| --- | --- | --- |
| Quanto preciso guardar? | Capital inicial, preço da meta e prazo | Depósito mensal |
| Quando alcanço a meta? | Capital inicial, depósitos e preço da meta | Prazo de acumulação |
| Quanto vou acumular? | Capital inicial, depósitos e prazo | Patrimônio na data escolhida |
| Quanto posso retirar? | Período de acumulação, depósitos e duração da renda | Valor da primeira retirada |
| Por quanto tempo posso retirar? | Plano de acumulação e renda desejada | Duração da renda |

Em todos os casos, o resultado depende das hipóteses de rendimento, inflação e reajuste. As projeções não garantem rendimento.

## Por que usar

- **Metas em valores de hoje ou futuros.** Informe o poder de compra que quer preservar ou o valor nominal que precisa ter em uma data específica.
- **Cenários mês a mês.** Use taxas constantes ou séries de preços e retornos. Inclua pausas, depósitos extras e reajustes para representar o calendário do plano.
- **Resultados verificáveis.** O perfil decimal 2.2 devolve as premissas, o estado da solução e os pontos avaliados. O extrato opcional separa depósitos, retiradas, juros e efeito da inflação.
- **Cálculo local.** O módulo decimal funciona sem DOM, banco de dados ou serviço de cálculo. Depois de carregar os módulos, é possível executar as projeções offline e em um Web Worker.

## Primeira projeção

Execute o trecho no console de um navegador que permita importar módulos de `cdn.livra.me`. O exemplo usa a distribuição ES2022 da versão 0.1.22.

```js
const { projetar } = await import('https://cdn.livra.me/v0.1.22/livra.js')

const plano = projetar({
  versao: 2,
  perfil: '2.2',
  data: '2026-01',
  relacao: 'patrimonio',
  base: 'hoje',
  aporte: 'fixo',
  criterio: 'primeiro',
  inflacaoMensal: '0.005',
  dados: { mi: '0', mf: '1000', nm: 12, i: '0.01', cm: '0' },
  serie: true
})

if (plano.estado === 'unico') {
  console.log(plano.alvo, plano.valor) // pm 83.72
  console.log(plano.serie.at(-1).fim)  // 106178 centavos
} else {
  console.log(plano.estado, plano.codigo)
}
```

O pedido parte de zero (`mi`), com meta de R$ 1.000 de hoje (`mf`) em 12 meses (`nm`). As taxas são frações. O rendimento mensal (`i`) é de 1% e o reajuste anual do depósito (`cm`) é zero. Ao omitir `pm`, você pede ao CORE que calcule o depósito mensal.

**Resultado esperado** — R$ 83,72 por mês e saldo final de R$ 1.061,78. Troque apenas `inflacaoMensal` por `'0'` e execute novamente. O depósito cai para R$ 78,85. A diferença de R$ 4,87 por mês vem da mudança no preço projetado da meta.

Confira sempre `estado` antes de usar `valor`. Se o resultado for inconclusivo, inválido ou tiver várias soluções, consulte o código e o diagnóstico disponíveis. Os [tipos de entrada e resposta](src/core/ts/projecao.ts) e o [contrato dos campos](src/core/ts/contrato.ts) detalham as opções.

## Escolha a integração

A tabela descreve a **v0.1.22 publicada**. A [implementação candidata](docs/candidato.md) adiciona uma distribuição TS pura e cálculo completo por pedido em Rust para WASM e bibliotecas nativas. A homologação continua aberta.

| Distribuição | Quando usar | Entrada |
| --- | --- | --- |
| JavaScript decimal 2.2 | Simular planos, descobrir um valor desconhecido ou gerar extratos | `livra.js` com `projetar` e `evoluir` |
| JavaScript + WebAssembly v2 | Executar o perfil v2 com retorno à implementação TypeScript se o WASM falhar | `iniciarMotor()` em `motor.js` |
| Biblioteca nativa v2 | Calcular uma fase de depósitos ou saques em uma aplicação com interface C | `fase` em `livra.h` |

Para integrar offline, baixe o ZIP da [release](https://github.com/livra-me/core/releases), confira o SHA-256 e mantenha os arquivos juntos. A [matriz de alvos](config/alvos-core.json) lista as arquiteturas de Windows, Linux, macOS e Android. A função nativa usa precisão dupla e cobre apenas uma fase. Para validar pedidos e resolver metas no perfil 2.2, use o módulo decimal.

## Desenvolvimento

Para compilar a biblioteca de navegador, use Node.js 24, npm e Rust 1.90.0 com o alvo `wasm32-unknown-unknown`. Na raiz do repositório, execute os comandos abaixo.

```sh
npm ci
npm run build
```

O build grava os módulos em `dist/core/browser/`.

- **Testes do motor** — execute `npm test` com Node.js 22.21.0 para reproduzir os resultados de referência do legado. No Node.js 24.24.0, os casos `pm` e `pa` apresentam diferenças nas últimas casas decimais.
- **Testes de distribuição** — com Node.js 24 e Chrome, execute `npm run test:distribuicao` para verificar os módulos de navegador.
- **Pacotes nativos** — a geração de todos os pacotes também requer Python 3 e os alvos Rust do [guia de integração e compilação](docs/core.md).

## Documentação e suporte

- [Estudo de trajetórias](docs/estudo-trajetorias.md) — reproduza os cenários experimentais de inflação e rendimento e confira os limites do método.
- [Contratos do CORE](RCF.md) — consulte fórmulas, precisão e critérios de equivalência.
- [Separação dos projetos](docs/separacao.md) — identifique as responsabilidades do motor e da interface.
- [Auditoria histórica](docs/auditoria.md) e [README do monólito](https://github.com/livra-me/core/blob/0c34ff6/README.md) — acompanhe a origem dos algoritmos e a operação anterior.
- [Plano de homologação do Rust](docs/plano-rust.md) e [frentes em andamento](handoff.md) — acompanhe os requisitos ainda em validação.
- [Guia de governança](AGENTS.md) — confira as regras do repositório antes de contribuir.

Para [relatar uma divergência](https://github.com/livra-me/core/issues), inclua a versão do CORE, o ambiente, um pedido mínimo com valores fictícios e os resultados esperado e obtido.

[JeanCarloEM.com](https://jeancarloem.com) · [Repositório do CORE](https://github.com/livra-me/core) · [Simulador](https://www.livra.me/)

As fontes próprias seguem a [Mozilla Public License 2.0](LICENSE). Marcas e componentes de terceiros mantêm seus respectivos direitos.
