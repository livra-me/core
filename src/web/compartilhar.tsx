/*! Livra.me · JeanCarloEM.com · https://github.com/livra-me/core · Proprietário · RCF.md FT-005 */
import {useState} from 'preact/hooks'
import redes from '../../config/divulgacao.json'
/** Publica apenas material institucional. Nenhum consumidor recebe crédito ou confirmação. */
export function Compartilhar(){
  const [id,escolher]=useState(''),[formato,mudar]=useState<'feed'|'vertical'|'previa'>('feed')
  const [status,avisar]=useState(''),[ocupado,bloquear]=useState(false)
  const r=redes.find(r=>r.id===id),imagem=r?.artes[formato]
  async function acao(copiar=false){
    if(!r||!imagem||ocupado)return
    bloquear(true);avisar('Preparando…')
    try{
      if(copiar){await navigator.clipboard.writeText(r.legenda);avisar('Legenda copiada.');return}
      const resposta=await fetch('/'+imagem)
      if(!resposta.ok||!resposta.headers.get('content-type')?.includes('image/jpeg'))throw Error()
      const file=new File([await resposta.blob()],'livra-me.jpg',{type:'image/jpeg'})
      const item={text:r.legenda,files:[file]}
      if(!navigator.canShare?.(item))throw Error()
      await navigator.share(item)
      avisar('Confira a legenda e o anexo no aplicativo. Publicação não confirmada.')
    }catch(e){avisar(e instanceof Error&&e.name==='AbortError'?'Envio cancelado.':'Use o download e copie a legenda manualmente.')}
    finally{bloquear(false)}
  }
  return <div><p>Divulgação voluntária, sem bônus. O material não inclui informações do seu plano.</p>
    <div class="grade"><label>Onde quer publicar?<select disabled={ocupado} value={id} onChange={e=>{escolher(e.currentTarget.value);avisar('')}}>
    <option value="">Escolha uma rede</option>{redes.map(v=><option value={v.id}>{v.nome}</option>)}</select></label>
    {r&&<label>Formato<select disabled={ocupado} value={formato} onChange={e=>{mudar(e.currentTarget.value as typeof formato);avisar('')}}>
    <option value="feed">Feed</option><option value="vertical">Vertical 9:16</option><option value="previa">Prévia de link</option></select></label>}</div>
    {r&&<><figure><img src={'/'+imagem} alt="Pegadas na praia ao pôr do sol. E se toda segunda-feira fosse sua?"/><figcaption>{r.legenda}</figcaption></figure>
    <p>{r.aviso}</p><div class="acoes"><button disabled={ocupado} onClick={()=>acao()}>Compartilhar pelo aparelho</button>
    <button disabled={ocupado} onClick={()=>acao(true)}>Copiar legenda</button><a download href={'/'+imagem}>Baixar imagem</a></div></>}
    <p role="status">{status}</p></div>
}
