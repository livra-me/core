# PROMPT — AUDITAR, CONTEXTUALIZAR E NORMATIZAR INTEGRALMENTE O PRODUTO EM RCF

Atue no repositório atual como engenheiro sênior de arquitetura e governança. Utilize o **Localworker** quando conveniente, adequado e compatível com suas capacidades. Siga obrigatoriamente `/AGENTS.md` e as precedências da governança vigente.

## 1. Inspeção obrigatória

Leia as normas pertinentes e inspecione o projeto real, distinguindo **frontend/UI, backend, integrações e núcleo de cálculos**. Inventarie:

- Estrutura, tecnologias, dependências, arquitetura, contratos e documentação.
- Objetivos, competências, capacidades, funcionalidades, metodologias, métricas e comportamentos existentes ou pretendidos.
- UI/UX: template, identidade visual, logomarca, paleta, componentização, responsividade, interações, animações e modus operandi.
- Backend: responsabilidades, dados recebidos, processados e fornecidos, APIs, indexadores, integrações e fluxos.
- Núcleo: fórmulas, variáveis, unidades, parâmetros, algoritmos, condições matemáticas, precisão e desempenho.

Examine códigos e configurações pertinentes. Identifique lacunas, omissões, bugs, falhas, inconsistências, vulnerabilidades, redundâncias, divergências normativas e oportunidades de melhoria. Diferencie fatos comprovados, funcionalidades defeituosas, requisitos pretendidos e hipóteses. Não invente capacidades ou arquitetura.

## 2. Requisitos arquiteturais a normatizar

Distribua adequadamente no RCF:

**a) Identidade e evolução da UI**
- Preservar identidade visual, paleta, layout, componentização, modus operandi e funcionalidades existentes.
- Permitir aprimoramentos sem degradação ou descaracterização.
- Normatizar conversão integral para TypeScript, TSX e CSS/SCSS, avaliando React, Preact, Vite ou alternativas tecnicamente superiores.
- Priorizar bibliotecas open-source mantidas, maduras e reutilizáveis, evitando reimplementações desnecessárias.
- Garantir responsividade integral em mobile, tablet e desktop, com interface elegante, legível, fluida e coerente.
- Prever animações e transições suaves e breves, além de indicadores de processamento em background/backend. Diferenciar operações bloqueantes das não bloqueantes, restringindo interações somente quando necessário.

**b) Desempenho**
- Priorizar operação integralmente client-side, sem dependência de backend próprio para funcionamento, cálculos ou persistência das funcionalidades.
- Normatizar distribuição extremamente otimizada, redução de bytes, dependências, processamento e requisições, priorizando redes de alta latência e baixa velocidade, inclusive 2G.
- Identificar responsabilidades atuais do backend e normatizar sua migração, substituição ou adequação, sem perda de capacidades. Restrições técnicas reais DEVEM ser explicitadas, nunca contornadas com soluções inseguras.

**c) Núcleo de cálculos**
- Considerá-lo o produto principal, exigindo precisão, consistência, velocidade e confiabilidade.
- Normatizar implementações equivalentes em TypeScript e Rust/WASM, com contratos, entradas, saídas e resultados retrocompatíveis.
- Exigir benchmarking comparativo, reproduzível e baseado em múltiplos cenários representativos, para fundamentar a seleção da implementação de produção.
- Preservar interface TypeScript de integração com o navegador, inclusive para WASM.
- Exigir testes extensivos de fórmulas, limites, combinações, precisão, arredondamentos, condições inválidas e resultados.

**d) Resolução de cálculos**
- Preservar os modos guiado e livre.
- No modo livre, permitir que todos os parâmetros, exceto um, sejam informados, calculando automaticamente o parâmetro omitido.
- TODOS os cálculos guiados DEVEM oferecer a mesma capacidade de resolução inversa, permitindo determinar qualquer parâmetro suportado quando os demais forem conhecidos.
- Normatizar condições de validade, unicidade, inexistência ou multiplicidade de soluções, sem apresentar resultados matematicamente indeterminados como válidos.

