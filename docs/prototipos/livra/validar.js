/* Livra.me · FT-009 · D3.9–13, V2–8. Apenas classificação local.
 * Nenhuma função deste módulo grava, emite ou concede um direito.
 * Entradas de domínio pós-autenticação, nunca URL, flags de formulário ou cache.
 * Tempos normalizados em milissegundos UTC. */
const minuto=60000,janelaBonus=240*60*minuto;
const presente=v=>typeof v==='string'&&!!v.trim();
const instante=v=>Number.isSafeInteger(v)&&v>0;
const pendencia='não confirmado';

// Pré-condições sobre leitura oficial e histórico autenticado. Um candidato ainda
// exige consumo único global e recibo confirmado antes de qualquer efeito.
function analisarPublicacao(d,p,h,agora){
  if(!d||!p||!h||![d.emissao,p.criacao,agora].every(instante)||
    !['sessao','rede','autor','codigo','url','midia','texto','formato'].every(k=>presente(d[k])&&d[k]===p[k])||
    !presente(p.objeto)||p.objeto!==d.objeto||!presente(d.permalink)||p.permalink!==d.permalink||
    !presente(d.titular)||d.titular!==h.titular||p.publica!==true||p.original!==true||p.divulgacao!==true||
    h.desafioAtual!==d.codigo||h.sessao!==d.sessao)return pendencia;
  if(agora>=d.emissao+30*minuto||p.criacao<d.emissao||p.criacao>agora)return 'fora do prazo';
  if(h.objetoUsado!==false||h.desafioUsado!==false)return 'sem unicidade';
  for(const data of [h.ultimaNaRede,h.ultimaGlobal]){
    if(data===null)continue; // ausência comprovada
    if(!instante(data))return pendencia;
    if(agora<data+janelaBonus)return 'intervalo ativo';
  }
  return 'aguarda consumo único';
}

// Apenas a projeção já autenticada e normalizada por um leitor V3 homologado
// poderia alimentar esta etapa. Não interpretar ausência de arquivo como prova.
function analisarPlano(prova,contexto){
  if(!prova||!contexto)return pendencia;
  const {agora,edicaoMinima,limiteMs,sujeito,sessao}=contexto;
  if(![agora,prova.publicacao,prova.expira].every(instante)||
    !presente(sessao)||sessao!==prova.sessao||!presente(sujeito)||sujeito!==prova.sujeito||
    !Number.isSafeInteger(edicaoMinima)||edicaoMinima<0||!Number.isSafeInteger(prova.edicao)||prova.edicao<edicaoMinima||
    !instante(limiteMs)||limiteMs>300000||prova.publicacao>agora||agora>=prova.expira||
    agora-prova.publicacao>=limiteMs)return pendencia;
  if(['ausente','revogada'].includes(prova.tipo)&&prova.registro===undefined)return prova.tipo;
  const r=prova.registro;
  if(prova.tipo!=='inclusão'||!r||r.sujeito!==sujeito||
    Object.keys(r).length!==8||![r.plataforma,r.evento].every(presente)||
    !['anual','mensal'].includes(r.modalidade)||
    ![r.assinadoEm,r.efetivadoEm,r.inicio,r.fim].every(instante)||
    Math.max(r.assinadoEm,r.efetivadoEm)>prova.publicacao||
    r.inicio>=r.fim||r.efetivadoEm>=r.fim)return pendencia;
  if(agora<r.inicio)return 'futura';
  return agora<r.fim?'vigente':'expirada';
}

function consultarDireito(alvo,rota){
  // Sem adaptadores aprovados, parar antes de coletar identidade ou consultar.
  if(!['checandoPost','validandoPlano'].includes(rota)){
    alvo.textContent='Teste local com dados fictícios · '+conferirExemplo(rota)+'. Sem efeito no acesso.';
    return;
  }
  const social=rota==='checandoPost';
  const estadoLocal=!navigator.onLine?'Sem conexão. Reconecte-se e tente novamente.':
    social?'Verificação indisponível. Nenhuma das seis redes foi habilitada.':
    'Consulta indisponível. Não há emissor e vínculo aprovados neste estudo.';
  alvo.textContent=estadoLocal+' '+(social?'Nenhum bônus concedido.':'Direito não confirmado.');
}

// Casos didáticos isolados das duas rotas de consulta. Não há rede real,
// comprovante válido ou correspondência com o perfil do visitante.
function conferirExemplo(rota){
  const agora=Date.parse('2026-06-01T15:00:00Z'),sessao='exemplo',sujeito='fictício';
  if(rota==='bonus'||rota==='provaFalhou'){
    const d={emissao:agora-10*minuto,sessao,titular:sujeito,rede:'exemplo',autor:'perfil',
      codigo:'DEMO-SEM-VALIDADE',url:'https://livra.me/',midia:'arte',texto:'exemplo',formato:'feed',
      objeto:'exemplo',permalink:'https://rede.invalid/exemplo'};
    const p={...d,publica:true,original:true,divulgacao:true,criacao:agora-minuto};
    const h={titular:sujeito,sessao,desafioAtual:d.codigo,objetoUsado:rota==='provaFalhou',
      desafioUsado:false,ultimaNaRede:null,ultimaGlobal:null};
    const resultado=analisarPublicacao(d,p,h,agora);
    return resultado==='sem unicidade'?'publicação já usada':resultado==='aguarda consumo único'?'critérios locais atendidos, ainda falta confirmação única externa':resultado;
  }
  const contexto={sujeito,sessao,agora,edicaoMinima:1,limiteMs:60000};
  const prova={sujeito,sessao,edicao:1,publicacao:agora-30000,expira:agora+30000,tipo:rota};
  if(['vigente','expirada','futura'].includes(rota)){
    const inicio=Date.parse(({vigente:'2026-03-01',expirada:'2026-05-01',futura:'2026-06-02'})[rota]+'T12:00:00Z');
    const fim=Date.parse(({vigente:'2027-03-01',expirada:'2026-06-01',futura:'2026-07-02'})[rota]+'T12:00:00Z');
    prova.tipo='inclusão';
    prova.registro={sujeito,assinadoEm:Math.min(inicio,prova.publicacao),inicio,fim,
      modalidade:rota==='vigente'?'anual':'mensal',plataforma:'teste',evento:'exemplo',efetivadoEm:Math.min(inicio,prova.publicacao)};
  }
  return 'assinatura · '+analisarPlano(prova,contexto);
}
