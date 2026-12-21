/*! Livra.me · JeanCarloEM.com · https://github.com/livra-me/core · Proprietário · RCF.md FT-005 */
import {test,expect,vi} from 'vitest'
import {gestor,direitos} from '../src/integracoes/direitos'
import type {Perfil} from '../src/integracoes/acesso'
import produto from '../config/produto.json'
const origem='https://api.example.test'
const config={...produto.gestor,origem,habilitado:true}
const iso=(s:number)=>new Date(1000*s).toISOString()
function preparar(permissoes={assinatura:true,bonus:false}){
  let tempo=0,online=true
  const p:Perfil={uid:'conta',nome:'Pessoal',offline:false,token:vi.fn(async()=>'sessao'),invalidar:vi.fn()}
  let atual:Perfil|null=p
  const a={estado:'ativo',inicio:iso(0),fim:iso(5),plano:'mensal'}
  const valor={versao:1,produto:'livrame',revisao:4,verificadoEm:iso(1),validoAte:iso(20),assinatura:a,bonus:{estado:'ausente'}}
  const resposta={status:200,cache:'no-store',url:origem+'/v1/produtos/livrame/direitos',dados:{} as Record<string,unknown>}
  const rede=vi.fn(async(url:RequestInfo|URL,op?:RequestInit)=>{
    expect(url).toBe(origem+'/v1/produtos/livrame/direitos')
    expect(op).toMatchObject({method:'GET',credentials:'omit',cache:'no-store',redirect:'error',referrerPolicy:'no-referrer',headers:{Authorization:'Bearer sessao'}})
    const requisicao=new Headers(op?.headers).get('X-Request-Id')
    const r=Response.json({...valor,requisicao,...resposta.dados},{status:resposta.status,headers:{'cache-control':resposta.cache}})
    return Object.defineProperty(r,'url',{value:resposta.url})
  })
  const g=gestor(config,rede,()=>tempo,()=>online,permissoes)
  const c=new AbortController(),ler=()=>atual
  return {p,resposta,rede,valor,c,tempo:(t:number)=>tempo=t,desligar:()=>online=false,trocar:()=>atual={...p},
    ver:()=>g.consultar(p,ler,c.signal),calcular:(acao:()=>Promise<number>,tipo:'assinatura'|'bonus'='assinatura')=>g.calcular(p,ler,c.signal,acao,tipo)}
}
test('V7 · distribuição não consulta antes da homologação',async()=>{
 const {p}=preparar()
 expect(direitos.disponivel).toBe(false)
 await expect(direitos.consultar(p,()=>p,new AbortController().signal)).rejects.toThrow()
 expect(p.token).not.toHaveBeenCalled()
 expect(gestor({...config,origem:produto.planos.portal.slice(0,-1)}).disponivel).toBe(false)
})
test('V4 · vencimento exato exige outra consulta sem repetir o trabalho',async()=>{
 const {rede,calcular,tempo,valor}=preparar()
 const acao=vi.fn(async()=>{tempo(4000);valor.verificadoEm=iso(5);valor.assinatura.fim=iso(10);return 42})
 await expect(calcular(acao)).resolves.toMatchObject({resultado:42})
 expect(acao).toHaveBeenCalledOnce()
 expect(rede).toHaveBeenCalledTimes(2)
 expect(new Set(rede.mock.calls.map(c=>new Headers(c[1]?.headers).get('X-Request-Id'))).size).toBe(2)
})
test.each([401,403,404,429,500,503])('V6 · HTTP %i não autoriza',async status=>{
 const {p,resposta,calcular}=preparar()
 resposta.status=status
 const acao=vi.fn(async()=>1)
 await expect(calcular(acao)).rejects.toThrow()
 expect(acao).not.toHaveBeenCalled()
 expect(p.invalidar).toHaveBeenCalledTimes(Number(status===401))
})
test.each([{versao:2},{produto:'outro'},{requisicao:'antiga'},{revisao:-1},{validoAte:iso(302)},
 {verificadoEm:iso(5)},{verificadoEm:'2026-02-30T00:00:00Z'},{bonus:null},{extra:'x'.repeat(65536)}])('V3 · resposta inconsistente %#',async dados=>{
 const {resposta,ver}=preparar()
 resposta.dados=dados
 await expect(ver()).rejects.toThrow()
})
test.each(['trocar','desligar','cancelar','revogar','recuar'] as const)('V4 · bloquear ao %s em voo',async evento=>{
 const t=preparar()
 await expect(t.calcular(async()=>{
   t.tempo(4000)
   if(evento==='cancelar')t.c.abort()
   else if(evento==='revogar')t.resposta.dados={assinatura:{estado:'revogado'}}
   else if(evento==='recuar')t.valor.revisao--
   else t[evento]()
   return 1
 })).rejects.toThrow()
})
test('V3 · sem cache nem origem divergente',async()=>{
 const {resposta,ver}=preparar()
 resposta.cache='public'
 await expect(ver()).rejects.toThrow()
 resposta.cache='no-store';resposta.url=produto.planos.portal
 await expect(ver()).rejects.toThrow()
})

test('D3.15 · o bônus não reutiliza assinatura e cada chave bloqueia a consulta desligada',async()=>{
 const t=preparar({assinatura:false,bonus:true})
 const acao=vi.fn(async()=>7)
 await expect(t.calcular(acao)).rejects.toThrow()
 expect(t.rede).not.toHaveBeenCalled()
 await expect(t.calcular(acao,'bonus')).rejects.toThrow('Bônus')
 expect(acao).not.toHaveBeenCalled()
 t.resposta.dados={bonus:{estado:'ativo',recibo:'exemplo',inicio:iso(0),fim:iso(864000)}}
 await expect(t.calcular(acao,'bonus')).resolves.toMatchObject({resultado:7})
 expect(acao).toHaveBeenCalledOnce()
 t.resposta.dados={bonus:{estado:'ativo',inicio:iso(0),fim:iso(864000)}}
 await expect(t.calcular(acao,'bonus')).rejects.toThrow()
})
