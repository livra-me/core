# PROMPT — NORMATIZAR MODELOS GRATUITO E PAGO, PRECIFICAÇÃO E REGISTRO DE ASSINANTES

Inspecione a governança e as regras de negócio existentes e normatize a coexistência dos modelos **gratuito e pago**, contemplando:

1. **Modelo gratuito:** manter o compartilhamento em redes sociais como requisito de utilização, conforme os critérios e limites estabelecidos pelo produto.
2. **Modelo pago:** estabelecer os preços de **USD 12/ano ou USD 3/mês**, sem exigência de compartilhamento e sem limite de cálculos.
3. **Exibição de preços:** apresentar os valores em reais (R$), mantendo sutilmente explícita sua vinculação ao preço-base em dólares. Normatizar consulta a API pública gratuita para obtenção da cotação USD/BRL do último dia útil anterior, com indicação da referência utilizada, tratamento de indisponibilidade e conversão consistente. O preço comercial de referência permanece denominado em USD.
4. **Verificação online:** tanto o modelo gratuito quanto o pago exigem conexão online para verificar, respectivamente, o compartilhamento e a existência, validade e vencimento da assinatura. O aplicativo permanece integralmente client-side e NÃO DEVE assumir gerenciamento de pagamentos, cobranças ou assinaturas; limita-se a consultar e validar os registros estáticos correspondentes.
5. **Repositório de assinantes:** fica expressamente autorizada a criação de repositório próprio na mesma organização GitHub, preferencialmente `assinantes` ou nome mais apropriado, com governança, RCF e GitHub Pages vinculado ao subdomínio correspondente de `livra.me`. Normatize um repositório estático, distribuído e otimizado, contendo somente os dados mínimos necessários: identificador pseudonimizado do usuário, data/hora da assinatura, início e término da validade, modalidade contratada, plataforma de pagamento, identificador único apropriado para rastreabilidade e data/hora efetiva da transação. Prever índices, metadados e organização que permitam consulta e rastreamento sem exigir carregamento integral da base.
6. **Privacidade e integridade:** por ser publicamente acessível, o repositório NÃO DEVE expor dados pessoais, credenciais, identificadores sensíveis ou informações que comprometam usuários. Normatize minimização, pseudonimização, rastreabilidade segura e verificação da autenticidade e integridade dos registros, observando a legislação de proteção de dados aplicável.

**Escopo desta etapa:** normatizar integralmente as regras comerciais, preços, consulta, validação, privacidade, estrutura e distribuição dos registros. A criação do repositório e sua normatização estão autorizadas; NÃO implementar ainda cobrança, processamento de pagamentos ou mecanismos operacionais de assinatura.



Preserve a arquitetura client-side e assegure coerência entre regras de negócio, UI, configurações e futuras integrações, sem presumir mecanismos ou capacidades ainda não comprovados.