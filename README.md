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

Use o endereço local exibido pelo Vite. A versão pública permite calcular sem login, assinatura, postagem ou limite. Os planos ficam na aba até fechar ou recarregar. Exporte as premissas para usá-las depois.

### Controles de acesso

Edite [config/produto.json](config/produto.json) na seção `acesso` de versão 1. Os três controles são independentes e estão desligados na publicação inicial.

| Controle | Efeito quando ligado |
| --- | --- |
| `loginObrigatorio` | Exige sessão Google para a modalidade básica, com 3 cálculos por hora e 7 em 24 horas. |
| `verificarAssinatura` | Permite verificar uma assinatura paga para a conta identificada. |
| `verificarCompartilhamento` | Permite verificar um bônus de 10 dias com recibo válido vinculado à conta. |

`gratuito` controla a existência da modalidade básica. Se desligado, só direitos confirmados permitem calcular. `compartilhar` controla a divulgação voluntária, sem prêmio. Os verificadores dependem do gestor habilitado, identidade e validação online. Nenhuma rede está autorizada a emitir bônus. Nunca inclua segredos na configuração.

A política é incorporada ao cliente. Para mudá-la, teste, reconstrua e publique a nova versão. Abas antigas precisam ser recarregadas. Antes de exigir conta, homologue Firebase e os serviços aplicáveis. Uma falha de configuração não abre o acesso. Consulte [D3.15–17](_RCF/acesso.md).

`npm run build` gera a saída estática em `dist/web`. `npm run publish` prepara e confere o pacote local `dist/livra.me.zip` no perfil público. Com a dev limpa e autorização de publicação, `npm run publish -- --enviar` repete as verificações e envia a árvore estática com o gerador compilado e o workflow de indicadores para [livra-me/livra-me.github.io](https://github.com/livra-me/livra-me.github.io) usando a CLI gh autenticada. O hook preserva a revisão anterior, dispensa novo commit para conteúdo idêntico e aguarda o domínio. Para repetir só a verificação, use `node tests/publico.mjs --online` depois de servir a mesma distribuição em https://livra.me/. O teste confere o módulo ativo e o resultado de uma simulação sem credenciais.

## Rentabilidade e indicadores

O convite “Seu produto aqui” aparece na primeira linha do painel. Tab leva ao convite. As setas percorrem produtos cadastrados, referências e taxa customizada. Enter confirma a opção e Esc fecha sem alterar o plano. Veja a [avaliação dos componentes e testes de formulário](docs/componentes.md) e o [estado da migração dos indicadores](docs/transferencia-indices.md).

Em [config/rentabilidade.json](config/rentabilidade.json), `padrao` define a opção inicial sem produtos. Entre os produtos, use `"padrao": true` em um único item. Se nenhum estiver marcado, o primeiro produto será selecionado. O campo `logo` é opcional. Veja [cadastro, ícones, metodologias, medições, atualização semanal e recuperação](docs/indicadores.md).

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
