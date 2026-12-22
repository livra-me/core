# Indicadores e rentabilidade

FT-005 e FT-010 · I12–16, X14–15, P6 e A13

## Escolha inicial

Edite [config/rentabilidade.json](../config/rentabilidade.json) e faça novo build. O campo `padrao` da raiz aceita `cdi`, `poupanca`, `selic`, `ipca` e `manual`. Sem produtos, o catálogo atual abre em 100% CDI. A escolha manual começa sem presumir retorno.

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

Cada entrada em `j` (12, 36, 60 ou 120 meses) contém, em ordem, equivalente mensal composto, equivalente anual, média aritmética, mediana, acumulado dos 12 meses mais recentes, diferença para os 12 anteriores quando existirem, perda anual de poder aquisitivo, retorno com juro real no IPCA ou mensal nas demais e equivalente mensal dos 12 meses recentes. As taxas são frações com até 12 casas decimais. A média geométrica reproduz o crescimento acumulado. A mediana descreve o centro da amostra com menor sensibilidade a extremos. A diferença anual indica variação observada, sem extrapolação automática. IPCA + 6% multiplica o fator mensal pelo equivalente mensal de 1,06. Todas são hipóteses.

Os intervalos livres e a tabela histórica exigem as observações mensais. Somente intervalos fora dos resumos são derivados localmente sob demanda. A simulação financeira segue no aparelho. A comparação recente usa o mesmo resumo. A referência comercial `r` depende da base de dezembro de 2026 e da divulgação de janeiro de 2027. A ilustração didática de 5% continua identificada como hipótese. A PTAX `p` só vale para o dia aprovado pelo calendário, sem uso de média semanal. O calendário não tem datas homologadas e o modo público não cobra.

## Operação e recuperação

O hook de publicação confere o site, compila o gerador e concilia a última versão pública com a base do core antes de despachar o Pages. A distribuição completa usa a entrada `atualizar=false` para independência das APIs. O agendamento de terça-feira às 10h17 UTC e o despacho com atualização habilitada usam Node 24, sem instalação de pacotes. Os dois fluxos compartilham a mesma fila. O workflow usa o token do próprio Pages, separa a escrita do job de implantação e não responde a push. Só o JSON entra no commit periódico. O pacote do site exclui `.github`.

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
