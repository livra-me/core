# Livra.me · JeanCarloEM.com · FT-005 · I19
"""Reconstrução independente das competências encerradas. Executar apenas na revisão da base."""
from collections import Counter
from decimal import Decimal
import hashlib
import json
from math import prod
from cvm import baixar, ler


def confere(meses, anual):
    # Cada variação publicada em centésimos de ponto percentual representa um intervalo.
    def limite(sinal):
        return (prod(1 + (p + Decimal(sinal)/2)/10000 for p in meses) - 1) * 10000
    return limite(-1) <= anual + Decimal('.5') and limite(1) >= anual - Decimal('.5')


def consolidar(mensais, anuais):
    # Aceitar somente trajetórias inteiras observadas, confirmadas pelo acumulado anual.
    validos = {k: v for k, v in mensais.items() if k in anuais and confere(v, anuais[k])}
    if not validos:
        raise ValueError('Acumulado anual ausente')
    votos = Counter(validos.values())
    candidatas = []
    for serie, n in votos.most_common():
        # Zero divergente pode ser mês ainda não preenchido. Nunca inferir seu retorno.
        if not all(serie):
            continue
        valores = [anuais[k] for k,v in validos.items() if v==serie]
        if not any(2*sum(abs(anuais[k]-a)<=2 for k in validos)>len(validos) for a in valores):
            continue
        for i, p in enumerate(serie):
            observados = [v[i] for v in mensais.values() if v[i]]
            if 2*sum(abs(x-p)<=2 for x in observados) <= len(observados):
                break
        else:
            candidatas.append((n,serie))
    if not candidatas:
        raise ValueError('Sem confirmação mensal e anual')
    n, serie = candidatas[0]
    if any(abs(a-b)>2 for _,v in candidatas for a,b in zip(serie,v)):
        raise ValueError('Conflito entre trajetórias')
    anual = Counter(anuais[k] for k,v in validos.items() if v==serie).most_common(1)[0][0]
    return dict(a=list(serie), n=n, completas=len(mensais), confirmadas=len(validos), anual=anual)


def anual(data):
    raw = baixar(data)
    registros, chave, alvos, linhas = ler(raw, data)
    retornos = {}
    for r in registros('rentab_ano_'):
        k = chave(r)
        if alvos.get(k) and r['ANO_RENTAB']==data[:4] and r['PR_VARIACAO_INDICE_REFER_ANO']:
            n = Decimal(r['PR_VARIACAO_INDICE_REFER_ANO'])*100
            if n.is_finite() and n==int(n):
                retornos[k] = int(n) if k not in retornos else None
    indices = {}
    for nome in ('ibov','idiv','sp500'):
        meses = {k: tuple(v[i] for i in range(1,13)) for k,v in linhas.items()
                 if alvos[k]==nome and len(v)==12 and None not in v.values() and any(v.values())}
        try:
            indices[nome] = consolidar(meses,{k: retornos[k] for k in meses if retornos.get(k) is not None})
        except ValueError as erro:
            raise ValueError((data,nome,str(erro))) from erro
    return dict(data=data,sha256=hashlib.sha256(raw).hexdigest(),indices=indices)


if __name__ == '__main__':
    print(json.dumps([anual(str(ano)+'12') for ano in range(2016,2022)],separators=(',',':')))
