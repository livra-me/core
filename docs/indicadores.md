# Indicadores e rentabilidade

**Estudos de trajetórias** · [Análise original e 36 testes do IPCA](estudo-trajetorias-original.md) · [Comparação experimental e suficiência da reserva](estudo-trajetorias.md) · [Evidências reproduzíveis](estudo-trajetorias-evidencias.json) · [Regimes persistentes e juro real](estudo-regimes.md) · [Revisão periódica dos aportes](estudo-aportes.md)

FT-005 e FT-010 · I12–25, X14–19, P6 e A13

## Escolha inicial

Edite [config/rentabilidade.json](../config/rentabilidade.json) e faça novo build. O campo `padrao` da raiz aceita os códigos de `referencias` ou `manual`. Sem produtos, o catálogo atual abre em 100% CDI. A escolha manual começa sem presumir retorno.

Com produtos, o item com `"padrao": true` prevalece. Sem essa marca, vence o primeiro na ordem de cadastro. Mais de uma marca, tipo inválido, modalidade desconhecida ou identificador repetido interrompem a compilação. A regra inicial não troca a escolha ao chegarem os índices e não altera planos importados. O cálculo usa a modalidade identificada e nunca um percentual declarado pelo anunciante.

O exemplo fictício abaixo mostra um item de `produtos`. Só publicar após contratação, conferência editorial e autorização de uso da marca.

```json
{
  "id": "exemplo",
  "nome": "Produto de exemplo",
  "modalidade": "cdi",
  "padrao": true,
  "logo": "/produtos/exemplo.webp",
  "aviso": "**Referência estatística.** Consulte condições, custos e riscos.",
  "url": "https://example.org/"
}
```

O arquivo opcional fica em `src/web/public/produtos/` com nome em minúsculas, dígitos e hífen, extensão PNG ou WebP em minúsculas. O build valida caminho e assinatura do formato. Para omitir o ícone da marca, omita a propriedade. O símbolo vetorial da modalidade também cobre falha no carregamento. A lista carrega marcas ao abrir, além da selecionada quando fechada. O texto permanece visível. O desenvolvedor redige o aviso em Markdown restrito a ênfase, negrito, código e quebras de linha. O link exige HTTPS e clique explícito.

## Dados e estatísticas

