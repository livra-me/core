<!-- Livra.me | Origem local FT-001 e FT-002 | RCF.md | Sem licença global declarada na raiz -->
# Registro de verificações

## Versão privada para o GitHub

A [autorização de envio](../.ia.rules/state/requests/FT-003/adendo-03.md) da FT-003 abrange somente a árvore saneada de dev no repositório privado livra-me/core. Os hashes e a conferência de identidade da FT-002 abaixo descrevem os originais anteriores ao saneamento, disponíveis apenas no ambiente local. Não são ancestrais deste envio. A decisão D4 continua aplicável aos originais e à distribuição. Os dados de autenticação não foram testados nem revogados.

Na preparação foram retirados 11 valores distintos de acesso e identificação, inclusive exemplos em comentários. Arquivos afetados em legado/backend são calculadora.server.js e calculadora.server.min.js. Em legado/www são index.php, lib/func.php, lib/share.linkedin.php e lib/share.twitter.php. A varredura literal dos valores conhecidos e de padrões de chaves privadas e tokens não atesta ausência de todo dado sensível. O legado permanece material de referência. Não configurar serviços a partir dos marcadores.

19/12/2026, horário de São Paulo. Windows x64, PowerShell, Node 22.21.0, Python 3.14.0. [FT-001](../.ia.rules/state/fronts/FT-001.ia) e [FT-002](../.ia.rules/state/fronts/FT-002.ia). [Auditoria](auditoria.md), [ensaios numéricos](algoritmos.md) e [RCF](../RCF.md).

## Escopo e correspondência

| Fonte | Resultado rastreável | Limite |
|---|---|---|
| [Pedido](../.ia.rules/state/requests/FT-001/request.md) §§1, 3, 4, 5 | Inventário, matriz abaixo, T1, rotas e mapa de sentenças | Sem execução completa da aplicação |
| §2a | U1–U5, A7, D5 | Revisão visual e protótipos futuros |
| §2b | A1–A9, Organização, D3–D5 | Sem build ou simulação de rede |
| §2c | C1–C6, N1–N8, T1–T3 | Nenhuma equivalência TS/WASM presumida |
| §2d | C2, C2a, C5, C5a, U2 | Falta homologação D1 |
| §2e | I1–I5, U5 | Sem testar API real ou seu calendário |
| [01](../.ia.rules/state/requests/FT-001/adendo-01.md), [02](../.ia.rules/state/requests/FT-001/adendo-02.md), [03](../.ia.rules/state/requests/FT-001/adendo-03.md) | Exceção sem Git superada pela autorização de unificação, FT-002 | Nenhuma publicação |
| [04](../.ia.rules/state/requests/FT-001/adendo-04.md) | N7–N8, T2–T3, alternativas e referências | Ensaios exploratórios em memória |
| [05](../.ia.rules/state/requests/FT-001/adendo-05.md) | M1–M5, auditoria de plataformas | Android exigido, iPhone potencial, nenhum pacote produzido |

Fonte do chat em .ia.rules/state/requests/FT-001. Get-FileHash -Algorithm SHA256 dos arquivos, na ordem original, adendos 01 a 05, após registro por state-manager.main request. Primeiro hash também conferido no anexo Texto colado.txt.

```text
431d6279220edb45d2c1c58cda1aa5372e15a3b7f3ef5515d9858f43714473b2
66408f11456de44ae8cc8cef4a3dddbff90435d9f6a08b84e83fc991b633b682
4a3ba1dee4b771a9b6fa9dd65efaaa0f09a84c9711eeeb91b0823b730a6cfd7e
9a7811229d071cb9cdd4ac1b1366a4d3065ebe5ae46388acfbf4ffc347f7e3e9
02ea92c480e75a7086bf38c78f52824de067366314c8644db530707e025453ed
69158f4a3296b4143a2a42334e696a9a73097db404c84a8efcf2631149bde7ef
```

## Fechamento técnico

