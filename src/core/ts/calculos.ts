// Livra.me · JeanCarloEM.com · https://github.com/livra-me/core · Proprietário · RCF.md FT-005
import type { Fase } from './contrato'

// C3. Uma fase não aloca séries sem observador. Pagamento negativo indica saque.
export const fase:Fase = (saldo,pagamento,meses,taxa,ajuste,observar)=>{
  for(let t=0;t<meses;t++){
    if(t && t%12===0) pagamento+=pagamento*ajuste
    const juros=saldo*taxa
    saldo=saldo+juros+pagamento
    observar?.(saldo,juros,pagamento)
  }
  return saldo
}

// Empates sobre a representação decimal, sem usar Math.round em centavos.
export function par(x:number,casas=2){
  const [mantissa,expoente]=Math.abs(x).toExponential().split('e')
  const digitos=mantissa!.replace('.','')
  const corte=Number(expoente)+1+casas
  if(corte<0) return 0
  if(corte>=digitos.length) return x
  const inteiro=Number(digitos.slice(0,corte))
  const resto=digitos.slice(corte)
  const subir=resto[0]!>'5'||(resto[0]==='5'&&(/[1-9]/.test(resto.slice(1))||inteiro%2===1))
  const resultado=(inteiro+Number(subir))/10**casas
  return resultado===0?0:Math.sign(x)*resultado
}
