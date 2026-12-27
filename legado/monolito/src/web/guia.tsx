/*! Livra.me · JeanCarloEM.com · https://github.com/livra-me/core · Proprietário · RCF.md FT-005 */
import {useEffect,useRef,useState} from 'preact/hooks'
import {acessoWeb} from '../integracoes/politica'
import produto from '../../config/produto.json'
type Item=[titulo:string,descricao:string,ir:string,acao:string]
const grupos:Record<string,Record<string,Item>>={
 'Objetivos':{
  projeto:['Seis meses para você','Um curso, um projeto próprio ou uma pausa. Comece pelo custo de um mês e inclua as despesas que continuam mesmo sem salário.','reservaReal','Conferir a reserva'],
  sonho:['E se desse para ficar mais uma semana?','A data da viagem muda quanto você precisa guardar. Compare a meta com o custo do mesmo pacote no embarque.','viagemReal','Acompanhar a viagem'],
  aposentar:['Quando trabalhar vira uma escolha?','Explore o que acontece com os preços enquanto você poupa e enquanto vive da reserva.','roteiroReal','Seguir o exemplo'],
  escolha:['O que quer descobrir?','Escolha quanto reservar, por quanto tempo guardar ou quanto retirar.','perguntas','Ver as perguntas'],
  renda:['Renda e aposentadoria','Comece pelo valor que gostaria de ter todos os meses em dinheiro de hoje. O saldo que fica investido continua rendendo.','pa','Estimar a renda'],
  livre:['O que falta descobrir?','Selecione a fase e deixe apenas uma grandeza independente em branco. Zero representa um valor conhecido.','full','Abrir simulação livre'],
  cenario:['Monte o seu plano','Use valores de hoje, taxas efetivas e o prazo em anos ou meses.','calcular','Editar os valores'],
  inversao:['Escolha o que descobrir','Troque o campo a calcular ou escolha a identificação pelo único campo vazio.','full','Escolher a incógnita'],
  conferencia:['Confira antes de calcular','Revise as taxas, a duração das fases e o que está em dinheiro de hoje. Uma resolução bem-sucedida usa uma vaga da franquia.','calcular','Rever a pergunta']
 },
 'Premissas':{
  avancado:['Opções do cenário','Defina os impostos, o calendário e a taxa de comparação. Uma mudança cria outra versão do plano.','opcoes','Abrir opções'],
  padroes:['Padrões desta aba','Escolha unidades e reajustes antes de iniciar outro plano. A preferência não muda os resultados guardados.','opcoes','Escolher preferências'],
  participar:['Divulgue seu produto na seleção de rentabilidade','O Livra.me oferece uma participação comercial identificada. A inclusão depende de análise, contratação e cadastro manual pelo desenvolvedor.','calcular','Voltar à calculadora'],
  indices:['Qual taxa usar?','O IPCA representa a inflação geral. A Selic é uma referência de juros. Nenhum deles garante um preço ou retorno.','dados-publicos','Escolher indicador'],
  janela:['Compare períodos completos','Escolha de 1 a 120 meses encerrados. Para comparar dois anos seguidos, use ao menos 24.','dados-publicos','Definir período'],
  fontes:['De onde vêm as taxas?','O Livra.me consolida semanalmente IPCA (433), CDI (4391), Selic (4390) e poupança (195) do Banco Central. O IPCA é conferido com o IBGE. Os índices de bolsa usam variações mensais em reais informadas à CVM. Um índice só aparece com taxa quando há dados para todo o período.','dados-publicos','Ver indicadores'],
  atualizacao:['Consulta dos indicadores','A calculadora lê um único arquivo do Livra.me. Suas escolhas e valores ficam no aparelho.','dados-publicos','Abrir consulta'],
  falhaDados:['Quando falta uma observação','Se faltarem dados, apenas a taxa afetada fica indisponível. Tente outro período ou digite uma taxa manual.','dados-publicos','Rever o período'],
  indicePronto:['Antes de usar uma referência','Confira o intervalo, a média e a taxa equivalente. Aplicar uma hipótese substitui a taxa desse campo.','dados-publicos','Ver histórico'],
  correcao:['Dinheiro de hoje ou de amanhã?','A meta acompanha a inflação mesmo se o depósito for fixo. Nas retiradas, o valor de hoje é convertido a cada mês.','calcular','Rever o reajuste'],
  imposto:['Quanto sobra após o imposto?','Na hipótese de desconto integral, R$ 100 brutos com 15% deixam R$ 85 líquidos. O desconto apenas nos ganhos é outra hipótese.','opcoes','Ver as bases de cálculo'],
  liquido:['Quanto do ganho você conserva?','Uma hipótese de imposto sobre ganhos positivos reduz os juros do mês. Evite repetir o desconto se o rendimento informado já for líquido.','opcoes','Selecionar incidência'],
  calendario:['Quando começa a renda?','A primeira retirada vence um mês depois do último depósito. Em uma fase de retiradas isolada, o primeiro saque vence no próximo mês.','nma','Planejar a transição'],
  aportes:['Todo mês cabe a mesma parcela?','O reajuste anual é aplicado após 12 meses. Compare com uma contribuição nominal fixa ou uma taxa própria.','pm','Planejar depósitos'],
  sazonal:['Quando o orçamento aperta','Marque os meses sem aporte e escolha quando fazer um reforço. A pausa afeta apenas o depósito regular.','opcoes','Editar o calendário'],
  sequencia:['E se a queda vier primeiro?','Com retiradas, duas sequências com o mesmo retorno acumulado podem produzir saldos diferentes. Informe as taxas na ordem de cada mês.','opcoes','Informar uma sequência'],
  hipoteses:['A renda cabe no seu plano?','Compare uma taxa de retorno menor e uma inflação maior, uma de cada vez. Veja como a renda disponível responde.','opcoes','Comparar hipóteses'],
  inflacao:['Se os preços acelerarem','Compare a referência histórica com os últimos 12 meses e uma hipótese própria. Preços de bens específicos podem se desviar do IPCA.','dados-publicos','Consultar o IPCA'],
  longevidade:['E se você viver até os 105?','Refaça a simulação com mais anos de retiradas. Aumentar o horizonte é uma forma de testar a reserva, sem prometer duração vitalícia.','nma','Usar idade final manual'],
  semEstimativa:['Escolha um horizonte manual','A tábua e a margem de longevidade aguardam validação. Para continuar, escolha uma idade final ou uma duração em meses.','nma','Escolher duração']
 },
 'Resultados':{
  processando:['Durante o cálculo','Acompanhe a operação no formulário. Cancelar preserva os dados e não consome uma resolução.','calcular','Voltar ao plano'],
  resultado:['O que o plano permite?','O resultado aparece após o cálculo. Compare o saldo no vencimento com o que ele compra em valores da simulação.','resposta','Ir ao plano'],
  detalhes:['Como conferir a resposta?','Os valores vizinhos mostram se um centavo ou um mês muda a conclusão. Abra a prova no resultado.','prova-calculo','Conferir o cálculo'],
  series:['Acompanhe a reserva','Depois de calcular, alterne entre saldo, fluxos, rendimentos e inflação. A tabela permite conferir cada período.','extrato','Abrir extrato'],
  comparacao:['O que muda se a taxa mudar?','Preencha uma segunda taxa. Os resultados usam os mesmos valores e prazos e isolam a premissa alterada.','opcoes','Preparar comparação'],
  salvos:['Minhas simulações','Reabra um plano desta aba, consulte o aparelho ou importe as premissas de um arquivo privado.','meus-planos','Ver planos guardados'],
  avaliar:['O resultado foi útil?','A avaliação fica na tela do resultado e não influencia o seu acesso.','avaliacao','Ir ao resultado'],
  excecoes:['Quando falta uma resposta única','Uma meta pode não caber no prazo, ter mais de uma solução ou cair entre dois centavos.','estados','Ver como resolver'],
  invalida:['Confira os campos','Use vírgula para centavos e não use separador de milhar. Para prazos, informe meses inteiros.','calcular','Corrigir valores'],
  semSolucao:['Quando a meta não fecha','Confira a insuficiência e o mês do primeiro déficit. Revise o prazo, a renda ou o aporte e calcule novamente.','calcular','Rever a meta'],
  semIgualdade:['Entre dois centavos','Um valor exato pode não existir na grade monetária. O menor aporte suficiente e a maior retirada financiável são critérios diferentes.','opcoes','Rever critério'],
  multiplas:['Há mais de uma possibilidade','Confira os candidatos e especifique qual extremo faz sentido para o plano.','opcoes','Ver critérios'],
  indeterminada:['Quando os dados não bastam','Sem depósitos por mais de um ano, por exemplo, um reajuste anual pode não afetar o resultado.','full','Rever a incógnita'],
  inconclusiva:['Quando não é possível confirmar','O limite de precisão ou execução foi atingido. Nenhuma aproximação será usada como resposta.','calcular','Verificar hipóteses'],
  cancelada:['Como retomar um cálculo','Cancelar interrompe a busca. Revise o rascunho antes de enviar novamente.','calcular','Retomar o plano'],
  obsoleta:['Uma nova versão do plano','Quando você edita os dados, o resultado antigo sai da tela. Guarde uma versão antes de fazer alterações.','calcular','Continuar a edição']
 },
 'Conta e privacidade':{
  login:['Entre para calcular','O Google fornece a identificação da conta pelo Firebase. No primeiro acesso o serviço cria sua conta.','conta','Ver opções de entrada'],
  perfil:['Seus dados de perfil','O nome e a foto vêm do Google. Altere-os na conta Google. A simulação usa apenas o perfil da sessão ativa.','conta','Abrir conta'],
  preferencias:['Lembrar o tema?','A aparência pode valer apenas para esta visita ou ser salva neste navegador.','ajustes','Escolher tema'],
  armazenamento:['Dados neste aparelho','Sair apaga a lista da aba. As premissas que você salvar no aparelho permanecem por até 30 dias. Arquivos que você baixar continuam no aparelho. A franquia é local.','meus-planos','Administrar planos'],
  limpar:['Antes de apagar','Exporte as premissas que deseja manter. A limpeza não cancela o plano nem exclui a conta Google.','conta','Revisar opções de limpeza'],
  limpo:['Depois da limpeza local','O acesso à conta continua disponível pelo Google. Os arquivos que você exportou podem ser importados no formulário.','conta','Ver conta'],
  direitos:['Seus dados e seus direitos','Acesse o perfil na conta, remova dados locais ou solicite a exclusão da identidade no Firebase. Os serviços externos mantêm seus próprios canais.','privacidade','Ler sobre privacidade'],
  exclusao:['Antes de excluir','Salve os planos necessários. Excluir a conta Firebase não cancela uma assinatura externa nem exclui a conta Google.','reautenticar','Entender a confirmação'],
  reautenticar:['Confirme sua identidade','A exclusão exige nova confirmação do Google. Você pode cancelar sem concluir a exclusão.','confirmarExclusao','Revisar consequência'],
  confirmarExclusao:['Última confirmação','Só a ação explícita na conta inicia a exclusão. Esta página não altera seu acesso.','conta','Voltar à conta'],
  excluida:['Depois da exclusão','A exclusão depende de confirmação do Firebase. Um novo login pode criar outra identidade.','conta','Verificar conta'],
  desvincular:['Desvincular o Google','Gerencie as conexões na conta Google. Revogar o acesso não exclui automaticamente a identidade já cadastrada no Firebase.','conta','Ver minha conta'],
  semSessao:['Quando a sessão termina','Entre novamente antes de calcular. Uma sessão de outra conta não pode abrir seus resultados.','conta','Rever a entrada'],
  falhaLogin:['Se a entrada falhar','Confira a conexão e a permissão para abrir a janela do Google.','conta','Rever acesso'],
  offline:['Sem conexão','Com a sessão restaurada e o aplicativo disponível, use taxas manuais e a franquia local. A assinatura exige verificação online.','calcular','Editar o plano'],
  acesso:['Seu acesso','A conta é obrigatória. A franquia se renova automaticamente e a assinatura depende da validação online.','planos','Comparar planos'],
  franquia:['Como a franquia se renova',`Até ${produto.franquia.hora} respostas por hora e ${produto.franquia.dia} em 24 horas. Cada uso deixa de contar quando completa o período. Comparações do mesmo pedido não gastam uma vaga extra.`,'calcular','Ver saldo no plano'],
  limite:['Quando as vagas acabam','Aguarde a renovação indicada no plano. Você pode preparar o próximo cálculo sem perder o rascunho.','franquia','Entender os horários']
 },
 'Planos e compartilhamento':{
  precos:['Compare os planos','Todos usam o mesmo motor, com gráficos e extrato. Verifique a cotação e a vigência antes de decidir.','planos','Ver a tabela'],
  cotacao:['Por que o preço em reais muda?','A referência comercial em dólares é convertida pela PTAX de venda do último dia útil anterior, quando verificada.','planos','Ver referência'],
  semcotacao:['Quando o câmbio não está disponível','A ausência da cotação impede informar o valor em reais. Nenhuma estimativa antiga é promovida a preço atual.','planos','Rever cotação'],
  assinatura:['Como confirmar o plano','A assinatura exige verificação online vinculada à conta em cada uso. Voltar do portal não comprova a compra.','planos','Consultar vigência'],
  vigente:['Quando o plano está vigente','A utilização ilimitada depende da confirmação online e termina no instante de vencimento informado.','planos','Verificar acesso atual'],
  expirada:['Depois do vencimento','Uma assinatura vencida deixa de autorizar cálculos ilimitados. Você pode escolher a franquia gratuita.','planos','Consultar novamente'],
  futura:['Antes do início do plano','Um plano com início futuro não libera acesso antecipado.','planos','Consultar vigência'],
  ausente:['Quando não há assinatura confirmada','Uma consulta sem vínculo não significa inadimplência. Confira a conta utilizada e o portal.','planos','Ver opções'],
  revogada:['Se o direito for revogado','Confira a situação com o gestor do plano. A franquia gratuita permanece independente.','planos','Revalidar acesso'],
  indisponivel:['Se a consulta falhar','Não é possível confirmar o direito durante uma falha de comunicação. A franquia não é usada automaticamente.','planos','Tentar a verificação'],
  recuperar:['Recuperar um vínculo','Use a identidade que contratou o plano. A recuperação no gestor exige comprovação nas duas contas.','planos','Ver o portal'],
  retornoPlano:['Voltou da contratação?','O retorno não ativa o plano. Solicite a consulta de vigência com a conta correta.','planos','Consultar assinatura'],
  validandoPlano:['Como funciona a consulta','O gestor precisa confirmar a sessão, o produto, a vigência e a validade da resposta.','planos','Verificar assinatura'],
  planoPendente:['Até receber confirmação','Uma operação em andamento não comprova a vigência. Você pode continuar com o gratuito disponível.','planos','Ver opções'],
  prazoIncerto:['Se o prazo estiver incerto','A validade depende do horário confirmado pelo gestor. A hora do aparelho sozinha não autoriza acesso pago.','planos','Revalidar'],
  compartilhar:['Que sonho vale planejar?','Escolha rede, formato, texto e arte. Os valores do seu plano ficam fora da divulgação.','divulgar','Preparar publicação'],
  retornoSocial:['Voltou da rede social?','Entregar uma imagem a outro aplicativo não confirma uma publicação. Nenhuma das redes está habilitada para bônus.','prova','Entender a comprovação'],
  prova:['Por que não há bônus agora?','As seis redes permitem preparar material. O envio de um link não comprova a publicação.','desafio','Como funcionaria'],
  desafio:['O que seria o código único?','Somente uma campanha aprovada poderia gerar um desafio temporário vinculado à conta. Não há emissão disponível.','verificar','Entender a verificação'],
  verificar:['Como uma postagem seria verificada?','Seria necessário confirmar autoria, publicação pública, código, conteúdo e uso único. O envio de um link por si só não basta.','bonus','Conhecer as condições'],
  checandoPost:['Por que não há verificação automática?','O aplicativo não monitora sua conta social. A prova depende de rede aprovada e confirmação final do gestor.','prova','Ver condições'],
  provaFalhou:['Quando uma prova é recusada','Uma prova incompleta ou repetida não concede créditos. A renovação gratuita continua disponível.','franquia','Ver a franquia'],
  pendenteSocial:['Enquanto faltar confirmação','Uma postagem pendente não gera bônus. Você pode aguardar a próxima vaga sem publicar.','franquia','Entender a renovação'],
  bonus:['Como funcionariam os dez dias?',`Uma confirmação válida liberaria ${produto.franquia.bonusHoras} horas sem acumular períodos. A modalidade está desativada.`,'franquia','Ver o acesso disponível']
 },
 'Orientação':{
  guia:['Uma decisão por vez','Escolha seu objetivo, informe o que já sabe, entre com Google e confira o resultado e a evolução mês a mês.','mapa','Escolher objetivo'],
  creditos:['Créditos e licenças','O Livra.me usa ativos locais, indicadores públicos e componentes de código aberto.','sobre','Consultar autoria'],
  licenca:['O que pode ser reutilizado?','Código próprio e marca são proprietários. Componentes externos conservam as licenças de seus autores.','sobre','Ver atribuições'],
  avisos:['Antes de decidir','Os resultados dependem das premissas e não substituem um orçamento atual do bem.','termos','Ler condições'],
  boot:['Preparação do aplicativo','O conteúdo público abre primeiro. Conta, cálculo e relatório são carregados quando solicitados.','inicio','Ir ao início'],
  skeleton:['Enquanto a tela abre','Se faltarem recursos, mantenha a aba aberta e repita a ação quando a conexão retornar.','mapa','Ver objetivos'],
  naoEncontrada:['Não encontramos esta tela','O endereço pode estar desatualizado. Escolha um destino no mapa.','site','Abrir o mapa do site']
 }
}
const exemplos:Record<string,Item>={
 roteiroReal:['Quanto custa viver no seu ritmo?','Aos 40, imagine ter os próximos 20 anos para construir 45 anos de renda.','acumularReal','Ver quanto guardar'],
 acumularReal:['Quanto guardar nos próximos 20 anos?','O primeiro ano tem 12 depósitos iguais. A partir do mês 13, a parcela acompanha a inflação acumulada no ano anterior.','viradaReal','Chegar aos 60'],
 aporteFixo:['E se o depósito ficar congelado?','Sem reajuste, a parcela perde força ao longo da acumulação.','acumularReal','Comparar com o reajuste anual'],
 viradaReal:['Chegou aos 60. E agora?','O último depósito encerra a acumulação. No mês seguinte, a reserva começa a pagar as contas.','saquesReais','Ver as retiradas'],
 saquesReais:['O que cada saque paga?','O saldo continua rendendo. A retirada acompanha os preços de cada mês.','saldoReal','Ver quanto sobra'],
 saldoReal:['O saldo aumentou. A renda dura mais?','O número de reais pode crescer enquanto a reserva financia cada vez menos meses.','ultimoReal','Conferir a última retirada'],
 ultimoReal:['A mesma liberdade aos 105 anos','Compare a primeira retirada e a última. O valor muda para pagar a mesma cesta de consumo.','pa','Estimar minha renda'],
 poder:['Quanto o último saque vai comprar?','Compare manter o saque congelado e reajustar pela inflação.','roteiroReal','Começar aos 40'],
 referencia:['Como o exemplo acompanha os preços','O ponto de partida é dezembro de 2026. A atualização considera o índice nacional do IBGE e separa o preço comercial da referência econômica.','base-renda','Consultar a referência'],
 viagemReal:['O preço da viagem também viaja','Hoje, R$ 6.000 compram o pacote. Se os preços subirem 5% em um ano, a referência passa a R$ 6.300.','cotacaoMeta','Conferir o preço no embarque'],
 cotacaoMeta:['O pacote ficou mais caro','A cotação do mesmo pacote chegou a R$ 6.600. Com R$ 6.300 disponíveis, você cobre 95,45% do preço. Ainda faltam R$ 300.','reverMeta','Fechar a diferença'],
 semPrecoMeta:['Sem o preço, ainda é uma projeção','Confirme o preço do mesmo pacote, nas mesmas condições, com o saldo disponível na mesma data.','custo','Rever a comparação'],
 reverMeta:['Como fechar a diferença?','Com preço congelado e sem juros, dois depósitos de R$ 150 cobrem os R$ 300 restantes. Se o preço mudar de novo, atualize o orçamento.','pm','Rever meus depósitos'],
 custo:['Juntar o valor de hoje é suficiente?','Compare o preço previsto da viagem, o preço confirmado e a quantia que estará disponível.','viagemReal','Comparar preços'],
 reservaReal:['Por quanto tempo você pode parar?','Se as despesas forem R$ 2.000 por mês, seis meses custam R$ 12.000 em valores de hoje. Os saques futuros precisam acompanhar os preços.','xai','Calcular a reserva']
}
grupos['Exemplos']=exemplos
const itens=new Map(Object.values(grupos).flatMap(g=>Object.entries(g)))
// Links históricos continuam resolvíveis, mas o mapa só anuncia capacidades ativas.
const ocultas=new Set<string>()
function indisponiveis(rotas:string,item:Item){
 for(const rota of rotas.split(' ')){itens.set(rota,item);ocultas.add(rota)}
}
if(acessoWeb.aberto){
 itens.set('guia',['Uma decisão por vez','Escolha um objetivo e informe o que já sabe. Mude as premissas para comparar a evolução do plano.','mapa','Escolher objetivo'])
 itens.set('conferencia',['Confira antes de calcular','Revise as taxas e as datas. Refaça a simulação para testar outra hipótese.','calcular','Rever a pergunta'])
 itens.set('acesso',['Seu plano','Escolha um objetivo e confira o efeito da inflação.','calcular','Escolher uma pergunta'])
 itens.set('offline',['Sem conexão','Com o aplicativo carregado, use taxas manuais. Consultar séries públicas exige conexão.','calcular','Editar plano'])
 indisponiveis('franquia limite',itens.get('acesso')!)
}
if(!acessoWeb.conta){
 itens.set('salvos',['Minhas simulações','Reabra um plano desta aba ou importe as premissas de um arquivo.','meus-planos','Ver planos guardados'])
 itens.set('boot',['Preparação do aplicativo','Escolha o que quer descobrir. Depois de calcular, você pode baixar um relatório.','inicio','Ir ao início'])
 itens.set('armazenamento',['Dados nesta aba','Os planos guardados são apagados ao fechar ou recarregar a aba. Para continuar depois, exporte as premissas.','meus-planos','Ver planos'])
 indisponiveis('login perfil limpar limpo direitos exclusao reautenticar confirmarExclusao excluida desvincular semSessao falhaLogin',
   ['Conta indisponível nesta versão',acessoWeb.aberto?'Você pode simular seu objetivo nesta aba.':'Acesso desativado.','planos','Ver acesso'])
}
if(!acessoWeb.aberto){
 itens.set('acesso',['Seu acesso',acessoWeb.conta?'Entre com Google para calcular e confira as modalidades disponíveis.':'Sem modalidade habilitada nesta versão.','planos','Ver acesso'])
 if(!acessoWeb.franquia)indisponiveis('franquia limite',itens.get('acesso')!)
}
if(!acessoWeb.assinatura){
 indisponiveis('cotacao semcotacao assinatura vigente expirada futura ausente revogada indisponivel recuperar retornoPlano validandoPlano planoPendente prazoIncerto',
   ['Assinaturas desativadas','Não há contratação ou verificação de assinatura nesta versão.','planos','Ver acesso'])
 itens.set('precos',['Acesso ao Livra.me',acessoWeb.aberto?'Compare resultados e baixe o relatório.':'Confira as condições desta versão.','planos','Ver condições'])
}
if(!acessoWeb.bonus)indisponiveis('prova desafio verificar checandoPost provaFalhou pendenteSocial bonus retornoSocial',
 ['Divulgação voluntária','Compartilhar não altera o acesso e não concede bônus.','planos','Ver condições'])
