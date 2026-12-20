/* Catálogo editorial. Os estados de serviço são exemplos independentes. */
const destino = (titulo,dica,rota,icone='ArrowRight',modo) => [icone,titulo,dica,rota,modo];
function pagina(id,secao,titulo,descricao,itens,principal,secundaria){
  if(Object.hasOwn(TELAS,id))throw new Error("Rota duplicada em " + id);
  TELAS[id]=[secao,titulo,descricao,itens,principal,secundaria];
}
const contaVolta=['Minha conta','conta'], voltarCenario=['Voltar ao cenário','cenario'], voltarDados=['Ver indicadores','indices'];
TELAS.menu[3].push(destino('Minhas simulações','Reabra o exemplo ou faça uma comparação.','salvos','Layers'),
  destino('Mapa do site','Todos os caminhos do Livra.me.','site','Route'));
TELAS.ajustes[3].push(destino('Padrões de cálculo','Taxas, prazos e impostos.','padroes','SlidersHorizontal'),
  destino('Dados neste aparelho','Simulações e limpeza.','armazenamento','Smartphone'));
TELAS.ajuda[3].push(destino('Guia de uso','Da primeira pergunta à decisão.','guia','BookOpen'),
  destino('Estados do protótipo','Ver situações de espera, erro e recuperação.','estados','Layers'));
TELAS.avisos[3]=[destino('Termos de uso','Condições e limites.','termos','FileText'),
  destino('Licença','O que pode ser reutilizado.','licenca','ShieldCheck'),
  destino('Privacidade','Dados e preferências.','privacidade','LockKeyhole'),
  destino('Apoiar o projeto','Doação voluntária.','doacao','Heart')];
TELAS.creditos[3][2][3]='licenca';
TELAS.privacidade[3].push(destino('Meus dados','Acesso, correção e retenção.','direitos','ShieldCheck'));
TELAS.conta[3][1][3]='armazenamento';
TELAS.conta[3].push(destino('Meu acesso','Franquia, bônus e assinatura.','acesso','BadgeDollarSign'),
  destino('Perfil','Dados fornecidos pela conta Google.','perfil','User'));
TELAS.conta[2]='Veja o que fica no aparelho e o que depende da conta. Todas as ações de identidade são simuladas.';
TELAS.ajuda[3][0]=destino('Qual pergunta escolher?','Veja as opções para sua meta ou renda.','escolha','PiggyBank');
TELAS.ajuda[3][1]=destino('O que significam os termos?','Taxas, reajuste e poder de compra.','glossario','BookOpen');
TELAS.login[3][0][3]='perfil';
TELAS.limite[2]='Exemplo às 14h. Você usou 3 de 3 na hora e 5 de 7 em 24 horas. A próxima vaga abre às 14h20, no horário de Brasília.';
TELAS.limite[3][0][3]='franquia';
TELAS.limite[5]=['Esperar sem perder os valores','cenario'];
TELAS.prova[3][0][3]='desafio';
TELAS.prova[3][1][3]='verificar';
TELAS.prova[4]=['Ver desafio de exemplo','desafio'];
TELAS.prova[5]=['Voltar à franquia','franquia'];
TELAS.cotacao[3][2][3]='assinatura';
TELAS.offline[3][1][3]='indisponivel';
TELAS.offline[3].push(destino('Sessão restaurada','Ver a alternativa gratuita com dados manuais.','franquia','User'));