O consumidor lê [indicadores.json](https://livra.me/indicadores.json) na mesma origem. Os registros do BCB vêm do [SGS](https://dadosabertos.bcb.gov.br/) e o [IPCA nacional](https://servicodados.ibge.gov.br/api/v3/agregados/1737/periodos/all/variaveis/2266?localidades=N1%5Ball%5D) vem do IBGE.

| Série | Observação usada | Verificação específica |
|---|---|---|
| IPCA 433 | Variação mensal | Confronto com razão de números-índice 1737/2266 e tolerância de arredondamento. Se a última publicação faltar, recuar uma competência, com aviso. |
| CDI 4391 | Acumulado mensal | Competência fechada e conversão de percentual em fração. |
| Selic 4390 | Acumulado mensal | Não substituir pela meta anual. |
| Poupança 195 | Aniversário do dia 1º até o dia 1º seguinte | Conferir as duas datas, sem compor aniversários diários. |

O build guarda em `d` a última competência `m`, instante de consulta `t` e uma observação por mês em `a`. Dividir os inteiros por 10.000, ou por 1.000.000 para a poupança. A série começa em janeiro de 1995 ou junho de 2012 para a poupança. Os históricos diários e as respostas completas não seguem para o navegador.

Cada entrada em `j` (12, 36, 60 ou 120 meses) contém, em ordem, equivalente mensal composto, equivalente anual, média aritmética, mediana, acumulado dos 12 meses mais recentes, diferença para os 12 anteriores quando existirem, perda anual de poder aquisitivo, campo reservado com a taxa mensal e equivalente mensal dos 12 meses recentes. As taxas são frações com até 12 casas decimais. A média geométrica reproduz o crescimento acumulado. A mediana descreve o centro da amostra com menor sensibilidade a extremos. A diferença anual indica variação observada, sem extrapolação automática. O adicional da modalidade IPCA+ usa a regra I18 descrita abaixo. Todas são hipóteses.

Os intervalos livres e a tabela histórica exigem as observações mensais. Somente intervalos fora dos resumos são derivados localmente sob demanda. A simulação financeira segue no aparelho. A comparação recente usa o mesmo resumo. A referência comercial `r` depende da base de dezembro de 2026 e da divulgação de janeiro de 2027. A ilustração didática de 5% continua identificada como hipótese. A PTAX `p` só vale para o dia aprovado pelo calendário, sem uso de média semanal. O calendário não tem datas homologadas e o modo público não cobra.

## Operação e recuperação

O hook de publicação confere o site, compila o gerador e concilia a última versão pública com a base do core antes de despachar o Pages. A distribuição completa usa a entrada `atualizar=false` para independência das APIs. O agendamento de terça-feira às 10h17 UTC e o despacho com atualização habilitada usam Node 24 e Python 3, sem instalação de pacotes. Os dois fluxos compartilham a mesma fila. O workflow usa o token do próprio Pages, separa a escrita do job de implantação e não responde a push. Só o JSON entra no commit periódico. O pacote do site exclui `.github`.

As respostas iniciais estão em `dados/originais`. Os incrementos consultam duas competências sobrepostas e os meses faltantes. O artefato `fontes` do Actions guarda respostas públicas incrementais por 30 dias. O histórico Git conserva o consolidado normalizado. Uma revisão em conflito, lacuna, falha de rede ou precisão inesperada mantém a versão anterior da série, inclusive sua data. Falha total impede o envio. Um despacho no mesmo dia com dados iguais não cria commit.

O SHA-256 do conteúdo sem `h` detecta corrupção. A origem depende de HTTPS e da cadeia de publicação. O cache usa HMAC local com chave não exportável, sem pretensão de resistir a controle integral do navegador. A leitura reúne pedidos simultâneos, revalida diariamente quando usada e respeita validade de até 30 dias por indicador. Se a verificação falhar, tenta obter outro arquivo. Taxas manuais permanecem disponíveis.

Para investigar uma divergência, comparar o artefato e os commits do Pages com as fontes oficiais. Conferir a versão isolada com `node .github/indicadores.mjs --verificar indicadores.json` no ambiente de distribuição. Restaurar a última revisão conferida do arquivo em novo commit e despachar a implantação sem atualização. Só retomar a fonte após reconciliar a divergência. A reprodução privada usa `node --experimental-strip-types scripts/indicadores.mjs --verificar`.

## Evidência de 21/12/2026 em São Paulo

A revisão [dbcb6f0](https://github.com/livra-me/core/commit/dbcb6f0) alimenta a distribuição [eea31a0](https://github.com/livra-me/livra-me.github.io/commit/eea31a0282619f2ecd75f0d748566e2dd4402687). A [implantação](https://github.com/livra-me/livra-me.github.io/actions/runs/50932299598) e a [renovação manual com as fontes reais](https://github.com/livra-me/livra-me.github.io/actions/runs/50932452247) passaram. O log confirmou as quatro séries, com SHA-256 do conteúdo `16847e0ababde5b3a53547759db947a0677c4c12617beb94f6702b7ba5a0e37e` e nenhum dado novo no mesmo dia. A [republicação](https://github.com/livra-me/livra-me.github.io/actions/runs/50932974737) manteve a mesma revisão no Pages. A escrita foi concedida ao job de consolidação. O caminho de push semanal depende da primeira diferença e o disparo por cron ainda não foi observado.

### Volume, processamento e experiência

Medição de referência no Chrome, com CDP incluindo cabeçalhos da resposta, usando `node tests/trafego.mjs --online`. Comparação limitada aos indicadores. Não inclui HTML, JS, CSS, imagens, fontes de interface ou PDF. A linha de base de cinco consultas na revisão 37d3a18 usava CSV para poupança. O ensaio anterior com JSON integral transferiu 118.174 bytes.

| Caminho | Pedidos | Bytes transferidos |
|---|---:|---:|
| APIs diretas, CSV na série 195 | 5 | 69.656 |
| Produção, primeira consulta | 1 | 3.279 |
| Produção, repetição no cache válido | 0 | 0 |

Redução de 95,3% sobre a linha de base já otimizada. O arquivo mediu 7.207 bytes decodificado e 2.374 bytes em gzip local. Os tamanhos de transferência variam com a compressão e os cabeçalhos da hospedagem. A primeira consulta começou na entrada da calculadora. A referência comercial da página principal só precisará do mesmo pacote após a data prevista em I14.

| Rede emulada no Chrome | Cache | Duração do pedido de índices | Do envio ao resultado |
|---|---|---:|---:|
| Sem limitação | Frio | 62 ms | 289 ms |
| Sem limitação | Válido | sem pedido | 74 ms |
| Latência de 300 ms e 50.000 B/s | Frio | 402 ms | 678 ms |
| Latência de 300 ms e 50.000 B/s | Válido | sem pedido | 76 ms |

Cada célula temporal é uma observação local. Inclui agendamento do navegador e, no resultado, o processamento do cenário. A série pode começar a chegar antes do envio. Não é previsão para todos os aparelhos. Em `node tests/custo.mjs`, mediana de 20 lotes intercalados de 10 leituras após aquecimento no Chrome, a validação e derivação de quatro séries de 60 meses levou 1,95 ms por conjunto. Decodificar o arquivo, conferir esquema e SHA-256 e ler os quatro resumos levou 0,21 ms. O ensaio usa janelas históricas completas dos arquivos locais, sem exigir competências idênticas. Exclui tráfego, HMAC de cache, IndexedDB, renderização e motor. O principal benefício percebido é evitar múltiplas requisições.

### Reprodução e limites

- `npm run publish` verificou 136 testes e quatro cenários do produtor, incluindo preservação parcial, corrupção, conciliação e rejeição de revisões silenciosas. TypeScript e build passaram. A distribuição veda URLs de provedores no JavaScript do cliente.
- `node tests/selecao.mjs` conferiu três produtos fictícios, segundo como padrão, dois ícones, alternativa sem imagem, atraso de rede, Markdown, teclado, seleção manual anual e origem numérica. O catálogo publicado está vazio.
- `node tests/navegacao.mjs`, `node tests/telas.mjs` e `node tests/publico.mjs --online` verificaram jornadas públicas e de sessão isolada, 124 telas em sete larguras, 105 destinos e cálculo anônimo de R$ 1.200,00. Conferência adicional do combobox por toque e teclado em 320, 768 e 1.440 px, nos dois temas, com janela livre de 17 meses e uma única consulta.
- `npm run check` e `npm run agent:rcf` passaram com 123 vínculos normativos. O lint da governança selecionou zero scripts. O exame de segurança registrou modo degradado nos documentos privados preexistentes `docs/auditoria.md` e `docs/poder-de-compra.md`, fora da distribuição.
- O endereço canônico HTTPS respondeu corretamente. O Chrome seguiu www até o canônico, com passagem pelo endereço HTTP. A imposição de HTTPS pelo Pages permaneceu desativada no provedor. Nenhuma política de infraestrutura ou regra do Cloudflare foi alterada.

## Comparação após o cálculo e seletor · adendos 16 a 19

O seletor usa a mesma imagem, tipografia, fundo e cor da linha selecionada, tanto aberto como fechado. No diagnóstico inicial, o código publicado já tinha ícone e a captura do DEV mostrava um seletor nativo. As variantes do domínio consultadas retornaram o mesmo módulo com cache de HTML de até dez minutos. A origem da divergência na captura não pôde ser determinada. A revisão bac73ce reforça o contraste e testa dimensões, caminho vetorial ou imagem, texto e estilos computados nos dois estados.

Após uma solução única com meses de capitalização, use **Comparar rentabilidades**. A primeira coluna usa os lançamentos existentes. Na aposentadoria, a comparação termina antes do primeiro saque. A consulta opcional não consome cota adicional, não salva outro plano e não substitui a resposta, a série ou o relatório principal. Fechar ou alterar o plano cancela o trabalho associado.

Em cada alternativa, a revisão c102064 aplica um retorno do boletim à mesma reserva, aos depósitos e ao calendário do cenário resolvido. O caminho direto em `evoluir` usa a recorrência decimal do motor uma vez e termina antes de entrar na busca. O prazo não se ajusta para alcançar a meta. O comparador confere todos os lançamentos, depósitos, reforços, correções e fatores de inflação, além da reconciliação dos saldos em centavos. A diferença nominal é o saldo alternativo menos o saldo original no fim da acumulação. As duas vias mostram poder de compra na data-base. Retornos manuais já líquidos são identificados quando comparados a índices brutos. Não se deduz alíquota presumida.

A escolha original fica em primeiro lugar com as referências restantes do catálogo, sem repetir a modalidade de produto comercial. IPCA puro é uma régua de preços separada da hipótese IPCA+ de I18. Séries coincidentes podem gerar linhas sobrepostas. Para conferir qualquer mês, mova o controle abaixo do gráfico. O PDF A4 horizontal usa cada mês, diferenças finais, juros, ajustes, referências, saldo e poder de compra. Módulo e PDF são carregados em ações separadas.

### Verificações da entrega

- `npm test` com 140 testes, incluindo `tests/comparacao.test.ts` e `tests/matriz.test.ts`. Inversões de patrimônio e renda, exclusão de retirada isolada, vetor de inflação, reforço, pausa, taxa variável, desconto sobre ganhos, aporte único, falhas parciais e cancelamento. Uma avaliação por cenário, com tantos passos quanto meses de acumulação e nenhum vizinho.
- `node tests/selecao.mjs` e `node tests/publico.mjs` com o comparador de apresentação de `tests/paridade.mjs`. Três produtos fictícios, um sem logotipo, escolha padrão e paridade de ícones. `node tests/telas.mjs` registrou 124 telas em sete larguras e 105 destinos. `node tests/navegacao.mjs` repetiu as jornadas abertas e com sessão isolada.
- `node tests/comparar.mjs` e variante `--online` exercitam uma meta e uma aposentadoria com 240 meses. A saída do PDF mensal ou anual selecionado deve ser idêntica byte a byte antes e após o comparativo. Os saldos de todos os cenários foram localizados no PDF correspondente. O Poppler identificou uma página A4 horizontal de 841,89 por 595,28 pontos. A inspeção das prévias confirmou margens, títulos, valores e gráfico. O ambiente emitiu avisos de fontes de substituição. Os arquivos usam as fontes base Helvetica, Helvetica Bold e Courier. Não houve impressão física.
- O build limitou o worker financeiro a 11.563 bytes em gzip. O código da comparação consumiu cerca de 4,1 KB de JavaScript e 0,7 KB de CSS em gzip, com cerca de 2,4 KB adicionais para o módulo do PDF além do gerador compartilhado. Uma única requisição de indicadores nos ensaios. A verificação do RCF passou com 124 vínculos. Permanecem as limitações do lint e da verificação de segurança descritas acima.

A [implantação 50936694970](https://github.com/livra-me/livra-me.github.io/actions/runs/50936694970) publicou o [cliente c102064](https://github.com/livra-me/core/commit/c102064) na [distribuição f9ec847](https://github.com/livra-me/livra-me.github.io/commit/f9ec8477da352d0f977840d9e2c133672b416913). Foram verificados 39 arquivos. Na repetição online com esta revisão, o consolidado transferiu 3.283 bytes com cabeçalhos na primeira leitura e zero no cache válido. A janela de 60 meses usada no teste terminou em novembro de 2026. Os 60 valores mensais de CDI e Selic coincidiram. As séries anteriores contêm diferenças.

No ensaio de aposentadoria, o retorno manual de 0,8% ao mês gerou R$ 510.638,78 até a transição. Com os mesmos aportes iniciais de R$ 500 ao mês corrigidos anualmente pela inflação, os cenários de CDI e de poupança chegaram a R$ 689.761,18 e R$ 408.195,76. A renda mensal calculada no primeiro cenário permaneceu em R$ 1.255,90. Esses valores são exemplos de teste, sem garantia de realização.

## Adendos 20 a 23 · I17, I18, X14, X16–18

### Origem, cobertura e interpretação

O bloco opcional `b` contém os índices de bolsa disponíveis, em reais e no mesmo formato de `d`. O produtor usa as [lâminas públicas da CVM](https://dados.cvm.gov.br/dataset/fi-doc-lamina) sob [ODbL](https://opendatacommons.org/licenses/odbl/1-0/). O cliente recebe as variações agregadas no consolidado. Os ZIP de origem seguem o padrão `https://dados.cvm.gov.br/dados/FI/DOC/LAMINA/DADOS/lamina_fi_AAAAMM.zip`. Os arquivos em `dados/originais` preservam impressões SHA-256, competências, amostras e contagens. Nenhum identificador de fundo integra o pacote.

- O fluxo semanal do Pages executa o extrator com Python 3 e a biblioteca padrão, embutido pelo gerador sem instalações adicionais. O processo associa a identificação do índice aos registros mensais apenas na memória e lê exclusivamente `PR_VARIACAO_INDICE_REFER_MES`. Usa o arquivo de dezembro por ano encerrado e o último mês fechado do ano em andamento. O intervalo comum começa em dezembro de 2021.
- Exigir rótulo exato, meses consecutivos no ano civil, uma variação por mês, pontos-base inteiros e intervalo de retorno válido. Descartar séries anuais incompletas, inteiramente zeradas ou com dois ou mais zeros, por risco de preenchimento artificial. Usar a moda com maioria estrita na vizinhança de um ponto-base e a menor moda no empate de um ponto-base. Recusar empate material. Em alguns anos o IDIV só tem um informante elegível. É uma referência declarada, sem certificação independente da bolsa.
- Ibovespa e IDIV usam os retornos reportados em reais. IFIX continua no catálogo e no extrator, sem série compatível até esta revisão. O S&P 500 usa apenas `SP500 BR`, já em reais, sem novo câmbio. As lâminas não discriminam o regime de proventos dessa variante. Não há soma extra de dividendos, substituição por ETF ou promessa de retorno. O comparativo projeta taxas mensais constantes e não simula a sequência de ganhos e perdas da bolsa.
- O validador conserva cada série anterior em falha ou divergência histórica. Ausência de um ZIP impede a reconstrução completa da fonte CVM, sem impedir o BCB ou o IBGE. O consumidor rejeita séries expiradas e janelas sem dados suficientes. A opção fica indisponível e as demais continuam independentes.

### Composição e arredondamento

Em `config/rentabilidade.json`, `ipcaMais` define participação de 45% e passo de 25 pontos-base. O bloco `s` guarda, por janela encerrada do IPCA, o par de adicional anual em pontos-base e retorno mensal efetivo. O gerador recalcula o par após a conciliação e confere ambos antes de publicar. O campo antigo em `j` só tem significado histórico durante a verificação da migração. O consumidor usa o mesmo cálculo em janelas personalizadas. A Selic efetiva da série 4390 deve cobrir exatamente os mesmos meses do IPCA 433. A validade da composição termina com a primeira das duas fontes que expirar.

Para uma Selic anual equivalente `a` em fração, calcular `p = 25 × floor(10000 × a × 0,45 / 25)` em inteiros na precisão da série consolidada. Aplicar `(1 + IPCA mensal) × (1 + p / 10000)^(1/12) − 1`. O rótulo identifica o adicional realmente composto. Só a apresentação da taxa mensal é truncada. O IPCA puro e a inflação informada continuam separados. No fechamento de novembro de 2026, o adicional foi 6,25% em 12 meses, 5,75% em 36 e 60 e 4,00% em 120. São hipóteses, sem correspondência obrigatória com títulos negociados.

O comparativo divide a diferença nominal em centavos pelo saldo original em centavos e usa piso até a segunda casa percentual, inclusive para diferenças negativas. Com saldo inicial de comparação zero, exibe “Sem base”. A diferença real usa os dois saldos deflacionados antes do arredondamento visual. No PDF horizontal, repetir o original em cada grupo de até cinco alternativas. O relatório inicial continua independente.

### Evidências locais

- `npm test` aprovou 142 testes e `node --experimental-strip-types --test tests/consolidacao.node.mjs` aprovou seis. Houve verificação independente de composição, fronteiras de 25 pontos-base, janela personalizada, adulteração, falha parcial e migração. O build com typecheck gerou o consolidado de 9.422 bytes, 3.214 em gzip.
- `node tests/comparar.mjs` validou o plano original antes e depois, saldos, percentuais e impactos reais em duas páginas. Ao alternar de 60 para 12 meses, doze depósitos mensais de R$ 500 com capital zero resultaram em R$ 6.306,53. Nome e adicional de 6,25% conferidos no menu, no resultado e nos dois PDFs. Prévia A4 rasterizada, sem impressão física.
- `node tests/menu.mjs` verificou 320, 390, 768, 1440 e 740 px em paisagem, rolagem, retorno de foco, fechamento por Escape, tema e persistência. O aviso completo permanece fixo no menu. O X da faixa oculta somente a faixa por 12 horas. `node tests/telas.mjs` cobriu 124 telas e 105 destinos, sete larguras e ambos os temas. `node tests/navegacao.mjs` verificou os fluxos abertos e a conta isolada. `node tests/selecao.mjs` exercitou os índices e três produtos de teste. A comparação visual dos ícones considera medidas até centésimos de pixel, mantendo a igualdade das dimensões CSS.

### Implantação dos adendos 20 a 23

O [cliente e13a505](https://github.com/livra-me/core/commit/e13a505) integra a [distribuição fa41438](https://github.com/livra-me/livra-me.github.io/commit/fa4143893702865d723a6ebd69797c4b4fe0374f). A [implantação oficial](https://github.com/livra-me/livra-me.github.io/actions/runs/50952740592) conferiu 39 arquivos. As execuções com `--online` de `tests/menu.mjs`, `tests/comparar.mjs` e `tests/trafego.mjs` passaram em [livra.me](https://livra.me/). Para os indicadores, 4.148 bytes transferidos com cabeçalhos na primeira leitura e zero na repetição com cache válido. A medição em rede limitada registrou 4.146 bytes e zero na repetição. Nenhuma consulta direta do navegador ao BCB, IBGE ou CVM.

Na [atualização pelo Actions](https://github.com/livra-me/livra-me.github.io/actions/runs/50952930842), a resposta inválida na consulta de 433 preservou a competência de novembro de 2026. As séries 4391, 4390, 195, Ibovespa, IDIV e S&P 500 BRL foram conferidas. IFIX permaneceu indisponível. A [segunda execução](https://github.com/livra-me/livra-me.github.io/actions/runs/50953108823) confirmou também 433 e preservou o mesmo conteúdo, idêntico byte a byte ao servido por HTTPS. O identificador interno do consolidado é `64c5fae8a7bfa373d01b2d5fa1349336ad7a85f82b3a82d8c34478181fea1cf9`. Os disparos foram manuais, sem observar a próxima terça-feira agendada.

`npm run check` e `npm run agent:rcf` passaram com 128 vínculos materiais. O lint oficial não selecionou scripts. A verificação de segurança indicou modo degradado nos documentos privados preexistentes `docs/auditoria.md` e `docs/poder-de-compra.md`. Ambos ficam fora do artefato estático.

## Adendos 24 a 30 · I19–22 e X17, X19

O [cliente c8ff586](https://github.com/livra-me/core/commit/c8ff586) abre com 120 competências completas. Os números e janelas nas seções anteriores documentam as respectivas entregas. Nesta revisão, a janela vai de dezembro de 2016 a novembro de 2026. O seletor mantém o equivalente geométrico mensal como referência. O adicional I18 do IPCA+ nessa janela é 4,00% a.a. A inflação do plano continua independente da trajetória do retorno. A taxa à vista não alimenta a projeção.

### Dados que permitem reproduzir a janela

As séries SGS já cobriam a década. Para Ibovespa, IDIV e S&P 500 em reais, a ampliação combina o [acervo histórico](https://dados.cvm.gov.br/dados/FI/DOC/LAMINA/DADOS/HIST/) e o [diretório mensal](https://dados.cvm.gov.br/dados/FI/DOC/LAMINA/DADOS/) das [lâminas da CVM, ODbL](https://dados.cvm.gov.br/dataset/fi-doc-lamina). As observações são variações reportadas do índice de referência. Não representam a cota de um fundo. O câmbio já está no SP500 BR. Sem dupla conversão ou dividendos acrescidos. O IFIX fica indisponível por falta de série compatível verificada. Não se usou um ETF substituto. O [S&P 500 do FRED](https://fred.stlouisfed.org/series/SP500) em dólares e as [condições do Dados B3](https://dadosb3.com/termos) não atendem diretamente a este uso.

Para reproduzir a extensão, execute `python -B scripts/historico.py` e compare o JSON com [decada.json](../dados/originais/decada.json). O extrator conserva uma sequência completa de 12 taxas efetivamente reportadas por ano e índice. Confere a composição com o acumulado anual dentro dos intervalos de arredondamento, confronta as demais declarações com tolerância de dois pontos-base e rejeita ambiguidades materiais. Confirma a interseção em dezembro de 2021 e conserva os hashes de origem. Não há interpolação. A rotina semanal reutiliza o trecho anterior a dezembro de 2021. Uma revisão de competência comum exige investigação antes da substituição.

### Ajuste e filtros

O produtor executa [aprender.py](../scripts/aprender.py) em um único processo isolado com tempo máximo de 15 segundos. Usa apenas a [biblioteca padrão do Python](https://docs.python.org/3/library/statistics.html), versão 3.10 ou posterior, sem instalação ou inferência remota. A matriz `o[série][meses]` guarda quatro números em ordem.

1. Desvio padrão populacional dos retornos logarítmicos limitados.
2. Desvio absoluto mediano (MAD) dos retornos logarítmicos observados.
3. Inclinação da regressão do mês seguinte sobre o anterior, usada como persistência descritiva.
4. Sinal inicial condicional ou zero.

O [escore Z modificado](https://www.itl.nist.gov/div898/handbook/eda/section3/eda35h.htm) limita o ajuste a 3,5 MAD / 0,6745 de cada lado da mediana. É uma regra de influência, sem excluir meses extremos da base ou do retorno equivalente. A regressão fica neutra se a inclinação não estiver entre −1 e 1. O sinal inicial é a diferença entre a média dos últimos três meses limitados e a média limitada da janela, multiplicada pela persistência. Seu módulo não supera o menor entre desvio padrão e MAD. Menos de 12 observações ou dispersão nula resultam na referência constante. Uma janela livre sem perfil recebe somente a descrição robusta, sem regressão.

A [validação temporal](https://otexts.com/fpp3/tscv.html) ajusta cada candidato apenas com o passado de cada corte. São até 36 cortes mensais com 12 meses seguintes conhecidos, no mínimo 12 cortes. Para a janela de 120 meses, o treino pode começar com 60 e crescer até 120. Confronta retornos compostos de um e doze meses com a base geométrica. Exige erro absoluto médio estritamente menor nos dois prazos, sem mais superestimações, maior excesso positivo médio por corte ou piora no módulo do viés médio. Exige erros dos dois sinais. A auditoria do produtor guarda quantidade de cortes e, na mesma ordem para referência e candidato, erro absoluto médio, contagem de superestimações, excesso positivo médio, erro médio assinado, mínimo e máximo. Os períodos se sobrepõem. Não constituem 36 anos independentes nem prova de desempenho futuro.

Nesta edição, somente IPCA em 36 meses e CDI e Selic em 12 meses passam. Na janela padrão, o IPCA reduziu o erro absoluto de 12 meses de 1,15 para 1,05 ponto percentual, mas superestimou em 36 de 36 cortes. O filtro rejeitou o sinal. Em todas as sete séries de 120 meses, a trajetória central conserva a referência geométrica nos anos completos antes de fluxos e impostos, dentro da precisão do motor.

### Efeito no plano

[trajetoria.ts](../src/integracoes/trajetoria.ts) usa choques sintéticos determinísticos comuns às alternativas, sem repetir a série passada. A persistência modula a sequência. A amplitude em log é limitada pelo menor entre MAD e desvio padrão e pela faixa válida do motor. No modo moderado, a soma dos choques fecha em zero em cada bloco de 12 meses. A soma parcial permanece dentro de uma amplitude. O sinal aprovado é aplicado separadamente com decaimento no primeiro ano. Início mais fraco ou forte desloca a trajetória na direção do respectivo limite somente nesse ano. O método ilustra risco de ordem dos fluxos. Não representa caudas, probabilidade de perda ou datas reais de recuperação.

Em um produto, `"oscilacao": "cdi"` escolhe a série que descreve a variação em torno do retorno de `modalidade`. O padrão usa a própria modalidade. A interface identifica a fonte externa e não atribui histórico à marca. Referência ausente ou período incompatível impede misturar séries. É possível escolher taxa constante. Taxas customizadas e sequências manuais continuam independentes.

O mesmo vetor alimenta os meses da capitalização e da retirada, o extrato, o gráfico, os arquivos salvos e o relatório. A comparação preserva a coluna original e o calendário encontrado. A troca de modalidade só recalcula a evolução. Para taxas manuais, a comparação usa referências constantes. A capa mantém a geometria ao dispensar o aviso por 12 horas. O aviso integral permanece fixo no menu.

### Validação local

- `npm run build`, `npm test`, `node --experimental-strip-types --test tests/consolidacao.node.mjs` e `node scripts/gerador.mjs` validaram tipos, compilação, 146 testes da aplicação, oito de consolidação, geração e conciliação. Os 28 perfis foram confrontados com os dados de origem e testados até 1.440 meses, incluindo prefixos, limites de composição e neutralidade anual. A aposentadoria foi testada também com importação e reconciliação do extrato.
- Os scripts em `tests/` para menu, comparação, seleção, tráfego, telas e navegação passaram no Chrome. A inspeção de telas identificou 124 telas e 105 destinos. Verificação dos PDFs em arquivo, sem impressão física. O teste de menu compara a geometria com o aviso aberto e fechado em seis dimensões.
- `npm run agent:rcf` validou 133 vínculos. `npm run check` passou. O lint oficial selecionou zero scripts. A verificação de segurança sinalizou os documentos privados preexistentes `docs/auditoria.md` e `docs/poder-de-compra.md`, fora da distribuição.

### Evidência pública

A [distribuição 860558a](https://github.com/livra-me/livra-me.github.io/commit/860558adcc14fc01175cbca4a33d943655597cef) foi publicada na [execução 50958064098](https://github.com/livra-me/livra-me.github.io/actions/runs/50958064098). O publicador verificou 39 arquivos, o recurso `index-CzJ5ry2g.js` e o cálculo anônimo de R$ 1.200,00 em https://livra.me/. SHA-256 do ZIP local `35f21da388c0ea77b52cf752bf0b3cd7d29c77718fff7611f2164e52f3a8b2a5`.

A [renovação 50958207439](https://github.com/livra-me/livra-me.github.io/actions/runs/50958207439/job/157314000847) confirmou as sete séries, manteve IFIX indisponível e reconferiu o mesmo SHA-256 interno `a7fe2d7742ad61fe6effdcf7120c4dc511355044d92be185f0e2fedcf752e4c2`. Ambas as etapas do workflow terminaram com sucesso. Entre o início do comando de atualização e a lista de fontes conferidas passaram cerca de 6,03 s, incluindo consultas externas e verificações. O ajuste com validação temporal dos 28 perfis levou 147 ms nesse runner. A medição inclui a inicialização do processo Python e exclui o download e a conferência redundante do arquivo. O log do job de consolidação cobre cerca de 15,5 s. Essas durações não representam uma garantia de tempo nem a cobrança do provedor.

Reprodução online com `node tests/comparar.mjs --online`, `node tests/menu.mjs --online` e `node tests/trafego.mjs --online`. O Chrome conferiu a comparação, o plano preservado, a taxa de 12 meses do IPCA+ com adicional de 6,25% a.a., o resultado de R$ 6.306,53, os dois PDFs e o menu. A resposta do boletim de 12.047 bytes descomprimidos transferiu 5.198 bytes com cabeçalhos na rede normal e 5.204 na emulação lenta. O teste anterior registrou 4.148 bytes em rede normal. O aumento observado foi de 1.050 bytes, com 0 bytes nas duas releituras válidas. O primeiro resultado no ensaio normal apareceu em 875 ms sem cache e 422 ms com cache. Na emulação lenta foram 2.335 ms e 498 ms. Trata-se de uma execução por condição, sem isolar custos de inicialização do navegador.
