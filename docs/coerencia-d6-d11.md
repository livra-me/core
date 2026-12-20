<!-- Livra.me | FT-008 e FT-009 | RCF.md -->
# Auditoria de coerência após D6–D11

19/12/2026 · Base do parecer 162451d · Planejamento a692413 · [Mandato](../.ia.rules/state/requests/FT-008/request.md) · [RCF](../RCF.md)

**Resultado documental.** As seis decisões estão incorporadas, na ordem da seção 2 do [parecer anterior](revisao-rcf-fts.md). A [FT-005](../.ia.rules/continue.ia) segue suspensa. O aceite deste desenho não comprova conformidade do legado, viabilidade dos serviços ou permissão de distribuição. Não há nova escolha de negócio necessária para registrar D6–D11. Os pontos em aberto abaixo exigem evidência antes do uso.

## Cruzamento de contratos

| Decisão | Regra aplicável e conflito resolvido | Teste de aceitação futura e bloqueio |
|---|---|---|
| D6 | [C1–C4b e C7](../_RCF/calculos.md), [I7–I9](../_RCF/dados.md). O perfil 2.2 mantém inflação separada do adicional anual e cobre cada retirada. Reproduzir 2.0 e 2.1 sem migração automática. | R$ 1.000 de hoje a 5% em um ano dão R$ 1.050, mesmo com reajuste de aporte a 10%. Verificar mês 13 e transição A/R sem dupla correção. Confirmar calendário e versão do dado. |
| D7 | C5–C7, [N1–N11](../_RCF/nucleo.md) e [U2–U3](../_RCF/interface.md). Separar igualdade, piso de saldo e extremo da incógnita. | Reproduzir [T5](algoritmos.md) e o vizinho com oráculo independente. Testar múltiplos prazos, saldo intermediário negativo, ausência de solução e estouro. Sem prova, preservar entrada. Comparar TS e WASM só após equivalência. |
| D8 | [D3.1–4, D3.8 e D3.10](../_RCF/acesso.md), A3, [P1–P4](../_RCF/planos.md). Login obrigatório. Franquia local de 3 por hora e 7 por 24 horas por UID, instalação e origem. | Duas abas na última vaga, nova execução idêntica, reenvio, expiração exata, cancelamento e troca de conta. Sessão válida restaurada permite uso local sob política homologada. Sem ela, acesso ao conteúdo público. |
| D9 | D3.5–7 e D3.9, A5 e P4. Para exceder a franquia sem pagar é necessária prova pública online. O desafio prova posse, sem atestar autoria civil. | Conferir desafio único de 30 minutos, reuso, ausência de rede e remoção posterior. Concessão válida dura 240 horas sem monitoramento. Rede e permissão de incentivo pendentes, sem concessão fictícia. |
| D10 | [V1–V8](../_RCF/registro.md), P2–P10 e [matriz comercial](planos.md). Emissor externo, aplicativo só consulta. Tratar prova desconhecida separadamente de ausência, revogação ou expiração. | Exigir prova de vínculo, recuperação, autoridade temporal, privacidade, licença do canal e orçamento de propagação. Revalidar a entrega em voo. Não ativar plano ou distribuir registros até homologação. |
| D11 | [M1–M6](../_RCF/movel.md) e [A7–A12](../_RCF/arquitetura.md). Web prioritária e mesmo motor. APK/AAB, Google Play, iOS e App Store têm aceites próprios. | Comparar Capacitor e Cordova por paridade, peso, tempo, memória, fluxo de identidade e revisão de políticas. Abertura offline não implica primeiro cálculo sem login. |

## Controles transversais

