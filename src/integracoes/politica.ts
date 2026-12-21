/*! Livra.me · JeanCarloEM.com · https://github.com/livra-me/core · Proprietário · RCF.md FT-005 */
import produto from '../../config/produto.json'

/** D3.15. As opções vêm exclusivamente da configuração versionada da distribuição. */
export function politica(config:Pick<typeof produto,'acesso'|'gratuito'|'gestor'>){
  const a=config.acesso
  if(a?.versao!==1||[config.gratuito,a.loginObrigatorio,a.verificarAssinatura,a.verificarCompartilhamento]
    .some(v=>typeof v!=='boolean'))throw Error('Política de acesso inválida.')
  const aberto=config.gratuito&&!a.loginObrigatorio
  const franquia=config.gratuito&&a.loginObrigatorio
  const assinatura=a.verificarAssinatura&&config.gestor?.habilitado===true
  const bonus=a.verificarCompartilhamento&&config.gestor?.habilitado===true
  const conta=franquia||assinatura||bonus
  return Object.freeze({aberto,franquia,assinatura,bonus,conta})
}
export const acessoWeb=politica(produto)

/** A via gratuita sem identidade existe somente na distribuição expressamente aberta. */
export function viaBasica(p:ReturnType<typeof politica>,identificado:boolean){
  if(p.aberto)return 'aberto'
  if(p.franquia&&identificado)return 'franquia'
  return 'bloqueado'
}
