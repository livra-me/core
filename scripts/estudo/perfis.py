# Livra.me · JeanCarloEM.com · Proprietário · FT-005 · RCF I23–25
"""Conferência temporal em lote. Nenhum corte conhece seu desfecho."""
import json
import math
from pathlib import Path
import statistics as st
import sys

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from aprender import ajustar, aceitar

# +1 penaliza excesso. -1 penaliza insuficiência.
DIRECAO = {'retorno': 1, 'inflacao': -1, 'custo': -1, 'longevidade': -1}
PESOS = (1, 2, 4)


def perda(e, natureza, peso):
    """Erro absoluto na unidade original, com sobretaxa no lado perigoso."""
    if not math.isfinite(e) or peso not in PESOS:
        raise ValueError('Perda inválida')
    return abs(e) + (peso-1)*max(0, DIRECAO[natureza]*e)


def metricas(e):
    return [st.fmean(map(abs,e)), sum(v>0 for v in e), st.fmean(max(v,0) for v in e),
            st.fmean(e), min(e), max(e)]


def aprovar(erros, natureza, peso):
    """Impedir melhora às custas de viés perigoso, erro médio ou mais falhas."""
    d = DIRECAO[natureza]
    for base, novo in erros:
        if len(base)<12 or len(base)!=len(novo):
            return False
        def custo(v):
            return (st.fmean(perda(x,natureza,peso) for x in v), st.fmean(map(abs,v)),
                    max(0,d*st.fmean(v)), sum(d*x>0 for x in v))
        a, b = custo(base), custo(novo)
        if b[0]>=a[0] or any(y>x for x,y in zip(a[1:],b[1:])):
            return False
    return True


def cortes(valores, natureza, datas):
    """Uma regressão por origem, reaproveitada em todos os pesos e prazos."""
    if not all(math.isfinite(x) and -1<x<=1 for x in valores):
        raise ValueError('Série inválida')
    y = list(map(math.log1p,valores))
    perfis = {}
    saida = {}
    for t in sorted(set(datas)):
        if not 60<=t<=len(y):
            raise ValueError('Sem histórico')
        erros = [([],[]),([],[])]
        for u in [*range(max(60,t-47),t-11),t]:
            if u not in perfis:
                perfis[u] = ajustar(y[max(0,u-120):u])
            centro,sd,mad,rho,sinal = perfis[u]
            if u==t:
                break
            for h,(base,novo) in zip((1,12),erros):
                obs = math.expm1(math.fsum(y[u:u+h]))
                base.append(math.expm1(h*centro)-obs)
                novo.append(math.expm1(h*centro+sinal*sum(rho**i for i in range(h)))-obs)
        legado = len(erros[0][0])>=12 and all(aceitar(metricas(a),metricas(b)) for a,b in erros)
        pesos = [w for w in PESOS if aprovar(erros,natureza,w)]
        perfil = [round(v,10) or 0 for v in (sd,mad,rho,sinal)]
        if abs(perfil[2])>=1:
            perfil[2:] = [0,0]
        saida[t] = dict(i=round(math.expm1(centro),12),perfil=perfil,pesos=pesos,
                        bruto=math.expm1(12*centro+sinal*sum(rho**i for i in range(12))),
                        legado=legado,cortes=len(erros[0][0]))
    return saida


if __name__ == '__main__':
    print(json.dumps({k:cortes(**v) for k,v in json.load(sys.stdin).items()},
                     allow_nan=False,separators=(',',':')))
