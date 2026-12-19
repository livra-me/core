<!-- Livra.me | Origem local FT-001 e FT-002 | RCF.md | Sem licença global declarada na raiz -->
# Livra.me · Reference Compliance Framework

O produto é um simulador de acumulação e retiradas para objetivos e independência financeira. O núcleo de cálculo é o produto principal. A interface explica premissas, compara projeções e permite rever entradas. Projeções não garantem retorno.

[AGENTS.md](AGENTS.md) rege a operação da IA. Este índice e o escopo global prevalecem sobre especializações de produto. Evidência, memória e código descrevem o legado sem criar regras. A fonte do mandato é o [pedido](.ia.rules/state/requests/FT-001/request.md) com [autorização de unificação local](.ia.rules/state/requests/FT-001/adendo-03.md).

## Leitura por responsabilidade

- [Organização](_RCF/organizacao.md) delimita componentes, origens e destinos.
- [Arquitetura](_RCF/arquitetura.md) rege autonomia, migração de serviços, tecnologia e distribuição.
- [Interface](_RCF/interface.md) protege identidade, interação e acessibilidade.
- [Dados](_RCF/dados.md) trata séries públicas, validade e falhas.
- [Cálculos](_RCF/calculos.md) define variáveis, equações, inversões e condições de aceite.
- [Núcleo](_RCF/nucleo.md) estabelece contrato comum, equivalência e benchmark.
- [Aplicativos móveis](_RCF/movel.md) define Android, portabilidade para iPhone e seleção do hospedeiro.

Os adendos de [eficiência numérica](.ia.rules/state/requests/FT-001/adendo-04.md) e [empacotamento](.ia.rules/state/requests/FT-001/adendo-05.md) complementam o pedido. O [estudo de algoritmos](docs/algoritmos.md) registra evidências de seleção.

## Escopo global

As regras de um domínio incorporam as dependências indicadas por ID. Cada ID herda a situação e a prova da [auditoria](docs/auditoria.md) pela seção de origem do módulo. As condições e verificações no mesmo item integram seu aceite. A marca terminal de pendência indica evolução sem implementação homologada, mesmo onde já existe suporte parcial. Nenhuma etapa desta norma autoriza publicação ou implementação funcional.

G1. O produto DEVE preservar contratos válidos e capacidades comprovadas. Uma correção com efeito sobre resultado, interação, privacidade ou integração exige versão, comparação reproduzível, decisão explícita sobre incompatibilidade e caminho de transição. Paridade de números defeituosos não é aceite. Na dúvida conservar o legado, bloquear apenas a substituição afetada e explicitar o motivo. [PENDENTE-CODIGO]

G2. Configuração global versionada, preferências de sessão e dados da execução DEVEM ser validados no mesmo contrato. A execução explícita prevalece sobre a sessão e esta sobre os padrões, sem alterar limites normativos. Registrar valores efetivos e origem. Testar conflitos, restauração e falhas sem trocar valor explícito por default. [PENDENTE-CODIGO]

## Decisões reservadas ao DEV

| ID | Ponto de decisão e condição de liberação |
|---|---|
| D1 | Homologar limites, mês de reajuste, regime de arredondamento, métrica real, horizonte flexível, valor líquido, bases temporais e projeção das séries após comparar C1–C6 com o legado. O perfil de referência orienta testes, sem substituir tacitamente contratos históricos. |
| D2 | Confirmar séries, periodicidades, cobertura, pisos, dividendos, janelas, licença, disponibilidade e alternativa pública para fonte dependente de chave. Bloqueia só o padrão automático não confirmado. |
| D3 | Resolver limites de uso ligados a engajamento e destino de métricas, votos, confirmação social e notificações. Dependência remota obrigatória para calcular conflita com A2. Sem decisão, conservar o legado isolado e não declarar paridade ou retirar função. |
| D4 | Confirmar direitos por ativo, revogar ou trocar credenciais aplicáveis e decidir saneamento de histórico antes de qualquer compartilhamento. Não publicar esta árvore. |
| D5 | Aprovar matriz final, orçamentos absolutos por dispositivo para bytes, latência, memória e trabalho máximo por resolução, margens de regressão, stack e motor após A7–A9 e N4–N6. Sem medições, nenhuma opção vencedora. |
