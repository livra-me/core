<!-- Livra.me | FT-009 | RCF U1–U5 e X1–X7 -->
# Livra.me · E se toda segunda-feira fosse sua?

[Abrir o protótipo navegável](index.html) · [Catálogo pesquisável de 124 telas](catalogo.html) · [Comparar decisões](index.html#porque) · [Arquivo de design no Figma](https://www.figma.com/design/oVUAqUz5EAGduiVJSAVN1k?node-id=6-98)

[Auditoria por tela, mudanças e limites](auditoria-ui.md) · [Referência mensal do IPCA](index.html#referencia) · [Extrato de 780 meses](index.html#saquesReais)

**Tomar café sem pressa. Viajar sem contar os dias de férias.** A abertura convida a imaginar a liberdade de viver de renda. O exemplo de partida usa dezembro de 2026. A renda da interface acompanha I10, I11 e X8. As ilustrações a seguir registram o ponto de partida. Sob a hipótese de inflação uniforme de 5% ao ano, uma despesa mensal de R$ 3.000 hoje equivaleria a R$ 7.959,89 em 20 anos. A correção é composta, sem previsão de retorno. O [comparador](index.html#porque) continua a história até o último saque.

O [adendo 22](../../../.ia.rules/state/requests/FT-008/adendo-22.md) revisa o hero e restaura o tom areia original do logotipo, #ACA098, nos dois temas. Ver a abertura em [celular](mockups/abertura.webp), [celular compacto](mockups/hero-compacto.webp), [tema escuro](mockups/hero-escuro.webp), [tablet](mockups/hero-tablet.webp), [paisagem](mockups/hero-paisagem.webp) e [desktop](mockups/desktop.webp).

[Origem no legado e premissas](../../poder-de-compra.md) · [Comparação de mercado](../../concorrencia.md) · [Hipóteses de carga](../../algoritmos.md)

![Por que usar o Livra.me](mockups/comparacao.webp)

## O melhor da viagem? Poder ficar.

O [adendo 23](../../../.ia.rules/state/requests/FT-008/adendo-23.md) leva o sonho de liberdade da abertura à escolha de estender uma viagem. Quanto guardar hoje para ainda ter essa escolha aos 80? O [comparador](index.html#porque) abre nessa idade. Selecione 60, 80 ou 105 anos para comparar o que a renda corrigida e o saque congelado comprariam. A linha menor traz os valores nominais na época. A referência de poder de compra continua sendo a dos 40 anos.

| Momento | Saque corrigido | Poder de compra atualizado | Poder de compra se o primeiro saque ficar fixo |
|---|---:|---:|---:|
| Primeiro saque, um mês depois dos 60 | R$ 7.992,32 | R$ 3.000,00 | R$ 3.000,00 |
| Aos 80 | R$ 21.119,97 | R$ 3.000,00 | R$ 1.135,27 |
| Aos 105 | R$ 71.519,70 | R$ 3.000,00 | R$ 335,25 |

### Informação, navegação e ação

- [Custos de manutenção](mockups/custos.webp) e [memória de cálculo](mockups/historico.webp) seguem o [adendo 24](../../../.ia.rules/state/requests/FT-008/adendo-24.md). A página separa despesas atuais ainda sem comprovação, estimativas de 2020, períodos e fontes. O texto remete ao histórico por um link. Nenhum valor abre uma ação.
- [Planos e preços](index.html#precos) segue o [adendo 25](../../../.ia.rules/state/requests/FT-008/adendo-25.md). Cada coluna corresponde a uma modalidade. No celular, o recurso aparece acima das três respostas da linha. A tabela associa cada resposta ao recurso e ao plano. Preços em reais ilustram uma PTAX fictícia de R$ 5,1234 por dólar. Com a mesma taxa, USD 2 mensais equivalem a R$ 10,25 e USD 12 anuais a R$ 61,48. A [ação de contratação](mockups/contratacao.webp) abre o portal externo em outra aba. Para trocar o endereço, edite apenas `portal` em [comercial.js](comercial.js). O portal está em preparação. Ver [320 px](mockups/planos-compacto.webp), [390 px](mockups/planos.webp), [escuro](mockups/planos-escuro.webp) e [desktop](mockups/planos-desktop.webp).
- O [adendo 26](../../../.ia.rules/state/requests/FT-008/adendo-26.md) vale para todo o estudo. Dados, explicações, resultados e [créditos](mockups/creditos.webp) seguem a leitura do texto, sem setas, relevo, foco ou cursor de ação. Links editoriais aparecem sublinhados. Botões indicam operações ou escolhas como a idade do exemplo. [Informações](informacoes.js) reúne a apresentação das tabelas, notas e referências.

### Percursos do [adendo 21](../../../.ia.rules/state/requests/FT-008/adendo-21.md)

- **Aposentadoria.** [Meta](index.html#roteiroReal) → [depósitos](index.html#acumularReal) → [transição](index.html#viradaReal) → [retiradas](index.html#saquesReais) → [saldo e meses restantes](index.html#saldoReal) → [último saque e risco residual](index.html#ultimoReal). A [variante de aporte fixo](index.html#aporteFixo) separa a decisão de corrigir o depósito da necessidade de corrigir a renda.
- **Viagem.** [Preço projetado](index.html#viagemReal) → [preço na data](index.html#cotacaoMeta) → [revisão do plano](index.html#reverMeta). A [oferta incomparável](index.html#semPrecoMeta) demonstra por que não se pode confirmar a cobertura sem conferir os itens.
- **Reserva.** [Meses de cobertura](index.html#reservaReal) mostra quanto falta para preservar seis meses de despesas.

No [relatório financeiro](index.html#acumularReal), escolha como reajustar o depósito e use **Baixar extrato e gráfico em PDF**. Também disponível nos resultados guiados, detalhes e evolução. A referência inicial de dezembro de 2026 financia R$ 3.000 de poder de compra em cada saque sob as hipóteses do estudo. Com reajuste anual, começa em R$ 6.930,09 por mês. Ao desligá-lo, o plano recalcula o depósito constante para R$ 10.592,16. Cada uma dessas parcelas iniciais é a menor em centavos capaz de cobrir o mesmo horizonte nessa projeção. Manter uma parcela menor sem correção é outra hipótese.

Em **Extrato do relatório**, escolha **Mensal detalhado** para conferir os lançamentos ou **Anual sintético** para comparar anos civis. Ambos usam o mesmo gráfico mensal. A seleção é independente do reajuste dos depósitos e vale apenas durante a visita.

[PDF mensal de aposentadoria](output/pdf/livra-me-aposentadoria.pdf) · [PDF anual de aposentadoria](output/pdf/livra-me-aposentadoria-anual.pdf) · [PDF de acumulação](output/pdf/livra-me-sonho.pdf) · [Método e testes](auditoria-ui.md#relatório-financeiro-a4)

Em [jornadas.js](jornadas.js), os exemplos de renda derivam da referência editorial de [referencia.js](referencia.js). Os dados pessoais de edição não alimentam as tabelas demonstrativas. A demonstração da aposentadoria começa sem saldo, com inflação e retorno líquido uniforme de 5% ao ano, movimentos ao fim de cada mês e horizonte ilustrativo de 105 anos. A rentabilidade real é zero. Na variante mensal, são 240 depósitos equivalentes a R$ 6.750 de hoje e 540 saques equivalentes a R$ 3.000 de hoje. R$ 6.750 × 240 = R$ 3.000 × 540 = R$ 1.620.000 de hoje. Se o depósito nominal ficar fixo em R$ 6.750, sobram R$ 368,24 de hoje depois de 344 saques. O gráfico compara duas políticas de aporte e o comparador de idades compara duas políticas de retirada.

A conferência anterior da variante mensal usou 55 dígitos, fator mensal 1,05^(1/12) e saldo atualizado antes de cada movimento. O saldo aos 60 equivale a R$ 4.298.342,28 nominais, aos 80 a R$ 6.335.989,84 nominais e no último vencimento a zero. A tabela resumida mostra meses selecionados. O extrato permite consultar os 780 meses em blocos de doze. A verificação dos 540 saques arredondados recuperou a meta de R$ 3 mil de hoje em todos eles. A projeção é condicional e a vida pode ultrapassar o horizonte.

### Outros exemplos independentes

O déficit de R$ 120 mil e o teste do centavo têm inflação zero. O comparador de dez anos em [poder](index.html#poder) usa prazo fixo. Nenhum desses exemplos altera os dados da aposentadoria até os 105 anos.

No [ensaio T5](../../algoritmos.md), R$ 78,84 por mês deixam faltar R$ 0,11. Com R$ 78,85 sobram R$ 0,02. A diferença permite decidir. Com capital zero, rendimento de 1% ao mês, doze depósitos no fim do mês e sem reajuste ou tributo, a soma projetada cresce estritamente com o depósito. Não existe parcela em centavos que produza exatamente R$ 1.000,00 nesse cenário. O mínimo para alcançar a meta é uma resposta diferente de uma igualdade. A prova vale para esse exemplo, sem promessa universal sobre outras calculadoras ou retornos futuros.

## Como explorar

Abra o arquivo local em navegador moderno. Para reproduzir o cookie de sessão, execute a partir da raiz e abra [o estudo isolado](http://127.0.0.1:8765/). A origem de arquivo local pode impedir cookies. Encerre o servidor ao terminar.

```powershell
python -m http.server 8765 --bind 127.0.0.1 --directory docs/prototipos/livra
```

A demonstração funciona sem instalação de pacotes do produto. A partir de fevereiro de 2027, a única consulta externa automática autorizada no estudo é a do IPCA mensal do IBGE, conforme [política de referência](referencia.js). As telas de conta, preços, comprovação, câmbio, cálculo e espera são roteiros fictícios. Sem motor de produção, comunicação financeira, login real ou publicação automática. Há links para o autor, upstream e portal externo. A transferência ao aplicativo escolhido depende do usuário.

| Caminho | O que observar |
|---|---|
| [Abertura](index.html#inicio) → Saiba mais → projeto, sonho ou aposentadoria | Hero, pausa, abertura do mapa, orientação em três passos e retorno. |
| [Por que usar o Livra.me?](index.html#porque) → escolher uma alternativa | Compare primeiro o mesmo saque em três idades. Trocar depósito, prazo ou renda abre o cenário correspondente. T5 demonstra o centavo vizinho. |
| [Calcular](index.html#escolha) → perguntas ou livre → cenário → opções avançadas → acesso | Sete atalhos, modo livre e nove roteiros com resultados fixos. Edite só dados fictícios e confira o rascunho ao voltar. A edição não muda os resultados. |
| [Espera](index.html#processando) → cancelar ou aguardar → resultado → detalhes | Um único pedido visual, cancelamento, gráfico, tabela e vizinho. Os tempos ilustram a interação. |
| [Franquia](index.html#limite) → comprovação → planos → cotação → indisponível | 3 por hora e 7 por 24 horas após login. Acima da cota, aguarde a renovação. Bônus indisponível nas seis redes. Assinatura dispensa o compartilhamento. Mesmo rigor de cálculo nos dois planos. |
| [Custos](index.html#custos) ↔ histórico e [Sobre](index.html#sobre) → créditos | Estimativas históricas, autoria, origem e licença. |
| [Configurações](index.html#ajustes) → preferências → revisar escolhas | Tema, consentimento e revogação. O botão de interrogação ativa a dica do próximo controle por toque. Escape a dispensa. |
| [Conta](index.html#conta) → exclusão ou [sem rede](index.html#offline) | Distinção entre sair, excluir, apagar dados, perder a rede e verificar um direito. |
| Menu → Ajuda → Estados do protótipo → [carregamento](index.html#boot) | Abertura, estrutura e conteúdo. Animação indeterminada e avanço manual. Não mede velocidade nem carrega integrações. |

### O que conferir nas novas telas

| Percurso | Hipótese e limite |
|---|---|
| [Sonho](index.html#custo) → [histórico](index.html#inflacao) → [aposentadoria](index.html#poder) | Preço específico, índice geral e poder de compra em cada saque. A série de 2024 é histórica, as demais taxas são exemplos. |
| [Longevidade](index.html#longevidade) → [calendário](index.html#calendario) | Duração fixa, idade final e cenário de 105 anos com risco residual. |
| [Aportes](index.html#aportes) → [sazonalidade](index.html#sazonal) → [custo](index.html#custo) | Parcela fixa ou corrigida, pausas e reforço. |
| [Hipóteses](index.html#hipoteses) → [usufruto](index.html#sequencia) → [retorno líquido](index.html#liquido) | Cenários didáticos de risco de sequência e desconto sobre um ganho hipotético. Sem apuração fiscal. |
| [Modo livre](index.html#inversao) → [conferência](index.html#conferencia) | Mude a fase e indique a incógnita ou apague um campo. O exemplo de resposta não deriva das edições. |
| [Guia](index.html#guia) → [estados](index.html#estados) · [acesso](index.html#acesso) · [assinatura](index.html#assinatura) | Rotas para revisão de espera, ausência de rede, prova social, recuperação e direitos. Não emitem nem concedem acesso. |

O [catálogo](catalogo.js) confere a unicidade e a cobertura das rotas. [Roteiros](roteiros.js) reúne metas independentes e [referencia.js](referencia.js) atualiza os exemplos de renda. [Recursos](recursos.js) agrupa os controles e exemplos. O [tema](tema.js) inicial é claro, inclusive em sistema escuro. O areia #aca098 do logotipo orienta os dois temas. Linho e marfim dão fundo à leitura no tema claro. Castanha e antracito dão fundo à leitura no escuro. O símbolo e o nome preservam o areia original. Azul #2b92db e rosa #d36484 permanecem como acentos.

## Design e reaproveitamento

O [pedido](../../../.ia.rules/state/requests/FT-008/adendo-01.md) e o [adendo de ferramenta](../../../.ia.rules/state/requests/FT-008/adendo-03.md) permitem avaliar o desenho no próprio navegador. Esta é a referência interativa vigente, com 124 telas e dois temas. O [inventário do Figma](figma.json) guarda 34 quadros móveis claros e 16 escuros, anteriores à revisão de posicionamento. Há 66 variáveis e 43 componentes, incluindo ícones. A interação Calcular da abertura foi conectada e conferida na API. O limite de chamadas do plano Starter interrompeu a conexão integral, a fotografia da capa não persistiu no primeiro quadro e as variantes maiores ficaram no estudo local. Os SVGs da apresentação anterior em [celular](vetores/diferencial-celular.svg), [tablet](vetores/diferencial-tablet.svg) e [desktop](vetores/diferencial-desktop.svg) preservam texto e formas. São pranchas estáticas, sem validação de reimportação no Figma.

[Tokens](tokens.json) concentram a paleta original, neutros, derivados, raios e espaçamentos. [Cores](cores.css) é a projeção para uso local sem requisição de JSON. Atualizar projeção e variáveis do Figma a partir dos tokens, regenerar capturas e vetores e rever contraste. [Composição](estudo.css), [roteiro](conteudo.js), [estados e componentes](estudo.js) e [microtextos](microtextos.md) são artefatos de design. Nenhum participa do build. Em futura implementação, reaproveitar critérios, conteúdo revisto e tokens, preservando as fronteiras de A7 e A11.

### Referências adotadas

- [Caixinhas do Nubank](https://nubank.com.br/nu/caixinhas/) inspira a organização por objetivos pessoais. O mapa do legado dá a sequência de escolha e explicação.
- [Navegação adaptativa Android](https://developer.android.com/develop/ui/compose/layouts/adaptive/build-adaptive-navigation) orienta a mudança da barra inferior para navegação ampla. [WAI-ARIA](https://www.w3.org/WAI/ARIA/apg/patterns/tooltip/) orienta foco e Escape. No toque há também interrogação explícita.
- [Carregamento da Apple](https://developer.apple.com/design/human-interface-guidelines/loading) e [orientação de LCP](https://web.dev/articles/optimize-lcp) fundamentam a apresentação por etapas e a prioridade da imagem inicial no projeto futuro. Não atrasar a abertura só para exibir uma animação.
- O [guia da ANPD](https://www.gov.br/anpd/pt-br/documentos-e-publicacoes/guia-orientativo-cookies-e-protecao-de-dados-pessoais.pdf) orienta minimização e escolha. A [configuração](https://cookieconsent.orestbida.com/reference/configuration-reference.html) e a [API](https://cookieconsent.orestbida.com/reference/api-reference.html) de vanilla-cookieconsent permitem preferências granulares, revisão e exibição sob demanda. A biblioteca não decide base legal, não bloqueia sozinha todo acesso a armazenamento nem assegura conformidade.

### Compartilhamento, assinaturas e desempenho

- [Preparar uma publicação](index.html#compartilhar) · [Amostra do Instagram](mockups/compartilhar.webp) · [Conferência](mockups/checandoPost.webp). Escolha a rede e a proporção. No arquivo local use copiar e baixar. Em origem segura compatível, envie pelo aparelho. Só o próprio usuário conclui a publicação. Nenhuma das seis redes concede bônus. [Matriz, alternativas para Facebook e análise da indicação](../../redes.md).
- [Comparar planos](index.html#precos) · [Vantagem anual](mockups/vantagem.webp) · [Volta do portal](index.html#retornoPlano). A mesma taxa ilustrativa converte as ofertas e o equivalente mensal. Não há compra ou ativação no estudo.
- [Redes e textos](redes.js), [gerador das artes](gerar-artes.cjs) e [regras locais](validar.js). A partir da raiz, com Chrome, playwright-core e sharp, rode `node docs/prototipos/livra/gerar-artes.cjs` após editar o catálogo. O gerador compõe a marca original, Roboto e a fotografia da abertura. Gera o cabeçalho da raiz, seis páginas auxiliares e seis JPEGs comuns às 18 escolhas de rede e formato. Revise os recortes antes de distribuir. A publicação das páginas Open Graph e o teste nos aplicativos reais seguem pendentes. Renderizar o estudo em arquivo local não publica essas páginas.
- [Painel A4](relatorio.js) e [gerador sob demanda](pdf.js). Gerar ou baixar o relatório não consulta nenhuma rede. O estudo só baixa o módulo de exportação com o primeiro pedido.

### Prévias e descoberta

[Amostra de link](mockups/previa.webp) · [Cartão OG](compartilhar/artes/v1-1200x630.jpg) · [Cartão X](compartilhar/artes/v1-1200x600.jpg) · [Inventário](compartilhar/artes/manifesto.json) · [Decisões e homologação](../../descoberta.md)

O HTML inicial da demonstração usa noindex. Para integrar a raiz pública, o comando `node docs/prototipos/livra/gerar-artes.cjs --cabecalho-publico` fornece o bloco indexável em UTF-8 na saída padrão, sem modificar o estudo. Incluí-lo uma vez no head da aplicação publicada, sem o bloco de demonstração. Servir os arquivos de compartilhar/artes e recursos/marca.png nos mesmos caminhos da raiz. O ícone reproduz o [original de 194 px](../../../legado/www/favicon-194x194.png). Não publicar a árvore do protótipo. As seis páginas de campanha preservam texto por canal e têm noindex. Não apontar o link para uma campanha até a publicação e validação do caminho.

Para verificar a partir da raiz, rode `node docs/prototipos/livra/validar-seo.cjs` e `node docs/prototipos/livra/validar-social.cjs`. Após editar [redes.js](redes.js) ou a composição, gere novamente as peças e o HTML antes dos testes. Incremente a versão da arte ao trocar bytes já publicados e mantenha no destino as versões ainda referenciadas. Cada entrada no manifesto registra dimensões, área de texto em pixels, bytes e SHA-256. A fotografia tem a mesma pendência de direitos da abertura.

### Inventário de sessão do estudo

O responsável técnico pelo estudo é o projeto Livra.me. A memória de trabalho fica na página. A consulta do IPCA envia ao IBGE apenas a consulta pública, sem conta ou valores de cenário. A abertura lê somente a chave de aparência. Não grava automaticamente. A biblioteca é solicitada em Preferências ou ao conferir uma decisão de sessão durante a troca explícita de tema. Nenhum dado é enviado ao produto. O protocolo HTTP pode retransmitir o cookie ao próprio servidor estático no caminho autorizado. Não hospedar junto com o produto.

| Chave | Finalidade e decisão | Duração e descarte |
|---|---|---|
| livra_demo | Cookie necessário para lembrar aceite ou recusa. Inclui categorias, instante, revisão e identificador aleatório da decisão gerado pela biblioteca. Sem UID ou dados financeiros. | Sessão do navegador, sem atributo de expiração, SameSite Strict, caminho do estudo. Reinício com restauração pode prolongar a sessão. Revisar pelo menu. |
| livra_demo_tema | localStorage da origem, claro ou escuro por escolha explícita. | Persiste entre visitas até remoção. Revogação apaga a chave e impede novas gravações durante a sessão. Bloqueio conserva a troca em memória. |
| Rascunho | Memória da página, somente valores ilustrativos. | Descartado na recarga. Sem persistência financeira. |

Não transpor automaticamente as categorias para Firebase ou WebViews. A implementação exige inventário, base legal, responsável identificado, política de retenção e teste por plataforma segundo X5–X6.

### Acervo e evidências

- Marca derivada de [logo_nome.svg](../../../legado/www/assets/img/logo_nome.svg) com desenho, proporção e cor originais. Conferir a referência do [cabeçalho](../../../legado/www/paginas/_header.php#L227). [Praia](recursos/praia.webp) deriva da fotografia de pegadas do acervo legado, atribuída nos metadados a [Good Free Photos](https://www.goodfreephotos.com/other-landscapes/footprints-in-the-sands-on-the-beach.jpg.php). Confirmar direitos para distribuição conforme A10.
- [Lucide 0.468.0](terceiros/lucide.LICENSE.txt), [Roboto variável 5.3.1](terceiros/roboto.LICENSE.txt) e [vanilla-cookieconsent 3.3.1](terceiros/vanilla-cookieconsent.LICENSE.txt) com licenças locais. Versões do estudo, sem adoção automática para produção.
- [doe.php](../../../legado/www/paginas/doe.php) e [index.php](../../../legado/www/index.php) fundamentam o VPS e o domínio históricos. Manter períodos separados. Não aplicar margem e encargos antigos a custos atuais sem comprovante.
- Capturas em Chrome com movimento reduzido. [Abertura](mockups/abertura.webp), [mapa](mockups/caminhos.webp), [cenário](mockups/cenario.webp), [resultado](mockups/resultado.webp), [planos](mockups/planos.webp), [preferências](mockups/preferencias.webp), [desktop](mockups/desktop.webp) e [argumento móvel](mockups/diferencial.webp). Ver [auditoria](../../coerencia-d6-d11.md) para limites de verificação.

- [Viagem](mockups/custo.webp), [inflação](mockups/inflacao.webp), [equivalência de renda](mockups/poder.webp), [longevidade](mockups/longevidade.webp), [aportes](mockups/aportes.webp), [ordem dos retornos](mockups/sequencia.webp), [objetivos](mockups/objetivos.webp), [evolução](mockups/evolucao.webp), [modo livre](mockups/livre.webp), [assinatura](mockups/assinatura.webp) e [memória de custos](mockups/historico.webp).

- Adendo 21 em capturas de [tema escuro](mockups/diferencial-escuro.webp), [meta](mockups/roteiroReal.webp), [aporte](mockups/acumularReal.webp), [alternativa fixa](mockups/aporteFixo.webp), [transição](mockups/viradaReal.webp), [saques](mockups/saquesReais.webp), [saldo](mockups/saldoReal.webp), [último saque](mockups/ultimoReal.webp), [viagem](mockups/viagemReal.webp), [orçamento](mockups/cotacaoMeta.webp), [oferta incomparável](mockups/semPrecoMeta.webp), [revisão](mockups/reverMeta.webp) e [reserva](mockups/reservaReal.webp).
