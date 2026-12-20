<!-- Livra.me | Origem local FT-001 e FT-002 | RCF.md | Sem licença global declarada na raiz -->
# Livra.me

<img src="legado/www/assets/img/logo_nome.svg" width="220" alt="Livra.me">

Simulador de depósitos, metas de patrimônio e retiradas para quem quer planejar a independência financeira. A calculadora histórica oferece perguntas guiadas, modo livre e comparação de projeções. A [auditoria](docs/auditoria.md) explica as limitações encontradas.

## Cliente web em desenvolvimento

O [inventário e relatório da FT-005](docs/campanha.md) distingue o cliente, o estudo de interface e os experimentos de motores. Para abrir a web com Node.js 22.21 e npm 10, execute na raiz

```sh
npm ci --ignore-scripts
npm run dev:web
```

Use o endereço local exibido pelo Vite. O formulário permite editar antes de entrar. A resolução depende da configuração pública de um app Firebase com Google autorizado em [config/produto.json](config/produto.json). Nenhuma credencial privada pertence a esse arquivo. Sem configuração, a resolução permanece indisponível. O build estático sai em `dist/web` com `npm run build`. Mantenha a distribuição em ambiente de teste.

## Primeira simulação local no legado

Na raiz, com Node.js (ensaio em 22.21.0), o exemplo usa apenas o núcleo histórico. Com R$ 100 iniciais, 1% ao mês e depósitos de R$ 10 sem reajuste, os saldos em dois meses são R$ 100, R$ 111 e R$ 122,11.

```sh
node -e "console.log(require('./legado/backend/calc.js').FV(100,0.01,0,10,2).xm)"
```

A aplicação histórica completa depende de PHP, Node, MySQL e integrações. Não há instalação integral validada. O comando start legado aponta para um arquivo ausente. Esta versão privada começa com um retrato saneado. O marcador `__REMOVIDO__` substitui dados de acesso e não serve para autenticação. Os históricos integrais e as cópias de recuperação permanecem apenas no ambiente de origem. Não publicar nem mesclar esses históricos. Consulte a [nota de saneamento](docs/verificacoes.md).

## Documentação

- [RCF](RCF.md) define os contratos e as evoluções previstas para web e dispositivos móveis.
- [Algoritmos](docs/algoritmos.md) compara custo e precisão em ensaios isolados.
- [Verificações](docs/verificacoes.md) registra reprodução, limites e preservação dos originais.
- [AGENTS](AGENTS.md) rege o trabalho no repositório. O [resumo operacional](handoff.md) aponta as frentes atuais.

## Autoria, repositório e licença

O [manifesto histórico do backend](legado/backend/package.json) informa autoria de luiztools, referência ao repositório histórico e UNLICENSED. O [cabeçalho SCSS](legado/www/assets/scss/_variaveis.scss) credita Jean Carlo de Elias Moreira. A [página de licença](legado/www/paginas/licenca.php) diferencia informações, código e recursos de terceiros. A raiz unificada não tem licença geral confirmada.
