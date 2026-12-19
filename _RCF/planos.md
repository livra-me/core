<!-- Livra.me | FT-006 | RCF.md | Especificação de produto -->
# Planos e preço de referência

P1–P9 especializam [D3](acesso.md), G2, A2, A10, U2–U5 e M3. O [pedido](../.ia.rules/state/requests/FT-006/request.md) substitui a gratuidade exclusiva. O [adendo](../.ia.rules/state/requests/FT-006/adendo-01.md) limita a entrega a norma, reestruturação e planejamento. Ver [registro](registro.md) e [matriz de aceite](../docs/planos.md). Normas pendentes de implementação futura.

## Direitos independentes da interface

P1. Todo cálculo solicitado DEVE exigir login Google via Firebase Authentication Spark segundo D3, inclusive no plano pago. O plano gratuito continua sem cobrança. A franquia básica permite três resoluções por hora e sete por 24 horas, simultaneamente, sem publicar. Para ultrapassá-la gratuitamente exigir compartilhamento público voluntário comprovado online conforme D3.5–7. Prova válida concede 240 horas, sem acumular tempo. Na expiração voltam as janelas móveis. Não exigir curtida, avaliação, compra, anúncio ou compartilhamento para aguardar a renovação. [PENDENTE-CODIGO]

P2. A assinatura mensal DEVE ter preço-base de USD 3 por mês e a anual USD 12 por ano. Ambas concedem os mesmos cálculos ilimitados sem compartilhamento, anúncio ou débito de franquia apenas durante vigência comprovada. São duas ofertas independentes. Não multiplicar o preço mensal por 12 para calcular o anual, deduzir renovação, converter dias em ciclos de 30/365 dias, vender créditos, prometer desconto, liquidar ou prever quantia efetivamente cobrada. [PENDENTE-CODIGO]

P3. O cliente DEVE consultar online o direito pago antes de cada resolução que use esse direito. Revalidar conta, sessão, edição, vigência e frescor antes de entregar o resultado, repetindo a consulta se a prova perder validade em voo. Ordem entre direitos já identificados e válidos conforme a tabela. Nunca executar ou debitar uma segunda vez por uma transição. Não pedir prova social a um assinante ativo. Não solicitar registro pago sem vínculo autorizado. Login isolado não comprova pagamento. [PENDENTE-CODIGO]

| Condição | Resultado e efeito |
|---|---|
| Sessão ausente ou inválida | Bloquear cálculo. Oferecer autenticação. |
| Direito pago confirmado | Liberar sem limite. Informar modalidade e fim exclusivo. Preservar usos e bônus anteriores sem congelar relógios. |
| Direito pago não confirmado | Informar o estado específico. Se a ação dependia dele, oferecer nova consulta ou escolha explícita do gratuito antes de prosseguir. |
| Gratuito com bônus válido | Liberar sem débito até a expiração. Não acumular bônus com outro direito. |
| Gratuito sem bônus com saldo | Debitar somente o sucesso conforme D3.4. |
| Gratuito sem saldo | Informar próxima liberação, prova social quando disponível e modalidades pagas em caráter informativo. |

P4. A prova social DEVE exigir rede no ato da verificação. Nunca emitir bônus por intenção ou cache de postagem. Uma concessão já comprovada conserva o prazo original sob D3.3–5 enquanto o cliente puder confirmar a sessão e o prazo sem recuo de relógio. Sessão restaurada offline permite a franquia local. Offline não comprova nova publicação nem mantém direito pago por cache. Expiração confirmada, ausência confirmada, revogação, consulta indisponível e fraude suspeita devem ser distinguíveis internamente. Mostrar mensagem neutra sem expor terceiros. Não retirar saldo, classificar como inadimplência ou migrar silenciosamente o usuário por falha. [PENDENTE-CODIGO]

## Câmbio de apresentação

P5. A fonte de referência DEVE ser a API pública gratuita PTAX do Banco Central do Brasil, via GET HTTPS em olinda.bcb.gov.br, serviço PTAX v1 OData, recurso CotacaoMoedaPeriodo, moeda USD, período delimitado em MM-DD-AAAA, resposta JSON. Selecionar exclusivamente tipoBoletim igual a Fechamento e cotacaoVenda em BRL por USD, com dataHoraCotacao da competência requerida. Excluir abertura, intermediário, fechamento interbancário, compra e paridade. Sem chave privada, proxy, dado de usuário ou envio de valores simulados. Homologar calendário, contrato, fuso, licença, CORS, TLS e disponibilidade por alvo antes de ativar. [PENDENTE-CODIGO]

P6. A referência DEVE ser o último dia útil de publicação da PTAX estritamente anterior à data civil corrente em America/Sao_Paulo. Usar calendário de publicação oficial versionado e validado para a competência, incluindo feriados e suspensões. Não confundir ausência de resposta com feriado. Consultar a data exata com início igual ao fim. Exigir uma única cotação final positiva, finita, decimal, da moeda e data corretas. Rejeitar duplicação, truncamento, período divergente, calendário incerto e retorno parcial. Na ausência de calendário confiável ou cotação validada, aplicar P8. Nunca usar o dia corrente mesmo após o fechamento. [PENDENTE-CODIGO]

P7. A conversão DEVE multiplicar diretamente cada preço-base USD pela mesma cotação de venda integral com aritmética decimal. Arredondar apenas o total de cada oferta para centavos com empate para o par. Mostrar o total em pt-BR, prefixo R$, separador decimal vírgula e período inequívoco. Dar ao total em reais destaque visual superior ao valor em dólares. Em segunda linha legível e acessível indicar a base USD, fonte, competência e taxa integral. Exibir instante da consulta com fuso no detalhe. Identificar como referência variável, sem inferir tarifa, tributo, spread, condição de renovação ou valor de liquidação. Não alterar a validade de assinatura pela cotação. [PENDENTE-CODIGO]

P8. A cotação DEVE ser consultada sob demanda na apresentação de preços. Compartilhar a busca entre as duas ofertas e instâncias concorrentes. Chavear o cache por versão, provedor, par, tipo, lado e competência. Validade máxima até a próxima meia-noite de São Paulo ou prazo menor imposto pela fonte. Ao retomar tela, mudar data ou detectar relógio incerto, recomputar referência e invalidar entradas incompatíveis. Esta regra especializa I2. Limitar a 64 KiB e 10 segundos por consulta, respeitar I3–4 e Retry-After. Se houver cache íntegro da competência exigida, informar a origem local. Sem ele, preservar internamente os preços-base USD, suspender a exibição de valores numéricos isolados em moeda estrangeira, indicar “Conversão em reais indisponível” e oferecer nova tentativa. Nunca preencher com zero, cotação antiga, taxa fixa ou estimativa oculta. O câmbio não bloqueia cálculo ou verificação de direito. [PENDENTE-CODIGO]

## Configuração e UX

P9. A configuração versionada comum à web, Android e eventual iOS DEVE fixar IDs gratuito, mensal e anual, períodos, preços decimais USD, moeda de exibição BRL, calendário, fonte e limites P5–8, flags de homologação, origem, versões e política de confiança de V1–V5. G2 não permite sobrescrever valores comerciais, segurança ou tempo via formulário, URL, preferências ou cache. Ausência ou versão desconhecida desabilita a função afetada sem direitos presumidos. Mostrar data e hora do fim em fuso identificado, estado de verificação acessível, ação de nova consulta e alternativa gratuita. Não apresentar botão de compra, cobrança, cancelamento, renovação ou ativação local. Nada na oferta deve sugerir serviço já operante. [PENDENTE-CODIGO]
