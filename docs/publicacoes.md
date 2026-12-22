<!-- Livra.me · JeanCarloEM.com · github.com/livra-me/core · Proprietário · A14 FT-014 -->
# Publicar uma página no Livra.me

A Home continua em `/`. O menu **Artigos e guias** abre [o índice editorial](../conteudo/leituras.md) em outra aba para preservar simulações em andamento. A distribuição contém HTML pronto para leitura. Os links das notas funcionam mesmo sem JavaScript.

## Criar um texto

1. Crie um arquivo UTF-8 em `conteudo/artigos/`, `ajuda/`, `paginas/` ou `posts/`, todos sob `conteudo/`. Use palavras em minúsculas sem acento, separadas por hífen. Por exemplo, `conteudo/artigos/minha-meta.md` vira `/artigos/minha-meta/`. Essa árvore é pública. Guarde rascunhos e anexos privados fora dela.
2. Comece pelos dois campos abaixo, nessa ordem. Use aspas quando houver dois-pontos no texto. O título gera o único h1. Comece as seções em h2.
3. Acrescente o link em `conteudo/leituras.md`. Confira os destinos a partir da raiz. Use `/#mapa` para abrir os objetivos do app, reservando os fragmentos locais para a própria página.

```md
---
titulo: Minha meta
descricao: Como conferir o valor de uma meta na data da compra.
---

Consulte o preço atual.[^preco1]

## Na próxima revisão

Confira o preço outra vez.[^preco1] Depois, abra [Objetivos](/#mapa).

[^preco1]: Use o preço da mesma versão do produto em ambas as datas.
```

Cada identificador alfanumérico precisa de uma definição. A ordem da primeira chamada determina a numeração. Ao seguir uma nota, o foco vai para sua definição. As setas numeradas permitem voltar à ocorrência desejada. Veja o [artigo com duas notas](../conteudo/artigos/poder-de-compra.md) e o [guia](../conteudo/ajuda/primeira-meta.md).

## Compilar e conferir

Com as dependências do lockfile, execute `npm run build` e `npx --no-install vite preview`. Abra `/leituras/` no endereço mostrado. Recompile depois de editar. O servidor de desenvolvimento do app sozinho não gera o conteúdo. Rode `node tests/publico.mjs` com Chrome instalado para verificar a distribuição local. Confira também navegação com Tab e Enter, temas, zoom, links e leitura sem scripts.

O fluxo de envio segue A13 e a [decisão de hospedagem](transferencia-indices.md). O comando `npm run publish` sem argumento prepara o ZIP local. O envio permanece explícito e separado da edição.

## Escolha do gerador

As três alternativas geram HTML estático indexável, com títulos e descrições por página. A comparação de custo é arquitetural. Não houve benchmark dos outros frameworks.

| Alternativa | Markdown, ecossistema e SEO | Compatibilidade, desempenho e manutenção |
|---|---|---|
| [Eleventy](https://www.11ty.dev/docs/languages/markdown/) | Front matter, caminhos por arquivo, layouts e coleções. Markdown-it aceita plugins de notas. | A [API programática](https://www.11ty.dev/docs/programmatic/) entrega HTML em memória para o build existente. Não exige hidratação nem runtime no cliente. A equipe mantém a integração de metadados e sitemap. |
| [Astro](https://docs.astro.build/en/guides/markdown-content/) | Páginas Markdown, layouts, coleções e plugins de conteúdo. Bom encaixe para um portal com componentes interativos. | Permite HTML estático e ilhas. Manter o app como está exigiria integrar uma segunda estrutura de páginas ou mover a moldura para layouts Astro. |
| [Next.js](https://nextjs.org/docs/app/guides/static-exports) | Exportação estática, rotas, metadados e [MDX](https://nextjs.org/docs/app/guides/mdx) no ecossistema React. | Compatível com hospedagem estática dentro dos limites da exportação. Acrescentaria convenções React, roteamento e outra cadeia de compilação ao produto Preact. Não há requisito de servidor aqui. |

Escolhemos Eleventy. [A configuração](../scripts/eleventy.mjs) limita as entradas a Markdown, desativa Liquid e HTML cru e personaliza os links de notas. O [gerador](../scripts/publicacoes.mjs) aproveita o início da [Home](../src/web/index.html) até o main, substitui apenas os metadados de página, o atalho de leitura, os destinos relativos e a entrada de scripts. A marca, os tokens de cor, a folha global, [o menu e a política de tema](../src/web/menu.ts) têm uma única origem. A folha e o módulo de leitura são carregados apenas nas páginas estáticas. A navegação para o app abre a rota correspondente na Home.

O build recusa caminhos inesperados, saída repetida e colisões. Somente os destinos gerados entram na lista positiva de distribuição e no sitemap. O pacote de publicação mantém as verificações de privacidade do app. Ao mudar a moldura, preserve os marcadores SEO e o limite do main e repita os testes nas duas experiências.
