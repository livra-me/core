<!-- Livra.me | Origem local FT-001 e FT-002 | RCF.md | Sem licença global declarada na raiz -->
# Livra.me · Reference Compliance Framework

O Livra.me planeja o poder de compra de um sonho ou de uma renda. Parte do que a pessoa quer comprar hoje, projeta o preço na data escolhida e acompanha a equivalência até a última retirada. O valor nominal expressa o custo em cada data. Ver [origem e evidências](docs/poder-de-compra.md). O núcleo de cálculo é o produto principal. A interface explica premissas, compara projeções e permite rever entradas. Projeções não garantem retorno.

[AGENTS.md](AGENTS.md) rege a operação da IA. Este índice e o escopo global prevalecem sobre especializações de produto. Evidência, memória e código descrevem o legado sem criar regras. A fonte do mandato é o [pedido](.ia.rules/state/requests/FT-001/request.md) com [autorização de unificação local](.ia.rules/state/requests/FT-001/adendo-03.md).

## Leitura por responsabilidade

- [Organização](_RCF/organizacao.md) delimita componentes, origens e destinos.
- [Arquitetura](_RCF/arquitetura.md) rege autonomia, migração de serviços, tecnologia e distribuição.
- [Interface](_RCF/interface.md) protege identidade, interação e acessibilidade.
- [Acesso](_RCF/acesso.md) rege identidade, franquia e prova social.
- [Planos](_RCF/planos.md) define direitos, preços, conversão e transparência.
- [Direitos](_RCF/registro.md) define a consulta autenticada ao gestor externo, a validade da resposta e a privacidade.
- [Experiência e consentimento](_RCF/experiencia.md) rege jornada, temas, carregamento, armazenamento e protótipo.
- [Dados](_RCF/dados.md) trata séries públicas, validade e falhas.
- [Cálculos](_RCF/calculos.md) define variáveis, equações, inversões e condições de aceite.
- [Núcleo](_RCF/nucleo.md) estabelece contrato comum, equivalência e benchmark.
- [Aplicativos móveis](_RCF/movel.md) define Android, portabilidade para iPhone e seleção do hospedeiro.

Os adendos de [eficiência numérica](.ia.rules/state/requests/FT-001/adendo-04.md) e [empacotamento](.ia.rules/state/requests/FT-001/adendo-05.md) complementam o pedido. O [estudo de algoritmos](docs/algoritmos.md) registra evidências de seleção.

## Escopo global

As regras de um domínio incorporam as dependências indicadas por ID. A [auditoria inicial](docs/auditoria.md) evidencia o legado. A [revisão de contratos](docs/revisao-rcf-fts.md) registra a análise anterior à aprovação D6–D11. O [pedido e anexo](.ia.rules/state/requests/FT-008/request.md) prevalecem nos pontos revistos. A [nova auditoria](docs/coerencia-d6-d11.md) correlaciona origens, contratos e aceites sem presumir execução. As condições e verificações no mesmo item integram seu aceite. A marca terminal de pendência indica evolução sem implementação homologada, mesmo onde já existe suporte parcial. A [campanha FT-010](.ia.rules/state/requests/FT-010/adendo-01.md) autoriza a implementação FT-005, superando a suspensão da FT-006. O estudo FT-009 permanece referência isolada. Todo aceite humano e toda homologação externa continuam independentes da execução técnica. A [revisão de integração](.ia.rules/state/requests/FT-011/request.md) prevalece sobre decisões e evidências anteriores quanto ao gestor, à consulta paga e à autoridade de benefícios. O [RCF autônomo do gestor](docs/gestor/RCF.md) é uma entrega separada para outro produto. Apenas o contrato de consumo V1–V8 e as regras locais regem a integração do Livra.me. Esta revisão não autoriza código, dados operacionais, deploy ou release.

G1. O produto DEVE preservar contratos válidos e capacidades comprovadas. O [mandato de evolução](.ia.rules/state/requests/FT-008/adendo-20.md) exige aprimorar continuamente o núcleo mantendo como objetivo o poder de compra que X representa na data da simulação. Toda mudança depende da prova de N11 para cada data de uso ou resgate. O valor nominal necessário pode mudar. Uma resposta que atinja apenas o número X sem cobrir o objetivo real é insuficiente. Uma correção com efeito sobre resultado, interação, privacidade ou integração exige versão, comparação reproduzível, decisão explícita sobre incompatibilidade e caminho de transição. Paridade de números defeituosos não é aceite. Na dúvida conservar o legado, bloquear apenas a substituição afetada e explicitar o motivo. [PENDENTE-CODIGO]

G2. Configuração global versionada, preferências de sessão e dados da execução DEVEM ser validados no mesmo contrato. A execução explícita prevalece sobre a sessão e esta sobre os padrões, sem alterar limites normativos. Registrar valores efetivos e origem. Testar conflitos, restauração e falhas sem trocar valor explícito por default. [PENDENTE-CODIGO]

## Decisões de 19/12/2026 com revisão de integração de 20/12/2026

O [registro de decisões](docs/decisoes.md) reúne fontes e transição. As decisões D6–D11 aprovadas na FT-008 especializam D1–D5. O [anexo de design](.ia.rules/state/requests/FT-008/adendo-01.md) atualiza U1–U5. O [posicionamento comercial](.ia.rules/state/requests/FT-008/adendo-05.md) rege a apresentação de valor em X7. A homologação das implementações segue os critérios abaixo.

| ID | Decisão e verificação |
|---|---|
| D1 | Perfil financeiro v2 de C1–C7. Reajuste anual adicional no mês 13, valores reais compostos, conferência decimal e inversão verificável. |
| D2 | Séries e janelas de I6. Aceite por fonte, licença, periodicidade e alvo. |
| D3 | Acesso D3.1–14 e [revisão comercial](.ia.rules/state/requests/FT-006/request.md) P1–P11 e V1–V8. O [adendo 04](.ia.rules/state/requests/FT-010/adendo-04.md) autoriza a publicação web aberta e prevalece sobre a obrigatoriedade geral anterior. D3.15–17 determinam acesso público e protegido. Ver [matriz histórica](docs/planos.md) nos pontos compatíveis. |
| D4 | A10 restringe direitos, dados e segredos. Fontes saneadas na dev privada. A13 autoriza somente a distribuição estática pública, sem histórico privado ou tags. |
| D5 | Experimentos A11, N9 e M4. A escolha final de motor e hospedeiro exige medições e paridade. |
| D6 | Perfil 2.2 conforme adendos 11–17. Meta real, histórico e projeção explícitos, equivalência mensal nas duas fases, preço do próprio objetivo e longevidade com margem. π mede inflação. cm e ca são reajustes distintos. Ver C2b–C4b e I8–I9. |
| D7 | Operadores, grade e prova dos vizinhos em C5b. Apenas resposta única comprovada preenche o alvo. |
| D8 | Franquia de conveniência por UID, instalação e origem. Sem garantia global. Regras de falha em D3.8. |
| D9 | Posse do desafio comprovada online uma vez. Sem monitoramento posterior. D3.6–9. |
| D10 | Gestor externo de assinaturas e benefícios multiproduto em Cloudflare Workers e D1. API autenticada em V1–V8. Modalidade paga e prova social dependem de homologações independentes. |
| D11 | Uma distribuição web. Aceites separados de pacote Android, Play, eventual iOS e App Store em M6. |
