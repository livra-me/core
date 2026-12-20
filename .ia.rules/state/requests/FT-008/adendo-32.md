# PROMPT — NORMATIZAR E IMPLEMENTAR COMPARTILHAMENTO SOCIAL E VALIDAÇÃO DE ASSINATURAS

Pesquise, normatize e implemente mecanismos de compartilhamento e comprovação de publicações nas redes **Instagram, TikTok, Facebook, LinkedIn, Threads e X**, contemplando:

1. **Compartilhamento e comprovação:** estabelecer como cada rede permite compartilhar, identificar e confirmar uma publicação efetivamente concluída. Abrir uma rede, acionar seu compartilhamento ou retornar ao aplicativo NÃO constitui comprovação de publicação.

2. **Compatibilidade arquitetural:** avaliar bibliotecas open-source mantidas, seguras e maduras, APIs e mecanismos nativos de cada plataforma. Determinar o que é efetivamente viável em arquitetura client-side/offline. Caso a comprovação ou validação exija backend, normatizar um repositório independente, com backend, em subdomínio próprio (preferencialmente `assinatura.jcem.pro` ou equivalente), dedicado à gestão de compartilhamentos. **Não implementá-lo neste repositório**; estabelecer desde já contratos, comunicação, autenticação, armazenamento, rastreabilidade e responsabilidades entre os sistemas.

3. **Conteúdo e personalização:** todas as publicações DEVEM possuir texto e imagem de compartilhamento/preview Open Graph, com configurações centralizadas, editáveis e específicas por rede. Criar textos persuasivos, naturais e espontâneos, com características de recomendação boca a boca, despertando curiosidade e interesse sem aparência mecânica ou publicidade agressiva. NÃO fabricar depoimentos, experiências pessoais ou recomendações independentes não comprovadas, nem ocultar a natureza promocional do compartilhamento.

4. **Assets:** disponibilizar imagens de alta qualidade, específicas para cada plataforma e adequadas às proporções e formatos de feed e stories. Carregar imagens, bibliotecas e demais recursos sob demanda, somente quando necessários.

5. **UI e validação:** criar telas próprias para compartilhamento, retorno, checagem e comprovação das publicações, além de telas de retorno e validação/revalidação da assinatura quando pertinentes ao fluxo do produto. Exibir estados, progresso, sucesso, falha e pendências de forma clara, sem conceder benefícios antes da comprovação exigida.

6. **Antirrepetição:** uma publicação somente poderá ser contabilizada após comprovação efetiva. Publicações subsequentes na mesma rede NÃO DEVEM gerar novos créditos para o mesmo usuário dentro do período de contabilização estabelecido. Normatizar esse período, a identificação, a deduplicação e a prevenção de fraudes.

7. **Planos e marketing:** na comparação de preços, destacar a vantagem econômica do plano anual, apresentando seu equivalente mensal de **USD 1** e a economia percentual em relação ao plano mensal. Conferir a coerência matemática entre preços, equivalência e percentual antes de exibi-los, mantendo os valores em reais como referência principal e a vinculação à moeda-base em dólares.

Distribua as normas conforme a governança, centralize configurações, preserve o funcionamento independente do produto e valide os fluxos reais de cada plataforma, sem presumir APIs, permissões, capacidades ou comprovações inexistentes.

Avalie outras melhorias de UI e de UX, tanto no relatório quanto nas telas em gerais, e as aplique se evoluir. Também faça com que assets e recursos sejam carregados sob demanda, apenas e tão somente quando efetivament necessários. De igual modo, relatório e outros devem ocupar processamento apenas quando efetivamente solicitados.
