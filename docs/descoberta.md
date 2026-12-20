# Descoberta do Livra.me e reciprocidade

[Adendo 36](../.ia.rules/state/requests/FT-008/adendo-36.md) · [X12–13](../_RCF/experiencia.md) · [D3](../_RCF/acesso.md) · [protótipo](prototipos/livra/README.md). A raiz de publicação planejada é https://livra.me/. O estudo local não implanta a aplicação.

## Reciprocidade sem serviço adicional

O objetivo de divulgar e a decisão de dar acesso são independentes. As seis redes permanecem bloqueadas para recompensa. A [matriz de permissões](redes.md) distingue comprovação, entrega ao aparelho e publicação. Pela [Web Share API](https://www.w3.org/TR/web-share/) o site não escolhe nem certifica o destinatário.

| Alternativa | O que o cliente consegue observar | Decisão sugerida |
|---|---|---|
| Recomendação voluntária no resultado | Preparação de texto, arte ou link público, sem dados da pessoa. Não sabe se chegou a alguém. | Usar agora, junto da cota renovável. Nenhuma postagem, clique, aceite ou recusa muda o acesso. |
| Utilidade que circula | Montar um guia de poder de compra com exemplo impessoal, QR ou endereço público, atribuição discreta e removível. Compartilhamento deliberado e relatório pessoal separado. | Melhor próximo experimento de aquisição sem rastreio. O valor do material motiva o envio. Não condicionar o PDF à divulgação. |
| Contribuição de usabilidade | Oferecer uma comparação guiada, perguntar qual explicação ajudou e preparar um resumo anônimo para envio opcional. Sem canal de retorno, a resposta fica no aparelho. | Uma cortesia limitada por conclusão, independente de rede e do teor da resposta, exigiria rever D3 e a decisão sobre prova. Não usar avaliação positiva, clique de envio ou mensagem obrigatória. Não ativado. |
| Vale emitido após contribuição verificada manualmente | Um operador poderia validar, por exemplo, correção de documentação e entregar um comprovante assinado com prazo e sujeito. O cliente só verificaria o comprovante com chave pública confiável. | Não exige servidor de aplicação, mas exige operação, proteção da chave fora da aplicação, vínculo e tempo confiáveis. Sem registro comum não assegura revogação ou consumo único global. Não emitir neste escopo. |

Não há prova global de conversão, de pessoa única ou de uso por terceiros somente com estado local. Dois aparelhos sem estado compartilhado podem consumir a mesma oportunidade. Manter as três resoluções por hora e sete em 24 horas após login. O bônus de dez dias permanece indisponível. A indicação de 90 dias continua [apenas em avaliação](redes.md#estudo-de-indicação-por-ativação). Gratuidade aqui significa nenhum serviço adicional pago. O login e as verificações online continuam sujeitos às respectivas dependências.

## Matriz de imagens

| Uso | Proporção e decisão |
|---|---|
| [Open Graph](https://ogp.me/), [Facebook](https://developers.facebook.com/docs/sharing/webmasters/images/) e [LinkedIn](https://www.linkedin.com/help/linkedin/answer/a525301/sharing-articles-or-links?lang=en) | Um JPEG de 1200 × 630 para os dois. LinkedIn descreve janela de 1200 × 627. Testar corte central de três pixels e preservar margem para outros clientes. O primeiro og:image é prioritário. |
| Twitter Cards e X | summary_large_image com JPEG próprio de 1200 × 600. 2:1 é escolha de compatibilidade a homologar. A referência histórica da API redirecionou para a visão geral. Não afirmar limite atual ou exibição garantida. Leitores sem Twitter Cards usam OG se disponível. |
| Miniaturas | Segunda imagem OG quadrada, 1080 × 1080, com propriedades agrupadas. Pode ser ignorada. Preservar mensagem principal inclusive em recorte central da ampla. |
| Anexos manuais | Quadrada para Facebook e LinkedIn, 4:5 para Instagram e Threads, 9:16 para TikTok e para uso vertical onde disponível, 16:9 para X. Reutilizar a imagem por proporção. Não confundir anexo com exibição de link. Sem promessa de cartão em Instagram, TikTok ou Threads. Observar [restrições de publicação](redes.md) inclusive para material comercial. |

Usar JPEG para leitores antigos, sem SVG ou WebP obrigatório para coleta. A página usa o WebP do hero. Não pré-carregar cartões na abertura. Não criar um arquivo adicional só para mudar a legenda. O texto e o destino de cada página auxiliar vêm do catálogo. Os links voluntários apontam para a raiz enquanto os caminhos de campanha não forem publicados.

## Descoberta e aceite

A [URL canônica](https://developers.google.com/search/docs/crawling-indexing/consolidate-duplicate-urls) e o [nome do site](https://developers.google.com/search/docs/appearance/site-names) são estáticos. O [controle de prévias](https://developers.google.com/search/docs/crawling-indexing/robots-meta-tag) não garante exibição ou posição. Catálogo e campanhas auxiliares têm noindex. Não publicar demonstração privada. Usar somente o cabeçalho indexável da raiz após aprovação. Não incluir rotas de fragmento, preços de exemplo, avaliações, transações ou links de retorno em dados estruturados.

No diagnóstico HTTPS da raiz e do alias www, Schannel e Node rejeitaram o nome do certificado apresentado (*.github.io). Antes de publicar, conferir domínio personalizado, DNS, certificado e redirecionamento conforme a [orientação do GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/securing-your-github-pages-site-with-https). Não desabilitar a validação TLS. Conferir acesso público sem login, sem bloqueio por CDN, tipo, dimensões e conteúdo. Na troca da arte mudar a versão da URL, preservar referências já distribuídas e renovar cache no [Sharing Debugger](https://developers.facebook.com/tools/debug/) e no [Post Inspector](https://www.linkedin.com/post-inspector/). Inspecionar também o compositor de X e os aplicativos onde houver suporte, sem publicar em nome de terceiros. Registrar URL, data, cliente, imagem, corte e captura. Testes locais não equivalem a essa homologação.

## Atividade educativa em avaliação · FT-010

Recomenda-se uma comparação guiada após o resultado. Exemplo hipotético de uma compra de R$ 100 mil hoje. Se os preços subirem 4% ao ano em dez anos, R$ 130 mil bastam? A pessoa escolhe uma hipótese, confere R$ 148.024,43 de custo projetado e R$ 18.024,43 de diferença, depois escolhe rever prazo ou aporte. Aceitar “não sei”, explicar cada alternativa e permitir sair. A comparação associada já é gratuita em D3.4. [CFPB](https://files.consumerfinance.gov/f/documents/cfpb_five-principles-practitioner-toolkit_2024-08.pdf) recomenda informação pertinente à decisão concreta.

Alternativas com o mesmo motor incluem comparar depósitos fixos e corrigidos ou explicar a primeira e última retirada em moeda de hoje. Uma revisão de premissas acrescenta valor ao plano. Um quiz genérico ou cronômetro gera menos evidência de utilidade. Feedback opcional só alcança o mantenedor por envio voluntário separado. Nenhum deles comprova aquisição de usuários.

Experimento comercial proposto, sem aprovação nem ativação, de uma resolução adicional após concluir a comparação e selecionar uma revisão, no máximo uma por 24 horas locais, sem exigir acerto, mensagem ou postagem. Limitar ao UID e origem, com transação única para registrar conclusão e consumo. Não guardar respostas ou valores. [Armazenamento local](https://developer.mozilla.org/en-US/docs/Web/API/Storage_API/Storage_quotas_and_eviction_criteria) admite limpeza. Não prova compreensão, participação humana ou unicidade entre aparelhos. Exige nova decisão em D3/P1. Preservar bônus social indisponível e login obrigatório.
