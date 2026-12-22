github:livra-me/core#4 · https://github.com/livra-me/core/issues/4
JeanCarloEM · 2026-12-22T14:59:43Z · revisão 2026-12-22T18:04:54Z · FT-013/014 · _RCF/dados.md
Transferir a governança e o domínio de consolidação de índices e indicadores econômicos para jcempro/indices

# Transferir a governança e o domínio de consolidação de índices e indicadores econômicos para jcempro/indices

**Repositórios:** `[jcempro/livra-me](https://github.com/livra-me/core)` → `jcempro/indices`

O `livra-me` vem assumindo responsabilidades de consolidação, padronização, análise, mapeamento e distribuição de índices e indicadores econômicos que extrapolam seu objetivo principal: consumir esses dados. Transferir essa responsabilidade ao `jcempro/indices`, que passará a ser o produto especializado nesse domínio.

## Resultado

Consolidar, em RCFs, as diretivas, regras de negócio, contratos e conhecimentos pertinentes à API desenvolvida no `livra-me`, atribuindo sua governança e evolução ao `jcempro/indices`, sem perder rastreabilidade ou antecipar decisões dependentes da análise dos repositórios.

## Requisitos

1. **Governança:** verificar a governança existente no `jcempro/indices`; instalá-la, caso ausente, ou atualizá-la, caso existente. Aplicar as diretivas pertinentes ao desenvolvimento, geração do site e publicação no GitHub Pages.

2. **Projeto e contexto:** criar no ChatGPT um projeto e chat específicos para analisar o estado atual do `jcempro/indices`, suas regras de negócio, funcionalidades e arquitetura, absorvendo, de forma consolidada, as regras e os contratos de API desenvolvidos no `livra-me`. O chat deverá utilizar a integração `localworker`.

3. **Automação:** herdar e estender, por meio de `hookable` da governança, os comandos `publish` e `release`.

4. **Produto e publicação:** disponibilizar publicamente, pelo GitHub Pages, o site do produto e os dados consolidados em formatos compatíveis com o consumo por outros projetos, respeitando simultaneamente os contratos da API e as regras de negócio do próprio produto. Não haverá release do produto: sua distribuição ocorrerá pelo site público, incluindo a API consumível.

5. **Site:** desenvolver uma UI elegante, profissional, sofisticada, limpa e minimalista, sem reducionismo; suficientemente explicativa e exemplificativa para apresentar conceitos, funcionalidades, recursos, aplicações e APIs. Disponibilizar também uma execução client-side da consolidação para testes locais e referência ao repositório.

6. **Abrangência funcional:** absorver os estudos de caso existentes, em andamento e potenciais, relacionados à análise, padronização, consolidação, distribuição e reutilização de dados; incluindo aplicação de aprendizado de máquina para identificação de padrões históricos e potenciais padrões futuros. Prever APIs individualizadas, com segregação inequívoca entre dados constantes, dados segregados e dados definidos por aprendizagem, sem conflitos entre contratos e responsabilidades.

7. **Fronteiras entre projetos:** preservar no `livra-me` os estudos de caso e sua continuidade quando forem especializados em seu contexto de negócio e não constituírem funcionalidades generalizáveis e reutilizáveis como API de índices e indicadores econômicos. Estudos generalizáveis migram para `indices`; estudos mistos podem ser subdivididos, mantendo cada parte no projeto correspondente ao seu objetivo e contexto.

8. **Rastreabilidade e delimitação:** toda transferência, permanência ou subdivisão DEVE possuir justificativa e rastreabilidade explícitas, com fronteiras, escopos, contextos, limites e abrangências inequívocos. Evitar tanto extrapolações indevidas quanto conservadorismo excessivo que impeça a generalização legítima.

9. **Migração do consumidor:** orientar o chat do `jcempro/indices` a retomar o contexto deste projeto quando todas as funcionalidades, recursos e dados necessários estiverem efetivamente publicados. Então, orientar a atualização do `livra-me` para consumir a API publicada, eliminando integralmente sua implementação de consolidação somente após comprovação de que todas as respectivas responsabilidades foram absorvidas, preservadas e disponibilizadas pelo novo produto.

NOTA: Ao iniciar o chat do projeto/repositório de `jcempro/indices` oriente-o a aplicar, consolidando a solicitação com eventuais FTs, TO-DOs e Issues daquele repositório, quer estejam abertas e não inicializadas, ou já inicialziadas e em andamento; convergindo e consolidando as solicitações, ao mesmo tempo que elimina lacunas, incoerencias e discrepancias.

## Aceite

- As responsabilidades generalizáveis de consolidação e distribuição estejam formalmente transferidas e documentadas em RCFs.
- O `jcempro/indices` esteja governado, funcional e publicamente disponibilizando o produto e suas APIs.
- Os estudos de caso estejam distribuídos conforme seus objetivos e contextos, com rastreabilidade e fronteiras explícitas.
- A migração do `livra-me` ocorra somente após comprovação de cobertura funcional e compatibilidade do consumo da API, sem perda de funcionalidades ou responsabilidades.