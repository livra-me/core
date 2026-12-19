/* FT-009 · roteiros demonstrativos, sem serviços. */
const TELAS = {
  "inicio": [
    "Livra.me",
    "O que R$ 3 mil vão comprar daqui a 20 anos?",
    "Com inflação de 5% ao ano, só o que R$ 1.130,67 compram hoje. Planeje quanto guardar para manter seu poder de compra até o último saque.",
    [],
    [
      "Calcular",
      "escolha"
    ],
    [
      "Saiba mais",
      "mapa"
    ]
  ],
  "mapa": [
    "Seus caminhos",
    "O que você quer conquistar?",
    "Uma viagem, uma reserva ou tempo para você? Comece pelo que vai mudar na sua vida.",
    [
      [
        "TreePalm",
        "Viver de renda",
        "Quando posso parar de trabalhar?",
        "aposentar"
      ],
      [
        "Plane",
        "Realizar um sonho",
        "A reserva vai pagar a mesma viagem?",
        "sonho"
      ],
      [
        "BriefcaseBusiness",
        "Construir uma reserva",
        "Quanto a reserva vai comprar?",
        "projeto"
      ]
    ],
    [
      "Já sei o que quero calcular",
      "escolha"
    ]
  ],
  "projeto": [
    "Construir uma reserva",
    "Faça seu dinheiro ganhar tempo.",
    "Se guardar R$ 400 todo mês durante um ano, quanto vai ter no fim?",
    [
      [
        "CalendarDays",
        "Quando alcanço a meta?",
        "Parta do que cabe no mês.",
        "cenario",
        "prazo"
      ],
      [
        "PiggyBank",
        "Quanto guardar por mês?",
        "Escolha um valor e uma data.",
        "cenario",
        "meta"
      ]
    ],
    [
      "Ver quanto vou acumular",
      "cenario",
      "saldo"
    ],
    [
      "Trocar objetivo",
      "mapa"
    ]
  ],
  "sonho": [
    "Realizar um sonho",
    "Quando dá para viajar?",
    "Sua viagem custa R$ 6 mil hoje. Você pode fixar a data e descobrir a parcela ou fixar a parcela e descobrir a data.",
    [
      [
        "CalendarDays",
        "Quando alcanço a meta?",
        "Parta do que cabe no mês.",
        "cenario",
        "prazo"
      ]
    ],
    [
      "Descobrir quanto guardar",
      "cenario",
      "viagem"
    ],
    [
      "Trocar objetivo",
      "mapa"
    ]
  ],
  "aposentar": [
    "Viver de renda",
    "Quando o salário pode virar uma escolha?",
    "Escolha a renda pelo que ela compra hoje. Compare os valores de cada época e até que idade planejar.",
    [
      [
        "PiggyBank",
        "Quanto guardar para viver de renda?",
        "Parta da renda que você quer receber.",
        "cenario",
        "aporte"
      ],
      [
        "TreePalm",
        "Quanto posso retirar?",
        "Uma renda que dure pelo prazo escolhido.",
        "cenario",
        "renda"
      ],
      [
        "Clock",
        "Quanto tempo dura a renda?",
        "Veja até quando a reserva paga as contas.",
        "cenario",
        "duracao"
      ],
      [
        "Wallet",
        "Quanto preciso ter?",
        "O patrimônio para bancar sua renda.",
        "cenario",
        "capital"
      ]
    ],
    [
      "Descobrir quando posso parar",
      "cenario",
      "tempo"
    ],
    [
      "Trocar objetivo",
      "mapa"
    ]
  ],
  "escolha": [
    "Calcular",
    "Qual é a sua pergunta?",
    "Comece pelo que você já sabe. Dá para trocar a pergunta depois.",
    [
      [
        "PiggyBank",
        "Quanto guardar por mês?",
        "Escolha um valor e uma data.",
        "cenario",
        "meta"
      ],
      [
        "CalendarDays",
        "Quando alcanço a meta?",
        "Parta do que cabe no mês.",
        "cenario",
        "prazo"
      ],
      [
        "ChartNoAxesCombined",
        "Quanto vou acumular?",
        "Veja o saldo ao fim do prazo.",
        "cenario",
        "saldo"
      ],
      [
        "TreePalm",
        "Renda e aposentadoria",
        "Patrimônio, prazo, depósitos e retiradas.",
        "renda"
      ]
    ],
    [
      "Montar um cenário livre",
      "livre"
    ],
    [
      "Prefiro escolher um objetivo",
      "mapa"
    ]
  ],
  "renda": [
    "Calculadora",
    "Renda e aposentadoria",
    "Escolha a dúvida que quer resolver.",
    [
      [
        "CalendarDays",
        "Quando posso parar?",
        "O prazo até viver da sua reserva.",
        "cenario",
        "tempo"
      ],
      [
        "TreePalm",
        "Quanto posso retirar?",
        "Uma renda que dure pelo prazo escolhido.",
        "cenario",
        "renda"
      ],
      [
        "Clock",
        "Quanto tempo dura a renda?",
        "Veja até quando a reserva paga as contas.",
        "cenario",
        "duracao"
      ],
      [
        "Wallet",
        "Quanto preciso ter?",
        "O patrimônio para bancar sua renda.",
        "cenario",
        "capital"
      ],
      [
        "PiggyBank",
        "Quanto guardar para viver de renda?",
        "Parta da renda que você quer receber.",
        "cenario",
        "aporte"
      ]
    ],
    [
      "Simulação livre",
      "livre"
    ]
  ],
  "livre": [
    "Modo livre",
    "O que falta descobrir?",
    "Neste estudo, escolha a incógnita para explorar um exemplo da fase desejada.",
    [
      [
        "ChartNoAxesCombined",
        "Quanto vou acumular?",
        "Veja o saldo ao fim do prazo.",
        "cenario",
        "saldo"
      ],
      [
        "Wallet",
        "Quanto preciso ter?",
        "O patrimônio para bancar sua renda.",
        "cenario",
        "capital"
      ],
      [
        "TreePalm",
        "Quanto posso retirar?",
        "Uma renda que dure pelo prazo escolhido.",
        "cenario",
        "renda"
      ],
      [
        "PiggyBank",
        "Quanto guardar para viver de renda?",
        "Parta da renda que você quer receber.",
        "cenario",
        "aporte"
      ]
    ],
    [
      "Ver outras perguntas",
      "escolha"
    ]
  ],
  "login": [
    "Acesso",
    "Entre para ver a resposta",
    "Seu cenário está pronto. A conta identifica sua franquia gratuita neste dispositivo.",
    [
      [
        "User",
        "Conta Google",
        "No primeiro acesso, o Firebase cria sua conta.",
        "privacidade"
      ],
      [
        "ShieldCheck",
        "Seus dados",
        "Usamos o identificador, o nome e a foto.",
        "privacidade"
      ],
      [
        "Heart",
        "Sem anúncios",
        "3 cálculos por hora e 7 por dia.",
        "precos"
      ]
    ],
    [
      "Simular entrada com Google",
      "processando"
    ],
    [
      "Estou sem internet",
      "offline"
    ]
  ],
  "cenario": [
    "Exemplo · valores fictícios",
    "Quanto guardar?",
    "Descubra o menor depósito mensal para alcançar sua meta.",
    [
      [
        "Target",
        "Meta em valor futuro",
        "R$ 1.000,00",
        "ajuda"
      ],
      [
        "Wallet",
        "Reserva inicial",
        "R$ 0,00",
        "ajuda"
      ],
      [
        "CalendarDays",
        "Prazo",
        "12 meses",
        "ajuda"
      ],
      [
        "ChartNoAxesCombined",
        "Rendimento mensal",
        "1,00% · manual",
        "ajuda"
      ]
    ],
    [
      "Continuar para o exemplo",
      "login"
    ],
    [
      "Opções avançadas",
      "avancado"
    ]
  ],
  "avancado": [
    "Ajustes do exemplo",
    "Mais opções",
    "Entenda as hipóteses do exemplo. As opções abaixo são ilustrativas.",
    [
      [
        "SlidersHorizontal",
        "Reajuste do depósito",
        "0% ao ano · começa no mês 13.",
        "ajuda"
      ],
      [
        "Eye",
        "Inflação",
        "0% no exemplo · independente.",
        "ajuda"
      ],
      [
        "ReceiptText",
        "Imposto",
        "Valores brutos · sem desconto.",
        "ajuda"
      ]
    ],
    [
      "Voltar ao cenário",
      "cenario"
    ]
  ],
  "processando": [
    "Estado de espera",
    "Conferindo o cenário",
    "Você pode cancelar e voltar aos seus valores sem gastar a franquia.",
    [],
    [
      "Cancelar",
      "cenario"
    ],
    [
      "Ver próxima tela",
      "resultado"
    ]
  ],
  "resultado": [
    "Simulação ilustrativa",
    "R$ 78,85 por mês",
    "Esse é o menor depósito em centavos para chegar à meta do exemplo.",
    [
      [
        "CircleCheck",
        "Saldo em 12 meses",
        "R$ 1.000,02 · valor bruto",
        "detalhes"
      ],
      [
        "Info",
        "Por que esse valor?",
        "Um centavo a menos deixa faltar dinheiro.",
        "detalhes"
      ]
    ],
    [
      "Ver detalhes",
      "detalhes"
    ],
    [
      "Rever cenário",
      "cenario"
    ]
  ],
  "detalhes": [
    "Projeção · exemplo",
    "De onde vem o total?",
    "Exemplo com 1% ao mês, depósitos no fim do mês e sem reajuste ou imposto.",
    [
      [
        "PiggyBank",
        "12 depósitos",
        "R$ 946,20 no total.",
        "cenario"
      ],
      [
        "ChartNoAxesCombined",
        "Rendimento nominal",
        "R$ 53,82 no período.",
        "ajuda"
      ],
      [
        "Target",
        "Comparação",
        "R$ 78,84 por mês resultam em R$ 999,89.",
        "ajuda"
      ]
    ],
    [
      "Rever cenário",
      "cenario"
    ],
    [
      "Ver franquia",
      "limite"
    ]
  ],
  "limite": [
    "Exemplo de franquia",
    "Uma pausa na cota",
    "Você usou os três cálculos da última hora. Pode esperar pela renovação gratuita.",
    [
      [
        "Clock",
        "Janela móvel",
        "Até 7 cálculos nas últimas 24 horas.",
        "ajuda"
      ],
      [
        "Share2",
        "10 dias sem limite",
        "Exige publicação pública verificada.",
        "prova"
      ]
    ],
    [
      "Conhecer os planos",
      "precos"
    ],
    [
      "Voltar ao início",
      "inicio"
    ]
  ],
  "prova": [
    "Compartilhamento",
    "Como liberar 10 dias",
    "O bônus é opcional. A rede de publicação ainda precisa de aprovação.",
    [
      [
        "Share2",
        "Publicar por escolha",
        "O código único dura 30 minutos.",
        "privacidade"
      ],
      [
        "Globe",
        "Confirmar online",
        "Apenas abrir o diálogo não comprova.",
        "ajuda"
      ],
      [
        "LockKeyhole",
        "Sem dados financeiros",
        "Sem monitorar o post depois da validação.",
        "privacidade"
      ]
    ],
    [
      "Voltar à franquia",
      "limite"
    ]
  ],
  "precos": [
    "Planos · demonstração",
    "Escolha seu ritmo",
    "A mesma precisão para todo mundo. No gratuito, espere a cota renovar ou comprove uma publicação para liberar 10 dias. Assinantes calculam sem limite e sem publicar.",
    [
      [
        "Heart",
        "Gratuito · R$ 0",
        "3 por hora e 7 por dia. Bônus opcional.",
        "prova"
      ],
      [
        "CalendarDays",
        "Anual · R$ 61,48",
        "Base USD 12 por ano · sem limite.",
        "cotacao"
      ],
      [
        "Clock",
        "Mensal · R$ 15,37",
        "Base USD 3 por mês · sem limite.",
        "cotacao"
      ]
    ],
    [
      "Como o preço varia",
      "cotacao"
    ],
    [
      "Ver custos de manutenção",
      "custos"
    ]
  ],
  "cotacao": [
    "Referência de preço",
    "Por que o valor muda?",
    "Usamos como referência a PTAX de venda do fechamento do último dia útil anterior.",
    [
      [
        "Globe",
        "Exemplo sem data real",
        "1 USD = R$ 5,1234 · taxa fictícia.",
        "precos"
      ],
      [
        "WifiOff",
        "Conversão indisponível",
        "Os preços em reais aguardam a cotação.",
        "semcotacao"
      ],
      [
        "LockKeyhole",
        "Confirmação online",
        "O direito pago depende de consulta válida.",
        "offline"
      ]
    ],
    [
      "Voltar aos planos",
      "precos"
    ]
  ],
  "semcotacao": [
    "Planos",
    "Conversão indisponível",
    "Não há cotação válida para a data necessária. Tente consultar mais tarde.",
    [
      [
        "Heart",
        "Gratuito",
        "A franquia exige uma sessão válida.",
        "escolha"
      ],
      [
        "Globe",
        "Planos anual e mensal",
        "Aguardando a referência do Banco Central.",
        "cotacao"
      ]
    ],
    [
      "Tentar novamente",
      "precos"
    ]
  ],
  "custos": [
    "Transparência",
    "Custos de manutenção",
    "Os gastos atuais ainda não foram comprovados. Não há total atualizado.",
    [
      [
        "ReceiptText",
        "Servidor · estimativa de 2020",
        "R$ 74,99 por mês.",
        "historico"
      ],
      [
        "Globe",
        "livra.me · estimativa de 2020",
        "R$ 79,99 por ano.",
        "historico"
      ],
      [
        "Info",
        "Como conferir",
        "Fontes, hipóteses e limitações.",
        "historico"
      ]
    ],
    [
      "Sobre o Livra.me",
      "sobre"
    ]
  ],
  "historico": [
    "Memória de custos",
    "Como ler a estimativa",
    "O quadro de 2020 é histórico. Não representa a infraestrutura ou o gasto de hoje.",
    [
      [
        "FileText",
        "Fontes do legado",
        "doe.php e index.php · 2020.",
        "custos"
      ],
      [
        "Layers",
        "Hipóteses antigas",
        "20% de margem e 10% para terceiros.",
        "custos"
      ],
      [
        "ReceiptText",
        "Atualização",
        "Exige comprovantes, período e moeda.",
        "custos"
      ]
    ],
    [
      "Retornar aos custos",
      "custos"
    ]
  ],
  "sobre": [
    "Sobre",
    "Livra.me",
    "Um simulador para planejar projetos e renda futura. Projeções não garantem retorno.",
    [
      [
        "User",
        "Jean Carlo de Elias Moreira",
        "Autor principal · jeancarloem.com",
        "https://www.jeancarloem.com"
      ],
      [
        "Globe",
        "livra-me/core",
        "Repositório privado no GitHub.",
        "https://github.com/livra-me/core"
      ],
      [
        "Layers",
        "Créditos e licenças",
        "Marca, foto, fontes e bibliotecas.",
        "creditos"
      ]
    ],
    [
      "Custos de manutenção",
      "custos"
    ]
  ],
  "creditos": [
    "Atribuições",
    "Créditos e licenças",
    "A identidade visual e a fotografia da abertura vêm do acervo do Livra.me.",
    [
      [
        "Layers",
        "Lucide e Roboto",
        "Ícones Lucide · fonte Roboto.",
        "sobre"
      ],
      [
        "ShieldCheck",
        "CookieConsent",
        "Biblioteca de Orest Bida · MIT.",
        "privacidade"
      ],
      [
        "FileText",
        "Conteúdo histórico",
        "CC BY-SA 4.0 onde aplicável.",
        "avisos"
      ]
    ],
    [
      "Sobre o Livra.me",
      "sobre"
    ]
  ],
  "menu": [
    "Menu",
    "Explore o Livra.me",
    "Encontre informações e personalize a experiência.",
    [
      [
        "User",
        "Minha conta",
        "Entrada e privacidade.",
        "conta"
      ],
      [
        "BadgeDollarSign",
        "Planos e preços",
        "Gratuito, anual e mensal.",
        "precos"
      ],
      [
        "BookOpen",
        "Sobre e custos",
        "Autoria e transparência.",
        "sobre"
      ],
      [
        "Settings",
        "Configurações",
        "Aparência e preferências.",
        "ajustes"
      ]
    ],
    [
      "Ajuda e termos",
      "ajuda"
    ],
    [
      "Por que usar o Livra.me?",
      "porque"
    ]
  ],
  "ajustes": [
    "Configurações",
    "Do seu jeito",
    "O tema inicial é claro. Ao trocar, você escolhe a aparência das próximas visitas neste navegador.",
    [
      [
        "Moon",
        "Aparência",
        "Alternar e lembrar o novo tema.",
        "tema"
      ],
      [
        "Eye",
        "Preferências do tema",
        "Manter ou apagar a preferência.",
        "preferencias"
      ],
      [
        "ShieldCheck",
        "Privacidade",
        "Entenda as finalidades.",
        "privacidade"
      ]
    ],
    [
      "Ir ao início",
      "inicio"
    ]
  ],
  "preferencias": [
    "Privacidade",
    "Lembrar o tema?",
    "A escolha vale para este navegador. Você pode apagar o tema salvo sem perder o acesso.",
    [
      [
        "LockKeyhole",
        "Necessário",
        "Registrar sua decisão nesta sessão.",
        "privacidade"
      ],
      [
        "Moon",
        "Opcional",
        "Guardar o tema para as próximas visitas.",
        "privacidade"
      ]
    ],
    [
      "Permitir tema",
      "ajustes"
    ],
    [
      "Só o necessário",
      "ajustes"
    ]
  ],
  "privacidade": [
    "Privacidade",
    "Você tem o controle",
    "A abertura só consulta o tema salvo. O exemplo mantém seus valores na memória desta página.",
    [
      [
        "ShieldCheck",
        "Preferências",
        "Revisar ou retirar a autorização.",
        "preferencias"
      ],
      [
        "User",
        "Conta e perfil",
        "Ver ações disponíveis sobre a conta.",
        "conta"
      ],
      [
        "FileText",
        "Avisos e termos",
        "Entender limites da projeção.",
        "avisos"
      ]
    ],
    [
      "Voltar ao menu",
      "menu"
    ]
  ],
  "conta": [
    "Minha conta",
    "Acesso e dados",
    "Estas opções são ilustrativas. Nenhuma conta é criada ou modificada.",
    [
      [
        "User",
        "Entrar ou sair",
        "Encerrar sessão preserva a conta.",
        "login"
      ],
      [
        "Smartphone",
        "Limpar dados locais",
        "Apenas neste dispositivo.",
        "privacidade"
      ],
      [
        "LockKeyhole",
        "Desvincular ou excluir",
        "Exige nova confirmação de identidade.",
        "exclusao"
      ]
    ],
    [
      "Privacidade",
      "privacidade"
    ]
  ],
  "exclusao": [
    "Conta",
    "Antes de excluir",
    "Apagar a conta não cancela uma assinatura contratada fora do Livra.me.",
    [
      [
        "LockKeyhole",
        "Confirmar identidade",
        "É necessário entrar novamente.",
        "login"
      ],
      [
        "Info",
        "Direitos e retenção",
        "A gestão externa possui canal próprio.",
        "privacidade"
      ]
    ],
    [
      "Voltar sem excluir",
      "conta"
    ]
  ],
  "ajuda": [
    "Central de ajuda",
    "Como funciona?",
    "Escolha uma pergunta. Confira os dados do exemplo, simule o acesso e veja a resposta. Use o botão de ajuda para explorar qualquer controle.",
    [
      [
        "PiggyBank",
        "Depósito mensal",
        "Valor guardado no fim de cada mês.",
        "escolha"
      ],
      [
        "CalendarDays",
        "Reajuste anual",
        "O extra anual começa no mês 13. A inflação entra todo mês.",
        "escolha"
      ],
      [
        "FileText",
        "Avisos e termos",
        "Projeções, créditos e doação.",
        "avisos"
      ]
    ],
    [
      "Ver o mapa",
      "mapa"
    ]
  ],
  "avisos": [
    "Informações",
    "Avisos e termos",
    "Os números são exemplos educativos. Não representam garantia ou recomendação de investimento.",
    [
      [
        "FileText",
        "Licenças",
        "Ver créditos e atribuições.",
        "creditos"
      ],
      [
        "Heart",
        "Doação voluntária",
        "Informativa, sem transferências no app.",
        "custos"
      ],
      [
        "ShieldCheck",
        "Privacidade",
        "Escolhas e direitos.",
        "privacidade"
      ]
    ],
    [
      "Voltar ao menu",
      "menu"
    ]
  ],
  "offline": [
    "Sem conexão",
    "Você está sem internet",
    "O primeiro login exige rede. Uma sessão restaurada pode usar a franquia local válida.",
    [
      [
        "WifiOff",
        "Benefícios online",
        "Sem nova prova social ou paga offline.",
        "prova"
      ],
      [
        "LockKeyhole",
        "Direito não confirmado",
        "Falha de rede não significa vencimento.",
        "precos"
      ]
    ],
    [
      "Voltar ao acesso",
      "login"
    ],
    [
      "Ver o mapa",
      "mapa"
    ]
  ],
  "boot": [
    "Abertura",
    "Preparando o Livra.me",
    "Abrindo a estrutura inicial.",
    [],
    [
      "Ver estrutura",
      "skeleton"
    ]
  ],
  "skeleton": [
    "Carregamento",
    "Preparando os caminhos",
    "A navegação continua disponível.",
    [],
    [
      "Ver conteúdo",
      "inicio"
    ]
  ],
  "porque": [
    "Por que usar o Livra.me?",
    "Você se aposenta. A inflação não.",
    "Se R$ 3 mil pagam suas contas hoje, quanto vai precisar sacar aos 60, 80 ou 105 anos? Compare o que acontece quando a renda fica parada e os preços continuam subindo.",
    [],
    [
      "Explorar este cenário",
      "cenario"
    ],
    [
      "Escolher outro objetivo",
      "mapa"
    ]
  ]
};
const ICONES = {
  "BriefcaseBusiness": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M12 12h.01\"></path><path d=\"M16 6V4a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2\"></path><path d=\"M22 13a18.15 18.15 0 0 1-20 0\"></path><rect width=\"20\" height=\"14\" x=\"2\" y=\"6\" rx=\"2\"></rect></svg>",
  "Plane": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z\"></path></svg>",
  "TreePalm": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M13 8c0-2.76-2.46-5-5.5-5S2 5.24 2 8h2l1-1 1 1h4\"></path><path d=\"M13 7.14A5.82 5.82 0 0 1 16.5 6c3.04 0 5.5 2.24 5.5 5h-3l-1-1-1 1h-3\"></path><path d=\"M5.89 9.71c-2.15 2.15-2.3 5.47-.35 7.43l4.24-4.25.7-.7.71-.71 2.12-2.12c-1.95-1.96-5.27-1.8-7.42.35\"></path><path d=\"M11 15.5c.5 2.5-.17 4.5-1 6.5h4c2-5.5-.5-12-1-14\"></path></svg>",
  "Wallet": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1\"></path><path d=\"M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4\"></path></svg>",
  "Target": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><circle cx=\"12\" cy=\"12\" r=\"10\"></circle><circle cx=\"12\" cy=\"12\" r=\"6\"></circle><circle cx=\"12\" cy=\"12\" r=\"2\"></circle></svg>",
  "CalendarDays": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M8 2v4\"></path><path d=\"M16 2v4\"></path><rect width=\"18\" height=\"18\" x=\"3\" y=\"4\" rx=\"2\"></rect><path d=\"M3 10h18\"></path><path d=\"M8 14h.01\"></path><path d=\"M12 14h.01\"></path><path d=\"M16 14h.01\"></path><path d=\"M8 18h.01\"></path><path d=\"M12 18h.01\"></path><path d=\"M16 18h.01\"></path></svg>",
  "PiggyBank": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M19 5c-1.5 0-2.8 1.4-3 2-3.5-1.5-11-.3-11 5 0 1.8 0 3 2 4.5V20h4v-2h3v2h4v-4c1-.5 1.7-1 2-2h2v-4h-2c0-1-.5-1.5-1-2V5z\"></path><path d=\"M2 9v1c0 1.1.9 2 2 2h1\"></path><path d=\"M16 11h.01\"></path></svg>",
  "Clock": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><circle cx=\"12\" cy=\"12\" r=\"10\"></circle><polyline points=\"12 6 12 12 16 14\"></polyline></svg>",
  "ChartNoAxesCombined": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M12 16v5\"></path><path d=\"M16 14v7\"></path><path d=\"M20 10v11\"></path><path d=\"m22 3-8.646 8.646a.5.5 0 0 1-.708 0L9.354 8.354a.5.5 0 0 0-.707 0L2 15\"></path><path d=\"M4 18v3\"></path><path d=\"M8 14v7\"></path></svg>",
  "Layers": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83z\"></path><path d=\"M2 12a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 12\"></path><path d=\"M2 17a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 17\"></path></svg>",
  "User": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2\"></path><circle cx=\"12\" cy=\"7\" r=\"4\"></circle></svg>",
  "ShieldCheck": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z\"></path><path d=\"m9 12 2 2 4-4\"></path></svg>",
  "Heart": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z\"></path></svg>",
  "SlidersHorizontal": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><line x1=\"21\" x2=\"14\" y1=\"4\" y2=\"4\"></line><line x1=\"10\" x2=\"3\" y1=\"4\" y2=\"4\"></line><line x1=\"21\" x2=\"12\" y1=\"12\" y2=\"12\"></line><line x1=\"8\" x2=\"3\" y1=\"12\" y2=\"12\"></line><line x1=\"21\" x2=\"16\" y1=\"20\" y2=\"20\"></line><line x1=\"12\" x2=\"3\" y1=\"20\" y2=\"20\"></line><line x1=\"14\" x2=\"14\" y1=\"2\" y2=\"6\"></line><line x1=\"8\" x2=\"8\" y1=\"10\" y2=\"14\"></line><line x1=\"16\" x2=\"16\" y1=\"18\" y2=\"22\"></line></svg>",
  "Eye": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0\"></path><circle cx=\"12\" cy=\"12\" r=\"3\"></circle></svg>",
  "ReceiptText": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1Z\"></path><path d=\"M14 8H8\"></path><path d=\"M16 12H8\"></path><path d=\"M13 16H8\"></path></svg>",
  "CircleCheck": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><circle cx=\"12\" cy=\"12\" r=\"10\"></circle><path d=\"m9 12 2 2 4-4\"></path></svg>",
  "Info": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><circle cx=\"12\" cy=\"12\" r=\"10\"></circle><path d=\"M12 16v-4\"></path><path d=\"M12 8h.01\"></path></svg>",
  "Share2": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><circle cx=\"18\" cy=\"5\" r=\"3\"></circle><circle cx=\"6\" cy=\"12\" r=\"3\"></circle><circle cx=\"18\" cy=\"19\" r=\"3\"></circle><line x1=\"8.59\" x2=\"15.42\" y1=\"13.51\" y2=\"17.49\"></line><line x1=\"15.41\" x2=\"8.59\" y1=\"6.51\" y2=\"10.49\"></line></svg>",
  "Globe": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><circle cx=\"12\" cy=\"12\" r=\"10\"></circle><path d=\"M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20\"></path><path d=\"M2 12h20\"></path></svg>",
  "LockKeyhole": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><circle cx=\"12\" cy=\"16\" r=\"1\"></circle><rect x=\"3\" y=\"10\" width=\"18\" height=\"12\" rx=\"2\"></rect><path d=\"M7 10V7a5 5 0 0 1 10 0v3\"></path></svg>",
  "WifiOff": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M12 20h.01\"></path><path d=\"M8.5 16.429a5 5 0 0 1 7 0\"></path><path d=\"M5 12.859a10 10 0 0 1 5.17-2.69\"></path><path d=\"M19 12.859a10 10 0 0 0-2.007-1.523\"></path><path d=\"M2 8.82a15 15 0 0 1 4.177-2.643\"></path><path d=\"M22 8.82a15 15 0 0 0-11.288-3.764\"></path><path d=\"m2 2 20 20\"></path></svg>",
  "FileText": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z\"></path><path d=\"M14 2v4a2 2 0 0 0 2 2h4\"></path><path d=\"M10 9H8\"></path><path d=\"M16 13H8\"></path><path d=\"M16 17H8\"></path></svg>",
  "BadgeDollarSign": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M3.85 8.62a4 4 0 0 1 4.78-4.77 4 4 0 0 1 6.74 0 4 4 0 0 1 4.78 4.78 4 4 0 0 1 0 6.74 4 4 0 0 1-4.77 4.78 4 4 0 0 1-6.75 0 4 4 0 0 1-4.78-4.77 4 4 0 0 1 0-6.76Z\"></path><path d=\"M16 8h-6a2 2 0 1 0 0 4h4a2 2 0 1 1 0 4H8\"></path><path d=\"M12 18V6\"></path></svg>",
  "BookOpen": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M12 7v14\"></path><path d=\"M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z\"></path></svg>",
  "Settings": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z\"></path><circle cx=\"12\" cy=\"12\" r=\"3\"></circle></svg>",
  "Moon": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z\"></path></svg>",
  "Smartphone": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect width=\"14\" height=\"20\" x=\"5\" y=\"2\" rx=\"2\" ry=\"2\"></rect><path d=\"M12 18h.01\"></path></svg>",
  "House": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8\"></path><path d=\"M3 10a2 2 0 0 1 .709-1.528l7-5.999a2 2 0 0 1 2.582 0l7 5.999A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z\"></path></svg>",
  "Route": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><circle cx=\"6\" cy=\"19\" r=\"3\"></circle><path d=\"M9 19h8.5a3.5 3.5 0 0 0 0-7h-11a3.5 3.5 0 0 1 0-7H15\"></path><circle cx=\"18\" cy=\"5\" r=\"3\"></circle></svg>",
  "Calculator": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect width=\"16\" height=\"20\" x=\"4\" y=\"2\" rx=\"2\"></rect><line x1=\"8\" x2=\"16\" y1=\"6\" y2=\"6\"></line><line x1=\"16\" x2=\"16\" y1=\"14\" y2=\"18\"></line><path d=\"M16 10h.01\"></path><path d=\"M12 10h.01\"></path><path d=\"M8 10h.01\"></path><path d=\"M12 14h.01\"></path><path d=\"M8 14h.01\"></path><path d=\"M12 18h.01\"></path><path d=\"M8 18h.01\"></path></svg>",
  "Menu": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><line x1=\"4\" x2=\"20\" y1=\"12\" y2=\"12\"></line><line x1=\"4\" x2=\"20\" y1=\"6\" y2=\"6\"></line><line x1=\"4\" x2=\"20\" y1=\"18\" y2=\"18\"></line></svg>",
  "ArrowLeft": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"m12 19-7-7 7-7\"></path><path d=\"M19 12H5\"></path></svg>",
  "ArrowRight": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M5 12h14\"></path><path d=\"m12 5 7 7-7 7\"></path></svg>",
  "ChevronRight": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"m9 18 6-6-6-6\"></path></svg>",
  "CircleHelp": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><circle cx=\"12\" cy=\"12\" r=\"10\"></circle><path d=\"M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3\"></path><path d=\"M12 17h.01\"></path></svg>",
  "Sun": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><circle cx=\"12\" cy=\"12\" r=\"4\"></circle><path d=\"M12 2v2\"></path><path d=\"M12 20v2\"></path><path d=\"m4.93 4.93 1.41 1.41\"></path><path d=\"m17.66 17.66 1.41 1.41\"></path><path d=\"M2 12h2\"></path><path d=\"M20 12h2\"></path><path d=\"m6.34 17.66-1.41 1.41\"></path><path d=\"m19.07 4.93-1.41 1.41\"></path></svg>",
  "Check": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M20 6 9 17l-5-5\"></path></svg>",
  "logo": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"304\" height=\"108\" viewBox=\"0 0 3040 1080\"><path\n   d=\"m509.95 492.1c275.97 198.31 278.01-0.34 283.3 110.48 3.96 82.99-19.19 167.87-71.7 240.39-97.15 134.16-251.49 164.62-393.66 108.74-37.31-14.66-69.83-39.23-104.94-64.73-37.8-27.45-74.74-54.34-101.34-88.03-92.28-116.89-107.01-268.8-11.82-400.27 48.73-67.29 115.41-113.82 188.69-137.77 111.14-36.32-66.94 31.13 211.47 231.19z\"\n   fill=\"none\"\n   stroke=\"currentColor\"\n   stroke-miterlimit=\"10\"\n   stroke-width=\"80\"\n   id=\"path4\" />\n<path\n   d=\"m87.68 748.89s0.99-68.89 67.4-71.01c36.8-1.18 45.78 49.69 90.66 43.47s21.63-66.95 76.03-76.23c54.41-9.28 48.81 50.61 111.82 41.3 63.01-9.32 55.61-61.25 116.52-74.52s71.19 49.02 129.1 43.45 31.9-50.48 84.91-59.52\"\n   fill=\"none\"\n   stroke=\"currentColor\"\n   stroke-miterlimit=\"10\"\n   stroke-width=\"80\"\n   id=\"path6\" />\n<path\n   d=\"m705.67 580.24c120.5-195.32 371.93-89.69 315.25 46.78-77.21 184.46-41.83-206.04-262.63-50.83-2.44-1.69-72.54 36.34-52.62 4.05z\"\n   fill=\"currentColor\"\n   fill-rule=\"evenodd\"\n   id=\"path8\" />\n<path\n   d=\"m819.26 81.34c-9.27-0.08-17.93 1.61-25.29 5.98-1.46 1.84-1.38 2.38 0.31 5.9 4.83 10.65 28.14 26.19 23.37 37.78-91.27 137.03-269.15 74.57-260.33 102.31 211.52 22.45 181.1 250.98 217.88 180.48 22.84-83.23-2.38-194.04 82.54-179.25 62 7.89 149.06 70.81 197.8 13.33 80.08-119.86-74.72-138.63-146.45-131.43-15.26-10.88-56.57-34.71-89.83-35.1z\"\n   fill=\"currentColor\"\n   fill-rule=\"evenodd\"\n   id=\"path10\" /><g\n   fill=\"currentColor\"\n   id=\"g50\">\n<g\n   transform=\"matrix(1.085,0,0,1.085,-101.78,-174.57)\"\n   id=\"g28\">\n\t<path\n   d=\"M 1163.4,867.52 V 523.7 h 67.9 v 285.55 h 105.94 v 58.27 z\"\n   id=\"path12\"\n   inkscape:connector-curvature=\"0\" />\n\t<path\n   d=\"m 1410,501.07 c 23.76,0 35.63,11.88 35.63,35.63 0,11.88 -3.21,20.71 -9.63,26.48 -6.1,5.78 -14.77,8.67 -26,8.67 -10.91,0 -19.58,-2.89 -26,-8.67 -6.42,-5.78 -9.63,-14.61 -9.63,-26.48 0,-12.52 3.05,-21.51 9.15,-26.97 6.42,-5.77 15.24,-8.66 26.48,-8.66 z m 32.74,103.05 v 263.4 h -65.49 v -263.4 z\"\n   id=\"path14\"\n   inkscape:connector-curvature=\"0\" />\n\t<path\n   d=\"m 1553.9,867.52 -79.93,-263.4 h 67.9 l 36.11,142.54 c 2.57,9.31 4.49,18.62 5.78,27.93 1.61,9.31 2.89,18.62 3.85,27.93 h 1.93 c 0.32,-7.38 1.12,-15.57 2.41,-24.56 1.61,-8.99 3.69,-18.62 6.26,-28.89 l 37.56,-144.94 h 67.9 l -79.93,263.4 z\"\n   id=\"path16\"\n   inkscape:connector-curvature=\"0\" />\n\t<path\n   d=\"m 1859.9,599.3 c 7.06,0 14.45,0.96 22.15,2.89 l -5.3,67.41 c -5.78,-2.25 -13.16,-3.37 -22.15,-3.37 -16.05,0 -29.05,5.78 -39,17.34 -9.63,11.56 -14.45,28.09 -14.45,49.6 v 134.35 h -65.49 v -263.4 h 50.08 l 9.63,43.82 h 2.89 c 6.1,-12.84 14.29,-24.08 24.56,-33.71 10.6,-9.95 22.96,-14.93 37.08,-14.93 z\"\n   id=\"path18\"\n   inkscape:connector-curvature=\"0\" />\n\t<path\n   d=\"m 2007.8,599.3 c 28.57,0 50.24,7.86 65.01,23.59 15.09,15.41 22.63,38.68 22.63,69.82 v 174.8 h -47.19 l -11.07,-35.15 h -1.44 c -9.31,13.8 -19.26,23.92 -29.85,30.34 -10.27,6.42 -24.24,9.63 -41.89,9.63 -22.15,0 -38.84,-7.87 -50.08,-23.6 -11.24,-16.05 -16.85,-35.79 -16.85,-59.23 0,-27.61 8.19,-48.31 24.56,-62.12 16.69,-13.8 40.77,-21.35 72.23,-22.63 l 36.6,-1.44 v -10.59 c 0,-27.93 -10.92,-41.89 -32.74,-41.89 -8.99,0 -18.46,1.61 -28.41,4.82 -9.95,2.89 -20.39,7.38 -31.3,13.48 l -19.26,-47.19 c 25.65,-15.09 55.34,-22.64 89.05,-22.64 z m 22.63,145.91 -21.19,0.96 c -16.05,0.64 -27.77,4.49 -35.15,11.56 -7.38,7.06 -11.07,17.01 -11.07,29.85 0,11.88 2.41,20.55 7.22,26 4.82,5.14 11.4,7.7 19.74,7.7 11.56,0 21.19,-4.65 28.89,-13.97 7.7,-9.31 11.56,-22.15 11.56,-38.52 z\"\n   id=\"path20\"\n   inkscape:connector-curvature=\"0\" />\n\t<path\n   d=\"m 2150.3,833.33 c 0,-13.16 3.37,-22.95 10.11,-29.37 7.06,-6.74 16.53,-10.11 28.41,-10.11 11.56,0 20.71,3.21 27.45,9.63 7.06,6.42 10.59,16.37 10.59,29.85 0,13.16 -3.53,23.11 -10.59,29.86 -7.06,6.74 -16.21,10.11 -27.45,10.11 -11.56,0 -20.87,-3.37 -27.93,-10.11 -7.06,-6.75 -10.59,-16.7 -10.59,-29.86 z\"\n   id=\"path22\"\n   inkscape:connector-curvature=\"0\" />\n\t<path\n   d=\"m 2542.6,599.3 c 24.4,0 42.7,7.86 54.9,23.59 12.52,15.41 18.78,39.33 18.78,71.75 v 172.87 h -65.01 V 712.94 c 0,-38.2 -10.11,-57.3 -30.34,-57.3 -14.45,0 -24.56,6.58 -30.34,19.74 -5.78,13.16 -8.67,32.91 -8.67,59.23 v 132.9 h -65.49 V 712.45 c 0,-37.88 -9.79,-56.82 -29.37,-56.82 -15.41,0 -26,7.38 -31.78,22.15 -5.46,14.77 -8.19,36.28 -8.19,64.53 v 125.2 h -65.01 v -263.4 h 51.04 l 7.7,33.71 h 3.85 c 5.78,-12.84 14.45,-22.47 26,-28.89 11.56,-6.42 24.72,-9.63 39.49,-9.63 16.37,0 29.69,3.53 39.97,10.59 10.27,6.74 17.98,15.89 23.11,27.45 h 4.82 c 12.85,-25.36 34.36,-38.04 64.54,-38.04 z\"\n   id=\"path24\"\n   inkscape:connector-curvature=\"0\" />\n\t<path\n   d=\"m 2768.6,599.78 c 31.46,0 55.86,10.59 73.19,31.78 17.66,21.19 26.49,50.24 26.49,87.16 v 35.15 H 2729.6 c 0.64,44.3 18.78,66.45 54.41,66.45 12.84,0 24.88,-1.44 36.11,-4.33 11.24,-2.89 22.95,-7.87 35.15,-14.93 v 52.97 c -11.24,6.42 -23.11,11.08 -35.63,13.97 -12.52,2.89 -26.81,4.33 -42.86,4.33 -37.24,0 -65.33,-11.72 -84.27,-35.15 -18.62,-23.43 -27.93,-56.66 -27.93,-99.68 0,-44.94 8.99,-79.13 26.97,-102.57 18.31,-23.44 43.99,-35.15 77.05,-35.15 z m 0.96,49.6 c -11.24,0 -20.55,4.65 -27.93,13.97 -7.06,8.99 -10.92,23.76 -11.56,44.3 h 77.05 c 0,-17.66 -3.21,-31.78 -9.63,-42.38 -6.42,-10.59 -15.73,-15.89 -27.93,-15.89 z\"\n   id=\"path26\"\n   inkscape:connector-curvature=\"0\" />\n</g>\n\n</g></svg>"
};
