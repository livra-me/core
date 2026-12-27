/*! Livra.me · JeanCarloEM.com · https://github.com/livra-me/core · MPL-2.0 · FT-025 N10–13 */
import type {Fase,Observar,Entrada,Resultado} from './contrato'
import type * as Decimal from './livra'
import type {Pedido,Resposta} from './projecao'

interface Ponte extends WebAssembly.Exports {
  memory:WebAssembly.Memory
  fase:(b:number,p:number,n:number,i:number,c:number,observar:number)=>number
  livra_reservar:(n:number)=>number
  livra_devolver:(p:number,n:number)=>void
  livra_executar:(p:number,n:number)=>number
  livra_tamanho:(r:number)=>number
  livra_dados:(r:number)=>number
  livra_liberar:(r:number)=>void
}

/** A única importação permitida observa o callback legado, nunca resolve uma operação. */
export function criarWasm(modulo:WebAssembly.Module){
  let observar:Observar|undefined
  const instancia=new WebAssembly.Instance(modulo,{env:{
    linha:(s:number,j:number,p:number)=>observar?.(s,j,p)
  }})
  const api=instancia.exports as Ponte
  for(const nome of ['fase','livra_reservar','livra_devolver','livra_executar','livra_dados','livra_tamanho','livra_liberar'])
    if(typeof api[nome]!=='function')throw Error('WASM incompatível')
  if(!(api.memory instanceof WebAssembly.Memory))throw Error('Memória WASM ausente')
  const fase:Fase=(b,p,n,i,c,emitir)=>{
    const anterior=observar
    observar=emitir
    try{return api.fase(b,p,n,i,c,Number(!!observar))}
    finally{observar=anterior}
  }
  /** Transporte UTF-8. A instância pode crescer e invalidar views durante a resolução. */
  function executar<T>(operacao:string,entrada:unknown,sinal?:AbortSignal):T{
    // JSON descartaria uma chave presente com undefined, transformando um
    // dado inválido em uma incógnita. Preservar a presença dentro de dados.
    const dados=(entrada as {dados?:unknown}|null)?.dados
    const bytes=new TextEncoder().encode(JSON.stringify({operacao,entrada,cancelado:sinal?.aborted},
      function(this:unknown,_k,v){return this===dados&&v===undefined?null:v}))
    const n=bytes.length,p=api.livra_reservar(n)
    if(!p)throw RangeError('Pedido excede a memória de entrada')
    let r=0
    try{
      new Uint8Array(api.memory.buffer,p,n).set(bytes)
      r=api.livra_executar(p,n)
      if(!r)throw Error('Resposta WASM ausente')
      const dados=api.livra_dados(r),tamanho=api.livra_tamanho(r)
      return JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(
        new Uint8Array(api.memory.buffer,dados,tamanho))) as T
    }finally{
      if(r)api.livra_liberar(r)
      api.livra_devolver(p,n)
    }
  }
  // As operações auxiliares têm contrato de exceção no ESM e erro estruturado na ABI.
  function obter<T>(op:string,entrada:unknown):T{
    const r=executar<T|{codigo:string}>(op,entrada)
    if(r&&typeof r==='object'&&'codigo' in r)throw Error(r.codigo)
    return r as T
  }
  const decimal:typeof Decimal={
    campos:obter('campos',{}),
    independentes:(relacao,liquido,vincular)=>obter('independentes',{relacao,liquido,vincular}),
    taxa:campo=>obter('taxa',{campo}),
    prazo:(campo):campo is 'nm'|'na'=>obter('prazo',{campo}),
    faixa:(campo,horizonteMeses)=>obter('faixa',{campo,horizonteMeses}),
    ler:(campo,valor,horizonteMeses)=>obter('ler',{campo,valor,horizonteMeses}),
    validar:(e,perfil22)=>obter('validar',{...e,perfil:perfil22?'2.2':undefined}),
    duracao:(atual,final)=>obter('duracao',{atual,final}),
    mensal:anual=>obter('mensal',anual),
    longevidade:(idade,tabua,politica,extensao)=>obter('longevidade',{idade,tabua,politica,extensao}),
    fechar:(serie,nm)=>obter('fechar',{serie,nm}),
    projetar:(e:Pedido,sinal?:AbortSignal)=>executar<Resposta>('projetar',e,sinal),
    evoluir:(e:Pedido)=>executar<Resposta>('evoluir',e)
  }
  return {...decimal,fase,executar,
    resolver:async(e:Entrada,sinal?:AbortSignal)=>executar<Resultado>('resolver',e,sinal)
  }
}
