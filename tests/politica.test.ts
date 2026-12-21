/*! Livra.me · JeanCarloEM.com · https://github.com/livra-me/core · Proprietário · RCF.md FT-005 */
import {test,expect} from 'vitest'
import produto from '../config/produto.json'
import {politica,viaBasica} from '../src/integracoes/politica'

for(let i=0;i<8;i++){
  const loginObrigatorio=!!(i&1),verificarAssinatura=!!(i&2),verificarCompartilhamento=!!(i&4)
  const acesso={versao:1,loginObrigatorio,verificarAssinatura,verificarCompartilhamento}
  test('D3.15–17 · política '+i,()=>{
    for(const gratuito of [true,false])for(const habilitado of [true,false]){
      const p=politica({acesso,gratuito,gestor:{...produto.gestor,habilitado}})
      expect(p.assinatura).toBe(habilitado&&verificarAssinatura)
      expect(p.bonus).toBe(habilitado&&verificarCompartilhamento)
      expect(viaBasica(p,false)).toBe(gratuito&&!loginObrigatorio?'aberto':'bloqueado')
      expect(viaBasica(p,true)).toBe(!gratuito?'bloqueado':loginObrigatorio?'franquia':'aberto')
      expect(p.conta).toBe(gratuito&&loginObrigatorio||p.assinatura||p.bonus)
    }
  })
}
test('rejeita versão estranha e controles incompletos ou textuais',()=>{
  for(const campo of Object.keys(produto.acesso))for(const valor of [undefined,'false',null,2]){
    expect(()=>politica({...produto,acesso:{...produto.acesso,[campo]:valor}})).toThrow()
  }
})