**e) APIs e cache**
- Normatizar cache de dados públicos obtidos por API por até **30 dias**.
- Consultar a API somente quando o cache inexistir ou expirar, sem bloquear a interface.
- Exibir indicador visual discreto de atualização em background.
- Definir tratamento de indisponibilidade, dados inválidos e falhas de atualização, sem apresentar dados inexistentes ou desatualizados como atuais.

## 3. Construção e distribuição do RCF

Crie ou atualize o RCF, seguindo a governança, distribuindo as normas entre os escopos apropriados: regras globais, arquitetura, UI, núcleo, cálculos, integrações e demais cenários identificados.

Cada norma DEVE distinguir claramente:
- Estado atual comprovado.
- Capacidade existente, inclusive quando defeituosa ou incompleta.
- Requisito obrigatório e comportamento esperado.
- Evolução, correção ou capacidade ainda pendente.
- Restrições, dependências, precedências e critérios verificáveis.

Não duplicar normas, misturar responsabilidades ou transformar objetivos futuros em capacidades já existentes. Preservar contratos válidos e registrar explicitamente incompatibilidades ou decisões que dependam do DEV.

## 4. Registro obrigatório de evidências auditáveis

Toda inspeção, constatação, diagnóstico, conclusão técnica, decisão fundamentada e validação DEVEM possuir evidências rastreáveis e verificáveis, registradas em local e formato compatíveis com a governança.

- Referenciar arquivos, caminhos, símbolos, trechos ou linhas que sustentem cada constatação sobre o estado do projeto.
- Registrar comandos, procedimentos, testes, cenários e respectivos resultados, incluindo falhas e limitações.
- Identificar fontes externas e referências técnicas utilizadas, com links verificáveis quando pertinentes.
- Vincular cada lacuna, divergência ou correção identificada à respectiva evidência e ao requisito normativo correspondente.
- Diferenciar evidência observada, inferência fundamentada, hipótese e requisito futuro, sem apresentar um como outro.
- Registrar decisões técnicas relevantes, respectivas justificativas e impactos sobre contratos, compatibilidade e capacidades existentes.
- Permitir reproduzir as verificações e conferir a correspondência entre evidências, conclusões e normas.

**É PROIBIDO declarar inspeção, conformidade, teste, validação ou conclusão sem evidência correspondente.** Ausência de evidência DEVE ser registrada como ausência de comprovação, nunca convertida em afirmação de conformidade ou defeito.

## 5. Verificação e critérios de aceite

- [ ] `/AGENTS.md` e as normas pertinentes foram lidos e respeitados.
- [ ] Frontend, backend, integrações e núcleo foram inspecionados e contextualizados.
- [ ] Capacidades existentes, defeitos e requisitos futuros foram diferenciados.
- [ ] A identidade, os padrões e as funcionalidades da UI foram documentados e protegidos normativamente.
- [ ] A arquitetura client-side e as exigências de otimização foram normatizadas.
- [ ] As alternativas TypeScript e Rust/WASM possuem contratos e critérios de benchmarking definidos.
- [ ] Fórmulas, cálculos inversos, precisão e condições matemáticas possuem requisitos verificáveis.
- [ ] Cache, atualização em background e tratamento de falhas estão normatizados.
- [ ] As normas foram distribuídas adequadamente, sem redundâncias ou conflitos.
- [ ] Cada requisito possui critério de conformidade identificável e verificável.
- [ ] As constatações sobre o estado atual possuem referências a arquivos, símbolos ou evidências efetivamente inspecionados.
- [ ] Inspeções, testes, conclusões e decisões relevantes possuem registros de evidências auditáveis e rastreáveis.
- [ ] Lacunas e decisões não resolvidas estão explicitamente registradas.

**Escopo desta execução:** realizar a inspeção e a produção/consolidação normativa do RCF, incluindo os ajustes necessários nos documentos de governança. Não antecipar a implementação das evoluções funcionais que o RCF deverá orientar.

**Conclusão:** entregue a normatização autossuficiente, rastreável, coerente com o repositório e suficientemente precisa para orientar outra IA na implementação, acompanhada de evidências auditáveis que permitam conferir suas constatações e decisões, sem depender de interpretações, pressupostos ou decisões arbitrárias.