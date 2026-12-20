Avalie:

CONSIDERAÇÃO DE ARQUITETURA: ALTERNATIVA SEGURA AO COMPARTILHAMENTO INCENTIVADO

Contexto e Ponderação:
A recompensa direta pelo ato de publicar ou compartilhar no Facebook infringe as políticas da Meta (Isca de Engajamento e Termos da Plataforma), gerando alto risco de bloqueio de domínio e suspensão de API. Além disso, o modelo incentiva postagens privadas ("Somente eu") que não trazem novos clientes.

Para atingir o mesmo objetivo de aquisição orgânica sem depender de integrações externas ou violar termos de uso, recomenda-se a transição para um fluxo interno de "Indique e Ganhe" baseado em conversão real.

Como Funciona (Visão Geral):
Em vez de premiar o clique de compartilhamento na rede social, o sistema passa a premiar a ativação de um novo usuário real trazido por meio de um link exclusivo, mantendo a trava de 1 resgate a cada 90 dias.

Etapas e Processos do Fluxo:

1. Geração e Distribuição Livre (Frontend)
  - O sistema gera uma URL única por usuário (ex: app.com/?ref=CODIGO).
  - O usuário compartilha esse link livremente (WhatsApp, Facebook, Direct) sem amarração com SDKs da Meta.

2. Captura e Vínculo (Onboarding)
  - Ao acessar o link, o navegador salva o código de indicação em cookie/localStorage.
  - No cadastro do convidado, o backend registra a relação (Indicador -> Convidado) com status "Pendente".

3. Gatilho de Validação Antifraude (Ativação)
  - A recompensa não é liberada apenas pelo cadastro. Exige-se a conclusão de uma ação de valor (ex: validação de WhatsApp/e-mail único + primeiro uso efetivo da ferramenta).
  - O backend verifica unicidade de dados (IP, dispositivo, bloqueio de e-mails temporários).

4. Liberação e Controle de Recorrência (Backend)
  - Validada a ativação, o sistema verifica se o indicador já recebeu bônus nos últimos 90 dias.
  - Estando elegível, o status muda para "Validada", o campo `acesso_gratuito_ate` do indicador é estendido automaticamente e o usuário é notificado no painel.

Conclusão:
Esse modelo elimina o risco de penalizações externas, garante auditabilidade 100% interna e assegura que o custo da gratuidade só ocorra mediante a entrada comprovada de um novo usuário ativo.

Decisão posterior do DEV
Apenas avaliar a indicação e preservar a regra atual, bloqueada nas seis redes.
