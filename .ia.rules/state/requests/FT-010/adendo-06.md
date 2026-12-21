Aprimore o Livra.me conforme os requisitos abaixo, inspecionando previamente a arquitetura, os contratos e as configurações existentes, sem introduzir dependências, pressupostos ou comportamentos arbitrários.\
\
\### 1. Campos e configurações\
Ocultar por padrão campos e configurações opcionais ou preenchidos automaticamente, utilizando mecanismos elegantes e intuitivos de expansão, sem torná-los indisponíveis. A seleção da rentabilidade, entretanto, DEVE permanecer sempre visível, destacada e inequívoca.\
\
\### 2. Inflação e projeções\
\- Preencher automaticamente a inflação com estimativa obtida de séries históricas consultadas em API pública e gratuita, utilizando método estatístico reconhecido de projeção.\
\- Tratar todos os valores projetados como referências estatísticas, nunca como garantias ou previsões certas.\
\- Obter assincronamente, em segundo plano, os índices e históricos necessários, eliminando botões de consulta manual.\
\- Armazenar dados normalizados em cache por até 30 dias, com mecanismos de integridade e detecção de adulteração. Dados inválidos DEVEM provocar novo download e recálculo.\
\- Carregar inicialmente apenas os dados necessários à própria página. Dados e projeções exclusivos dos cálculos DEVEM ser obtidos sob demanda, quando a calculadora for efetivamente utilizada.\
\
\### 3. Seleção de rentabilidade\
Disponibilizar um seletor sempre visível, com `100% CDI` pré-selecionado e, no mínimo:\
\- `100% CDI`;\
\- `Poupança`;\
\- `100% SELIC`;\
\- `IPCA + 6% a.a.` (referência análoga ao Tesouro IPCA+);\
\- `Customizada`.\
\
Exibir junto ao nome de cada modalidade sua taxa projetada estatisticamente, calculada com base em séries históricas obtidas de APIs públicas e gratuitas, por exemplo: `100% CDI — 0,99% a.m.`. Não fixar valores ilustrativos como taxas reais. A opção customizada DEVE permitir informar taxa anual OU mensal (exclusivamente uma delas).\
\
\### 4. Carregamento e UX\
Exibir indicador discreto, sofisticado e inequívoco de carregamento/progresso das operações em segundo plano. O botão de cálculo NÃO DEVE ser desabilitado durante essas operações: ao acioná-lo, o processamento client-side DEVE poder prosseguir enquanto aguarda os dados necessários.\
\
\### 5. Transparência e produtos comerciais\
Exibir aviso global, discreto, mas permanentemente visível, com redação equivalente a:\
\
`Rentabilidade passada não garante resultados futuros. Índices, taxas e rentabilidades projetados são estimativas estatísticas, sem garantia de concretização.`\
\
Repetir, em versão compacta, o aviso junto ao seletor de rentabilidade.\
\
Projetar essa região para admitir logotipo, nome e identificação de produtos comerciais, integrando-os naturalmente à experiência, sem aparência de anúncio intrusivo. Incluir indicação curta e um link para uma página explicativa, com redação equivalente a `Divulgue seu produto nesta seleção`.\
\
Centralizar a configuração transversal dos produtos, permitindo registrar múltiplos itens, cada qual com:\
\- Nome e logotipo;\
\- Rentabilidade/modalidade utilizada no cálculo;\
\- Pequeno disclaimer customizado em Markdown, exibido somente quando o produto estiver selecionado;\
\- Link de destino para apresentação do produto.\
\
O desenvolvedor será responsável pelo cadastro manual dos produtos, mediante contratação e registro manual. O anunciante NÃO fornecerá o disclaimer, cuja definição permanecerá sob responsabilidade do desenvolvedor.\
\
A página explicativa deverá informar claramente as condições de participação, os elementos que podem ser exibidos e os dados que o anunciante deverá fornecer, incluindo nome, logotipo e demais informações necessárias.\
\
\### 6. Implementação e validação\
Organize cuidadosamente a região do seletor para acomodar controles, avisos, identificação de produtos e link explicativo sem poluição visual, preservando hierarquia, legibilidade e responsividade.\
\
Centralize as configurações, preserve os cálculos existentes e valide as fontes, projeções, cache, integridade, carregamento assíncrono, seleção de rentabilidade, taxas customizadas e apresentação de produtos. Não comprometa a disponibilidade da calculadora nem apresente estimativas como valores garantidos.
