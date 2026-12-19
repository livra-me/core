# PROMPT — PROTOTIPAR NOVA UI/UX COM FOCO EM EXPERIÊNCIA DE APLICATIVO

O objetivo é criar uma nova identidade de experiência e navegação para o produto, com **foco absoluto em aparência de aplicativo, especialmente mobile**, utilizando Figma, mockups e referências de mercado. Utilize a UI legada como inspiração, preservando seus acertos e atratividade, mas sem limitar a criatividade ou reproduzir obrigatoriamente sua estrutura.

## 1. Identidade e arquitetura visual

- Preservar a paleta cromática vigente, o desenho do logotipo, o nome e a identidade da marca.
- Centralizar todas as cores e derivações em uma única configuração rastreável, da qual dependam integralmente os temas claro e escuro, facilitando substituições futuras.
- Criar uma interface moderna, sofisticada, limpa, elegante, atraente e profissional, com identidade consistente e aparência de aplicativo.
- Preservar o **hero de página inteira, suavemente animado**, com chamadas para `Saiba mais` e `Calcular`.
- Incorporar animações, transições e efeitos adequados ao produto, sem excessos ou prejuízo à fluidez.

## 2. Homepage e navegação

Criar uma homepage limpa, fluida e objetiva, contendo o hero e um **mapa visual orientativo**, inspirado no tutorial da interface legada, que demonstre etapas e caminhos para alcançar objetivos como construir um projeto, realizar um sonho ou planejar a aposentadoria. Aprimore essa abordagem com frases curtas, progressão visual intuitiva e orientação prática.

Disponibilizar navegação clara para menu, login, realização de cálculos, apresentação do produto e demais funcionalidades.

Criar telas próprias para:
- Sobre: autoria principal, com link para `https://www.jeancarloem.com`, repositório upstream e atribuições de terceiros.
- Preços: modalidade gratuita, planos pagos e respectivas variações.
- Custos de manutenção: preservar e atualizar a página existente, utilizando dados e premissas comprováveis, com apresentação ilustrativa, coerente e transparente, sem inventar valores.
- Login: compatível com os mecanismos de autenticação já normatizados.

## 3. Carregamento progressivo e desempenho

Projetar uma experiência de carregamento em múltiplos estágios, priorizando redes de baixa velocidade, inclusive 2G:

1. **Splash/Bootloader:** carregar somente o mínimo essencial, com indicador de progresso, antes de disponibilizar a estrutura inicial.
2. **App Shell/Skeleton:** assim que o mínimo necessário estiver disponível, apresentar a estrutura da aplicação com Skeleton Loaders animados enquanto os respectivos conteúdos são carregados.
3. **Conteúdo progressivo:** solicitar somente recursos efetivamente necessários ou utilizados, permitindo carregamento sob demanda e download preventivo em background, sem bloquear ou congelar a interface.

Manter indicadores de progresso para carregamentos, cálculos e processamentos em segundo plano, com destaque proporcional à operação. Bloquear somente as interações incompatíveis com processos em andamento, prevenindo comandos repetidos e alterações concorrentes de parâmetros; permitir continuidade quando tecnicamente seguro.

## 4. UX, interação e responsividade

- Adotar melhores práticas atuais de UX, navegação, hierarquia visual, nomenclatura, acessibilidade e organização, pesquisando e incorporando-as à normatização e à prototipação.
- Garantir experiência integral e coerente em mobile, tablet e desktop, com abordagem mobile-first.
- Toda ação e campo preenchível DEVE possuir tooltip ou ajuda contextual, exibível sob demanda, sem poluir a interface.
- Configurações essenciais DEVEM ser acessíveis e autoexplicativas; configurações avançadas DEVEM existir quando pertinentes, mas permanecer ocultas por padrão.
- Utilizar textos simples, claros, diretos e inequívocos, compreensíveis inclusive por leigos, que expliquem e orientem sem prolixidade.

## 5. Cookies e armazenamento local

Normatizar e incorporar ao protótipo o [`vanilla-cookieconsent`](https://www.npmjs.com/package/vanilla-cookieconsent), após avaliar sua adequação e configurar avisos e consentimentos conforme o uso efetivo de cookies e armazenamento local do produto.

A homepage NÃO DEVE exibir o aviso quando não utilizar esses recursos. Apresentá-lo somente nas páginas/telas que efetivamente os utilizarem, mantendo um único aceite por sessão, sem solicitar confirmações repetidas durante a mesma sessão.

## 6. Organização e reaproveitamento

Pesquisar e incorporar as melhores práticas compatíveis com as tecnologias, bibliotecas e linguagens disponíveis ou normatizadas. Priorizar soluções open-source mantidas e reutilizáveis.

A prototipação DEVE permanecer organizada, contextualizada e aninhada em estrutura própria dentro do repositório, claramente segregada do produto funcional, permitindo identificação, rastreabilidade e eventual reaproveitamento na implementação definitiva.

Sempre que tecnicamente pertinente, estruturar componentes, padrões, tokens visuais, interações e mecanismos de carregamento para reduzir reimplementações futuras, sem acoplar indevidamente o protótipo ao produto.

**Resultado esperado:** uma prototipação Figma completa, moderna, sofisticada, responsiva e orientada à experiência de aplicativo, preservando a identidade da marca, aperfeiçoando os acertos da UI legada e estabelecendo uma experiência de navegação, carregamento e interação consistente, fluida e visualmente atraente.