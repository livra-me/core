/*! Livra.me · JeanCarloEM.com · https://github.com/livra-me/core · Proprietário · RCF.md FT-005 */
import {acessoWeb} from './politica'
import produto from '../../config/produto.json'
import type {Perfil} from './acesso'

type Estado='ativo'|'ausente'|'futuro'|'expirado'|'revogado'|'nao_confirmado'
type Direito={estado:Estado;inicio?:number;fim?:number;plano?:'mensal'|'anual'}
type Config=typeof produto.gestor
const falha='Direito não confirmado. Verifique sua conexão e tente novamente.'
function exigir(ok:unknown):asserts ok{if(!ok)throw Error(falha)}
function objeto(v:unknown):asserts v is Record<string,unknown>{
  exigir(v&&typeof v==='object'&&!Array.isArray(v))
}
function utc(s:unknown){
  exigir(typeof s==='string'&&/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(\.\d{3})?Z$/.test(s))
  const t=Date.parse(s)
  exigir(Number.isFinite(t)&&new Date(t).toISOString()===s.replace(/(\d\d)Z$/,(m,n)=>s.includes('.')?m:n+'.000Z'))
  return t
}
function direito(v:unknown,t:number,bonus=false):Direito{
  objeto(v)
  const estado=v.estado
  if(estado==='ativo'){
    const inicio=utc(v.inicio),fim=utc(v.fim)
    exigir(inicio<=t&&t<fim)
    if(bonus){
      exigir(typeof v.recibo==='string'&&/^[\w.-]{1,256}$/.test(v.recibo)&&fim-inicio===produto.franquia.bonusHoras*3600000)
      return {estado,inicio,fim}
    }
    exigir(v.plano==='mensal'||v.plano==='anual')
    return {estado,inicio,fim,plano:v.plano}
  }
  exigir(estado==='ausente'||estado==='futuro'||estado==='expirado'||estado==='revogado'||estado==='nao_confirmado')
  return {estado}
}
async function limitado(r:Response){
  exigir(r.body&&Number(r.headers.get('content-length')??0)<=65536)
  const leitor=r.body.getReader(),dados=new Uint8Array(65536)
  let pos=0
  try{
    for(;;){
      const parte=await leitor.read()
      if(parte.done)break
      exigir(pos+parte.value.length<=dados.length)
      dados.set(parte.value,pos);pos+=parte.value.length
    }
    return JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(dados.subarray(0,pos))) as unknown
  }finally{await leitor.cancel().catch(()=>{})}
}
export function explicar(v:Direito){
  if(v.estado==='ativo')return 'Assinatura '+v.plano+' ativa até '+new Date(v.fim!).toLocaleString('pt-BR',{timeZone:'America/Sao_Paulo'})+' (São Paulo, fim exclusivo).'
  return {ausente:'Nenhuma assinatura vinculada.',futuro:'A assinatura ainda não começou.',expirado:'Assinatura expirada.',revogado:'Assinatura revogada.',nao_confirmado:'Direito não confirmado.'}[v.estado]
}
/** V2–8. Revisão em memória por sessão, sem armazenar o conteúdo da prova. */
export function gestor(config:Config=produto.gestor,rede=fetch,agora=()=>performance.now(),online=()=>navigator.onLine,politica:Pick<typeof acessoWeb,'assinatura'|'bonus'>=acessoWeb){
  const revisoes=new WeakMap<Perfil,number>()
  const {origem,versao,habilitado}=config
  const disponivel=(()=>{
    try{return habilitado===true&&versao===1&&config.produto==='livrame'&&
      origem.startsWith('https://')&&new URL(origem).origin===origem&&origem!==globalThis.location?.origin&&
      origem!==new URL(produto.planos.portal).origin&&config.segundos>0&&config.segundos<=300&&Number.isInteger(config.segundos)}
    catch{return false}
  })()
  async function consultar(p:Perfil,atual:()=>Perfil|null,sinal:AbortSignal,tipo:'assinatura'|'bonus'='assinatura'){
    const inicio=agora(),id=crypto.randomUUID()
    const prazo=AbortSignal.any([sinal,AbortSignal.timeout(10000)])
    const presente=()=>p===atual()&&!p.offline&&online()&&!sinal.aborted
    let invalidada=false
    try{
      exigir(politica[tipo]===true&&disponivel&&p.uid&&p.token&&presente())
      const limite=new Promise<never>((_,falhar)=>prazo.addEventListener('abort',()=>falhar(Error(falha)),{once:true}))
      const token=await Promise.race([p.token(),limite])
      exigir(token&&presente()&&!prazo.aborted&&agora()-inicio<10000)
      const url=origem+'/v1/produtos/livrame/direitos'
      const r=await rede(url,{method:'GET',credentials:'omit',redirect:'error',cache:'no-store',referrerPolicy:'no-referrer',
        signal:prazo,headers:{Authorization:'Bearer '+token,'X-Request-Id':id,Accept:'application/json'}})
      if(r.status===401&&presente()){invalidada=true;p.invalidar?.()}
      exigir(r.status===200&&r.url===url&&!r.redirected&&/^application\/json(?:;|$)/i.test(r.headers.get('content-type')??'')&&
        r.headers.get('cache-control')?.split(',').some(v=>v.trim().toLowerCase()==='no-store'))
      const v=await limitado(r)
      objeto(v)
      exigir(presente()&&!prazo.aborted&&v.versao===1&&v.produto==='livrame'&&v.requisicao===id)
      const rev=v.revisao,t=utc(v.verificadoEm),fim=utc(v.validoAte)
      exigir(typeof rev==='number'&&Number.isSafeInteger(rev)&&rev>=(revisoes.get(p)??0)&&fim>t&&fim-t<=config.segundos*1000)
      // A consulta conjunta nunca empresta vigência ou autorização entre os direitos.
      exigir('assinatura' in v&&'bonus' in v)
      objeto(v.assinatura);objeto(v.bonus)
      const confirmado=direito(v[tipo],t,tipo==='bonus')
      const duracao=Math.min(fim,confirmado.fim??fim)-t
      const gasto=agora()-inicio
      exigir(gasto>=0&&gasto<10000&&gasto<duracao)
      revisoes.set(p,rev)
      return {confirmado,vigente:()=>{
        const decorrido=agora()-inicio
        return presente()&&rev===revisoes.get(p)&&decorrido>=gasto&&decorrido<duracao
      }}
    }catch{throw Error(invalidada?'Sessão inválida. Entre novamente.':falha)}
  }
  async function calcular<T>(p:Perfil,atual:()=>Perfil|null,sinal:AbortSignal,executar:()=>Promise<T>,tipo:'assinatura'|'bonus'='assinatura'){
    async function validar(){
      const resposta=await consultar(p,atual,sinal,tipo)
      if(resposta.confirmado.estado!=='ativo')throw Error(tipo==='bonus'?'Bônus não confirmado.':explicar(resposta.confirmado))
      exigir(resposta.vigente())
      return resposta
    }
    let prova=await validar()
    const resultado=await executar()
    if(!prova.vigente())prova=await validar()
    exigir(prova.vigente())
    return {resultado,confirmado:prova.confirmado}
  }
  return {disponivel,consultar,calcular}
}
export const direitos=gestor()