Resultado do leitor oficial RCF_OK, sete módulos, entries=45 e material=45. Verificação independente por Python em README.md, RCF.md, _RCF/*.md e docs/*.md. Fora de blocos de código, resolver destinos Markdown locais e src de imagem pelo arquivo de origem. Foram encontrados 45 vínculos locais válidos em 12 arquivos. Para cada entrada do mapa, ler rcf na linha line, remover marcador final, comparar SHA-256 do texto aparado em UTF-8 com sentenceSha256, conferir unicidade, FT e estado. Todas as 45 correspondem e estão pendentes. Os seis registros originais coincidem com git show HEAD:caminho. git diff --name-only 709e49a -- legado vazio.

O Localworker recebeu a revisão de descoberta em leitura apenas no job ef66f988-7cda-41bb-842f-b191d1331f76. Após mais de 12 minutos sem laudo terminal, a revisão auxiliar foi cancelada com confirmação. Não se atribui validação ao worker. Aplicação direta do índice → Dados → I2/I3 no limite de 30 × 24 × 60 × 60 × 1000 ms. Em 2591999999 ms o registro íntegro e competente sem vencimento anterior ainda serve, em 2592000000 ms já expirou e admite uma atualização por chave sob demanda. Este é teste de leitura da norma, sem execução de cache funcional.

O adendo 04 também originou o ensaio T5 de centavos e desigualdade em docs/algoritmos.md. O adendo 05 resultou em _RCF/movel.md. Nenhum teste local autoriza alegação de compatibilidade de loja, custo em 2G, correção integral do motor, conformidade visual ou segurança em produção.

## Fronteiras e preservação

Get-ChildItem -Force na raiz, consulta ao normative-index.json e leitura de AGENTS.md, authority, papel Final e rotas do [plano](../.ia.rules/state/contexts/FT-001/mestre.md). Recuperação integral por estado inicial ausente. Sem índice local de recusas, acervo vazio. INIT-REPO.md sem prompt específico. agent:git-status e registro de pedido inicialmente retornaram REPOSITORIO_GIT_AUSENTE. Após adendo 03, git init -b dev somente na raiz. As duas origens pertenciam a SYSTEM, com aviso de propriedade no Git. Consulta limitada por safe.directory por comando e caminho, sem mudar a configuração global. git --no-optional-locks status -sb --ignored mostrou master limpo em ambos, rev-list --count --all retornou 1 em cada e for-each-ref mostrou master e origin/master no mesmo commit por origem. Ausência de links de redirecionamento observada com Get-ChildItem -Attributes ReparsePoint.

O sandbox recusou hardlink de state-manager e gravação de .git/index.lock. Reexecução elevada dessas operações concluída. A versão instalada de repo-tools.ts, COMMANDS e runDegraded:1900–1932, não implementa mutação de add/commit. Git nativo executou a autorização local. 9cf80bb registrou o plano, 4fc15fe o contrato estrutural, 709e49a a integração, 065822a e 7a877c6 os adendos. Nenhum push. Os comandos oficiais usaram Node 22 disponível, abaixo da referência 24+ de resources/scripts.md. Êxito localizado não certifica suporte integral.

| Item de recuperação privado | Conferência |
|---|---|
| .originais/site.zip | 1721 entradas com metadados Git. SHA-256 a198bdc4ec08e7e8b966ee81e3c8687317314877efcf91e137d21ccada0ecd8e |
| .originais/backedn.zip | 96 entradas com metadados Git. SHA-256 e6c27f924f0134596b8b67d69d3a5c741665bf7b68d62c61919a1520602b1927 |
| .originais/site.bundle e backedn.bundle | git bundle create com --all nas origens. git bundle verify confirmou ambos completos. |
| refs/tags/origem/site | árvore 499fa8a24f03ad0068f44f6fd21b84c9d5efa828 igual a HEAD:legado/www. 712 arquivos, 114729527 bytes. |
| refs/tags/origem/backedn | árvore 15dca91b44725e8f139814cd23917dda38ce8eca igual a HEAD:legado/backend. 16 arquivos, 2137348 bytes. |

ZIP gerado com zipfile e cada arquivo comparado antes da movimentação. Cópias privadas ignoradas pelo Git e sem criptografia adicional. Para recuperar, conferir hashes e extrair o ZIP em destino isolado autorizado e vazio, sem sobrepor o repositório. Os bundles preservam a história, não substituem os diretórios vazios e configurações dos ZIPs. Os metadados anteriores também ficaram em .git/originais/site e .git/originais/backedn, fora da árvore de trabalho. Importação por git fetch dos bundles locais para as tags, Move-Item dos diretórios, git merge -s ours --no-commit --allow-unrelated-histories dos dois ancestrais seguido de git read-tree --prefix por árvore e comparação de git write-tree antes do commit. Nenhum gitlink, nenhum .git em legado, nenhuma origem remota configurada na raiz.

Reprodução só de leitura. git fsck --full e git merge-base --is-ancestor de cada tag contra HEAD retornaram 0. Conferir as árvores por git rev-parse HEAD:legado/www 'origem/site^{tree}' HEAD:legado/backend 'origem/backedn^{tree}'. Comparação executada em PowerShell após a integração, com 728 arquivos idênticos.

```powershell
@'
from pathlib import Path as P
from zipfile import ZipFile
for name,path in [('site','www'),('backedn','backend')]:
 d=P('legado')/path
 with ZipFile('.originais/'+name+'.zip') as z:
  original={p[len(name)+1:]:p for p in z.namelist() if not p.endswith('/') and not p.startswith(name+'/.git/')}
  assert set(original)=={p.relative_to(d).as_posix() for p in d.rglob('*') if p.is_file()}
  assert all((d/k).read_bytes()==z.read(v) for k,v in original.items())
  print(name,len(original),'identicos',sum(z.getinfo(v).file_size for v in original.values()))
'@ | python -
```

## T1 · Comportamento legado

Procedimento estático com rg --files, Get-ChildItem -Recurse -File, Get-Content e rg -n nos símbolos e intervalos da auditoria. Configuração sensível examinada sem transportar valores para o relatório. Inventário de produto inclui 35 PHP, 26 SCSS, dois CSS, dez JS, dois mapas, SQL, manifesto, imagens, vídeos e dois ODS. Estudo por contrato e código relevante, sem inspeção semântica de cada mídia, planilha ou derivado. Get-Command php sem resultado. Sem provisionar MySQL, SMTP, SDKs, PHP ou navegador. node --check em cada um dos dez JS legados retornou 0. O [exemplo mínimo](../README.md) foi executado e imprimiu [100,111,122.11].

Executar com node na raiz pela entrada padrão. Ensaio sem SQL, repetido antes e depois da movimentação, com caminhos ajustados mecanicamente.

```js
const m=require('./legado/backend/calc.js'), f=require('./legado/www/assets/js/fieldcheck.js')
console.log('pmt',m.pmt(1200,0,12),'vp',m._vp(100,0,12),'xn',m.check(10,.01,0,0,12,12,1,1,-1))
console.log('invalid',f.validateNums(k=>k==='pa'?'abc':1))
console.log('series',JSON.stringify(m.FV(100,.01,0,10,2)))
console.log('reajuste',m.FV(0,0,.1,100,13).xm.slice(-3))
for(const n of [0,1,2])try{m.FV(100,.01,0,10,n,n!==1);console.log(n,'ok')}catch(e){console.log(n,e.name,e.message)}
m.estimarFluxo(0,1000,12,.01,0,0,null,r=>console.log('meta',r.xm.at(-1),r.pm.at(-1)))
```

| Entrada | Observação | Impacto |
|---|---|---|
| pmt e _vp a juro zero | NaN em ambos | C3a, N7. Limites esperados 100 e 1200 |
| check com xn negativo | false, convenção de ausência de erros | C1. Valor inválido aceito |
| validateNums com pa textual | [] | C1. Campo posterior ao primeiro sem rejeição |
| FV(100,.01,0,10,2) | xm [100,111,122.11], pm [10,10,10], lm [1,1.11] | C3b, N3. Diferença entre posição inicial e eventos. Lucro final não soma 2,11 |
| 13 meses com 10% anual | últimos três saldos 1100, 1210, 1320 | C3. Primeiro reajuste no mês 12 |
| n=0 padrão e n=1 com fixed2=false | TypeError ao acessar toFixed de undefined. Controle n=2 padrão executou | C6. Não generalizar a falha a todo prazo de um mês |
| estimarFluxo meta 1000 | saldo 1126,8472 e parcela final 88,85 | C5. Resíduo 126,8472 aceito. Não equivale a solução exata |

## T4 · Descoberta e integridade

npm run agent:rcf e npm run agent:rcf:trace -- validate, também invocados diretamente pelos arquivos JS declarados no package.json. Mapa [.ia.rules/state/traceability/rcf-map.json](../.ia.rules/state/traceability/rcf-map.json) gerado por rcf-trace.prepare sobre materialLines por módulo, FT-001. Os caminhos src, config e mobile no mapa são reservas prospectivas, sem artefatos ou commit material. Organização descreve a integração comprovada por árvores. A mera leitura do índice não cria pendências ou grava norma. Geração de handoff e compactação pelo runtime, sem edição manual. A projeção existente exibe lista de objetivos em vez da tabela descrita em agents.inc.md §15, conforme generate-agents-status.ts:142–158. Não alterado o gerador recebido.

Ensaio em memória com o leitor oficial. Legado e exceção justificada retornaram os arquivos esperados. Demais casos rejeitados por RCF_MODULO_ORFAO, RCF_LINK_QUEBRADO e RCF_ANCORA_AUSENTE respectivamente.

```js
const {inspectRcf}=require('./.ia.rules/core/runtime/scripts/document-markdown.js')
for(const [name,files,options] of [
 ['legado',{'RCF.md':'# Base'}],
 ['excecao',{'RCF.md':'[A](outro/a.md)','outro/a.md':'# A'},{directory:'outro',reason:'ensaio em memória'}],
 ['orfao',{'RCF.md':'# Base','_RCF/a.md':'# A'}],
 ['quebra',{'RCF.md':'[B](_RCF/b.md)','_RCF/a.md':'# A'}],
 ['ancora',{'RCF.md':'[B](_RCF/a.md#b)','_RCF/a.md':'# A'}]]){
 const view={read:k=>Buffer.from(files[k]),exists:k=>k in files||view.list(k).length>0,list:k=>Object.keys(files).filter(p=>p.startsWith(k+'/'))}
 try{console.log(name,inspectRcf(view,options).files)}catch(e){console.log(name,e.message)}
}
```

Medição local por tiktoken 0.13.0, o200k_base, UTF-8/LF, cada arquivo isolado sem envelope. DNS do sandbox bloqueou o vocabulário, obtido em retentativa autorizada com cache em .ia.rules/cache/tiktoken. Base inicial e aprovada sem RCF, crescimento indispensável para cobertura. Índice e sete módulos totalizaram 39662 bytes e 9429 tokens. agent:rcf soma sete separadores LF ao concatenar. Consulta índice + dados, 8195 bytes e 1902 tokens em duas leituras. Índice + cálculos + núcleo, 19181 bytes e 4778 tokens em três. São consultas temáticas, sem contabilizar AGENTS, auditoria ou demais dependências de execução. Monólito exigiria recuperar tudo numa leitura integral. Não foram medidos custo pago, memória ou latência de contexto.

```python
from pathlib import Path as P
import tiktoken
enc=tiktoken.get_encoding('o200k_base')
a=b=0
for p in [P('RCF.md'),*sorted(P('_RCF').glob('*.md'))]:
 s=p.read_text(encoding='utf8')
 n=len(s.encode());t=len(enc.encode(s))
 print(p,n,t)
 a+=n;b+=t
print('total',a,b)
```
