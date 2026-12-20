/* Livra.me · FT-009 · D3.11. Catálogo público, sem dados do cenário. */
const sitePublico='https://livra.me/';
const descoberta=Object.freeze({
  marca:'Livra.me',versao:'v1',
  titulo:'Livra.me | Simulador de aposentadoria e poder de compra',
  descricao:'Quanto guardar para uma viagem ou para viver de renda? Veja como a inflação afeta sua meta, dos depósitos ao último saque da aposentadoria.',
  chamada:['E se toda','segunda-feira','fosse sua?'],
  apoio:'Planeje o poder de compra do primeiro depósito ao último saque.',
  formatos:{ampla:[1200,630],cartaoX:[1200,600],quadrada:[1080,1080],retrato:[1080,1350],vertical:[1080,1920],paisagem:[1600,900]}
});
const descricaoArte=descoberta.chamada.join(' ')+' Pegadas na praia ao pôr do sol. '+descoberta.apoio;
function arquivoArte([w,h]){
  return 'compartilhar/artes/'+descoberta.versao+'-'+w+'x'+h+'.jpg';
}
const redesLivra=[
  ['instagram','Instagram','retrato','O sonho é seu. E o preço amanhã?',
    'Uma viagem que cabe no orçamento de hoje pode custar mais quando chegar a hora de partir. Veja quanto guardar para ir mesmo assim.'],
  ['tiktok','TikTok','vertical','E se a sua renda ficasse parada no tempo?',
    'O mesmo saque, vinte anos depois. Ainda paga as mesmas contas? Compare os dois cenários.'],
  ['facebook','Facebook','quadrada','Qual sonho você quer tirar do papel?',
    'A viagem em família começa bem antes das malas. Vale comparar o que guardar por mês se os preços mudarem pelo caminho.'],
  ['linkedin','LinkedIn','quadrada','O que sua reserva vai poder comprar?',
    'A meta de patrimônio é só parte do plano. Compare o efeito da inflação nos aportes e nas retiradas da aposentadoria.'],
  ['threads','Threads','retrato','Mais tempo para viver do seu jeito.',
    'Se trabalhar fosse uma escolha, quanto custaria manter a sua rotina? Explore o poder de compra do primeiro ao último saque.'],
  ['x','X','paisagem','A meta é viver bem. Por quanto tempo?',
    'O saldo subiu. Mas a renda futura ainda paga a vida de hoje? Veja o efeito da inflação até o último saque.']
].map(([id,nome,feed,titulo,frase])=>({
  id,nome,titulo,frase,formatos:{feed:descoberta.formatos[feed],vertical:descoberta.formatos.vertical,
    previa:id==='x'?descoberta.formatos.cartaoX:descoberta.formatos.ampla},
  legenda:'Divulgação do Livra.me · '+frase+' '+sitePublico,
  aviso:{
    instagram:'No aplicativo, confira a legenda e a indicação de divulgação. Stories podem expirar.',
    facebook:'Compartilhamento voluntário, sem recompensa. Revise e escreva a publicação no Facebook.',
    tiktok:'Confira a identificação de conteúdo comercial no TikTok. Use a publicação manual de foto, se disponível.',
    linkedin:'No feed, confira o público e se a imagem foi anexada.',
    threads:'Revise a imagem e o texto antes de criar a publicação original.',
    x:'Confira o limite de caracteres e o anexo no compositor do X.'
  }[id]
}));
function caminhoArte(rede,tipo){
  return arquivoArte(rede.formatos[tipo]);
}


