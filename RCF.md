<!-- Livra.me | Origem local FT-001 e FT-002 | RCF.md | Sem licença global declarada na raiz -->
# Livra.me · Reference Compliance Framework

O produto é um simulador de acumulação e retiradas para objetivos e independência financeira. O núcleo de cálculo é o produto principal. A interface explica premissas, compara projeções e permite rever entradas. Projeções não garantem retorno.

[AGENTS.md](AGENTS.md) rege a operação da IA. Este índice e o escopo global prevalecem sobre especializações de produto. Evidência, memória e código descrevem o legado sem criar regras. A fonte do mandato é o [pedido](.ia.rules/state/requests/FT-001/request.md) com [autorização de unificação local](.ia.rules/state/requests/FT-001/adendo-03.md).

## Leitura por responsabilidade

- [Organização](_RCF/organizacao.md) delimita componentes, origens e destinos.
- [Arquitetura](_RCF/arquitetura.md) rege autonomia, migração de serviços, tecnologia e distribuição.
- [Interface](_RCF/interface.md) protege identidade, interação e acessibilidade.
- [Acesso](_RCF/acesso.md) rege identidade, franquia e prova social.
- [Dados](_RCF/dados.md) trata séries públicas, validade e falhas.
- [Cálculos](_RCF/calculos.md) define variáveis, equações, inversões e condições de aceite.
- [Núcleo](_RCF/nucleo.md) estabelece contrato comum, equivalência e benchmark.
- [Aplicativos móveis](_RCF/movel.md) define Android, portabilidade para iPhone e seleção do hospedeiro.

Os adendos de [eficiência numérica](.ia.rules/state/requests/FT-001/adendo-04.md) e [empacotamento](.ia.rules/state/requests/FT-001/adendo-05.md) complementam o pedido. O [estudo de algoritmos](docs/algoritmos.md) registra evidências de seleção.

## Escopo global

As regras de um domínio incorporam as dependências indicadas por ID. Cada ID herda a situação e a prova da [auditoria](docs/auditoria.md) pela seção de origem do módulo. As condições e verificações no mesmo item integram seu aceite. A marca terminal de pendência indica evolução sem implementação homologada, mesmo onde já existe suporte parcial. O [mandato da FT-004](.ia.rules/state/requests/FT-004/request.md) autoriza a implementação FT-005 após o push normativo privado. Distribuição pública e produção seguem bloqueadas.

G1. O produto DEVE preservar contratos válidos e capacidades comprovadas. Uma correção com efeito sobre resultado, interação, privacidade ou integração exige versão, comparação reproduzível, decisão explícita sobre incompatibilidade e caminho de transição. Paridade de números defeituosos não é aceite. Na dúvida conservar o legado, bloquear apenas a substituição afetada e explicitar o motivo. [PENDENTE-CODIGO]

G2. Configuração global versionada, preferências de sessão e dados da execução DEVEM ser validados no mesmo contrato. A execução explícita prevalece sobre a sessão e esta sobre os padrões, sem alterar limites normativos. Registrar valores efetivos e origem. Testar conflitos, restauração e falhas sem trocar valor explícito por default. [PENDENTE-CODIGO]

## Decisões aprovadas em 19/12/2026

O [registro de decisões](docs/decisoes.md) reúne fontes e transição. A homologação das implementações segue os critérios abaixo.

| ID | Decisão e verificação |
|---|---|
| D1 | Perfil financeiro v2 de C1–C6. Reajuste no mês 13, valores reais compostos, conferência decimal e inversão verificável. |
| D2 | Séries e janelas de I6. Aceite por fonte, licença, periodicidade e alvo. |
| D3 | Acesso D3.1–7 substitui a recomendação anterior. Login obrigatório também na franquia gratuita. Projeto Firebase e rede dependem de homologação. |
| D4 | A10 restringe direitos, dados e segredos. Apenas dev saneada no upstream privado, sem tags nem histórico integral. |
| D5 | Experimentos A11, N9 e M4. A escolha final de motor e hospedeiro exige medições e paridade. |
