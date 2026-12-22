/*! Livra.me · JeanCarloEM.com · github.com/livra-me/core · Proprietário · A14 FT-014 */
import MarkdownIt from 'markdown-it'
import notas from 'markdown-it-footnote'

/** Uma nota por definição, um destino de retorno por chamada, inclusive as repetidas. */
export default function configurar(config){
  const md=new MarkdownIt({html:false}).use(notas)
  const regras=md.renderer.rules
  regras.footnote_block_open=()=>'<section class="notas" aria-labelledby="notas"><h2 id="notas">Notas</h2><ol>'
  regras.footnote_open=(tokens,i)=>`<li tabindex="-1" id="fn${tokens[i].meta.id+1}">`
  regras.footnote_ref=(tokens,i)=>{
    const {id,subId}=tokens[i].meta
    return `<sup><a role="doc-noteref" id="ref${id+1}-${subId+1}" href="#fn${id+1}" aria-label="Nota ${id+1}">[${id+1}]</a></sup>`
  }
  regras.footnote_anchor=(tokens,i)=>{
    const {id,subId}=tokens[i].meta
    return ` <a role="doc-backlink" href="#ref${id+1}-${subId+1}" aria-label="Voltar à chamada ${subId+1} da nota ${id+1}">↩${subId+1}</a>`
  }
  config.setLibrary('md',md)
  config.dataFilterSelectors.add('titulo')
  config.dataFilterSelectors.add('descricao')
  return {templateFormats:['md'],markdownTemplateEngine:false}
}
