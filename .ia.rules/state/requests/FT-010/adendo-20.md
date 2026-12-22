Aprimore a UI, os cálculos, a apresentação e os textos do Livra.me, respeitando a identidade visual, a arquitetura e os contratos existentes. Inspecione os comportamentos atuais antes de alterar.\
\
\*\*1. Comparação de rentabilidades\*\*\
- Exibir, para cada alternativa, a diferença percentual e o impacto estimado sobre o poder aquisitivo, sempre em relação à rentabilidade originalmente selecionada.\
- Apresentar essas informações tanto na UI quanto no relatório PDF, utilizando critérios de cálculo consistentes.\
\
\*\*2. Indicadores e rentabilidades\*\*\
- Incorporar `Ibovespa`, `IFIX`, `IDIV` e `S&P 500` ao processo de consolidação do GitHub Actions e disponibilizá-los também no seletor da UI.\
- Respeitar as particularidades de moeda, periodicidade e metodologia de cada indicador, garantindo comparabilidade adequada.\
\
\*\*3. Precisão e apresentação numérica\*\*\
- Limitar a exibição a, no máximo, duas casas decimais, preservando a precisão integral nos cálculos internos.\
- Quando necessário arredondar, adotar sempre o critério conservador, evitando apresentar resultados mais favoráveis ao usuário do que os efetivamente calculados.\
\
\*\*4. Cabeçalho, menu e preferências\*\*\
- Preservar o comportamento sticky do cabeçalho, que já está adequado.\
- Fazer o botão `Menu` abrir um menu funcional, com navegação e ações reais, e não funcionar como âncora para títulos.\
- Transformar o botão de lua em alternância rápida entre temas claro e escuro.\
- Disponibilizar as preferências em item próprio, representado adequadamente por engrenagem, paleta ou equivalente, podendo integrá-las ao menu principal.\
- Eliminar comportamentos aparentes de links `#<título>` onde deveriam existir menus, controles ou ações.\
\
\*\*5. Revisão textual e conteúdo\*\*\
- Remover a seção de custo de manutenção mencionada e revisar os demais textos em busca de construções artificiais, impessoais ou em terceira pessoa, que soem como relatos produzidos por uma IA sobre o próprio desenvolvimento.\
- Reescrever essas passagens com linguagem natural, direta, coerente e orientada ao usuário, preservando o significado e eliminando ambiguidades.\
- Revisar `Simule quantas vezes quiser` e especialmente a afirmação de acesso gratuito, sem login ou assinatura. Remover promessas enfáticas de disponibilidade gratuita e permanente, adotando comunicação neutra que não comprometa o futuro do produto. Não é necessário expor planos ou mudanças ainda não implementados.\
\
\*\*6. Aviso sobre rentabilidade\*\*\
- Remover o aviso `Rentabilidade passada não garante resultados futuros. Índices, taxas e rendimentos projetados são estimativas estatísticas, sem garantia.` da barra sticky, onde sua apresentação prejudica a composição visual.\
- Disponibilizá-lo discretamente dentro do menu e também como aviso compacto no cabeçalho, com botão convencional `X` para dispensá-lo.\
- Persistir o fechamento por 12 horas, ocultando o aviso durante esse período e permitindo sua reaparição após a expiração.\
\
Valide os cálculos, a consistência entre UI e PDF, a disponibilidade dos novos indicadores, a navegação, os temas, a responsividade e a apresentação textual, sem regressões funcionais ou visuais.
