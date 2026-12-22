<!-- Livra.me · FT-012 · RCF.md · Proprietário -->
# Revisão da experiência do Livra.me

Em 22/12/2026, a FT-012 comparou o cliente local de referência f9804c4 com a implementação em `src/web`. O [pedido](../.ia.rules/state/requests/FT-012/request.md) aplica [U1–U5](../_RCF/interface.md) e [X1–X19](../_RCF/experiencia.md). O [estudo navegável](prototipos/livra/README.md) continua disponível para comparação. O resultado dos testes é local, com exemplos fictícios.

## Percurso para revisão

1. Em **Objetivos**, abra um exemplo e retorne com Escape. Escolha **Quanto vou acumular?**. A primeira parte do formulário mostra a pergunta, o valor a descobrir, o depósito e o prazo. Os grupos seguintes conservam os ajustes, a rentabilidade, a inflação, o histórico e as opções avançadas.
2. Informe R$ 100 por mês durante 12 meses. Selecione uma taxa customizada de 0% e inflação manual de 0%. Abra os ajustes, digite letras no capital inicial, recolha e calcule. O formulário deve reabrir o grupo, focar o campo e manter os demais valores. Corrija para zero.
3. Confira o resultado de R$ 1.200. No gráfico de patrimônio, compare os meses 0, 1 e 12 com o extrato. O controle também acompanha fluxos, rendimento e inflação. Use o atalho para guardar o plano, volte à lista da aba e confira o aviso sobre recarga e exportação.
4. No menu, abra **Mapa do site**. Busque “inflacao” e depois um texto sem correspondência. A pesquisa usa título, grupo e descrição dos itens disponíveis. Limpe a busca para restaurar a lista. Verifique também a ajuda por situação, que restringe os grupos.

## Evidência visual e funcional

Capturas locais sob `tmp/campanha/ft012/{antes,final}/`. Os nomes combinam tema, largura e destino. As diferenças abaixo são frações de pixels distintos em pares de mesmo tamanho, medidas com `visual-evidence.diffPpm`. Elas servem para localizar a revisão visual. A avaliação considera a tarefa executada.

| Região e cenário | Problema observado e mudança conferida | Diferença |
|---|---|---:|
| claro1440inicio · 1440 × 900 | A navegação superior não distinguia o destino ativo. Marcador sob Início, com foto, logo, duas ações e faixa dispensável preservados. | 5,4% |
| claro390mapa · 390 × 844 | A parte inferior da seção anterior aparecia sob o cabeçalho. O mapa parte abaixo da barra, com perguntas agrupadas por fase. | 30,6% |
| claro390xmf · 390 × 844 | Os dois campos principais ficavam depois das projeções. Agora terminam em 616 e 733 px, acima da barra inferior, com Calcular ativo. | 47,3% |
| claro1440xmf · 1440 × 900 | As escolhas ficavam separadas pelo painel de taxas. Pergunta e alvo agora ficam lado a lado, com valores alinhados e taxas logo abaixo. | 29,3% |
| escuro844mais · 844 × 390 | Lista sem categorias. Grupos em até quatro colunas, rolagem interna e aviso fixo. Escape devolve o foco. | 48,4% |
| escuro320site · 320 × 568 | Encontrar uma explicação exigia percorrer grupos. Busca sem acentos, contagem e fechamento acessível durante a rolagem. | 34,4% |
| escuro390conta · 390 × 844 | A duração do armazenamento e o limite não estavam claros. A página explica a lista de dez planos e como continuar em outra visita. | 27,7% |

O primeiro ensaio detectou diferença de cor no seletor sob o ponteiro. A regra geral de realce passou a excluir o combobox. O teste compara ícone, texto, tipografia, cores e fundo da opção e do controle. A medição da capa verifica interseção em ambos os eixos, pois aviso e chamada ocupam colunas diferentes em telas amplas.

## Verificações reproduzíveis

- `npm run build:web` e `npm run test:core` concluíram a tipagem, a distribuição local e 146 testes em 18 arquivos.
- `node tests/telas.mjs` conferiu 124 telas do catálogo e 105 destinos. A matriz de largura cobriu 320, 390, 610, 768, 880, 1024 e 1440 px CSS nos dois temas, sem falhas de rota ou largura.
- `npm run test:ui` percorreu oito perguntas com seleção direta e omissão nos modos público e protegido simulado. A nova jornada cobre toque, teclado, busca, erro em campo recolhido, extrato, gráfico, plano guardado, nome longo, rotação e movimento reduzido.
- `node tests/menu.mjs`, `node tests/selecao.mjs`, `node tests/publico.mjs` e `node tests/comparar.mjs` verificaram o aviso de 12 horas, foco, catálogo isolado, cálculo anônimo e reconciliação dos PDFs. Os arquivos originais de relatório continuaram idênticos no teste de comparação.
- A revisão complementar no Chrome incluiu 568 × 320, 844 × 390, 1024 × 768 e 640 × 400 CSS com densidade 2. Esse último caso aproxima o espaço de 1280 × 800 a 200%. O teste com movimento ativo verificou a capa, o menu e o retorno do foco em dez dimensões. Nos pares de texto sobre superfícies medidos por `visual-evidence.contrastRatio`, o menor contraste foi 5,50 para 1 no claro e 7,63 para 1 no escuro. Os filetes de campo sobre papel atingiram 4,16 e 5,58 para 1.
- A solicitação ao localworker foi de revisão estática independente, em leitura. A evidência de execução acima provém das suítes e capturas do cliente.