const dinheiro=(v:number,custo=true)=>v.toLocaleString('pt-BR',{style:'currency',currency:'BRL',roundingMode:custo?'ceil':'floor'})
function Renda({id,base}:{id:string;base:number}){
 const [mes,mudar]=useState(480)
 const fator=(n:number)=>1.05**(n/12)
 const peso=Array.from({length:12},(_,j)=>1/fator(j+1)).reduce((s,v)=>s+v)*20
 const deposito=Math.ceil(base*54000/peso)/100
 const real=(n:number)=>deposito*peso-base*(n-240)
 const fixa=2.25*base*(1-1/fator(240))/(fator(1)-1)
 return <><p>Renda desejada de <b>{dinheiro(base)}</b> por mês em valores da referência. Hipótese de 5% ao ano para a inflação e o retorno líquido, sem reserva inicial. A idade de 105 anos é ilustrativa.</p>
 {id==='acumularReal'&&<><dl class="metricas">{[1,13,240].map(m=><div><dt>Mês {m}</dt><dd>{dinheiro(deposito*fator(12*Math.floor((m-1)/12)))}</dd></div>)}</dl><a href="#aporteFixo">E se o depósito ficar congelado?</a></>}
 {id==='aporteFixo'&&<p>Em outro cenário, com 240 parcelas fixas de {dinheiro(2.25*base)}, a reserva equivale a {dinheiro(fixa,false)} de hoje. O {Math.floor(fixa/base)+1}º saque já não cabe.</p>}
 {['viradaReal','saldoReal'].includes(id)&&<table><caption>Saldo em cada fase</caption><thead><tr><th>Idade</th><th>Na época</th><th>Na base</th></tr></thead>
 <tbody>{[240,480,720,780].map(m=><tr><th>{40+m/12}</th><td>{dinheiro(real(m)*fator(m),false)}</td><td>{dinheiro(real(m),false)}</td></tr>)}</tbody></table>}
 {['poder','saquesReais','ultimoReal'].includes(id)&&<><label>Quando comparar?<select value={id==='ultimoReal'?780:mes} disabled={id==='ultimoReal'} onChange={e=>mudar(+e.currentTarget.value)}>
 {[241,480,780].map(m=><option value={m}>{m===241?'60 anos e um mês':(40+m/12)+' anos'}</option>)}</select></label>
 <table><caption>O que a renda compra</caption><thead><tr><th>Saque</th><th>Na época</th><th>Na base</th></tr></thead><tbody>
 {[241,id==='ultimoReal'?780:mes].filter((v,j,a)=>a.indexOf(v)===j).map(m=><tr><th>{m-240}º</th><td>{dinheiro(base*fator(m))}</td><td>{dinheiro(base)}</td></tr>)}</tbody></table>
 <p>Se o saque ficasse congelado no primeiro valor, compraria o equivalente a {dinheiro(base/fator((id==='ultimoReal'?780:mes)-241),false)} na data escolhida.</p></>}
 </>
}
const atalhos:Record<string,Record<string,string>>={
 projeto:{xai:'Qual reserva preciso ter?',na:'Quanto tempo ela dura?',pm:'Quanto guardar por mês?'},
 sonho:{pm:'Quanto guardar?',nmo:'Quando dá para viajar?',xmf:'Quanto terei no prazo?'},
 aposentar:{nma:'Quando posso parar?',pa:'Quanto posso retirar?',na:'Até quando a renda dura?',xai:'De quanto preciso?',pm:'Quanto guardar?'},
 renda:{nma:'Calcular a idade',na:'Descobrir a duração',xai:'Estimar a reserva'},
 escolha:{sonho:'Realizar um sonho',aposentar:'Viver de renda',projeto:'Fazer uma pausa',full:'Simulação livre'},
 resultado:{extrato:'Extrato mensal',avaliacao:'Avaliar',detalhes:'Conferir a solução',comparacao:'Comparar',salvos:'Planos guardados'},
 cenario:{avancado:'Avançado',indices:'Consultar indicadores',inversao:'Trocar pergunta',login:'Entrar com Google'},
 avancado:{imposto:'Impostos',sazonal:'Meses de pausa',padroes:'Padrões',sequencia:'Taxas variáveis'},
 salvos:{conta:acessoWeb.conta?'Entrar na conta':'Meus planos',opcoes:'Importar arquivo'},
 assinatura:{recuperar:'Recuperar acesso',conta:'Conferir conta'},
 semSolucao:{nmo:'Rever o prazo',pm:'Rever o depósito'},
 site:{inicio:'Início',mapa:'Objetivos',calcular:'Calcular',conta:acessoWeb.conta?'Conta':'Meus planos',planos:acessoWeb.assinatura?'Planos':'Comparar',ajustes:'Preferências',ajuda:'Ajuda',termos:'Termos',privacidade:'Privacidade',sobre:'Sobre',divulgar:'Compartilhar'}
}
const simplificar=(s:string)=>s.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().trim()
function Mapa({estados}:{estados:boolean}){
 const [busca,buscar]=useState('')
 const termo=simplificar(busca)
 const secoes=Object.entries(grupos)
   .filter(([titulo])=>!estados||['Resultados','Conta e privacidade','Planos e compartilhamento'].includes(titulo))
   .map(([titulo,g])=>({titulo,links:Object.entries(g).filter(([k,[nome,descricao]])=>
     !ocultas.has(k)&&simplificar(titulo+' '+nome+' '+descricao).includes(termo))}))
 const total=secoes.reduce((s,g)=>s+g.links.length,0)
 return <>
   <label>Buscar na ajuda<input type="search" placeholder="Ex. inflação ou saque" value={busca}
     onInput={e=>buscar(e.currentTarget.value)}/></label>
   <p role="status">{total?total===1?'1 tópico encontrado':total+' tópicos':'Nenhum tópico encontrado. Tente outra palavra ou limpe a busca.'}</p>
   {secoes.map(({titulo,links})=>links.length>0&&
     <details key={titulo+!!termo} open={!!termo}><summary>{titulo} ({links.length})</summary>
       <ul>{links.map(([k,[nome]])=><li key={k}><a href={'#'+k}>{nome}</a></li>)}</ul>
     </details>)}
 </>
}
export function Guia({rota,base,fechar}:{rota:string;base:number;fechar:()=>void}){
 const ref=useRef<HTMLDialogElement>(null)
 const mapa=rota==='site'||rota==='estados'
 const id=itens.has(rota)||mapa?rota:'naoEncontrada'
 const [titulo,descricao,ir,acao]=itens.get(id)??[id==='site'?'Mapa do site':'Ajuda por situação','Escolha um tema para seguir.','mapa','Ver objetivos']
 const exemplo=Object.hasOwn(exemplos,id)
 useEffect(()=>{
   const dialogo=ref.current!
   dialogo.showModal()
   return ()=>dialogo.close()
 },[])
 useEffect(()=>{ref.current!.scrollTop=0;ref.current!.querySelector('h2')?.focus({preventScroll:true})},[rota])
 return <dialog class="guia" ref={ref} aria-labelledby="titulo-guia" data-tela={id} onCancel={e=>{e.preventDefault();fechar()}}>
 <div class="cabecalho"><small>{exemplo?'EXEMPLO ILUSTRATIVO':mapa?'LIVRA.ME':'ORIENTAÇÃO'}</small><button onClick={fechar}>Fechar</button></div>
 <h2 id="titulo-guia" tabindex={-1}>{titulo}</h2><p>{descricao}</p>
 {!ocultas.has(id)&&atalhos[id]&&<div class="links">{Object.entries(atalhos[id]!).filter(([k])=>!ocultas.has(k)).map(([rota,texto])=><a href={'#'+rota}>{texto}</a>)}</div>}
 {id==='participar'&&<>
   <h3>O que enviar</h3>
   <p>Envie à equipe o nome da empresa e do produto, contato responsável, página oficial em HTTPS e condições públicas de remuneração, prazos, custos e riscos. Para exibir o ícone da marca, inclua o logotipo autorizado em PNG ou WebP.</p>
   <h3>Como aparece</h3>
   <p>A lista mostra o ícone da marca, quando disponível, e identifica a participação comercial e a taxa de referência usada no cálculo. Quando há produtos, um deles aparece selecionado no início, com marca, aviso e link. A pessoa pode trocar a opção livremente.</p>
   <p>O desenvolvedor escolhe a referência compatível e redige o aviso de forma independente. O anunciante não fornece o texto. A posição inicial é definida pelo desenvolvedor. O anunciante não tem acesso às simulações.</p>
   <a href="https://www.jeancarloem.com" target="_blank" rel="noreferrer noopener">Visitar o site do desenvolvedor (nova aba)</a>
 </>}
 {mapa&&<Mapa key={id} estados={id==='estados'}/>}
 {exemplo&&/^(roteiroReal|acumularReal|aporteFixo|viradaReal|saquesReais|saldoReal|ultimoReal|poder)$/.test(id)&&<Renda id={id} base={base}/>}
 {acessoWeb.conta&&id==='desvincular'&&<a href="https://myaccount.google.com/connections" target="_blank" rel="noreferrer noopener">Conexões da conta Google (nova aba)</a>}
 <div class="acoes"><a class="botao" href={'#'+ir}>{acao}</a>{!mapa&&<a href="#site">Mapa do site</a>}</div>
 </dialog>
}
