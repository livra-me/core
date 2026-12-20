<!-- Livra.me · FT-008 e FT-009 · 20/12/2026 · adendos 27 a 29 -->
# Auditoria do protótipo Livra.me

[Abrir o estudo](index.html) · [Buscar uma tela](catalogo.html) · [Conferir o IPCA](index.html#referencia) · [Verificação repetível](validacao.cjs)

Ciclo de 20/12/2026. Comparamos a referência preservada em `420357d` com o estudo revisado a partir de `398d27d` e o [RCF](../../../RCF.md) com I10, I11 e X8 em `5e0d069`. Origem nos [critérios de revisão](../../../.ia.rules/state/requests/FT-008/adendo-27.md) e na [atualização da renda](../../../.ia.rules/state/requests/FT-008/adendo-28.md). As telas mostram exemplos educativos e estados simulados. Só a consulta pública do índice de referência usa dados externos automáticos quando há meses elegíveis. A autenticação, a comprovação social, o preço de contratação, o cálculo personalizado e a gestão de assinaturas continuam fora da entrega.

## O que mudou e como conferir

| Tela e região | Problema e requisito | Ajuste e evidência posterior |
|---|---|---|
| Abertura e todas as rotas seguintes | U1, U5, X1. Pausar a fotografia congelava também a entrada dos painéis. A opacidade medida na tela seguinte era zero. | Pausa limitada à imagem. Com movimento permitido, pausar e escolher Calcular mantém o painel visível após 490 ms. Com redução de movimento, a ação redundante some. [Abertura](mockups/abertura.webp) |
| Cabeçalho e barra inferior | U1, U4, X1. A marca desaparecia nas páginas pequenas. Seções filhas perdiam a orientação. A classe do cartão de exemplo limitava a tela de comprovação inteira a 560 px. | Marca areia também com retorno. Seção corrente, títulos por página e menu agrupado. [Comprovação a 1024 px](mockups/prova.webp) sem palavras quebradas letra a letra, [objetivos a 390 px](mockups/objetivos.webp). |
| Leitura, dicas e preferências | U4, X4–6. Links pequenos, dica potencialmente fora da janela, descrição compartilhada e falha de armazenamento pouco visível. | Links sublinhados com área ampliada, Escape, ajuda por toque, rótulo de tema atualizado, aviso em texto e memória temporária. [Preferências](mockups/preferencias.webp). |
| Início, mapa, explicação e planos | X2, X7. Faltava associar a escolha de tempo livre à meta real e explicar a vantagem de inverter a pergunta. | A semana a mais na praia leva à escolha de renda, aporte ou prazo. Comparação de R$ 78,84 e R$ 78,85, sem alegar exclusividade. [Argumento](mockups/comparacao.webp), [matriz compacta](mockups/planos-compacto.webp) e [custos](mockups/custos.webp). |
| Perguntas e cenário | U2, C1–2. Unidades estavam no conteúdo editável. A única saída após editar era restaurar os valores. | Grupos nomeados, etapas, unidades junto ao rótulo, erros relacionados ao campo, revisão do rascunho e restauração separada. [Perguntas](mockups/perguntas.webp), [renda](mockups/renda.webp), [erro de prazo](mockups/erro.webp). |
| Inversão e conferência | C2a, C5a, U2. A fase podia levar a uma resposta genérica sem relação com a pergunta. | Rascunho por origem, escolha ou campo omitido, distinção entre vazio e zero, idades vinculadas, resumo dos dados e indicação expressa se faltar um exemplo. [Modo livre](mockups/livre.webp). Testes de 188 combinações de escolha e omissão, mais o ramo de idades. |
| Acesso e espera | D3, U5, X3. Nova tentativa podia perder o destino. A saída deixava marcadores. Um atalho de navegação no login podia simular entrada. | Entrada restrita à ação identificada. Falha, repetição, cancelamento e retomada sem resposta tardia. Sair limpa os dados temporários do estudo. [Bloqueio sem sessão](mockups/semSessao.webp). |
| Resultado, comparação e gráfico | C3b, C5b, A4, U3. A promessa de detalhamento mensal levava a poucos marcos. Faltavam data e distinção entre edição e resposta. | Data, base bruta, origem, aviso de edição, indicadores separados e tabela mensal em blocos de 12. [Resultado](mockups/resultado.webp), [evolução](mockups/evolucao.webp) e [última página do extrato](mockups/mensal.webp). |
| Aposentadoria | C2b, C4, I8–9. A amostra de saques não permitia conferir meses intermediários ou ausência de base atuarial. | 240 depósitos e 540 saques inspecionáveis. Com a mesma hipótese de 5% de retorno e inflação, a renda real permanece constante. [Na falta de estimativa](mockups/semEstimativa.webp), a idade manual é explicitamente uma hipótese. |
| Viagem | C4b, X7. Era preciso juntar informações de diferentes trechos. | Preço, reserva, cobertura e diferença assinada na mesma [tabela](mockups/cobertura.webp). Preço incomparável fica [sem dado](mockups/semPrecoMeta.webp), sem inferir compra. |
| Configuração e índices | A4, I1–9. Não era possível distinguir a conclusão da atualização da alteração da taxa. | Taxa de comparação, retorno independente, campos inativos e motivos, período de comparação e [referência pronta](mockups/indicePronto.webp). Sem série de mercado autorizada, a referência continua ilustrativa. |
| Cota, assinatura e postagem | P1–10, D3, V1–8. Dia civil ambíguo, cotação sem competência, perda do código ao conferir a mensagem e estados incompletos. | Última hora e últimas 24 horas, competência e consulta fictícias com fuso, código de demonstração preservado, consulta paga explícita e [prazo incerto](mockups/prazoIncerto.webp). Sem concessão ou envio automático. |
| Endereços e falha de script | A1, M3. Abertura podia ficar presa e endereço inválido parecia início. | [Destino desconhecido](mockups/naoEncontrada.webp) e guia HTML sem JavaScript com cinco âncoras. A migração das URLs de produção e os pacotes móveis ficam na FT-005. |
| Valor de renda | I10–11, X8. O número ficava repetido em várias superfícies, sem uma data econômica comum. | [Origem](mockups/referencia.webp), [política central](referencia.js), chamadas, dados de entrada ilustrativos, alternativas, séries e extrato na mesma edição. Casos econômicos abaixo. |

## Decisão econômica e comercial

O IPCA nacional cobre famílias de uma faixa de renda mais ampla que a do INPC. Para uma referência geral de consumo, preferimos o IPCA. Ele não mede o preço exato de uma viagem ou de cada família. [IBGE, inflação e diferenças entre os índices](https://www.ibge.gov.br/explica/inflacao.php).

Adotamos o [número-índice do IPCA, tabela 1737](https://sidra.ibge.gov.br/tabela/1737), variável 2266, nível Brasil. A razão entre dois níveis dispensa a composição de percentuais mensais publicados com menos casas. A origem e a metodologia estão na [página da pesquisa](https://www.ibge.gov.br/estatisticas/economicas/precos-e-custos/9256). O SGS 433 permanece previsto em I6 para a simulação. A taxa futura hipotética de 5% não atualiza a chamada.

A referência é o fechamento de dezembro de 2026. Para o mês publicado M, aplicar `3.000 × índice(M) / índice(2026-12)`. O primeiro mês incluído é janeiro de 2027. Usar a razão original em toda revisão evita acumular o erro do arredondamento. A consulta direta no Chrome à [API do IBGE](https://servicodados.ibge.gov.br/api/v3/agregados/1737/periodos/all/variaveis/2266?localidades=N1%5Ball%5D) em 20/12/2026 retornou JSON de 16.654 caracteres e 564 competências até novembro de 2026. Sem índice-base publicado, a abertura exibe a referência inicial. Nenhuma variação posterior foi observada nesta auditoria.

O número comercial é a centena mais próxima, com empate para a centena par. Perto de R$ 3.000, a diferença máxima de R$ 50 representa cerca de 1,67%. Um passo de R$ 500 poderia afastar a chamada até R$ 250, cerca de 8,33%. Arredondar sempre para cima criaria viés. O limite escolhido de 2% conserva a centena na faixa normal e leva a passos menores em caso de deflação intensa. É uma escolha editorial sujeita a teste com leitores. Não há evidência de conversão comercial medida.

| Valor econômico hipotético | Chamada | Motivo |
|---|---|---|
| R$ 3.201,17 | R$ 3.200 | Redução de R$ 1,17 |
| R$ 3.475,00 | R$ 3.500 | Aumento de R$ 25 |
| R$ 3.250,00 | R$ 3.200 | Empate para o múltiplo par |
| R$ 2.899,00 | R$ 2.900 | A deflação também altera o exemplo |
| R$ 2.050,00 | R$ 2.050 | A centena se afastaria mais de 2% |

A tela de origem mostra a equivalência econômica em centavos e a diferença para a chamada. Esta última é a renda escolhida para os roteiros, inclusive o custo futuro, o primeiro e o último saque. Não há uma segunda aproximação comercial nos depósitos, saldos ou saques. O fluxo com taxas iguais utiliza a razão anual 21/20 a cada aniversário, fator mensal com 60 casas e desempate par em centavos. T5, a viagem de R$ 6 mil, o orçamento de manutenção e os preços comerciais mantêm bases próprias. O saldo de R$ 3.000 que aparece no sexto mês de uma viagem de R$ 500 mensais é independente da renda.

Desde fevereiro de 2027, consulta ao abrir, retomar ou passar para outro dia elegível. O relógio é verificado a cada minuto na página visível. A leitura é compartilhada em memória pelo documento. Com o mês anterior disponível, nova consulta automática na próxima virada mensal. Se faltar publicação, nova tentativa no dia seguinte, em até 24 horas com a tela ativa. O estado identifica a última competência ou a referência histórica. Sem dados na reabertura offline, volta a base identificada. A página não persiste série, valor digitado ou identidade. O IBGE recebe uma requisição pública e os metadados normais de rede, sem credenciais, referenciador ou valores pessoais. A permissão de conexão do estudo limita o endereço à série escolhida.

## Validação e limites

Em Chrome 159.0.8154.110, a matriz cobre 124 rotas em dois temas e 11 janelas CSS, com 2.728 combinações. Tamanhos em pares de largura e altura, em px, 320×568, 390×844, 610×856, 768×1024, 880×570, 1024×768, 1440×900, 844×390, 568×320, 640×400 e 320×275. Sem estouro horizontal da página, sobreposição dos controles do cabeçalho ou nome de ação ausente nas verificações. O catálogo é verificado à parte. A matriz não garante ausência de toda sobreposição em qualquer navegador.

Para repetir a parte determinística, na raiz com Chrome e playwright-core disponíveis, execute `node docs/prototipos/livra/validacao.cjs`. O ensaio usa os arquivos do estudo, bloqueia acesso externo, injeta respostas de teste e fixa o relógio. Inclui falha HTTP 503 deliberada, recuperação, concorrência de 20 chamadas numa página, oito verificações de regra, nove rejeições e seis cenários de renda. Os 2.471 registros mensais correspondem à referência inicial dos nove guiados mais os 780 meses do percurso de longo prazo.

A inspeção acionou por eventos do DOM 471 destinos internos e 37 interações locais ou condicionais na área principal, verificou 566 dicas, 55 campos habilitados e 174 opções no estado inicial. A contagem contém repetições por origem. As duas referências de autoria e repositório foram verificadas sem sair da página. A terceira, de contratação, foi testada em nova aba com destino interceptado. As verificações adicionais no Chrome incluíram mouse e teclado, pausa, troca de rota, foco e Escape, login ilustrativo, erro e cancelamento, rascunhos, salvos, avaliação, exclusão, recusa e revisão de tema em origem local HTTP, falha de armazenamento e da biblioteca, busca no catálogo e guia sem script. A reprodução de 640×400 com densidade 2 e a janela útil reduzida a 390×305 são aproximações de reflow e teclado.

**Aceite em aberto.** Falta sessão com usuários leigos, leitor de tela, teclado móvel real, zoom nativo a 200%, outros motores e revisão WCAG 2.2 AA completa. A inspeção heurística não demonstra eficácia de marketing. Testar sem ajuda se o leitor distingue custo projetado de preço confirmado, explica o centavo de T5, identifica o último saque real, entende a cota e localiza a fonte da referência. Os SVGs e o Figma preservam estudos anteriores. O HTML e as capturas desta revisão são a referência vigente.

A implementação de produto permanece suspensa. Os estados em tela não homologam login, cobrança, verificação social, proteção de registros, integração de mercado, margem atuarial, operações de motor C/N/T, distribuição A/M, coordenação entre abas ou licenças. Esses requisitos de infraestrutura não têm efeito operacional no protótipo. A entrada livre só confere a pergunta e os dados. Os exemplos com taxa e calendário não resolvem entradas pessoais. O limite de leitura, CORS e a disponibilidade real de dados futuros exigem verificação em cada canal. Sem o mês-base não é possível homologar a primeira atualização real.

## Preço e encaminhamento à contratação

As alterações [do preço mensal](../../../.ia.rules/state/requests/FT-006/adendo-02.md) e [da navegação](../../../.ia.rules/state/requests/FT-006/adendo-03.md) atingem P2, P7, P9, A12 e X2. O estudo gera os preços a partir de [comercial.js](comercial.js) com a mesma PTAX ilustrativa. USD 2 × 5,1234 = R$ 10,2468, exibidos como R$ 10,25. O anual permanece em USD 12 e R$ 61,48. O teste cobre empates em ambos os sentidos. A [ação externa](mockups/contratacao.webp) identifica o domínio e a nova aba. Também é possível chegar à comparação pela [consulta](index.html#assinatura).

Em 20/12/2026 o teste HTTPS de assinatura.jcem.pro não resolveu o nome no DNS. A validação no Chrome interceptou o endereço antes do acesso externo e comprovou a abertura por clique, GET sem parâmetros, corpo ou referenciador, isolamento da janela, manutenção da tela de origem e rejeição de destinos inválidos. A disponibilidade real do portal, titularidade, certificado e operação de contratação permanecem pendentes. Nenhum site externo foi criado ou alterado.

## Relatório financeiro A4

O [adendo 29](../../../.ia.rules/state/requests/FT-008/adendo-29.md) acrescentou C8, C9 e X9 em 17d670b. O extrato anterior terminava na tela. Agora [o painel](mockups/pdf.webp) do [plano de aposentadoria](index.html#acumularReal), os resultados guiados e a evolução permitem baixar o exemplo selecionado. Rascunhos, autenticação e cálculo personalizado permanecem fora dos arquivos. A geração é local e não grava o relatório no serviço. Um arquivo salvo no dispositivo fica sob controle do leitor.

- [Projeção](referencia.js). Para 5% ao ano de inflação e de retorno líquido, a meta de 540 saques de R$ 3.000 em moeda da base exige, em 240 depósitos, R$ 6.930,09 iniciais com reajuste anual padrão ou R$ 10.592,16 fixos. A opção mensal reproduz o cenário anterior. O cálculo desconta cada depósito para a data inicial, dimensiona a parcela e mantém precisão interna. A base dos saques incorpora cada ano já transcorrido. Até o vencimento soma-se apenas a inflação residual por composição. Sem repetir a inflação na virada.
- [Apresentação](relatorio.js) e [exportação](pdf.js). Horizonte, taxas, contribuição inicial, primeira retirada, transportes entre folhas e fechamento são derivados da mesma série da tela. A coluna de correção mostra quanto já está incorporado à parcela em relação à origem. Os juros publicados, movimentos arredondados e saldos podem produzir um centavo de diferença mensal. O ajuste é separado, limitado e nunca reinvestido. Em T5 o ganho de R$ 53,82 compreende R$ 53,81 de juros mensais impressos e R$ 0,01 de conciliação. O mesmo princípio explica a soma dos lançamentos no exemplo longo.
- [Acumulação](output/pdf/livra-me-sonho.pdf). Até 15 meses em uma única página. [Aposentadoria](output/pdf/livra-me-aposentadoria.pdf). Uma página de leitura seguida de sete páginas de extrato em duas colunas, com até 112 lançamentos por página. O gráfico inclui o capital inicial e cada saldo de fechamento em escala linear, com marco no último aporte. No exemplo anual, após o saque 540 sobram R$ 30,34 nominais por causa da escolha inicial em centavos. Esse valor é diferente da soma dos ajustes de apresentação.

### Extrato em duas colunas

O [adendo 30](../../../.ia.rules/state/requests/FT-008/adendo-30.md) reduz o exemplo de 780 meses de 16 para 8 páginas A4. A capa de referência de dezembro de 2026 conserva gráfico, premissas e totais de 00e09f1. Só muda a paginação na capa. O texto monetário do extrato passa de 8,7 para 8,8 pontos e a entrelinha de 11,04 para pelo menos 11,07 pontos. A faixa de 13 pontos entre as duas colunas separa os blocos.

- **C9.** Ler de cima para baixo, primeiro à esquerda. O saldo anterior é a abertura da coluna ou o fechamento da linha imediatamente acima. A soma do fluxo assinado, juros e ajuste sobre esse saldo produz o novo saldo. Como as fases são exclusivas, o fluxo positivo representa depósito e o negativo, saque. A correção incorporada continua visível sem duplicar seu efeito. O fechamento de cada coluna retorna como abertura da seguinte.
- **X9.** O teste lê cada coluna isoladamente, confere as datas e os sinais, reconstrói todos os centavos e verifica a transferência entre colunas e páginas. A extração exige seis campos por linha e separação horizontal de pelo menos 3,99 pontos, considerando a precisão das coordenadas. Foram inspecionadas a abertura, a transição no mês 241 e a página final em escala de cinza. O exemplo curto permaneceu idêntico byte a byte.
- **Limite de largura.** A diagramação compacta depende da largura real dos números. Se o espaço for insuficiente, o documento usa o formato largo de uma coluna. Com a mesma hipótese de 5% ao ano, rendas de teste de R$ 3.000, R$ 3.200, R$ 3.500 e R$ 4.100 couberam em oito páginas. R$ 5.000 exigiram a alternativa de 16 páginas para manter os centavos legíveis.

### Escolha entre o extrato mensal e o anual

O [adendo 31](../../../.ia.rules/state/requests/FT-008/adendo-31.md) acrescenta um [seletor no painel A4](mockups/anual.webp). Recomendamos o mensal como padrão para conferir os lançamentos e o [anual sintético](output/pdf/livra-me-aposentadoria-anual.pdf) para comparar períodos. O ajuste dos depósitos é independente da apresentação. Mudar a opção não altera o cenário nem marca o formulário como editado. O nome do arquivo distingue as duas escolhas.

O consolidado usa o ano civil e indica os meses incluídos. Cada linha conserva a primeira abertura, o último fechamento e a soma em centavos de cada movimento mensal publicado, sem outro arredondamento. Depósitos e saques ficam separados inclusive em um ano com as duas fases. A coluna de correção soma valores já incluídos nas parcelas. Para conferir cada lançamento individual, baixar a versão detalhada. No exemplo de 780 meses, o anual ocupa duas páginas, com 14 anos na primeira e 51 na segunda. O gráfico preserva o início e todos os meses.

### Reprodução da conferência

Na raiz, executar `node docs/prototipos/livra/validar-pdf.cjs` com Chrome e playwright-core disponíveis e permissão de download. Depois executar `python docs/prototipos/livra/conferir-pdf.py` com pdfplumber e as asserções habilitadas. Os arquivos de teste ficam em `tmp/pdfs`. A primeira etapa baixa cada um dos nove guiados e três calendários de longo prazo em ambos os formatos com o relógio em dezembro de 2026. Acrescenta outro par com base fictícia de junho de 2027 para exercitar anos parciais e transição em julho de 2047. Também verifica a mensagem de bloqueio em caso de saldo deliberadamente incompatível. O download precisou de uma sessão local do Chrome fora do ambiente restrito.

A segunda etapa usa Decimal com 90 dígitos, capitalização independente até a transição e fluxo nominal mensal. Confere a parcela vizinha, os 540 saques de cada calendário, calendários civis, centavos, saldos, transportes e totais. No mês 36 da variante mensal, 28.130.287,5 centavos exigem empate para o par. A conferência usa o fator anual exato nessa fronteira para evitar ruído da raiz mensal. A leitura dos 26 PDFs confirmou 4.811 lançamentos mensais, 403 linhas anuais e 4.824 pontos por formato. A tolerância geométrica em relação à fórmula é de 0,006 ponto. Entre as duas versões de cada par exigimos igualdade exata das coordenadas. Todas as 80 páginas (59 mensais e 21 anuais) têm 595,28 × 841,89 pontos e texto dentro das margens verificadas. Inspeção de páginas renderizadas com Poppler incluiu o plano curto, a abertura, a transição e o fim do plano com reajuste anual. Também foram inspecionados os dois lados da transferência entre páginas no consolidado e o ano misto em escala de cinza. A validação de impressão foi digital. Impressoras físicas, acessibilidade do PDF com leitor de tela e visualizadores móveis permanecem sem homologação.

## Divulgação e conferência sob demanda

Adendos 32–35, [matriz das redes e alternativas](../../redes.md). O inventário conta o primeiro quadro síncrono de cada rota. O seletor de rede e os controles que dependem de material são exercitados à parte. Para repetir com Chrome, playwright-core e sharp disponíveis, execute `node docs/prototipos/livra/validar-social.cjs`. O teste reproduz uma origem segura interceptada, sem sair da máquina, e uma abertura em arquivo local.

| Falta ou risco | Correção e norma | Evidência e alcance |
|---|---|---|
| Mensagem fictícia genérica e promessa ambígua | [Escolha e prévia](mockups/compartilhar.webp) por rede, texto de divulgação, arquivo, cópia, envio voluntário, retorno distinto de prova. D3.11–12 e X10 | Seis textos, seis conjuntos de metadados, dimensões e transferência simulada das 18 combinações com seis JPEGs. Conferência visual das proporções. Erro de imagem, cancelamento e alternativa local. Não se publicou nem se comprovou conteúdo real. |
| Endereço de exemplo sugeria uma verificação possível | [Checagem](mockups/checandoPost.webp), pendência, exemplo de recusa, hipótese de sucesso separada. D3.6–13 | Pré-condições locais, autoria, mídia, visibilidade, prazos exatos de 30 min e 240 h, repetição e troca de sessão com dados sintéticos. Não há prova externa, emissão ou consumo global. |
| Retorno do portal sem caminho de revisão | [Retorno](mockups/retornoPlano.webp), revalidação explícita e [pendência](mockups/planoPendente.webp). P3–4, P9, V2–8 | URL com sucesso forjado ignorada, offline, troca de titular, edição antiga, intervalo semiaberto e revogação em exemplos isolados. Classificação após uma leitura hipotética, sem infraestrutura de assinatura, vínculo ou verificação criptográfica real. |
| Vantagem anual ausente | [Comparativo](mockups/vantagem.webp) segundo P11 | USD 12 / 12 = USD 1. Economia de 50% sobre USD 24. R$ 5,1234 arredonda para R$ 5,12 na taxa fictícia. Casos sem taxa, preço não positivo ou razão não representável omitem o destaque. |
| Geração antecipada e dependências opcionais | X11, séries sob demanda, descarte de objetos temporários e módulo de PDF separado | Abertura sem módulos sociais, de verificação, preferências ou exportação e sem construir a série de 780 meses. Nenhuma imagem social antes da escolha. Falha ao carregar o PDF, nova solicitação e saída da tela. Repetido o ensaio dos 26 arquivos, 80 páginas, 4.811 meses, 403 linhas anuais e 4.824 pontos por formato. |

A autorização de campanha por plataforma e formato, a leitura oficial direta, CORS, verificação de consentimento e concorrência real entre aparelhos permanecem pendentes. A indicação de 90 dias ficou apenas em avaliação por decisão do DEV. Não há leitura de código de indicação, rastreamento ou caminho alternativo para receber crédito.

## Descoberta e cartões sociais

[Adendo 36](../../../.ia.rules/state/requests/FT-008/adendo-36.md) · [X12–13](../../../_RCF/experiencia.md) · [Validação repetível](validar-seo.cjs). A raiz não tinha metadados sociais. As páginas auxiliares só declaravam parte dos campos e a imagem anterior divergia do hero. A [nova composição](mockups/previa.webp) usa a praia, a marca areia, a pergunta e o traço rosa originais. Conferimos os seis formatos visualmente e ajustamos o contraste atrás da marca.

No Chrome local, a raiz e seis páginas auxiliares foram lidas com JavaScript desabilitado. Conferimos também o bloco indexável separado, a exclusão do catálogo, a igualdade de canonical e og:url, os grupos de imagem, texto alternativo, Twitter Cards, título após hidratação e ausência de consulta de imagem OG na abertura. O conteúdo cabe nos recortes centrais de 1200 × 627, 1200 × 600 e 630 × 630 da imagem ampla. Duas gerações produziram o mesmo [manifesto](compartilhar/artes/manifesto.json). Os JPEGs passaram de 2.396.882 para 792.078 bytes no conjunto, redução de 66,95%. A regressão do catálogo manteve 124 telas e 2.728 combinações.

Os endereços públicos não passaram na verificação do nome do certificado. Os testes locais não comprovam publicação, rastreamento, índice ou fidelidade da representação dentro de redes reais. [Condições de aceite e operação](../../descoberta.md).

## Inventário por tela

Os controles incluem botões, links, seletores e entradas visíveis em main na abertura isolada a 320 px, inclusive controles temporariamente inativos. Destinos distintos no estado inicial, mais conferência válida após indicar o campo. Cabeçalho, barra inferior, dicas, atalhos contextuais e variações de plano são compartilhados e não são contados como telas adicionais. Os requisitos na tabela são os principais grupos aplicáveis por percurso.

| Tela | RCF | Controles | Destinos internos |
|---|---|---:|---|
| [E se toda segunda-feira fosse sua?](index.html#inicio) | U1/U4, X1–4, X7, A1 | 24 | escolha, mapa, porque, referencia, roteiroReal, viagemReal, reservaReal, inflacao, poder, cenario, aposentar, sonho, projeto |
| [O melhor da viagem? Poder ficar.](index.html#porque) | U1/U4, X1–4, X7, A1 | 16 | roteiroReal, viagemReal, reservaReal, inflacao, poder, cenario, mapa, referencia |
| [O que você quer conquistar?](index.html#mapa) | U1/U4, X1–4, X7, A1 | 5 | aposentar, sonho, projeto, escolha, porque |
| [E se você pudesse tirar seis meses para si?](index.html#projeto) | U1/U4, X1–4, X7, A1 | 6 | cenario, reservaReal, custo, mapa |
| [Quando dá para viajar?](index.html#sonho) | U1/U4, X1–4, X7, A1 | 5 | cenario, viagemReal, custo, mapa |
| [Quando o salário pode virar uma escolha?](index.html#aposentar) | U1/U4, X1–4, X7, A1 | 9 | cenario, roteiroReal, longevidade, poder, mapa |
| [Explore o Livra.me](index.html#menu) | U1/U4, X1–4, X7, A1 | 9 | conta, ajustes, salvos, precos, sobre, site, ajuda, porque, custos |
| [Mapa do site](index.html#site) | U1/U4, X1–4, X7, A1 | 12 | porque, mapa, escolha, conta, precos, ajustes, sobre, avisos, ajuda, referencia, inicio, custos |
| [Uma decisão por vez](index.html#guia) | U1/U4, X1–4, X7, A1 | 5 | roteiroReal, mapa, padroes, porque, escolha |
| [Como funciona?](index.html#ajuda) | U1/U4, X1–4, X7, A1 | 7 | escolha, glossario, avisos, guia, estados, mapa, site |
| [Entenda a conta](index.html#glossario) | U1/U4, X1–4, X7, A1 | 2 | padroes, ajuda |
| [Explore outras situações](index.html#estados) | U1/U4, X1–4, X7, A1 | 12 | boot, processando, falhaLogin, offline, atualizacao, excecoes, acesso, semcotacao, naoEncontrada, semSessao, prazoIncerto, ajuda |
| [Preparando o Livra.me](index.html#boot) | U1/U4, X1–4, X7, A1 | 1 | skeleton |
| [Preparando os caminhos](index.html#skeleton) | U1/U4, X1–4, X7, A1 | 1 | inicio |
| [Esta tela não existe](index.html#naoEncontrada) | U1/U4, X1–4, X7, A1 | 2 | site, inicio |
| [Quanto custa viver no seu ritmo?](index.html#roteiroReal) | U2–3, X7–8, C2–4, I8–11 | 3 | acumularReal, longevidade, referencia |
| [O que guardar nos próximos 20 anos?](index.html#acumularReal) | U2–3, X7–8, C2–4, I8–11, X9, C8–9 | 6 | viradaReal, aporteFixo, referencia |
| [E se o depósito ficar congelado?](index.html#aporteFixo) | U2–3, X7–8, C2–4, I8–11 | 3 | aportes, acumularReal, referencia |
| [Chegou aos 60. E agora?](index.html#viradaReal) | U2–3, X7–8, C2–4, I8–11, X9, C8–9 | 6 | saquesReais, acumularReal, referencia |
| [O que cada saque paga?](index.html#saquesReais) | U2–3, X7–8, C2–4, I8–11, X9, C8–9 | 11 | ultimoReal, saldoReal, porque, referencia |
| [O saldo aumentou. A renda dura mais?](index.html#saldoReal) | U2–3, X7–8, C2–4, I8–11, X9, C8–9 | 7 | roteiroReal, ultimoReal, sequencia, referencia |
| [A última retirada paga as mesmas contas.](index.html#ultimoReal) | U2–3, X7–8, C2–4, I8–11, X9, C8–9 | 6 | escolha, longevidade, referencia |
| [A viagem de R$ 6 mil ainda vai caber?](index.html#viagemReal) | U2–3, X7–8, C2–4, I8–11 | 2 | cotacaoMeta, sazonal |
| [O pacote ficou mais caro.](index.html#cotacaoMeta) | U2–3, X7–8, C2–4, I8–11 | 2 | reverMeta, semPrecoMeta |
| [Ainda não dá para confirmar a compra.](index.html#semPrecoMeta) | U2–3, X7–8, C2–4, I8–11 | 2 | cotacaoMeta, viagemReal |
| [Como fechar a diferença?](index.html#reverMeta) | U2–3, X7–8, C2–4, I8–11 | 2 | mapa, viagemReal |
| [Por quantos meses as contas estão cobertas?](index.html#reservaReal) | U2–3, X7–8, C2–4, I8–11 | 2 | projeto, inflacao |
| [De onde vem a renda do exemplo?](index.html#referencia) | U2–3, X7–8, C2–4, I8–11 | 2 | porque, inflacao |
| [Se os preços subirem como em 2024?](index.html#inflacao) | U2–3, X7–8, C2–4, I8–11 | 3 | custo, poder, referencia |
| [E se você viver até os 105?](index.html#longevidade) | U2–3, X7–8, C2–4, I8–11 | 4 | sequencia, calendario, poder, referencia |
| [Ainda não há prazo estimado](index.html#semEstimativa) | U2–3, X7–8, C2–4, I8–11 | 2 | calendario, longevidade |
| [O último saque vai pagar as mesmas contas?](index.html#poder) | U2–3, X7–8, C2–4, I8–11 | 7 | roteiroReal, inflacao, sequencia, correcao, longevidade, porque, referencia |
| [Você juntou R$ 6 mil. Dá para viajar?](index.html#custo) | U2–3, X7–8, C2–4, I8–11 | 4 | viagemReal, inflacao, sonho, poder |
| [Qual é a sua pergunta?](index.html#escolha) | U2–5, X1–4, C1–5, N2 | 7 | cenario, renda, porque, livre, mapa |
| [Renda e aposentadoria](index.html#renda) | U2–5, X1–4, C1–5, N2 | 7 | cenario, roteiroReal, livre |
| [O que falta descobrir?](index.html#livre) | U2–5, X1–4, C1–5, N2 | 6 | inversao, cenario, escolha |
| [Qual valor você procura?](index.html#inversao) | U2–5, X1–4, C1–5, N2 | 14 | livre, referencia, conferencia |
| [Confira a pergunta](index.html#conferencia) | U2–5, X1–4, C1–5, N2 | 3 | escolha, inversao, referencia |
| [Quanto guardar por mês?](index.html#cenario) | U2–5, X1–4, C1–5, N2 | 12 | login, avancado, escolha, inversao |
| [Mais opções](index.html#avancado) | U2–5, X1–4, C1–5, N2 | 10 | glossario, indices, aportes, correcao, imposto, calendario, padroes, cenario |
| [Conferindo o cenário](index.html#processando) | U2–5, X1–4, C1–5, N2 | 3 | cenario, resultado, offline |
| [R$ 78,85 por mês](index.html#resultado) | U2–5, X1–4, C1–5, N2, X9, C8–9 | 13 | franquia, doacao, detalhes, series, custo, reservaReal, cenario, escolha, avaliar, compartilhar |
| [Quanto guardar por mês?](index.html#detalhes) | U2–5, X1–4, C1–5, N2, X9, C8–9 | 7 | comparacao, series, hipoteses, resultado, cenario |
| [Evolução da reserva](index.html#series) | U2–5, X1–4, C1–5, N2, X9, C8–9 | 9 | comparacao, resultado |
| [O que a taxa muda?](index.html#comparacao) | U2–5, X1–4, C1–5, N2 | 2 | series, indices |
| [Minhas simulações](index.html#salvos) | U2–5, X1–4, C1–5, N2 | 3 | escolha, armazenamento, referencia |
| [Quando não há uma resposta única](index.html#excecoes) | U2–5, X1–4, C1–5, N2 | 9 | invalida, semSolucao, semIgualdade, multiplas, indeterminada, inconclusiva, cancelada, obsoleta, cenario |
| [Confira os campos](index.html#invalida) | U2–5, X1–4, C1–5, N2 | 4 | cenario, excecoes |
| [A meta não fecha](index.html#semSolucao) | U2–5, X1–4, C1–5, N2 | 2 | cenario, excecoes |
| [Entre dois centavos](index.html#semIgualdade) | U2–5, X1–4, C1–5, N2 | 2 | cenario, excecoes |
| [Há mais de uma resposta](index.html#multiplas) | U2–5, X1–4, C1–5, N2 | 2 | cenario, excecoes |
| [Não há uma taxa única](index.html#indeterminada) | U2–5, X1–4, C1–5, N2 | 2 | cenario, excecoes |
| [Não foi possível confirmar](index.html#inconclusiva) | U2–5, X1–4, C1–5, N2 | 2 | cenario, excecoes |
| [Cálculo cancelado](index.html#cancelada) | U2–5, X1–4, C1–5, N2 | 2 | cenario, excecoes |
| [Você alterou o cenário](index.html#obsoleta) | U2–5, X1–4, C1–5, N2 | 2 | cenario, excecoes |
| [Como saber se a renda cabe?](index.html#hipoteses) | U2–5, X1–4, C1–5, N2 | 2 | sequencia, porque |
| [Padrões de cálculo](index.html#padroes) | A4, I1–9, C1–4, U2–3 | 6 | indices, correcao, imposto, calendario, ajustes, cenario |
| [Qual taxa usar?](index.html#indices) | A4, I1–9, C1–4, U2–3 | 13 | comparacao, janela, fontes, inflacao, sequencia, padroes, cenario, avancado |
| [Período de comparação](index.html#janela) | A4, I1–9, C1–4, U2–3 | 4 | inflacao, indices |
| [De onde vêm as taxas?](index.html#fontes) | A4, I1–9, C1–4, U2–3 | 4 | atualizacao, falhaDados, inflacao, indices |
| [Atualizando a referência](index.html#atualizacao) | A4, I1–9, C1–4, U2–3 | 3 | indicePronto, cenario, falhaDados |
| [Série indisponível](index.html#falhaDados) | A4, I1–9, C1–4, U2–3 | 2 | indices, atualizacao |
| [A referência está pronta](index.html#indicePronto) | A4, I1–9, C1–4, U2–3 | 2 | indices, cenario |
| [Dinheiro de hoje ou de amanhã?](index.html#correcao) | A4, I1–9, C1–4, U2–3 | 13 | aportes, inflacao, custo, poder, padroes, cenario, avancado |
| [Todo mês cabe a mesma parcela?](index.html#aportes) | A4, I1–9, C1–4, U2–3 | 9 | roteiroReal, aporteFixo, sazonal, avancado, cenario |
| [E se eu pular dois meses?](index.html#sazonal) | A4, I1–9, C1–4, U2–3 | 2 | custo, aportes |
| [E se a queda vier primeiro?](index.html#sequencia) | A4, I1–9, C1–4, U2–3 | 3 | hipoteses, liquido, poder |
| [Quanto do ganho fica comigo?](index.html#liquido) | A4, I1–9, C1–4, U2–3 | 2 | imposto, sequencia |
| [Quanto sobra após o imposto?](index.html#imposto) | A4, I1–9, C1–4, U2–3 | 6 | liquido, padroes, cenario, avancado |
| [Quando começa a renda?](index.html#calendario) | A4, I1–9, C1–4, U2–3 | 13 | roteiroReal, longevidade, semEstimativa, padroes, cenario, avancado |
| [Do seu jeito](index.html#ajustes) | X5–6, D3, A3, M3 | 6 | preferencias, privacidade, padroes, armazenamento, inicio |
| [Lembrar o tema?](index.html#preferencias) | X5–6, D3, A3, M3 | 3 | privacidade, ajustes |
| [Acesso e dados](index.html#conta) | X5–6, D3, A3, M3 | 7 | login, armazenamento, exclusao, acesso, perfil, privacidade, salvos |
| [Entrar no Livra.me](index.html#login) | X5–6, D3, A3, M3 | 6 | perfil, privacidade, precos, escolha, offline, falhaLogin |
| [Olá, Alex](index.html#perfil) | X5–6, D3, A3, M3 | 5 | conta, desvincular, exclusao, direitos |
| [Você tem o controle](index.html#privacidade) | X5–6, D3, A3, M3 | 5 | preferencias, conta, avisos, direitos, menu |
| [Seus dados e seus direitos](index.html#direitos) | X5–6, D3, A3, M3 | 4 | armazenamento, perfil, recuperar, privacidade |
| [Dados neste aparelho](index.html#armazenamento) | X5–6, D3, A3, M3 | 4 | preferencias, salvos, limpar, conta |
| [Descartar os rascunhos?](index.html#limpar) | X5–6, D3, A3, M3 | 2 | limpo, armazenamento |
| [Rascunhos descartados](index.html#limpo) | X5–6, D3, A3, M3 | 2 | salvos, conta |
| [Desvincular o Google?](index.html#desvincular) | X5–6, D3, A3, M3 | 2 | perfil, recuperar |
| [Antes de excluir](index.html#exclusao) | X5–6, D3, A3, M3 | 3 | reautenticar, direitos, conta |
| [Confirme que é você](index.html#reautenticar) | X5–6, D3, A3, M3 | 2 | confirmarExclusao, perfil |
| [Última confirmação](index.html#confirmarExclusao) | X5–6, D3, A3, M3 | 2 | perfil, excluida |
| [Conta excluída no exemplo](index.html#excluida) | X5–6, D3, A3, M3 | 1 | inicio |
| [A entrada não foi concluída](index.html#falhaLogin) | X5–6, D3, A3, M3 | 2 | login, cenario |
| [Entre de novo para calcular](index.html#semSessao) | X5–6, D3, A3, M3 | 2 | login, cenario |
| [Você está sem internet](index.html#offline) | X5–6, D3, A3, M3 | 6 | prova, indisponivel, franquia, prazoIncerto, login, mapa |
| [Planos e preços](index.html#precos) | P1–11, D3, V1–8, X10–11 | 7 | cotacao, prova, retornoPlano, assinatura, porque, custos |
| [Por que o valor muda?](index.html#cotacao) | P1–10, D3, V1–8 | 3 | semcotacao, assinatura, precos |
| [Conversão em reais indisponível](index.html#semcotacao) | P1–10, D3, V1–8 | 3 | escolha, cotacao, precos |
| [Seu acesso](index.html#acesso) | P1–11, D3, V1–8, X10–11 | 5 | franquia, compartilhar, assinatura, precos, conta |
| [Mais 2 cálculos nesta hora](index.html#franquia) | P1–10, D3, V1–8 | 5 | limite, prova, ajuda, escolha, acesso |
| [Uma pausa na cota](index.html#limite) | P1–10, D3, V1–8 | 4 | franquia, prova, precos, cenario |
| [Por que o bônus está indisponível?](index.html#prova) | P1–11, D3, V1–8, X10–11 | 4 | verificar, privacidade, desafio, franquia |
| [Como funcionaria o código?](index.html#desafio) | P1–11, D3, V1–8, X10–11 | 3 | compartilhar, retornoSocial, franquia |
| [Como verificar uma postagem?](index.html#verificar) | P1–11, D3, V1–8, X10–11 | 5 | bonus, provaFalhou, offline, checandoPost, franquia |
| [Não conseguimos confirmar](index.html#provaFalhou) | P1–11, D3, V1–8, X10–11 | 2 | desafio, franquia |
| [Como ficariam seus 10 dias](index.html#bonus) | P1–11, D3, V1–8, X10–11 | 2 | franquia, acesso |
| [Seu plano está válido?](index.html#assinatura) | P1–11, D3, V1–8, X10–11 | 9 | precos, vigente, expirada, futura, ausente, revogada, indisponivel, validandoPlano, recuperar |
| [Plano anual vigente](index.html#vigente) | P1–10, D3, V1–8 | 2 | assinatura, escolha |
| [A vigência terminou](index.html#expirada) | P1–10, D3, V1–8 | 2 | assinatura, franquia |
| [Seu plano ainda não começou](index.html#futura) | P1–10, D3, V1–8 | 2 | assinatura, franquia |
| [Nenhum plano confirmado](index.html#ausente) | P1–10, D3, V1–8 | 2 | assinatura, franquia |
| [Direito revogado](index.html#revogada) | P1–10, D3, V1–8 | 2 | assinatura, franquia |
| [Direito não confirmado](index.html#indisponivel) | P1–10, D3, V1–8 | 2 | assinatura, franquia |
| [Recupere seu vínculo](index.html#recuperar) | P1–10, D3, V1–8 | 2 | perfil, assinatura |
| [Precisamos confirmar o prazo](index.html#prazoIncerto) | P1–10, D3, V1–8 | 2 | acesso, franquia |
| [Livra.me](index.html#sobre) | U3–4, X2, A5, A10 | 5 | creditos, porque, custos |
| [Créditos e licenças](index.html#creditos) | U3–4, X2, A5, A10 | 3 | privacidade, licenca, sobre |
| [Custos de manutenção](index.html#custos) | U3–4, X2, A5, A10 | 1 | historico |
| [Como a estimativa foi feita](index.html#historico) | U3–4, X2, A5, A10 | 1 | custos |
| [Avisos e termos](index.html#avisos) | U3–4, X2, A5, A10 | 5 | termos, licenca, privacidade, doacao, menu |
| [Condições de uso](index.html#termos) | U3–4, X2, A5, A10 | 4 | franquia, precos, privacidade, avisos |
| [O que você pode reutilizar](index.html#licenca) | U3–4, X2, A5, A10 | 3 | creditos, sobre, avisos |
| [Ajude a manter o Livra.me](index.html#doacao) | U3–4, X2, A5, A10 | 2 | avisos, custos |
| [O exemplo ajudou?](index.html#avaliar) | U3–4, X2, A5, A10 | 8 | resultado, sobre |
| [Que sonho vale planejar?](index.html#compartilhar) | P1–11, D3, V1–8, X10–11 | 2 | retornoSocial, resultado |
| [Seu acesso continua igual](index.html#retornoSocial) | P1–11, D3, V1–8, X10–11 | 2 | verificar, compartilhar |
| [É possível conferir a publicação?](index.html#checandoPost) | P1–11, D3, V1–8, X10–11 | 2 | pendenteSocial, verificar |
| [Nenhum bônus concedido](index.html#pendenteSocial) | P1–11, D3, V1–8, X10–11 | 2 | franquia, prova |
| [Já voltou da contratação?](index.html#retornoPlano) | P1–11, D3, V1–8, X10–11 | 2 | validandoPlano, precos |
| [Conferir o acesso pago](index.html#validandoPlano) | P1–11, D3, V1–8, X10–11 | 2 | planoPendente, assinatura |
| [Direito não confirmado](index.html#planoPendente) | P1–11, D3, V1–8, X10–11 | 2 | validandoPlano, assinatura |
