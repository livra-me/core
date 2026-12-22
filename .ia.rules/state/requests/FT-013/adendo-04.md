github:livra-me/core#2 · https://github.com/livra-me/core/issues/2
JeanCarloEM · 2026-12-22T14:06:45Z · revisão 2026-12-22T14:06:45Z · FT-013/014 · _RCF/arquitetura.md
Evoluir o produto para arquitetura híbrida: App Web + publicação de conteúdo Markdown

# Evoluir o produto para arquitetura híbrida: App Web + publicação de conteúdo Markdown

## Objetivo

Evoluir o produto, atualmente concentrado em uma Home Page com comportamento de App Web, para uma arquitetura híbrida que preserve integralmente o aplicativo e permita páginas independentes, artigos, documentação de ajuda e outros posts, mantendo identidade visual e núcleo de implementação compartilhados.

Nesta Issue, **Jekyll** representa a capacidade de publicação e geração de páginas a partir de conteúdo Markdown, não uma exigência de adoção do Jekyll tradicional. Avaliar criticamente [Astro](https://www.npmjs.com/package/@astrojs/ts-plugin), [Next.js](https://nextjs.org/) e [Eleventy (11ty)](https://eleventyapp.com/pricing), selecionando a alternativa mais adequada à arquitetura e aos objetivos do produto.

## Requisitos

1. **Avaliação tecnológica:** comparar arquitetura, manutenção, desempenho, SEO, compatibilidade, ecossistema e suporte à conversão de artigos Markdown em páginas publicáveis, incluindo recursos equivalentes aos oferecidos pelo Jekyll tradicional. Fundamentar a escolha.

2. **Markdown e footnotes:** suportar artigos em Markdown, incluindo referências no formato `[^id]`, com identificadores alfanuméricos e numeração automática das notas. Implementar footnotes sofisticadas, elegantes e acessíveis, com referências visuais, navegação bidirecional entre chamada e nota e retorno ao ponto de origem, em experiência semelhante à Wikipedia.

3. **Arquitetura híbrida:** preservar o produto como App Web, acrescentando páginas independentes, artigos, ajuda e outros conteúdos, sem obrigar o aplicativo a abandonar seu funcionamento atual.

4. **UI/UX unificada:** transformar a interface atual em template reutilizável para as páginas e publicações, respeitando os padrões já normatizados e prototipados. Preservar integralmente a Home, seus recursos, funcionalidades, estilos e responsividade, sem regressões.

5. **Núcleo compartilhado:** avaliar a melhor estratégia de integração e desacoplamento. App e template, mesmo quando separados, DEVEM compartilhar componentes, estilos, configurações e regras aplicáveis, evitando duplicidade e manutenção paralela.

6. **Evolução sincronizada:** alterações e evoluções presentes e futuras da UI/UX e de suas normas DEVEM refletir automaticamente em ambos os modos, sem reprodução manual ou divergência de implementação.

## Critérios de aceite

- [ ] Tecnologia selecionada mediante avaliação comparativa fundamentada.
- [ ] Publicação de artigos Markdown convertidos em páginas funcionais.
- [ ] Footnotes com identificadores alfanuméricos, numeração automática e navegação bidirecional.
- [ ] App Web preservado e coexistindo com páginas e publicações independentes.
- [ ] Template reutilizável, aderente à UI/UX existente e sem regressões na Home.
- [ ] Núcleo compartilhado e evolução sincronizada entre ambos os modos.
- [ ] Arquitetura, autoria Markdown, configuração e utilização documentadas.
- [ ] Responsividade, acessibilidade e integração validadas.