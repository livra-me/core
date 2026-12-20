<!-- Livra.me | FT-006 | RCF.md | Especificação de produto -->
# Planejamento e aceite comercial

A [FT-006](../.ia.rules/state/requests/FT-006/request.md) e o [adendo de escopo](../.ia.rules/state/requests/FT-006/adendo-01.md) regem esta etapa. Origem de cada decisão e pontos de retomada abaixo. Os casos são especificações de testes futuros, sem evidência de funcionamento do produto.

| Pedido | Regra normativa | Evidência a exigir antes de habilitar |
|---|---|---|
| 1 | [D3.1–7](../_RCF/acesso.md) e [P1–P4](../_RCF/planos.md) | Login obrigatório em ambos, franquia e bônus auditáveis, prova online da rede autorizada |
| 2 | P2–P4 | Preços USD exatos, vigência comprovada, nenhum débito ou exigência de postagem ao assinante |
| 3 | P5–P9 | Fonte, calendário, cálculo em centavos, hierarquia visual e indisponibilidade |
| 4 | P3–P4 e [V1–V3](../_RCF/registro.md) | Leituras independentes, falha segura e ausência de poderes de administração |
| 5 | V2–V5 e [R1–R10](https://github.com/livra-me/assinantes/blob/5af03cfc075260c3cdfe94ddcdcf01ff47f600f3/RCF.md) | Oito campos privados, busca por titular, versão, inclusão e ausência autenticadas, expurgo |
| 6 | A10, V4 e R11–R12 | Avaliação de impacto, reidentificação, custódia, retenção, titularidade e revisão jurídica |

## Vantagem anual e retorno

P11 compara USD 12 com doze pagamentos de USD 2. A diferença anual de USD 12 representa 50% do total mensalizado de USD 24. Equivalente de USD 1 ao mês, sem parcelamento. Exibir primeiro em reais conforme P7. Não dividir valores BRL já arredondados nem inferir o valor cobrado. Na volta ao estudo, [revalidar](prototipos/livra/index.html#retornoPlano) conforme P3–4 e V2–8. Sem emissor homologado o acesso fica não confirmado.

## Decisões técnicas para validação

A PTAX de venda do boletim final constitui uma referência reproduzível. O [catálogo do BCB](https://dadosabertos.bcb.gov.br/dataset/taxas-de-cambio-todos-os-boletins-diarios) e a [especificação da API](https://www.bcb.gov.br/conteudo/dadosabertos/BCBDepin/gnastportal-dados-abertostaxas-de-cambio---todos-os-boletins-diarios.pdf) identificam os boletins. Fechamento e Fechamento Interbancário são categorias distintas. Confirmar o calendário oficial de fechamento, fuso e cobertura de suspensões extraordinárias antes de automatizar. Não deduzir dia útil pelo último dado disponível.

A apresentação brasileira privilegia o total em reais. A ausência de câmbio válido suspende a exibição comercial de preço isolado em USD. Critérios preventivos alinhados ao [Decreto 5.903, art. 9º, V](https://www.planalto.gov.br/ccivil_03/_ato2004-2006/2006/decreto/d5903.htm) e à [Lei 10.962, art. 2º, III](https://www.planalto.gov.br/ccivil_03/_ato2004-2006/2004/lei/l10.962.htm). Uma eventual oferta vinculante, moeda de liquidação, taxas e condições do fornecedor externo exigem validação jurídica própria.

A [LGPD](https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709.htm) e o [guia da ANPD sobre transparência e proteção de dados](https://www.gov.br/anpd/pt-br/centrais-de-conteudo/materiais-educativos-e-publicacoes/guia-transparencia-e-protecao-de-dados.pdf) orientam a distinção entre pseudônimo e anonimização. Não assumir que embaralhar o UID autoriza publicar data, plano e plataforma. Git, cópias e índices públicos dificultam eliminação. A custódia privada e a prova de vínculo não são fornecidas automaticamente pelo Firebase de autenticação. Antes da produção cabe provar que a solução de consulta não permite vinculação ou identificação indevida e que o controlador atende a direitos, retenção e incidentes.

## Encaminhamento para contratação

Os [adendos de preço](../.ia.rules/state/requests/FT-006/adendo-02.md) e [destino](../.ia.rules/state/requests/FT-006/adendo-03.md) atualizam P2 e P9. No estudo, editar somente `comercial.portal` em [comercial.js](prototipos/livra/comercial.js). Usar a URL HTTPS completa, opcionalmente com caminho fixo. Deixar vazia para retirar o link. A mesma configuração fixa USD 2 por mês, USD 12 por ano e a taxa fictícia de demonstração. O período é escolhido no portal.

O link **Ir para contratação** abre outra aba sem referenciador nem parâmetros. O cliente não transmite dados do cenário e não ativa a assinatura no retorno. A consulta de vigência é independente. A implantação do portal depende de outro repositório e da verificação de domínio e certificado em A12. O endereço singular sugerido distingue o portal do plural reservado e do acervo documental de assinantes. Não há contratação operacional nesta entrega.

## Exemplos sintéticos de aceite

| Situação futura | Resposta esperada |
|---|---|
| 1 USD = R$ 5,1234 em data fictícia | R$ 61,48 por ano com base USD 12 e R$ 10,25 por mês com base USD 2. Mesma PTAX de venda e competência em ambas. |
| Taxa 5,0125, mensal | Produto decimal 10,025 arredondado a R$ 10,02 pelo empate para o par. Nunca arredondar antes da multiplicação. |
| Segunda com sexta útil ou terça após segunda feriado | Sexta se for a competência anterior confirmada pelo calendário. |
| Fechamento ausente, duplicado, de outra data ou resposta vazia | Nova tentativa limitada. Sem preço atual em reais nem cifra USD avulsa. Não afetar benefício. |
| Mudança de data em São Paulo com tela aberta | Invalidar e recalcular a competência antes da apresentação. |
| Quarto cálculo na hora ou oitavo nas 24 horas | Espera gratuita. Nenhuma das [seis redes](redes.md) está habilitada. Só há bônus mediante prova autorizada D3.11–13. |
| Bônus expira com assinatura válida | Nenhuma cobrança de cota ou exigência de postagem. |
| Assinatura no início, um segundo antes do fim e exatamente no fim | Vigente nos dois primeiros se efetivada e verificada. Vencida no último. |
| Renovação, pagamento futuro, repetição ou vigências sobrepostas | Evento distinto por renovação, sem ativação antecipada, sem duplicação ou soma de vigências. |
| Assinatura vence durante cálculo ou resposta chega após logout | Descartar a autorização. Sem conversão automática em débito gratuito. |
| Falha online, cache antigo, comprometimento de chave, edição anterior ou falta de prova | Sem direito pago presumido. Indicar estado, preservar franquia e permitir nova consulta. |
| Publicação editada antes da consulta, privada, repetida ou com UID local trocado | Rejeitar prova social sem prejudicar cota. A verificação liga desafio à sessão e não presume identidade civil. |
| Logs, rede, manifesto e artefatos de distribuição | Sem UID, dados financeiros, token, cadastro ou listagem de titulares. Provar ausência de correlação indevida. |

## Ordem de retomada condicionada a nova autorização

1. Validar condições comerciais e legais, limites de provedores, divulgação do preço, regras de incentivo, suporte e direitos do titular.
2. Homologar vínculo e emissor externos, custódia, calendário, referência de tempo, réplicas, revogação, expurgo e orçamento da consulta. Sem solução comprovada, manter as funções afetadas desativadas.
3. Planejar verificação independente de versões e provas com dados exclusivamente sintéticos. Conferir os casos acima e a matriz web, Android e potencial iOS antes de qualquer aceite.
4. D6–D11 aprovadas em FT-008. Submeter decisão separada ao DEV sobre autorização de implementação. Esta FT não inclui desenvolvimento, cobrança, implantação do produto, registro operacional ou integração de pagamento.

## Fronteira de publicação

O [repositório de assinantes](https://github.com/livra-me/assinantes) é público. O GitHub Pages lê apenas a pasta docs de main. A [disponibilidade por plano](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages) e os [limites comerciais](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits) motivam a separação entre documentação e distribuição de direitos. Aplicar [verificação do domínio](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/verifying-your-custom-domain-for-github-pages) e revisar DNS, HTTPS na origem, redirecionamento, certificado e remoção segura antes de declarar o endereço homologado.
