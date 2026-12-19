<!-- Livra.me | FT-009 | RCF U1–U5 e X1–X7 -->
# Livra.me · Seu futuro, no seu ritmo.

[Abrir o protótipo navegável](index.html) · [Catálogo pesquisável de 100 telas](catalogo.html) · [Comparar decisões](index.html#porque) · [Arquivo de design no Figma](https://www.figma.com/design/oVUAqUz5EAGduiVJSAVN1k?node-id=6-98)

**Você juntou os R$ 6 mil. Ainda dá para fazer a viagem?** A experiência começa pelo que a pessoa quer comprar. Mostra como o custo muda até a data escolhida e, na aposentadoria, quanto cada saque precisa valer para preservar a mesma renda real. A pessoa pode rever o depósito, o prazo ou a renda e conferir o limite da resposta.

[Origem no legado e premissas](../../poder-de-compra.md) · [Comparação de mercado](../../concorrencia.md) · [Hipóteses de carga](../../algoritmos.md)

![Por que o Livra.me](mockups/comparacao.webp)

No [ensaio T5](../../algoritmos.md), R$ 78,84 por mês deixam faltar R$ 0,11. Com R$ 78,85 sobram R$ 0,02. A diferença permite decidir. Com capital zero, rendimento de 1% ao mês, doze depósitos no fim do mês e sem reajuste ou tributo, a soma projetada cresce estritamente com o depósito. Não existe parcela em centavos que produza exatamente R$ 1.000,00 nesse cenário. O mínimo para alcançar a meta é uma resposta diferente de uma igualdade. A prova vale para esse exemplo, sem promessa universal sobre outras calculadoras ou retornos futuros.

## Como explorar

Abra o arquivo local em navegador moderno. Para reproduzir o cookie de sessão, execute a partir da raiz e abra [o estudo isolado](http://127.0.0.1:8765/). A origem de arquivo local pode impedir cookies. Encerre o servidor ao terminar.

```powershell
python -m http.server 8765 --bind 127.0.0.1 --directory docs/prototipos/livra
```

A demonstração funciona sem instalação de pacotes do produto. As telas de conta, preços, comprovação, câmbio, cálculo e espera são roteiros fictícios. Não há motor, comunicação financeira, login real ou publicação social. Só os links explícitos do autor e do upstream saem do estudo.

| Caminho | O que observar |
|---|---|
| [Abertura](index.html#inicio) → Saiba mais → projeto, sonho ou aposentadoria | Hero, pausa, rolagem até o mapa, orientação em três passos e retorno. |
| [Por que o Livra.me?](index.html#porque) → escolher uma alternativa | Trocar depósito, prazo ou renda abre o cenário correspondente. T5 demonstra o centavo vizinho. |
| [Calcular](index.html#escolha) → perguntas ou livre → cenário → opções avançadas → acesso | Sete atalhos, modo livre e nove roteiros com resultados fixos. Edite só dados fictícios e confira o rascunho ao voltar. A edição não muda os resultados. |
| [Espera](index.html#processando) → cancelar ou aguardar → resultado → detalhes | Um único pedido visual, cancelamento, gráfico, tabela e vizinho. Os tempos ilustram a interação. |
| [Franquia](index.html#limite) → comprovação → planos → cotação → indisponível | 3 por hora e 7 por 24 horas após login. Para uso gratuito acima da cota, prova social online. Assinatura dispensa o compartilhamento. Mesmo rigor de cálculo nos dois planos. |
| [Custos](index.html#custos) → histórico → sobre → créditos | Estimativas históricas, autoria, origem e licença. |
| [Configurações](index.html#ajustes) → preferências → revisar escolhas | Tema, consentimento e revogação. O botão de interrogação ativa a dica do próximo controle por toque. Escape a dispensa. |
| [Conta](index.html#conta) → exclusão ou [sem rede](index.html#offline) | Distinção entre sair, excluir, apagar dados, perder a rede e verificar um direito. |
| Menu → [carregamento](index.html#boot) | Abertura, estrutura e conteúdo. Animação indeterminada e avanço manual. Não mede velocidade nem carrega integrações. |

### O que conferir nas novas telas

| Percurso | Hipótese e limite |
|---|---|
| [Sonho](index.html#custo) → [histórico](index.html#inflacao) → [aposentadoria](index.html#poder) | Preço específico, índice geral e poder de compra em cada saque. A série de 2024 é histórica, as demais taxas são exemplos. |
| [Longevidade](index.html#longevidade) → [calendário](index.html#calendario) | Duração fixa, idade final e cenário de 105 anos com risco residual. |
| [Aportes](index.html#aportes) → [sazonalidade](index.html#sazonal) → [custo](index.html#custo) | Parcela fixa ou corrigida, pausas e reforço. |
| [Hipóteses](index.html#hipoteses) → [usufruto](index.html#sequencia) → [retorno líquido](index.html#liquido) | Cenários didáticos de risco de sequência e desconto sobre um ganho hipotético. Sem apuração fiscal. |
| [Modo livre](index.html#inversao) → [conferência](index.html#conferencia) | Mude a fase e indique a incógnita ou apague um campo. O exemplo de resposta não deriva das edições. |
| [Guia](index.html#guia) → [estados](index.html#estados) · [acesso](index.html#acesso) · [assinatura](index.html#assinatura) | Rotas para revisão de espera, ausência de rede, prova social, recuperação e direitos. Não emitem nem concedem acesso. |

O [catálogo](catalogo.js) confere a unicidade e a cobertura das rotas. [Roteiros](roteiros.js) fixa as amostras. [Recursos](recursos.js) agrupa os controles e exemplos. O [tema](tema.js) inicial é claro, inclusive em sistema escuro. A marca usa azul #2b92db e rosa #d36484. As derivações de leitura e contraste permanecem nos tokens.

## Design e reaproveitamento

O [pedido](../../../.ia.rules/state/requests/FT-008/adendo-01.md) e o [adendo de ferramenta](../../../.ia.rules/state/requests/FT-008/adendo-03.md) permitem avaliar o desenho no próprio navegador. Esta é a referência interativa vigente, com 100 telas e dois temas. O [inventário do Figma](figma.json) guarda 34 quadros móveis claros e 16 escuros, anteriores à revisão de posicionamento. Há 66 variáveis e 43 componentes, incluindo ícones. A interação Calcular da abertura foi conectada e conferida na API. O limite de chamadas do plano Starter interrompeu a conexão integral, a fotografia da capa não persistiu no primeiro quadro e as variantes maiores ficaram no estudo local. Os SVGs da nova apresentação em [celular](vetores/diferencial-celular.svg), [tablet](vetores/diferencial-tablet.svg) e [desktop](vetores/diferencial-desktop.svg) preservam texto e formas. São pranchas estáticas, sem validação de reimportação no Figma.

[Tokens](tokens.json) concentram a paleta original, neutros, derivados, raios e espaçamentos. [Cores](cores.css) é a projeção para uso local sem requisição de JSON. Atualizar projeção e variáveis do Figma a partir dos tokens, regenerar capturas e vetores e rever contraste. [Composição](estudo.css), [roteiro](conteudo.js), [estados e componentes](estudo.js) e [microtextos](microtextos.md) são artefatos de design. Nenhum participa do build. Em futura implementação, reaproveitar critérios, conteúdo revisto e tokens, preservando as fronteiras de A7 e A11.

### Referências adotadas

- [Caixinhas do Nubank](https://nubank.com.br/nu/caixinhas/) inspira a organização por objetivos pessoais. O mapa do legado dá a sequência de escolha e explicação.
- [Navegação adaptativa Android](https://developer.android.com/develop/ui/compose/layouts/adaptive/build-adaptive-navigation) orienta a mudança da barra inferior para navegação ampla. [WAI-ARIA](https://www.w3.org/WAI/ARIA/apg/patterns/tooltip/) orienta foco e Escape. No toque há também interrogação explícita.
- [Carregamento da Apple](https://developer.apple.com/design/human-interface-guidelines/loading) e [orientação de LCP](https://web.dev/articles/optimize-lcp) fundamentam a apresentação por etapas e a prioridade da imagem inicial no projeto futuro. Não atrasar a abertura só para exibir uma animação.
- O [guia da ANPD](https://www.gov.br/anpd/pt-br/documentos-e-publicacoes/guia-orientativo-cookies-e-protecao-de-dados-pessoais.pdf) orienta minimização e escolha. A [configuração](https://cookieconsent.orestbida.com/reference/configuration-reference.html) e a [API](https://cookieconsent.orestbida.com/reference/api-reference.html) de vanilla-cookieconsent permitem preferências granulares, revisão e exibição sob demanda. A biblioteca não decide base legal, não bloqueia sozinha todo acesso a armazenamento nem assegura conformidade.

### Inventário de sessão do estudo

O responsável técnico pelo estudo é o projeto Livra.me. Tudo fica na origem local da demonstração. A abertura lê somente a chave de aparência. Não grava automaticamente. A biblioteca só é solicitada em Preferências. Nenhum dado é enviado ao produto. O protocolo HTTP pode retransmitir o cookie ao próprio servidor estático no caminho autorizado. Não hospedar junto com o produto.

| Chave | Finalidade e decisão | Duração e descarte |
|---|---|---|
| livra_demo | Cookie necessário para lembrar aceite ou recusa. Inclui categorias, instante, revisão e identificador aleatório da decisão gerado pela biblioteca. Sem UID ou dados financeiros. | Sessão do navegador, sem atributo de expiração, SameSite Strict, caminho do estudo. Reinício com restauração pode prolongar a sessão. Revisar pelo menu. |
| livra_demo_tema | localStorage da origem, claro ou escuro por escolha explícita. | Persiste entre visitas até remoção. Revogação apaga a chave e impede novas gravações durante a sessão. Bloqueio conserva a troca em memória. |
| Rascunho | Memória da página, somente valores ilustrativos. | Descartado na recarga. Sem persistência financeira. |

Não transpor automaticamente as categorias para Firebase ou WebViews. A implementação exige inventário, base legal, responsável identificado, política de retenção e teste por plataforma segundo X5–X6.

### Acervo e evidências

- Marca derivada de [logo_nome.svg](../../../legado/www/assets/img/logo_nome.svg) com desenho conservado e cor adaptada para leitura. [Praia](recursos/praia.webp) deriva da fotografia de pegadas do acervo legado, atribuída nos metadados a [Good Free Photos](https://www.goodfreephotos.com/other-landscapes/footprints-in-the-sands-on-the-beach.jpg.php). Confirmar direitos para distribuição conforme A10.
- [Lucide 0.468.0](terceiros/lucide.LICENSE.txt), [Roboto variável 5.3.1](terceiros/roboto.LICENSE.txt) e [vanilla-cookieconsent 3.3.1](terceiros/vanilla-cookieconsent.LICENSE.txt) com licenças locais. Versões do estudo, sem adoção automática para produção.
- [doe.php](../../../legado/www/paginas/doe.php) e [index.php](../../../legado/www/index.php) fundamentam o VPS e o domínio históricos. Manter períodos separados. Não aplicar margem e encargos antigos a custos atuais sem comprovante.
- Capturas em Chrome com movimento reduzido. [Abertura](mockups/abertura.webp), [mapa](mockups/caminhos.webp), [cenário](mockups/cenario.webp), [resultado](mockups/resultado.webp), [planos](mockups/planos.webp), [preferências](mockups/preferencias.webp), [desktop](mockups/desktop.webp) e [argumento móvel](mockups/diferencial.webp). Ver [auditoria](../../coerencia-d6-d11.md) para limites de verificação.

- [Viagem](mockups/custo.webp), [inflação](mockups/inflacao.webp), [equivalência de renda](mockups/poder.webp), [longevidade](mockups/longevidade.webp), [aportes](mockups/aportes.webp), [ordem dos retornos](mockups/sequencia.webp), [objetivos](mockups/objetivos.webp), [evolução](mockups/evolucao.webp), [modo livre](mockups/livre.webp), [assinatura](mockups/assinatura.webp) e [memória de custos](mockups/historico.webp).