pagina('site','Navegação','Mapa do site','Escolha uma área para ir direto ao que precisa.',[
  destino('Objetivos','Reserva, viagem e renda.','mapa','Route'),destino('Calculadora','Perguntas guiadas e modo livre.','escolha','Calculator'),
  destino('Minha conta','Identidade, acesso e privacidade.','conta','User'),destino('Planos e preços','Compare as modalidades.','precos','ReceiptText'),
  destino('Configurações','Tema, padrões, índices e dados.','ajustes','Settings'),destino('Sobre','Autoria e créditos.','sobre','Info'),
  destino('Avisos','Termos, licença e doação.','avisos','ShieldCheck'),destino('Ajuda','Guia, glossário e exemplos de estados.','ajuda','CircleHelp')
],['Ir ao início','inicio']);
pagina('guia','Guia do Livra.me','Uma decisão por vez','Quanto guardar, quando parar ou quanto retirar? Comece pela pergunta que faz diferença hoje.',[
  destino('1 · Escolha o destino','Veja como ligar a sua meta ao prazo.','mapa','Target'),
  destino('2 · Confira as hipóteses','Compare a taxa com a inflação.','padroes','SlidersHorizontal'),
  destino('3 · Compare as saídas','Mantenha dois valores e mude o terceiro.','porque','Route')
],['Escolher minha pergunta','escolha']);
pagina('glossario','Guia do Livra.me','Entenda a conta','O saldo rende antes do depósito ou da retirada no fim de cada mês.',[],['Ver padrões','padroes'],['Voltar à ajuda','ajuda']);
pagina('termos','Informações','Condições de uso','Minuta para revisão. Os cenários são educativos. Taxas futuras podem mudar e os resultados não garantem renda.',[
  destino('Acesso','Login para calcular. Franquia e prova opcional.','franquia','User'),
  destino('Planos pagos','Contratação e gestão serão externas.','precos','ReceiptText'),
  destino('Seus dados','Uso local e verificação online.','privacidade','ShieldCheck')
],['Ver avisos','avisos']);
pagina('licenca','Informações','O que você pode reutilizar','O acervo histórico distingue informações e cálculos sob CC BY-SA 4.0, código proprietário e materiais de terceiros. Essa atribuição não licencia o conjunto do aplicativo.',[
  destino('Créditos','Autores e componentes deste estudo.','creditos','BookOpen'),
  destino('Autoria','Responsável e repositório.','sobre','User')
],['Ver avisos','avisos']);
pagina('doacao','Apoio voluntário','Ajude a manter o Livra.me','O apoio é opcional e não libera cálculos. Quando houver canal verificado, ele abrirá fora do aplicativo, sem enviar seu cenário. Nenhuma transferência está disponível neste estudo.',[],['Voltar aos avisos','avisos']);

