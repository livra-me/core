// Livra.me · JeanCarloEM.com · https://github.com/livra-me/core · Proprietário · RCF.md FT-005
// C1–C5, N1. A ausência identifica a incógnita, zero é um dado.
export const campos = ['mi','pm','nm','i','cm','pa','na','ca','mf','ir','pi'] as const
export type Campo = typeof campos[number]
export type Dados = Record<Campo,number>
export type Relacao = 'patrimonio' | 'retirada' | 'renda'
export type Entrada = {
  versao: 2
  relacao: Relacao
  alvo?: Campo
  dados: Partial<Record<Campo,string | number>>
  base: 'hoje' | 'futura'
  liquido?: boolean
  serie?: boolean
  horizonteMeses?: number
  vincular?: boolean
  criterio?: 'igual' | 'primeiro' | 'ultimo'
  inflacaoMensal?: string
}
export type Linha = { mes:number; saldo:number; fluxo:number; juros:number; principal:number
  acumulados:number; real:number; ganhoReal:number; perda:number; depositos:number; saques:number }
export type Estado = 'unico'|'nenhum'|'multiplo'|'indeterminado'|'invalido'|'inconclusivo'|'cancelado'
export type Resultado = {
  estado: Estado
  motor: string
  versao: 2
  alvo?: Campo
  codigo: string
  avaliacoes:number
  candidatos?:number[]
  valor?:number
  residuo?:number
  serie?:Linha[]
}
export type Observar = (saldo:number, juros:number, fluxo:number)=>void
export type Fase = (saldo:number, pagamento:number, meses:number, taxa:number,
  ajuste:number, observar?:Observar)=>number
/** C7. Lista somente as entradas independentes do ramo e da base escolhidos. */
export function independentes(r:Relacao, liquido=false, vincular=false): Campo[] {
  const lista:Campo[]=['mi','i']
  if(r!=='retirada') lista.push('pm','nm','cm')
  if(r!=='patrimonio') {
    lista.push('pa','ca')
    if(!vincular) lista.push('na')
  }
  if(r!=='renda') lista.push('mf')
  if(liquido) lista.push('ir')
  return lista
}
