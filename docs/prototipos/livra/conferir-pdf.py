"""FT-009 | Oráculo independente dos downloads de validar-pdf.cjs, base 12/2026."""
from decimal import Decimal as D, getcontext, ROUND_CEILING
import json
from pathlib import Path
import re

import pdfplumber

getcontext().prec = 90
pasta = Path("tmp/pdfs")
guiados = {
    # meses de aportes, saques, capital inicial, aporte, saque, em centavos
    "meta": (12, 0, 0, 7885, 0), "viagem": (12, 0, 0, 50000, 0),
    "prazo": (15, 0, 0, 40000, 0), "saldo": (12, 0, 0, 40000, 0),
    "capital": (0, 120, 36000000, 0, 300000), "aporte": (240, 120, 0, 150000, 300000),
    "tempo": (360, 120, 0, 100000, 300000), "renda": (240, 120, 0, 100000, 200000),
    "duracao": (240, 80, 0, 100000, 300000)
}


def moeda(v):
    return f"{v/100:,.2f}".translate(str.maketrans(".,", ",."))


def conferir(d):
    longo = d['longo']
    modo = d['modo']
    q = D('1.05') ** (D(1)/12) if longo else D('1.01') if d['id'] == 'meta' else D(1)
    if longo:
        nm, na, inicial, saque = 240, 540, 0, 300000
        # Inverter por capitalização até a transição, sem usar o desconto do JS.
        acum = sum(q**(240-t) * (D('1.05')**((t-1)//12) if modo == 'anual' else 1)
                   for t in range(1, 241))
        alvo = saque * na * D('1.05')**20
        aporte = 675000 if modo == 'mensal' else (alvo/acum).to_integral_value(rounding=ROUND_CEILING)
        if modo != 'mensal':
            assert (aporte-1)*acum < alvo <= aporte*acum
    else:
        nm, na, inicial, aporte, saque = guiados[d['id']]
    assert (d['nm'], d['na'], d['inicial']) == (nm, na, inicial)
    assert len(d['linhas']) == nm+na
    b = D(inicial)
    for m, row in enumerate(d['linhas'], 1):
        fator = D('1.05')**(D(m)/12) if longo else D(1)
        ajuste = D('1.05')**((m-1)//12) if modo == 'anual' else fator if modo == 'mensal' else D(1)
        a = aporte*ajuste if m <= nm else 0
        s = saque*fator if m > nm else 0
        j = b*(q-1)
        fim = b+j+a-s
        # Nas datas inteiras, usar a identidade exata para preservar empates.
        # Em 36 meses o saldo é exatamente 28.130.287,5 centavos.
        if modo == 'mensal' and m % 12 == 0:
            exato = (min(m, nm)*aporte - max(m-nm, 0)*saque) * D('1.05')**(m//12)
            assert abs(exato - fim) < D('1e-75')
            fim = exato
        cor = round(a)-aporte if m <= nm else round(s)-saque
        ano, mes = divmod((2026 if longo or na else 2025)*12+11+m, 12)
        esperado = [f'{mes+1:02d}/{ano}', round(b), round(a), round(s), cor, round(j),
                    round(fim)-round(b)-round(a)+round(s)-round(j), round(fim)]
        assert row == esperado, (d['id'], modo, m, row, esperado)
        assert row[1]+row[2]-row[3]+row[5]+row[6] == row[7]
        if s:
            assert round(D(row[3])/fator) == saque
        b = fim
    assert round(b) == d['final']
    for i, k in [(2, 'aportes'), (3, 'saques'), (5, 'juros'), (6, 'ajustes')]:
        assert sum(r[i] for r in d['linhas']) == d[k]


def ler_pdf(arquivo, d):
    saldos = [d['inicial']] + [r[-1] for r in d['linhas']]
    n, pico = len(saldos)-1, max(saldos)
    with pdfplumber.open(arquivo) as pdf:
        assert len(pdf.pages) == (1 if n <= 15 else 1+(n+51)//52)
        pontos = pdf.pages[0].curves[0]['pts']
        assert len(pontos) == n+1
        for i, (x, y) in enumerate(pontos):
            assert abs(x-133-422*i/n) < .006 and abs(y-433+136*saldos[i]/pico) < .006
        linhas = []
        for i, pg in enumerate(pdf.pages, 1):
            assert abs(pg.width-595.28) < .01 and abs(pg.height-841.89) < .01
            assert all(c['x0'] >= 30 and c['x1'] <= 565 and c['top'] >= 26 and c['bottom'] < 815 for c in pg.chars)
            txt = pg.extract_text()
            assert f'Página {i} de {len(pdf.pages)}' in txt
            if i == 1:
                for k in ['inicial','aportes','saques','juros','ajustes','final']:
                    assert moeda(d[k]) in txt, k
            bloco = [s.split() for s in txt.splitlines() if re.match(r'^\d\d/\d{4} -?[\d.]+,\d\d ', s)]
            if i > 1:
                k = len(linhas)
                assert 'Abertura R$ '+moeda(saldos[k]) in txt
                assert ('Saldo final' if k+len(bloco) == n else 'A transportar')+' R$ '+moeda(saldos[k+len(bloco)]) in txt
            linhas.extend(bloco)
            pg.close()
        assert len(linhas) == n, (len(linhas), n)
        for i, (l, r) in enumerate(zip(linhas, d['linhas'])):
            assert l == [r[0]]+[moeda(v) for v in r[1:]], (i, l, r)
        return len(pdf.pages)


paginas = meses = 0
for nome in [k+'-guiado' for k in guiados]+['roteiroReal-'+m for m in ('anual','fixo','mensal')]:
    dados = json.loads((pasta/(nome+'.json')).read_text(encoding='utf8'))
    conferir(dados)
    paginas += ler_pdf(pasta/(nome+'.pdf'), dados)
    meses += len(dados['linhas'])
    print(nome, 'OK', flush=True)
print(paginas, 'folhas A4,', meses, 'meses,', meses+12, 'pontos')