pagina('padroes','Configurações','Padrões de cálculo','Explore as opções. Somente os rascunhos desta página mudam. Os resultados ilustrados usam sempre as premissas indicadas.',[
  destino('Rentabilidade','Poupança, Selic, CDI, ações ou manual.','indices','ChartNoAxesCombined'),
  destino('Inflação e reajustes','Separe poder de compra e depósitos.','correcao','SlidersHorizontal'),
  destino('Imposto','Valor bruto ou líquido.','imposto','ReceiptText'),
  destino('Calendário','Idade, prazo e horizonte.','calendario','CalendarDays')
],['Voltar aos ajustes','ajustes'],voltarCenario);
pagina('indices','Padrões','Qual taxa usar?','Escolha uma referência para o rascunho. Os índices são opções de projeto. Nenhuma cotação real será consultada.',[
  destino('Período da série','12, 36, 60, 120 meses ou personalizado.','janela','CalendarDays'),
  destino('Consultar origem','Cobertura, referência e disponibilidade.','fontes','Globe')
],['Conferir premissas','padroes'],voltarCenario);
pagina('janela','Indicadores','Período de comparação','Somente meses completos em comum. A taxa equivalente de 60 meses usa 61 preços quando a fonte é uma série de preços.',[],voltarDados);
pagina('fontes','Indicadores','De onde vêm as taxas?','Catálogo previsto. As referências dependem de calendário, cobertura, licença e validação. Não há séries carregadas.',[
  destino('Exemplo de atualização','Acompanhar uma tentativa sem bloquear a tela.','atualizacao','Clock'),
  destino('Dados indisponíveis','Escolher uma taxa manual.','falhaDados','WifiOff')
],voltarDados);
pagina('atualizacao','Dados · exemplo','Atualizando a referência','Você pode continuar editando. Quando a consulta terminar, só você decide se quer atualizar o cenário.',[],voltarCenario,['Ver falha simulada','falhaDados']);
pagina('falhaDados','Dados · exemplo','Série indisponível','O último período venceu. O índice continua selecionado. Informe uma taxa manual ou tente consultar de novo.',[],['Rever minha taxa','indices'],['Simular nova tentativa','atualizacao']);
pagina('correcao','Padrões','Dinheiro de hoje ou de amanhã?','Para manter o poder de compra, atualize a meta e cada retirada mês a mês. Um reajuste anual extra muda o plano.',[],['Rever padrões','padroes'],voltarCenario);
pagina('imposto','Padrões','Quanto sobra após o imposto?','Hipótese simplificada. Com alíquota de 15%, R$ 100 brutos equivalem a R$ 85 líquidos. O desconto se aplica uma vez. Não estima sua obrigação fiscal.',[],['Rever padrões','padroes'],voltarCenario);
pagina('calendario','Padrões','Quando começa a renda?','Vincule a idade de saída ao prazo de acumulação ou defina uma duração em meses. Compare prazo fixo, idade final ou estimativa com margem de longevidade.',[],['Rever padrões','padroes'],voltarCenario);
pagina('inversao','Modo livre','Qual valor você procura?','Escolha o valor a descobrir ou deixe só esse campo vazio. Zero conta como valor. Aqui você confere a pergunta, sem cálculo real.',[],['Conferir minha pergunta','conferencia'],['Ver exemplos por fase','livre']);
pagina('conferencia','Modo livre','Confira a pergunta','O rascunho fica separado dos números dos exemplos. Nenhum resultado será atribuído aos dados editados.',[],['Escolher um exemplo guiado','escolha'],['Editar o rascunho','inversao']);
pagina('series','Detalhes','Evolução da reserva','Exemplo mensal de R$ 78,85 a 1% ao mês durante 12 meses. Capital inicial zero, aportes no fim do mês e valores brutos. Data-base fictícia de dezembro de 2025.',[],['Comparar taxas','comparacao'],['Voltar à resposta','resultado']);
pagina('comparacao','Detalhes','O que a taxa muda?','Mesmo depósito de R$ 78,85 no fim de cada mês por 12 meses, saldo inicial zero. Duas taxas manuais fictícias, sem inflação ou imposto.',[],['Ver os meses','series'],['Ver outras referências','indices']);
pagina('salvos','Neste dispositivo','Minhas simulações','Exemplos desta visita. Os rascunhos financeiros não são gravados no navegador.',[],['Novo cenário','escolha'],['Gerenciar dados','armazenamento']);
pagina('armazenamento','Privacidade','Dados neste aparelho','O estudo mantém cenários e avaliações apenas na memória desta página. Sair descarta os rascunhos desta visita e preserva a conta e a preferência de tema.',[
  destino('Preferências de aparência','Manter ou apagar o tema salvo.','preferencias','Moon'),
  destino('Simulações','Consultar os exemplos da visita.','salvos','Layers')
],['Revisar limpeza','limpar'],contaVolta);
pagina('limpar','Neste dispositivo','Descartar os rascunhos?','Apaga as edições, marcações e avaliações desta demonstração. O tema, a conta e a assinatura não mudam.',[],['Descartar rascunhos','limpo'],['Manter tudo','armazenamento']);
pagina('limpo','Neste dispositivo','Rascunhos descartados','Os exemplos originais continuam disponíveis.',[],['Ver simulações','salvos'],contaVolta);

