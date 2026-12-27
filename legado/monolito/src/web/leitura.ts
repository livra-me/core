/*! Livra.me · JeanCarloEM.com · github.com/livra-me/core · Proprietário · A14 FT-014 */
import {atalhoTema,aplicarTema} from './menu'
import './leitura.scss'

/** Habilita só a navegação comum. O conteúdo e as notas independem de scripts. */
function alternar(valor:string){
  document.getElementById('estado-tema')!.textContent=aplicarTema(valor,true)
  atalhoTema(alternar)
}
atalhoTema(alternar)