function prepararRede(painel){
  painel.innerHTML=`<div class="controle"><label for="rede">Onde quer publicar?</label>
    <select id="rede" data-dica="A escolha prepara o material. Você define o destino no aparelho.">
      <option value="">Escolha uma rede</option>${redesLivra.map(r=>'<option value="'+r.id+'">'+r.nome+'</option>').join('')}
    </select></div><div id="peca"></div>`;
  painel.removeAttribute('aria-busy');
  const rede=painel.querySelector('#rede'),peca=painel.querySelector('#peca');
  let cancelar;
  rede.onchange=()=>{
    cancelar?.();
    const r=redesLivra.find(v=>v.id===rede.value);
    if(!r){peca.replaceChildren();return}
    const rotulos={feed:'Feed',vertical:'Vertical 9:16',previa:'Prévia de link'};
    peca.innerHTML=`<p>${r.aviso}</p><div class="controle"><label for="formato">Formato da imagem</label>
      <select id="formato" data-dica="Carrega apenas a versão escolhida.">
      ${Object.entries(r.formatos).map(([id,[w,h]])=>'<option value="'+id+'">'+rotulos[id]+' · '+w+' × '+h+'</option>').join('')}
      </select></div><figure><img hidden alt=""><figcaption></figcaption></figure>
      <aside class="cartao-link" hidden><small>Prévia ilustrativa · ${new URL(sitePublico).hostname}</small>
        <strong>${descoberta.titulo}</strong><p>${descoberta.descricao}</p>
        <small>A rede pode recortar a arte ou omitir a prévia. A imagem anexada é independente.</small>
      </aside>
      <blockquote>${r.legenda}</blockquote>
      <button class="alternativa" data-dica="Se a cópia automática falhar, selecione o texto acima." id="copiarTexto">Copiar texto</button>
      <a hidden id="salvarArte" data-dica="Guarde a imagem para anexar à publicação.">Baixar imagem JPEG</a>
      <p>Confira se o destino manteve a imagem, o link e o aviso de divulgação. Se faltar algo, anexe a imagem e cole o texto manualmente.</p>
      <button hidden class="principal" id="enviarArte" data-dica="Você escolhe o destino e confirma a publicação no outro aplicativo.">Compartilhar pelo aparelho</button>
      <p role="status"></p>`;
    const buscar=s=>peca.querySelector(s);
    const formato=buscar('#formato'),enviar=buscar('#enviarArte'),salvar=buscar('a'),img=buscar('img');
    const aviso=buscar('[role=status]'),copiar=buscar('#copiarTexto'),legenda=buscar('blockquote');
    copiar.onclick=async()=>{
      if(modoAjuda)return;
      try{await navigator.clipboard.writeText(r.legenda);aviso.textContent='Texto copiado. Lembre de anexar a imagem.'}
      catch{
        const selecao=getSelection();
        selecao.selectAllChildren(legenda);
        aviso.textContent='Use a opção Copiar no texto selecionado.';
      }
    };
    formato.onchange=async()=>{
      cancelar?.();
      const controle=new AbortController(),signal=controle.signal;
      let objeto,arquivo;
      cancelar=()=>{controle.abort();if(objeto)URL.revokeObjectURL(objeto)};
      const tipo=formato.value,url=caminhoArte(r,tipo),nome='livra-me-'+r.id+'-'+tipo+'.jpg';
      img.hidden=salvar.hidden=enviar.hidden=true;
      buscar('.cartao-link').hidden=tipo!=='previa';
      img.alt=descricaoArte;
      buscar('figcaption').textContent=r.nome+' · '+r.formatos[tipo].join(' × ')+' px';
      aviso.textContent='Preparando imagem…';
      const nativo=location.protocol!=='file:'&&navigator.canShare&&navigator.share&&isSecureContext;
      try{
        if(nativo){
          const resposta=await fetch(url,{signal,credentials:'omit',redirect:'error'});
          if(!resposta.ok)throw Error();
          const blob=await resposta.blob();
          if(signal.aborted)return;
          objeto=URL.createObjectURL(blob);
          arquivo=new File([blob],nome,{type:'image/jpeg'});
        }
        if(signal.aborted)return;
        img.src=objeto||url;
        await img.decode();
        if(signal.aborted)return;
        img.hidden=salvar.hidden=false;
        salvar.href=img.src;salvar.download=nome;
        const dados={files:[arquivo],text:r.legenda};
        let aceita=false;
        try{aceita=nativo&&navigator.canShare(dados)&&navigator.canShare({files:dados.files})}catch{}
        enviar.hidden=!aceita;
        aviso.textContent=aceita?'Material pronto. Escolha o destino no aparelho.':'Copie o texto e baixe a imagem para publicar no aplicativo.';
        enviar.onclick=async()=>{
          if(modoAjuda||signal.aborted||!aceita)return;
          rede.disabled=formato.disabled=enviar.disabled=true;
          try{
            await navigator.share(dados);
            aviso.textContent='Material enviado ao aparelho. A publicação não foi confirmada.';
          }catch(e){
            aviso.textContent=e.name==='AbortError'?'Envio cancelado. Nada mudou.':'Não foi possível enviar. Use a cópia e o download.';
          }finally{rede.disabled=formato.disabled=enviar.disabled=false}
        };
      }catch{
        if(!signal.aborted)aviso.textContent='Imagem indisponível. Confira a conexão e selecione o formato de novo ou troque de rede.';
      }
    };
    formato.onchange();
  };
  return ()=>cancelar?.();
}
