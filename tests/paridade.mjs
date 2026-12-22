/*! Livra.me · JeanCarloEM.com · https://github.com/livra-me/core · Proprietário · RCF.md FT-005 */
import assert from 'node:assert/strict'

/** Compara o conteúdo e a imagem efetivamente exibidos nos dois estados de X15. */
export async function paridade(p,id){
  const botao=p.locator('#rentabilidade')
  const opcao=p.locator('#taxa-'+id+'[aria-selected=true]')
  const ler=async alvo=>alvo.evaluate(async el=>{
    const icone=el.firstElementChild,figura=icone.querySelector('svg,img')
    if(figura instanceof HTMLImageElement)await figura.decode()
    const {width,height}=figura.getBoundingClientRect()
    if(width<20||height<20||getComputedStyle(figura).visibility!=='visible')throw Error('Ícone ausente')
    // O DOMRect inclui ruído subpixel devido à posição na página.
    const estilo=getComputedStyle(el),estiloIcone=getComputedStyle(figura)
    return [figura.getAttribute('src')??figura.querySelector('path').getAttribute('d'),width.toFixed(2),height.toFixed(2),estiloIcone.width,estiloIcone.height,
      getComputedStyle(icone).backgroundColor,getComputedStyle(figura).color,el.children[1].textContent,
      estilo.backgroundColor,estilo.color,estilo.fontFamily,estilo.fontSize,estilo.fontWeight]
  })
  assert.deepEqual(await ler(botao),await ler(opcao))
}