pagina('perfil','Conta de exemplo','Olá, Alex','Os dados de perfil são de consulta. O apelido e a foto vêm do Google quando disponíveis. Sem foto, mostramos iniciais.',[
  destino('Sair ou trocar de conta','Encerrar a sessão preserva a conta.','conta','User'),
  destino('Desvincular Google','Rever o acesso antes de desvincular.','desvincular','LockKeyhole'),
  destino('Excluir conta','Conferir os efeitos da exclusão.','exclusao','ShieldCheck')
],['Entender meus direitos','direitos'],contaVolta);
pagina('direitos','Privacidade','Seus dados e seus direitos','Consulte ou solicite correção e exclusão pelo canal do responsável. As obrigações de retenção e o canal oficial aguardam homologação.',[
  destino('Dados locais','Consultar e remover exemplos.','armazenamento','Smartphone'),
  destino('Identidade','Perfil de leitura e exclusão da conta.','perfil','User'),
  destino('Assinatura','Recuperação e registros do emissor externo.','recuperar','ReceiptText')
],['Voltar à privacidade','privacidade']);
pagina('desvincular','Identidade','Desvincular o Google?','Remover o único meio de entrada pode impedir o retorno. Confirme outra forma de recuperar sua conta antes de continuar. Operação indisponível neste estudo.',[],['Manter vínculo','perfil'],['Ajuda de acesso','recuperar']);
TELAS.exclusao[3][0][3]='reautenticar';
TELAS.exclusao[3][1][3]='direitos';
pagina('reautenticar','Identidade · demonstração','Confirme que é você','Esta etapa pediria uma nova entrada com Google. Nenhum dado de login é solicitado.',[],['Simular confirmação','confirmarExclusao'],['Cancelar','perfil']);
pagina('confirmarExclusao','Identidade · demonstração','Última confirmação','A exclusão afetaria a conta Firebase. Não apaga registros obrigatórios do emissor nem cancela uma assinatura externa.',[],['Manter minha conta','perfil'],['Ver estado após exclusão','excluida']);
pagina('excluida','Exemplo de resposta','Conta excluída no exemplo','O próximo acesso exigiria nova identificação. Nenhuma conta real foi modificada.',[],['Voltar ao início','inicio']);
pagina('falhaLogin','Acesso · demonstração','A entrada não foi concluída','Janela fechada ou sessão vencida. O rascunho continua disponível e você não gastou sua franquia.',[],['Tentar entrar novamente','login'],voltarCenario);
pagina('acesso','Conta · demonstração','Seu acesso','Sem anúncios. Consulte o limite, veja como comprovar a publicação ou confira o estado do plano.',[
  destino('Gratuito','Franquia local e próximo horário.','franquia','Clock'),
  destino('Compartilhar o projeto','Escolha a rede, o texto e a imagem. Sem recompensa.','compartilhar','Share2'),
  destino('Assinatura','Consultar validade do direito pago.','assinatura','ReceiptText')
],['Comparar planos','precos'],contaVolta);
pagina('franquia','Gratuito · exemplo','Mais 2 cálculos nesta hora','Você usou 1 de 3 na última hora e 4 de 7 nas últimas 24 horas. Os limites valem juntos para esta conta neste navegador. No exemplo, às 14h, a próxima vaga da hora abre às 14h20.',[
  destino('Quando a cota acaba','Espere a próxima vaga ou veja o bônus.','limite','Clock'),
  destino('Bônus indisponível','Veja os requisitos para uma futura verificação.','prova','Share2')
],['Escolher um cálculo','escolha'],['Ver meu acesso','acesso']);
pagina('desafio','Publicação · exemplo','Como funcionaria o código?','Exemplo sem validade. O texto público não inclui conta, valores ou resultados. Criar novo desafio invalidaria o anterior.',[
  destino('Como compartilhar','Veja o texto e os limites.','compartilhar','Share2')
],['Ver exemplo de retorno','retornoSocial'],['Prefiro esperar','franquia']);
pagina('verificar','Verificação · demonstração','Como verificar uma postagem?','Nenhuma rede está habilitada. Abrir a tela de compartilhamento ou enviar uma captura não comprova a publicação. Explore os resultados possíveis abaixo.',[
  destino('Se a confirmação fosse concluída','Publicação visível e código válido.','bonus','CircleCheck'),
  destino('Código expirado ou repetido','Rever os próximos passos.','provaFalhou','Clock'),
  destino('Rede indisponível','Nenhuma nova concessão sem verificação.','offline','WifiOff')
],['Conferir disponibilidade','checandoPost'],['Ver franquia','franquia']);
pagina('provaFalhou','Verificação · exemplo','Não conseguimos confirmar','Neste exemplo, a publicação já foi usada. Um código vencido ou uma publicação privada também impediriam a confirmação. Nenhum bônus foi concedido.',[],['Rever código de exemplo','desafio'],['Usar a franquia','franquia']);
pagina('bonus','Direito ilustrativo','Como ficariam seus 10 dias','Exemplo de validação em 01/06/2026 às 10h de Brasília. Até 11/06/2026 às 10h, sem débito de cota. O prazo não se acumula. Nenhum bônus foi ativado.',[],['Ver a cota após o fim','franquia'],['Meu acesso','acesso']);
pagina('assinatura','Somente consulta','Seu plano está válido?','A verificação exige internet e vínculo privado com o emissor. Escolha uma resposta ilustrativa. A contratação ocorre fora do aplicativo.',[
  destino('Vigente','Modalidade e fim da validade.','vigente','CircleCheck'),
  destino('Expirada','Consultar alternativa gratuita.','expirada','Clock'),
  destino('Ainda não começou','Ver data de início.','futura','CalendarDays'),
  destino('Ausência confirmada','Nenhum registro ativo no exemplo.','ausente','Info'),
  destino('Revogada','Comprovação específica do emissor.','revogada','LockKeyhole'),
  destino('Não foi possível confirmar','Rede, vínculo, integridade ou tempo incerto.','indisponivel','WifiOff')
],['Validar ou revalidar plano','validandoPlano'],['Recuperar acesso','recuperar']);
for(const [id,titulo,desc] of [
  ['vigente','Plano anual vigente','Exemplo consultado em 01/06/2026 às 12h. De 01/03/2026 às 9h até 01/03/2027 às 9h de Brasília, sem incluir o instante final. Sem cota nem compartilhamento.'],
  ['expirada','A vigência terminou','Exemplo de plano mensal encerrado em 01/06/2026 às 9h de Brasília. Confirme seu vínculo antes de tentar novamente.'],
  ['futura','Seu plano ainda não começou','Exemplo consultado em 01/06/2026. Início previsto para 02/06/2026 às 9h de Brasília.'],
  ['ausente','Nenhum plano confirmado','Neste exemplo o emissor confirmou a ausência de assinatura para o vínculo consultado.'],
  ['revogada','Direito revogado','Neste exemplo existe confirmação específica de revogação. Consulte o emissor se precisar de ajuda.'],
  ['indisponivel','Direito não confirmado','Uma falha não indica vencimento. O pedido não foi debitado. Tente novamente ou escolha expressamente o gratuito.']
])pagina(id,'Consulta simulada',titulo,desc,[],['Rever consulta','assinatura'],id==='vigente'?['Explorar um cálculo','escolha']:['Ver alternativa gratuita','franquia']);
pagina('recuperar','Ajuda de acesso','Recupere seu vínculo','Confira se entrou na conta certa. Caso o vínculo esteja ausente, a recuperação caberá ao emissor externo. Não envie comprovantes nem credenciais ao simulador.',[],['Conferir meu perfil','perfil'],['Rever consulta','assinatura']);
pagina('avaliar','Sua opinião','O exemplo ajudou?','Curta ou escolha de uma a cinco estrelas. A avaliação fica só na memória desta demonstração e não altera os limites.',[],['Voltar à resposta','resultado'],['Conhecer o projeto','sobre']);
pagina('compartilhar','Divulgação voluntária','Que sonho vale planejar?','Escolha uma rede para preparar o texto e a imagem. Seu cálculo fica de fora. Compartilhar não dá bônus.',[],['Voltei da rede','retornoSocial'],['Voltar ao resultado','resultado']);
pagina('retornoSocial','Retorno da rede','Seu acesso continua igual','Só você pode conferir no aplicativo se a publicação foi concluída. Nenhuma rede está habilitada para conceder benefícios.',[],['Entender a verificação','verificar'],['Rever o material','compartilhar']);
pagina('checandoPost','Verificação de postagem','É possível conferir a publicação?','Conferimos primeiro a disponibilidade da verificação. Nenhum dado pessoal é enviado.',[],['Entender a pendência','pendenteSocial'],['Voltar','verificar']);
pagina('pendenteSocial','Publicação não confirmada','Nenhum bônus concedido','Não há rede aprovada. Não repita a postagem nem envie capturas. Você pode usar a cota disponível após entrar.',[],['Consultar franquia','franquia'],['Rever as regras','prova']);
pagina('retornoPlano','Retorno do portal','Já voltou da contratação?','Voltar do portal não confirma o pagamento. A consulta exige internet e a mesma conta vinculada ao plano. Não envie recibos.',[],['Conferir meu plano','validandoPlano'],['Rever planos','precos']);
pagina('validandoPlano','Consulta de assinatura','Conferir o acesso pago','Antes de consultar a validade, conferimos se há conexão e uma fonte autorizada de registros.',[],['Entender a pendência','planoPendente'],['Voltar','assinatura']);
pagina('planoPendente','Verificação pendente','Direito não confirmado','A consulta está indisponível neste estudo. Isso não significa que o plano venceu. Não pague de novo. Não consumimos sua cota.',[],['Tentar verificar novamente','validandoPlano'],['Ver estados da assinatura','assinatura']);
pagina('estados','Guia do protótipo','Explore outras situações','Estes atalhos permitem inspecionar situações de teste sem gerar falhas reais ou perder o cenário.',[
  destino('Primeira abertura','Da abertura até a primeira tela.','boot','Smartphone'),
  destino('Espera de cálculo','Cancelar ou avançar para uma resposta ilustrativa.','processando','Calculator'),
  destino('Falha de entrada','Tentar novamente.','falhaLogin','User'),
  destino('Sem conexão','Primeiro acesso e retorno.','offline','WifiOff'),
  destino('Índices em segundo plano','Veja como continuar se a consulta falhar.','atualizacao','Clock'),
  destino('Resultados excepcionais','Erros, soluções e precisão.','excecoes','Calculator'),
  destino('Verificação de acesso','Gratuito, bônus ou assinatura.','acesso','ShieldCheck'),
  destino('Cotação indisponível','Tentar novamente sem preço antigo.','semcotacao','ReceiptText')
],['Voltar à ajuda','ajuda']);
const excecoes=[
 ['invalida','Confira os campos','Uma taxa precisa da unidade e um prazo deve ter meses inteiros. Corrija o campo destacado sem perder os demais valores.'],
 ['semSolucao','A meta não fecha','Sem movimentação ou rendimento, R$ 100 permanecem R$ 100. Nenhum prazo produz exatamente R$ 90.'],
 ['semIgualdade','Entre dois centavos','Nenhum depósito em centavos atinge exatamente R$ 1.000 no exemplo. Com R$ 78,84 faltam R$ 0,11. Com R$ 78,85 sobram R$ 0,02. Escolha atingir pelo menos a meta.'],
 ['multiplas','Há mais de uma resposta','No exemplo de meta contratual com reajuste anual de 100%, capital e meta de R$ 1.200 e depósitos de R$ 100 sem juros, os meses 0, 12 e 24 satisfazem a igualdade. Nenhum foi selecionado.'],
 ['indeterminada','Não há uma taxa única','Quando todos os valores são zero, várias taxas mantêm o saldo zerado. Escolha outra incógnita.'],
 ['inconclusiva','Não foi possível confirmar','A precisão disponível não permite garantir o último centavo. Nenhum valor será preenchido ou debitado.'],
 ['cancelada','Cálculo cancelado','Os valores foram preservados e a franquia continua intacta.'],
 ['obsoleta','Você alterou o cenário','O resultado anterior não reflete as edições. Revise os dados antes de calcular de novo.']
];
pagina('excecoes','Resultados · exemplos','Quando não há uma resposta única','Cada exemplo mostra o motivo e como retomar a edição sem gastar a franquia.',excecoes.map(([id,t])=>destino(t,'Ver explicação e recuperação.',id,'Info')),voltarCenario);
for(const [id,t,sub] of excecoes)pagina(id,'Exemplo de resposta',t,sub,[],voltarCenario,['Ver outros casos','excecoes']);

