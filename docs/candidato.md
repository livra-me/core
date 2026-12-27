<!-- Livra.me · JeanCarloEM.com · https://github.com/livra-me/core · MPL-2.0 · FT-025 -->
# Candidato do CORE em homologação

A [versão distribuída](core.md) permanece em 0.1.22. A branch de homologação contém pacotes experimentais, sem tag, atualização de CDN ou autorização de publicação. As [issues 7](https://github.com/livra-me/core/issues/7) e [8](https://github.com/livra-me/core/issues/8) permanecem abertas.

## Três formas de execução

| Caminho | Como construir | Execução |
| --- | --- | --- |
| TypeScript puro | `npm ci` e `npm run build:ts` | Usar os módulos ES de `dist/core/ts`. A distribuição não requer Rust, WebAssembly nem rede para resolver o pedido. |
| TS + WASM | `npm run build:core` | `dist/core/browser/motor.js` seleciona o motor antes da primeira operação. A contingência TS é identificada. O Rust calcula o pedido completo. |
| Rust nativo | `node scripts/motor.mjs --nativos` | Cada biblioteca de [alvos-core.json](../config/alvos-core.json) recebe pedidos por ABI C em um processo da arquitetura correspondente. A biblioteca usa o alocador do sistema. |

O build Rust usa Cargo, rustc 1.90, rust-lld, o [lockfile](../src/core/rust/Cargo.lock), os componentes rust-std dos destinos e wasm32-unknown-unknown. As dependências precisam estar disponíveis antes de compilar offline. Rode `python -B scripts/pacotes.py` após construir navegador e nativos. Os arquivos de ligação intermediários ficam fora dos ZIPs. Os avisos de terceiros acompanham os pacotes. O build TS puro é independente. O ZIP web combinado mantém o acesso a JS sem carregar o módulo WASM.

```js
import {iniciarMotor} from './motor.js'
const core = await iniciarMotor()
console.log(core.motor)
const resposta = core.projetar({
  versao: 2, perfil: '2.2', data: '2026-01', relacao: 'patrimonio',
  base: 'futura', aporte: 'fixo', criterio: 'igual', inflacaoMensal: '0',
  dados: {mi: '0', pm: '100', nm: 12, i: '0', cm: '0'}
})
console.log(resposta.estado, resposta.valor) // unico 1200
```

A identificação de carga é `ts-v2` ou `rust-wasm-v2`. No perfil 2.2, confirme `ts-decimal`, `rust-wasm-decimal` ou `rust-nativo-decimal` na resposta. A homologação Rust reprova qualquer contingência. Só a chamada explícita de `fase` usa o observador legado.

## ABI por pedido

Inclua [livra.h](../src/core/rust/livra.h). O cliente mantém um buffer legível durante a chamada, sem terminador obrigatório, em UTF-8 com até 4 MiB. O envelope é um objeto JSON com `operacao`, `entrada` e o opcional `cancelado`. A versão do cálculo pertence à entrada. Use `resolver` para v2 e `projetar` ou `evoluir` para 2.2. Os formatos são os de [contrato.ts](../src/core/ts/contrato.ts) e [projecao.ts](../src/core/ts/projecao.ts). A moeda de entrada é em reais e os lançamentos de fechamento são em centavos.

```c
#include "livra.h"
#include <stdio.h>
int main(void) {
    const uint8_t pedido[] = "{\"operacao\":\"mensal\",\"entrada\":\"0\"}";
    livra_resposta *r = livra_executar(pedido, sizeof pedido - 1);
    if (!r) return 1;
    size_t n = livra_tamanho(r);
    int falhou = fwrite(livra_dados(r), 1, n, stdout) != n;
    livra_liberar(r);
    return falhou;
}
```

O ponteiro de resposta é opaco. Leia exatamente o comprimento indicado e libere uma única vez na mesma biblioteca. Entrada nula, vazia ou excessiva retorna ponteiro nulo. JSON malformado retorna erro de código `json`. Use apenas ponteiros válidos. Verifique também se o identificador de controle é nulo. A reserva do controle, da resposta e da entrada WASM pode falhar. Em mensagens nativas a partir de 64 KiB, a ABI testa uma reserva do tamanho do pedido antes da desserialização e a libera sem copiar os dados. Falta de memória durante alocações internas posteriores ainda pode encerrar o processo. Não há garantia geral de recuperação de OOM.

Em Linux x64, extraia o ZIP e compile [esgotamento.c](../tests/esgotamento.c) com o comando do job `memoria`. O teste restringe apenas o filho com `RLIMIT_AS`, sem gerar despejo de memória. Exige que ele recuse um pedido de 1 MiB com ponteiro nulo, restaure seu limite e execute o mesmo pedido com resposta 360. O pai deve calcular 360 e rejeitar qualquer sinal ou erro do filho.

Para interromper uma busca, crie um identificador com `livra_controle_novo`, passe a `livra_executar_controlado` e sinalize `livra_cancelar` por outra thread. Espere as chamadas terminarem antes de `livra_controle_liberar`. Use um controle por pedido. A busca verifica entre tentativas e a evolução decimal verifica a cada mês. Em WASM síncrono o sinal inicial é lido antes do transporte. Para interromper um cálculo ativo no navegador, encerre o Worker dedicado e descarte sua instância.

As operações auxiliares incluem `mensal`, `longevidade`, `fechar`, `validar`, `ler`, `faixa`, `taxa`, `prazo`, `duracao`, `campos` e `independentes`. Consulte os envelopes no [adaptador](../src/core/ts/wasm.ts). O perfil de migração aceita `argumentos`, `fases` e `executarCompatibilidade` com nome da operação, parâmetros e sugestão. A API TS histórica mantém o executor injetado pelo consumidor original. As sete amostras históricas são regressões de formato e comportamento. A falha histórica de `na` permanece erro nessa interface. Para calcular a duração, use o alvo `na` do perfil 2.2. A ficha A2 exercita o ajuste de parcela em passos de 1% quando resta um mês de intervalo na busca de prazo da v1. Ainda é preciso revisar a abrangência desses exemplos para outras combinações, inclusive saques e correção anual.

## Compatibilidade do ambiente histórico

Nos snapshots da calculadora original, o Node 22.21.0 retorna 1,1538946241825863 para `Math.pow(1.012, 12)`. O Node 24.24.0 com a opção padrão `--use-std-math-pow` retorna 1,153894624182586. A diferença afeta a primeira posição das parcelas de comparação em `pm` e `pa`. Em Node 24, `npm run test:referencia:node24` reproduz a implementação de potência histórica apenas para diagnóstico. A execução padrão valida o resultado atual inteiro e, em subprocesso isolado quando necessário, a referência histórica inteira. Na segunda simulação o valor inicial da parcela é B × (0,012 × q)/(q − 1), com q igual à potência acima e B de 1.200 em `pm` ou −1.282 em `pa`. Somente esse campo muda entre os dois modos. Os snapshots permanecem intactos e o teste exige igualdade exata em ambos.

## Provas reproduzíveis

1. Execute `python -B tests/conferencia.py` para conferir o [caderno manual](../tests/gabarito.md) e as assinaturas v1–v5, A1 e A2. Nenhum resultado financeiro de referência é extraído de uma execução do produto.
2. Execute `cargo test --release --locked --manifest-path src/core/rust/Cargo.toml --lib`. Se necessário, configure PYTHON. A suíte direta inclui concorrência, bytes inválidos, ABI, controle de cancelamento e operações históricas.
3. Depois de montar os ZIPs, execute `npm run test:autonomia` e `node tests/biblioteca.mjs` com Chrome instalado. O ensaio isolado falha se uma operação tentar chamar o observador. Os Workers verificam o motor efetivo e os saldos mensais das inversões. O ensaio encerra um Worker após a primeira resposta de um lote de cem buscas e recomeça em nova instância. Verifica também se a memória linear estabiliza com entradas de 4 MiB, cancelamentos e erros. Isso não mede a memória total do navegador nem a recuperação após esgotar o alocador.
4. Em Linux x64, por exemplo, execute `cc -O2 tests/cliente.c -o cliente -ldl` e `python3 -B tests/cliente.py x64-linux ./cliente`. O [workflow](../.github/workflows/homologar-rust.yml) detalha as outras plataformas. Android usa um APK de teste em emulador API 30, com ABI de instalação e processo conferida. ARM usa tradução do emulador. O ensaio de API 21 é separado. Nenhum deles comprova hardware físico.
5. Execute `node tests/paridade.mjs x64-linux` após gerar o relatório daquele cliente. Pode acrescentar outros destinos nativos com relatórios em `dist/provas`. O teste verifica o hash de cada ZIP, a suíte e a igualdade das respostas JSON com o TS e o WASM extraídos do pacote web. A comparação desconsidera somente `motor`, `passos` e `avaliacoes`. O verificador de promoção aplica o mesmo critério entre todos os canais além do gabarito manual.
6. O CI conserva os relatórios brutos de cada destino por sete dias como artefatos de teste. Baixe os artefatos `prova-*` de uma única execução em subpastas de `dist/matriz` e rode `python -B tests/matriz.py dist/matriz <SHA-da-branch-de-teste>`. Use os scripts da revisão em teste. A matriz ampliada exige 25 relatórios, os IDs da v5, os mesmos ZIPs e as respostas completas. Exige também, por canal, as 82 respostas dos cadernos A1 e A2. Cada execução nativa deve apresentar as sete regressões do legado. O relatório `worker` é do WASM integrado ao Chrome. O teste em TS puro no navegador e o de WASM isolado não sobrescrevem as evidências do ZIP web. O teste Android API 21 em x86 e x64 usa o carregador Android com cliente PIE. Para ARMv7 e ARM64, [arm21.sh](../tests/android/arm21.sh) carrega a Bionic da imagem oficial API 21 sob QEMU em modo usuário. Em API 30 o APK testa também a troca da ABI. O pico de memória nativo é o do processo, inclusive o hospedeiro. O tempo de Android inclui a instalação e a ponte de teste.
7. Execute `python -B tests/homologacao.py` para verificar rejeições. A prova negativa `python -B scripts/homologar.py 0.1.22` deve recusar os pacotes antigos. Os relatórios de execução em `dist/provas` são parciais. Por si sós não satisfazem o manifesto de promoção.

A aprovação do [plano](plano-rust.md) não substitui revisão dos gabaritos, homologação das versões mínimas, medições A9/N5, testes de memória e de compatibilidade binária anterior ou controle administrativo das rotas externas. O pin da aplicação só pode mudar depois de autorização e publicação dos mesmos bytes verificados.

No Ubuntu, instale as dependências do job `glibc` e rode `python3 -B tests/glibc.py --executar`. O teste confere os hashes dos pacotes históricos, liga os clientes aos objetos da época e inspeciona o carregador e as bibliotecas resolvidas antes de executar os ZIPs. Em 32 bits, o cliente solicita a ABI de tempo original para não introduzir uma dependência de `__getrusage64` nas medições. Os testes de glibc e Bionic em modo usuário compartilham o kernel do hospedeiro.

## Evidências exigidas para promoção

A conferência lê `homologacao/v<versao>.json`. Cada destino deve repetir o `commit` do manifesto. Inclua `assinaturaAuxiliares` e `auxiliares` por ID em todos os canais. Para nativos acrescente `legado` na ordem do [cliente de referência](../tests/cliente.py). Cada caso em `destinos.<canal>.casos.<id>.observado` deve conter a resposta bruta, inclusive motor, versão, código e série se solicitada. O verificador rejeita contingência silenciosa, tipos divergentes, números não finitos e chaves duplicadas. Os clientes web e nativo usam [os mesmos critérios](../scripts/evidencias.py) para os saldos e o fechamento de cada mês das séries v3.

Para cada nome de `PROVAS` em [homologar.py](../scripts/homologar.py), a entrada `provas.<nome>` contém o SHA-256 do arquivo `homologacao/v<versao>/<nome>.json`. O arquivo identifica a prova em `prova`, registra `estado` aprovado e repete `commit`, `versao`, `suite` e `pacotes` do manifesto. A lista `resultados` deve ser não vazia e cada elemento deve trazer ID único em `id`, estado aprovado e dados brutos em `observado`. O registro de aprovação isolado é insuficiente. Verificar a procedência e o significado de cada medição continua sendo parte da revisão de A18–20. Os hashes detectam divergência dos arquivos e não autenticam o autor.

O verificador de A18 exige texto identificável para `ambiente`, `dispositivo`, `so`, `abi`, `compilador`, `opcoes` e `comando`. A revisão tem 40 caracteres hexadecimais. Um resultado com medida zero é válido quando o contrato admite zero. Campos vazios, somente booleanos ou valores nulos não comprovam medições.

O relatório `ci.json` identifica a execução em `execucao` e registra `conclusao` igual a `success`. Cada canal de `CANAIS` aparece uma vez em `resultados`, com sua conclusão em `observado.conclusao`. A presença de uma execução ignorada, cancelada ou com falha impede a autorização. Em `oraculo.json`, referenciar a revisão independente em `revisaoIndependente` e o aceite do conjunto em `aceite`, vinculando também `assinaturaAuxiliares`. Conferir os registros nas fontes originais, incluindo a ordem entre aprovação e execução. A verificação estrutural não autentica essas declarações. Os relatórios de teste em `dist/matriz-*` não são autorizações de publicação.

## Ensaio de substituição da biblioteca

Rode `python3 -B tests/retrocompatibilidade.py x64-linux` na máquina de destino. A [matriz](../.github/workflows/homologar-rust.yml) contém os comandos equivalentes para as demais arquiteturas. O cliente de referência deve ser compilado uma única vez com o cabeçalho de v0.1.22. Na primeira execução usa a biblioteca daquela versão, na segunda a candidata e na terceira a antiga outra vez. O SHA-256 do executável deve permanecer igual. As três execuções devem confirmar as assinaturas e os mesmos resultados manuais abaixo, com e sem observador. Esse ensaio sintético complementa a prova com executáveis históricos de terceiros.

- Com saldo zero, 13 depósitos de 100, juros zero e reajuste anual de 10%, os primeiros doze fechamentos são 100 vezes o mês, o último depósito é 110 e o saldo final é 1.310.
- Com 1.200 iniciais e doze saques de 100 sem juros, o saldo de cada mês é 1.200 menos 100 vezes o mês e termina em zero.
- Com 100 iniciais, dois depósitos de 10 e juros de 1% ao mês, os juros são 1 e 1,11. Os saldos são 111 e 122,11. Compare os doubles com tolerância absoluta de 10⁻⁹.
- Sem meses, saldo inicial 50 permanece 50 e nenhuma observação é emitida.
