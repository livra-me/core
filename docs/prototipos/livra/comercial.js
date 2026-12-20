/* Livra.me · FT-006 e FT-009 · P2, P7 e P9. Configuração do estudo.
 * Para trocar o destino, edite apenas portal. Valor vazio desativa o link.
 * A taxa fictícia está em décimos de milésimo de real por dólar.
 */
const comercial=Object.freeze({
  portal:'https://assinatura.jcem.pro/',
  mensalUSD:2,
  anualUSD:12,
  ptax:51234
});
const taxaIlustrativa=moeda(comercial.ptax/10000,4);
function precoIlustrativo(usd,taxa=comercial.ptax){
  const centavos=par(BigInt(usd)*BigInt(taxa),100n);
  return 'R$ '+moeda(Number(centavos)/100);
}
function destinoContratacao(endereco=comercial.portal){
  if(typeof endereco!=='string'||!/^https:\/\/[^/@?#\\\s]+(?:\/[^?#\\\s]*)?$/i.test(endereco))return null;
  try{
    const destino=new URL(endereco);
    const host=destino.hostname.replace(/\.$/,'');
    if(!host||destino.origin===location.origin||['assinantes.livra.me','livra.me','www.livra.me'].includes(host))return null;
    return destino;
  }catch{return null}
}