pagina('aportes','Seu calendário','Todo mês cabe a mesma parcela?','Você pode manter o depósito em reais, acompanhar a inflação ou reforçar só quando sobra. A meta continua ligada ao custo do sonho.',[],['Ver o efeito na reserva','sazonal'],['Rever opções','avancado']);
pagina('sazonal','Aportes · exemplo','E se eu pular dois meses?','Uma viagem de R$ 6 mil hoje custaria R$ 6.300 em dezembro, se subisse 5%. Comece em janeiro, sem juros ou impostos.',[],['Conferir o custo final','custo'],['Editar calendário','aportes']);
pagina('sequencia','Usufruto · exemplo','E se a queda vier primeiro?','Você para de depositar. Os R$ 210 que ficaram investidos oscilam. Você precisa sacar R$ 100 e depois R$ 101 porque os preços subiram 1% entre os dois meses.',[],['E o imposto?','liquido'],['Rever renda','poder']);
pagina('liquido','Rentabilidade líquida','Quanto do ganho fica comigo?','Imagine R$ 1.000 investidos e R$ 100 de rendimento. Neste exemplo, o imposto hipotético de 15% incide só sobre o ganho.',[],['Rever hipótese de imposto','imposto'],['Conferir a sequência','sequencia']);
pagina('hipoteses','Como conferir','Como saber se a renda cabe?','O saldo tem que cobrir cada retirada no vencimento. Um mês descoberto já muda a resposta, mesmo que os retornos melhorem depois.',[],['Ver um mês descoberto','sequencia'],['Comparar decisões','porque']);
TELAS.correcao[3].push(destino('Calendário de depósitos','Escolha os meses e a correção.','aportes','CalendarDays'));
TELAS.imposto[3].push(destino('Desconto sobre o ganho','Separe capital e lucro.','liquido','ReceiptText'));
TELAS.sequencia[3].push(destino('Como conferir a resposta?','Confira as hipóteses e o primeiro déficit.','hipoteses','Eye'));
pagina('inflacao','Inflação · exemplo histórico','Se os preços subirem como em 2024?','O IPCA passou de 4,62% em 2023 para 4,83% em 2024. A alta acelerou 0,21 ponto percentual. Veja o que isso faria com R$ 6 mil em um ano.',[],['Conferir o preço da viagem','custo'],['Comparar minha renda','poder']);
pagina('custo','Seu sonho em um ano','Você juntou R$ 6 mil. Dá para viajar?','Hoje, sim. Mas se a viagem subir 5%, faltam R$ 300 no dia do embarque. Planeje a viagem pelo que ela vai custar.',[],['Planejar a viagem','sonho'],['E para viver de renda?','poder']);
pagina('poder','Poder de compra','O último saque vai pagar as mesmas contas?','Depois de 20 anos guardando, o custo da sua rotina continua mudando. Veja dez anos de saques com inflação de 5% ao ano.',[],['Até que idade planejar?','longevidade'],['Comparar caminhos','porque']);
pagina('longevidade','Aposentadoria','E se você viver até os 105?','Se parar aos 60, são 45 anos de renda. A média de vida ajuda a começar a conta. A margem dá espaço para viver muito além dela.',[],['Comparar os prazos','calendario'],['Rever o poder de compra','poder']);
for(const k of ['custo','poder','fontes','janela','indices','correcao'])TELAS[k][3].push(destino('O que o histórico revela?', 'Compare os preços de 2023 e 2024 e o impacto no seu plano.', 'inflacao','ChartNoAxesCombined'));
for(const k of ['poder','longevidade','indices'])TELAS[k][3].push(destino('Quando a reserva falha?','A mesma rentabilidade em outra ordem.','sequencia','ChartNoAxesCombined'));
TELAS.calendario[3].push(destino('Como escolher a margem?','Veja o que muda dos 100 aos 105 anos.','longevidade','Clock'));
TELAS.aposentar[3].push(destino('E se eu viver mais?','Compare a média com uma vida longa.','longevidade','Clock'));
for(const k of ['sonho','projeto','correcao'])TELAS[k][3].push(destino('Vai dar para comprar?','Uma viagem de R$ 6 mil e três preços possíveis.','custo','Plane'));
TELAS.poder[3].push(destino('Ver opções de correção','Diferencie inflação e reajuste.','correcao','SlidersHorizontal'));
TELAS.correcao[3].push(destino('Compare o poder de compra','Antes e depois da aposentadoria.','poder','Eye'));
TELAS.aposentar[3].push(destino('E se os preços subirem?','Veja quanto a renda ainda compraria.','poder','Eye'));
pagina('naoEncontrada','Navegação','Esta tela não existe','Confira o endereço ou use o mapa para retomar o caminho.',[],['Ver o mapa do site','site'],['Ir ao início','inicio']);
pagina('indicePronto','Dados · exemplo','A referência está pronta','A consulta terminou. Você pode rever a taxa antes de usar outra referência. O cenário anterior continua disponível.',[],['Rever minha taxa','indices'],voltarCenario);
pagina('semSessao','Acesso · exemplo','Entre de novo para calcular','A sessão não pôde ser confirmada. O cálculo fica bloqueado. Sem configuração de acesso, aguarde a liberação do serviço. Seu rascunho continua aqui.',[],['Rever o acesso','login'],voltarCenario);
pagina('prazoIncerto','Benefícios · exemplo','Precisamos confirmar o prazo','O relógio mudou ou a sessão restaurada perdeu a validade. Conecte-se para conferir o benefício. Nenhum cálculo foi descontado.',[],['Rever o acesso','acesso'],['Consultar a cota gratuita','franquia']);
pagina('semEstimativa','Planejamento de renda','Ainda não há prazo estimado','A tábua de sobrevivência ou a margem de segurança ainda não foi validada. Você pode informar uma idade final por conta própria. Ela será uma hipótese do seu plano.',[],['Informar a idade final','calendario'],['Entender a margem','longevidade']);
TELAS.estados[3].push(destino('Endereço desconhecido','Voltar por outro caminho.','naoEncontrada'),destino('Acesso bloqueado','Sem sessão válida ou configuração.','semSessao'),destino('Prazo incerto','Relógio ou sessão sem confirmação.','prazoIncerto'));
TELAS.atualizacao[3].push(destino('Consulta concluída','Ver o retorno sem alterar o cenário.','indicePronto'));
TELAS.calendario[3].push(destino('E se a estimativa não estiver disponível?','Entenda quando informar a idade manualmente.','semEstimativa'));
TELAS.offline[3].push(destino('Bônus já verificado','Só vale até o fim do prazo original, com sessão e relógio confiáveis. O plano pago exige nova consulta online.','prazoIncerto'));
TELAS.franquia[3].push(destino('O que conta?','Cada resposta bem-sucedida conta uma vez. Comparar, reabrir, cancelar ou corrigir um erro não gasta a cota.','ajuda'));
pagina('referencia','Transparência','De onde vem a renda do exemplo?','O IPCA acompanha os preços no Brasil. Usamos esse índice para que a renda do exemplo continue comprando, em média, a mesma cesta de produtos e serviços.',[],['Comparar os saques','porque'],['Entender a inflação','inflacao']);
TELAS.site[3].push(destino('Renda de referência','Como o IPCA atualiza os exemplos.','referencia'));
registrarJornadas();
/* Índice exclusivo da revisão documental. Não faz parte da navegação do produto. */
if(document.getElementById('revisao')){
 const secoes={
  "Comece aqui": "inicio porque mapa projeto sonho aposentar menu site guia ajuda glossario",
  "Poder de compra": "referencia "+Object.keys(jornadas).join(" "),
  "Simule uma decisão": "escolha renda livre inversao conferencia cenario avancado login processando resultado detalhes series comparacao salvos",
  "Defina suas premissas": "ajustes preferencias padroes indices janela fontes atualizacao falhaDados correcao aportes sazonal sequencia liquido hipoteses inflacao custo poder longevidade imposto calendario",
  "Conta e privacidade": "conta perfil privacidade direitos armazenamento limpar limpo desvincular exclusao reautenticar confirmarExclusao excluida falhaLogin",
  "Planos e acesso": "precos cotacao semcotacao acesso franquia limite prova desafio retornoSocial verificar checandoPost pendenteSocial provaFalhou bonus assinatura retornoPlano validandoPlano planoPendente vigente expirada futura ausente revogada indisponivel recuperar",
  "Sobre e participação": "sobre creditos custos historico avisos termos licenca doacao avaliar compartilhar",
  "Estados e recuperação": "estados naoEncontrada indicePronto semSessao prazoIncerto semEstimativa boot skeleton offline excecoes invalida semSolucao semIgualdade multiplas indeterminada inconclusiva cancelada obsoleta"
};
 const rotas=Object.values(secoes).join(' ').split(' ');
 if(new Set(rotas).size!==rotas.length||rotas.length!==Object.keys(TELAS).length||rotas.some(id=>!Object.hasOwn(TELAS,id)))throw new Error('Confira as rotas do catálogo.');
 const lista=document.getElementById('revisao'),busca=document.getElementById('busca');
 const normalizar=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
 function listar(){
   let total=0;
   lista.replaceChildren();
   for(const [titulo,chaves] of Object.entries(secoes)){
     const grupo=document.createElement('section');
     grupo.innerHTML='<h2>'+titulo+'</h2>';
     for(const id of chaves.split(' ')){
       const [secao,nome,sub]=TELAS[id];
       if(!normalizar([titulo,id,secao,nome,sub].join(' ')).includes(normalizar(busca.value.trim())))continue;
       const a=document.createElement('a');
       a.className='indice-tela';
       a.href='index.html#'+id;
       a.innerHTML='<span>'+nome+'</span><small>'+secao+'</small>';
       a.title='Abrir a tela '+nome;
       grupo.appendChild(a);total++;
     }
     if(grupo.children.length>1)lista.appendChild(grupo);
   }
   document.getElementById('total').textContent=total===0?'Nenhuma tela encontrada. Tente outro termo.':total+' de '+Object.keys(TELAS).length+' telas';
 }
 busca.addEventListener('input',listar);
 listar();
}