## Revisão complementar do seletor e do histórico

A segunda auditoria local leu os dois componentes e os estilos. O relatório deixou de identificar o tratamento de teclado no seletor e a edição do histórico. A revisão no Chrome comparou a versão a09a607 com o ajuste da FT-012. As capturas locais estão em `tmp/campanha/`, com os prefixos `antes-` e `revisto-`.

| Percurso | Antes | Depois |
|---|---|---|
| Abrir rentabilidade, pressionar End e Escape em 568 × 320 | O seletor focado ficava entre −10 e 46 px, atrás da barra de 55 px. | O controle fica entre 65 e 121 px. Escape preserva a escolha e o toque confirma a nova opção. Em `foco568.png`, a mudança se limita à região entre as barras. |
| Alterar o histórico de 120 para 12 meses e pressionar Enter imediatamente | O cálculo usava 120 meses e o resultado desaparecia após a atualização. | A origem do resultado indica 12 meses e a resposta permanece visível após a atualização. Só a consulta em segundo plano aguarda 450 ms. |
| Informar 121 meses, fechar o grupo e enviar | A explicação podia ficar atrás da navegação inferior. | O painel reabre com foco no campo, indicação de erro e mensagem associada. Rótulo, valor e orientação visíveis nas capturas `historico568.png` e `historico320.png`. |

O teste em `tests/navegacao.mjs` verifica o foco em paisagem, a troca por toque, a recuperação do campo e a origem do resultado antes e depois da atualização. A sequência rápida de 36, 60 e 12 meses manteve a última escolha em 320 × 568, 390 × 844, 568 × 320, 844 × 390 e 1440 × 900. A comparação por pixel da lista aberta em 390 e 1440 px não encontrou alteração visual.

Permanecem para homologação o zoom nativo, leitores de tela reais, teclado virtual, dispositivos físicos e outros motores de navegador. A sessão protegida usa dados de teste. Nenhum serviço comercial foi ativado.

## Conferência após publicação

Com a distribuição correspondente em `dist/web`, execute primeiro `node tests/publico.mjs --online` para confirmar o módulo servido e o cálculo anônimo. As verificações seguintes usam https://livra.me/ e perfis descartáveis do Chrome.

- `node tests/telas.mjs --online` compara os destinos do catálogo local com o cliente publicado, em sete larguras e dois temas.
- `node tests/navegacao.mjs --online` exercita os oito objetivos, foco, histórico, gráfico, extrato e retorno. O modo online só admite consultas GET no domínio e recusa a combinação com `--sessao`. As duas suítes guardam as evidências em `tmp/campanha/producao/`.
- `node tests/menu.mjs --online` verifica o aviso, sua validade de 12 horas com relógio simulado, foco e preferências. `node tests/comparar.mjs --online` confere as opções, os resultados e os relatórios.

### Produção em 22/12/2026

A [execução do Pages](https://github.com/livra-me/livra-me.github.io/actions/runs/50966598891) publicou [5322498](https://github.com/livra-me/livra-me.github.io/commit/5322498e8f16a1dda5e6287aa0adcbc19608e026). O módulo `index-BALHUGsL.js` substituiu `index-CzJ5ry2g.js`. O fluxo conferiu 39 arquivos no repositório de distribuição. Os 35 recursos de aplicação consultados por HTTPS coincidiram byte a byte com a entrega após conciliação dos indicadores. O cálculo anônimo com 12 depósitos de R$ 100 e taxas nulas apresentou R$ 1.200,00.

O Chrome percorreu 124 telas e 105 destinos, sete larguras e dois temas sem falhas de largura. Passaram os oito objetivos, a navegação em oito larguras, o menu em seis dimensões e os relatórios de comparação em 390 e 1280 px. Confirmados o seletor visível após Escape em paisagem, a aplicação imediata do histórico e a preservação do gráfico ao voltar do extrato. Em `node tests/trafego.mjs --online`, cada visita sem cache fez uma consulta aos indicadores e as repetições com cache não fizeram nenhuma, inclusive com a conexão limitada.

Foram comparadas 24 capturas locais com as de produção em 320 × 568, 390 × 844, 568 × 320, 768 × 1024, 844 × 390 e 1440 × 900. Em 23 pares houve igualdade de pixels na primeira comparação. Na capa de 1440 px variaram 3.871 pixels na transição da foto. Três repetições mantiveram a geometria dos nove elementos medidos e em duas os pixels também coincidiram. Os arquivos locais ficaram em `tmp/campanha/ft012/`.

O domínio canônico respondeu por HTTPS. O acesso por www ainda passa por HTTP antes de o cliente retornar ao HTTPS, conforme registrado em [Indicadores](indicadores.md). O Chrome preservou a consulta e o destino `#xmf` em ambos os acessos.