1. **Identidade e domínios.** Origem canônica livra.me, alias www.livra.me, exposição por nome específico. Não confiar automaticamente em todo subdomínio. O Pages de assinantes.livra.me é documental. O futuro portal de gestão, com destino externo configurável em P9 e repositório proposto livra-me/gestao-assinaturas, depende de etapa própria. Não usar o núcleo, o aplicativo ou o repositório documental para gerir assinaturas.
2. **Preço e dados.** USD 12 por ano ou USD 2 por mês. No exemplo sintético, 5,1234 gera R$ 61,48 e R$ 10,25. Em operação usar venda PTAX no fechamento do último dia útil anterior, calendário, competência e fonte indicados. Sem referência válida, retirar preços convertidos e preservar os fluxos independentes. Não extrapolar janelas de I2 a P8 ou V7. Testar 61 preços para 60 retornos e revisão de boletim.
3. **Latência.** A 50 kbit/s, 80 KiB exigem 13,11 s antes da latência. Os limites defensivos externos não demonstram atendimento a 10 s. Medir a hipótese de 32 KiB e a cadeia completa sob V8. O mesmo risco existe na resposta de câmbio com teto de 64 KiB. Manter em separado custo de jornada, de autenticação e de motor.
4. **Dados de titulares.** O [contrato documental externo](https://github.com/livra-me/assinantes/blob/5af03cfc075260c3cdfe94ddcdcf01ff47f600f3/RCF.md) continua na revisão fixada, R1–R12. A autorização para o repositório de especificação não aprova depósito de registros nem dados identificáveis. Restrições V6–V8 são condições de consumo no core. Sem alteração do repositório externo.
5. **Verificação observada em 19/12/2026 às 14h12 de São Paulo.** CNAME de assinantes.livra.me retornou jeancarlo.github.io. V5 prevê livra-me.github.io. GitHub Pages informou estado built, certificado ausente e HTTPS obrigatório desativado. O cliente HTTPS rejeitou o nome apresentado pelo certificado. O diagnóstico de saúde veio inconclusivo. Confirmar domínio da organização, corrigir o vínculo sob autorização própria, emitir certificado e repetir teste de nome, cadeia e redirecionamento. Sem atribuir causa única nem alterar DNS nesta frente.

## Reestruturação, contagem e evidência

A contagem inicial de 45, depois 56 e 70, pertence às versões das FTs 001, 004 e 006. O [mapa atual](../.ia.rules/state/traceability/rcf-map.json) tem 95 obrigações materiais distintas da FT-005, todas pendentes. Há dois itens globais, 12 de arquitetura, 15 de cálculo, 11 de núcleo, nove de dados, 10 de acesso, 10 de planos, oito de registro, seis móveis, cinco de interface e sete de experiência. [Organização](../_RCF/organizacao.md) relaciona destinos e origens. As tabelas de C2, C7 e P3 pertencem às respectivas obrigações. R1–R12 têm fonte externa e não são doze itens locais extras.

| Frente | Situação e sequência |
|---|---|
| FT-001 a FT-004 | Entregas históricas conservadas para validação do DEV. D4 permanece para originais, rotação de segredos, licenças e distribuição. |
| FT-005 | Suspensa. Mediante autorização futura, começar por contrato e equivalência, depois identidade, dados e direitos, experiência web e distribuição por canal. A aprovação de design não libera integrações. |
| FT-006 | Norma comercial atualizada. Aceite documental separado da disponibilidade de HTTPS e da prova operacional. |
| FT-007 | Parecer aceito por D6–D11 e arquivado. O retrato anterior da frente é histórico. |
| FT-008 | RCF e conferência transversal para avaliação do DEV. |
| FT-009 | [Protótipo local](prototipos/livra/README.md) como referência de interação. Figma parcial e SVGs de apoio. Sem dependência do produto. |

**Verificação inicial de design em a79d25d.** Em Chrome headless no Windows, 35 telas × 320, 390, 610, 768, 880, 1024 e 1440 px. Testes de largura da página, atributo de ajuda e destinos dos controles. Conferidos também abertura local, navegação e rascunho, cancelamento, ajuda e Escape, ausência de biblioteca e cookie na abertura inicial, recusa, recarga sem nova solicitação, aceite por revisão, revogação, falha de carregamento e indisponibilidade do armazenamento de sessão. Apenas recursos locais no percurso testado. Ver [posicionamento solicitado](../.ia.rules/state/requests/FT-008/adendo-05.md) e X7. A amostra estática mantém as premissas de T5 mesmo depois de editar o rascunho.

**Limites.** O estudo não homologa cálculo, assinatura, Firebase, postagem, desempenho 2G, custos atuais, leitor de tela, zoom, testes de compreensão com pessoas, WebView, aparelhos reais ou WCAG. A abertura e o resultado no Figma são da primeira composição, enquanto o estudo local e os vetores incorporam X7. A entrega de terceiros para produção exige revisão de origem, licença e segurança. O envio ao upstream abrange somente a dev saneada, sem tags ou histórico original.

## Segunda revisão · adendos 06–20

| Divergência | Decisão e evidência |
|---|---|
| Tema e identidade | Claro sem escolha anterior, preferência explícita persistente e revogável, areia do logotipo como referência dos temas, azul e rosa como acentos em U1 e X1 após o adendo 23. A abertura só lê a chave do tema. |
| Posicionamento | [Pesquisa comparativa](concorrencia.md) e X7. Demonstrar o poder de compra e a inversão. Evitar superioridade sem teste. |
| Meta nominal e valor real | [Evidência original](poder-de-compra.md) e C4b. Cobertura projetada ou conferida com orçamento comparável. O preço do próprio objetivo pode divergir do índice geral. |
| Calendários | Compatibilidade v1 anual no mês 12, 2.1 anual no 13, 2.2 equivalência mensal e adicional anual independente. Fluxo em poder de compra constante exige ca zero. |
| Sobrevida e série | C2b, I8 e I9 acrescentam tábua condicional, margem, risco residual e separação de série observada, hipótese e tendência. Estudo de 105 anos ilustrativo. Pendente aprovar tábua e parâmetros, ensaiar séries e verificar resultados em FT-005. |
| Fronteiras | A2, A4 e N7. A sensibilidade à inflação é separada da comparação de rentabilidades. O adaptador fornece a trajetória ao motor puro. Sem integração ao produto. |
| Evolução do núcleo | G1 e N11 condicionam qualquer ganho à preservação da meta real por data. [Casos de veto](poder-de-compra.md) cobrem até um erro intermediário compensado no saque seguinte. |
| Carga da resolução | O [ensaio T6](algoritmos.md) contou até 1.068 avaliações de FV numa pergunta. Comparar a resolução inteira em TS e Rust/WASM, inclusive seus custos frios. N5–N9 condicionam a escolha a paridade e ganho significativo. Aporte sazonal, sequência de retornos e tributação no estudo são hipóteses de teste. |

**Revisão anterior do protótipo, até o adendo 20.** O [catálogo](prototipos/livra/catalogo.html) continha 100 destinos únicos, com rotas distintas para inflação e memória de custos. Chrome headless local, em claro e escuro, nas sete larguras anteriores, totalizando 1.400 verificações de layout e controles. Sem estouro horizontal da página, destinos desconhecidos ou ausência de atributo de ajuda nos controles verificados. O grafo de navegação observado a 390 px alcançou as 100 rotas. Também foram percorridos nove roteiros, persistência entre recargas e em nova aba, remoção, preferências, bloqueios, calendário e exemplos de comprovação. As 20 capturas e três pranchas vetoriais são amostras. Os limites da primeira revisão continuam aplicáveis. Conferência decimal independente com 55 dígitos recuperou R$ 3.000 de hoje nos 540 pagamentos ilustrativos após a apresentação em centavos. Não houve teste de um novo motor.

## Revisão do protótipo até o adendo 26

O [estudo local](prototipos/livra/README.md) reúne 112 telas, 42 capturas e três SVGs. U1 e X1 preservam a marca areia nos dois temas. X7 aproxima o sonho de viajar da escolha de quanto poupar e sacar. A demonstração abre aos 80 anos e mantém a referência de poder de compra dos 40. X2 separa [custos](prototipos/livra/mockups/custos.webp) da [comparação comercial](prototipos/livra/mockups/planos-desktop.webp). U4 distingue leitura, links e controles.

- As 112 telas passaram pelas larguras de 320, 390, 610, 768, 880, 1024 e 1440 px em claro e escuro. Nas 1.568 combinações, o teste não encontrou estouro horizontal de página, link interno do conteúdo principal sem sublinhado ou destino desconhecido. O mapa de navegação observado a 390 px alcançou todas as telas.
- No Chrome local, a matriz de oito recursos preservou as três modalidades, as associações de cabeçalho e o alinhamento das 24 células em sete larguras e dois temas. Custos, memória histórica, créditos e planos ficaram sem botões no conteúdo principal. A navegação global continua disponível.
- O ensaio por teclado percorreu 175 pares de página e destino nos links internos do conteúdo principal. Revelou um conflito entre a ajuda dos campos e o exemplo de assinatura expirada. Após a correção, o exemplo abriu e a ajuda continuou acessível.
- A medição sobre 19 pares de cores de texto e fundo por tema encontrou razões de contraste mínimas de 5,25 para 1 no claro e 6,89 para 1 no escuro. O símbolo e o nome conservaram #aca098 nos 12 traçados. A amostra não certifica conformidade integral de acessibilidade.
- Valores em reais usam cotação fictícia. As despesas atuais dependem de comprovantes. Figma parcial, sem teste com usuários ou implementação de produto.

## Revisão de 20/12/2026 · FT-008 e FT-009

Os números anteriores registram os respectivos marcos. A [auditoria vigente](prototipos/livra/auditoria-ui.md) abrange 118 telas e registra as limitações. A partir de 5e0d069 são 98 itens de produto em 11 módulos. I10, I11 e X8 individualizam a referência editorial mensal do IBGE. A leitura pública da série na interface de estudo é a única exceção de atualização automática deste adendo. Os demais serviços e a FT-005 continuam suspensos.

O adendo 29 em 17d670b amplia a cobertura a 101 itens em 11 módulos. C8–9 e X9 definem reajustes e reconciliação para o relatório A4. O [ensaio de download e conferência](prototipos/livra/auditoria-ui.md#relatório-financeiro-a4) valida os exemplos do estudo. A implementação de produto em FT-005 continua suspensa.
