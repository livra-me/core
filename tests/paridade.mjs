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
    const estilo=getComputedStyle(el)
    return [figura.getAttribute('src')??figura.querySelector('path').getAttribute('d'),width,height,
      getComputedStyle(icone).backgroundColor,getComputedStyle(figura).color,el.children[1].textContent,
      estilo.backgroundColor,estilo.color,estilo.fontFamily,estilo.fontSize,estilo.fontWeight]
  })
  assert.deepEqual(await ler(botao),await ler(opcao))
}
