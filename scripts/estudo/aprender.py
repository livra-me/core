# Livra.me · JeanCarloEM.com · FT-005 · I20–21
"""Calibração univariada em log-retornos, sem acesso a rede, arquivos ou nomes de ativos."""
import json
import math
import statistics as st
import sys


def ajustar(y):
    med = st.median(y)
    mad = st.median(abs(x-med) for x in y)
    centro = st.fmean(y)
    if mad == 0:
        return centro, 0, 0, 0, 0
    # Escore Z modificado de Iglewicz e Hoaglin. A série observada permanece intacta.
    raio = 3.5 * mad / .6745
    z = [min(med+raio, max(med-raio, x)) for x in y]
    sd = st.pstdev(z)
    limite = min(sd, mad)
    try:
        rho = st.linear_regression(z[:-1], z[1:]).slope
    except st.StatisticsError:
        rho = 0
    if not abs(rho) < 1:
        rho = 0
    sinal = rho * (st.fmean(z[-3:])-st.fmean(z))
    return centro, sd, mad, rho, max(-limite, min(limite, sinal))


def aceitar(base, modelo):
    # Não confundir erro absoluto menor com ausência de viés sistemático.
    return (modelo[0] < base[0] and modelo[1] <= base[1] and modelo[2] <= base[2]
            and abs(modelo[3]) <= abs(base[3]) and modelo[4] < 0 < modelo[5])


def avaliar(y, n):
    # Até 36 origens recentes. Para 120 meses sem 120 anteriores, treino expansivo.
    cortes = range(max(min(n,60),len(y)-47), len(y)-11)
    erros = {1: [[], []], 12: [[], []]}
    for t in cortes:
        centro, _, _, rho, sinal = ajustar(y[max(0,t-n):t])
        for h, (base, modelo) in erros.items():
            observado = math.expm1(math.fsum(y[t:t+h]))
            base.append(math.expm1(h*centro)-observado)
            modelo.append(math.expm1(h*centro + sinal*sum(rho**i for i in range(h)))-observado)

    def metricas(e):
        return [st.fmean(map(abs,e)), sum(v>0 for v in e), st.fmean(max(v,0) for v in e), st.fmean(e), min(e), max(e)]

    comparar = {h:[metricas(b),metricas(m)] for h,(b,m) in erros.items() if b}
    usar = len(cortes)>=12 and all(aceitar(b,m) for b,m in comparar.values())
    _, sd, mad, rho, sinal = ajustar(y[-n:])
    perfil = [round(v,10) or 0 for v in (sd,mad,rho,sinal if usar else 0)]
    if abs(perfil[2])>=1:
        perfil[2:] = [0,0]
    return perfil, dict(cortes=len(cortes), erros=comparar, sinal=usar)


def treinar(entrada):
    perfis = {}
    auditoria = {}
    for k, item in entrada.items():
        if not all(math.isfinite(x) and -1 < x <= 1 for x in item['taxas']):
            raise ValueError('Retorno fora do contrato')
        y = [math.log1p(x) for x in item['taxas']]
        perfis[k], auditoria[k] = {}, {}
        for n in item['janelas']:
            if not 12 <= n <= len(y):
                raise ValueError('Cobertura insuficiente')
            perfis[k][n], auditoria[k][n] = avaliar(y,n)
    return dict(perfis=perfis, auditoria=auditoria)


if __name__ == '__main__':
    print(json.dumps(treinar(json.load(sys.stdin)),allow_nan=False,separators=(',',':')))
