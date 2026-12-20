"""FT-009 | Oráculo independente dos downloads de validar-pdf.cjs, bases diversas."""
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
    mes_base, ano_base = map(int, d["base"].split("/"))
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
        ano, mes = divmod(ano_base*12+mes_base-1+m, 12)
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


def ler_colunas(pg, linhas, saldos):
    """Reconstruir cada registro pela abertura e pelo fluxo assinado impresso."""
    for lado, x in enumerate((32, 304)):
        recorte = pg.crop((x, 86, x+259, 754))
        partes = recorte.extract_text().splitlines()
        inicio = len(linhas)
        fim = inicio+len(partes)-3
        assert partes[0] == f'Meses {inicio+1} a {fim} Abertura R$ '+moeda(saldos[inicio])
        assert partes[1] == 'Mês Fluxo Correção* Juros Ajuste Saldo'
        assert 0 < fim-inicio <= 56
        transporte = 'Para a coluna à direita' if not lado else (
            'Saldo final' if fim == len(saldos)-1 else 'Para a próxima página')
        assert partes[-1] == transporte+' R$ '+moeda(saldos[fim])
        anterior = saldos[inicio]
        for registro in partes[2:-1]:
            data, fluxo, cor, juros, ajuste, saldo = registro.split()
            assert fluxo[0] in '+-'
            a, s = (fluxo[1:], '0,00') if fluxo[0] == '+' else ('0,00', fluxo[1:])
            linhas.append([data, moeda(anterior), a, s, cor, juros, ajuste, saldo])
            def centavos(v):
                return int(v.replace('.', '').replace(',', ''))
            anterior += centavos(fluxo)+centavos(juros)+centavos(ajuste)
            assert anterior == centavos(saldo)
        assert anterior == saldos[fim]
        # Separação entre campos e linhas no PDF gerado, em pontos A4.
        palavras = recorte.extract_words(x_tolerance=1)
        datas = [p for p in palavras if re.fullmatch(r'\d{2}/\d{4}', p['text'])]
        assert len(datas) == fim-inicio
        assert all(b['top']-a['top'] >= 11.04 for a,b in zip(datas,datas[1:]))
        for data in datas:
            linha = [p for p in palavras if abs(p['top']-data['top']) < 1]
            assert len(linha) == 6 and min(p['height'] for p in linha) >= 8.69
            assert all(b['x0']-a['x1'] >= 3.99 for a,b in zip(linha,linha[1:]))


def ler_pdf(arquivo, d):
    saldos = [d['inicial']] + [r[-1] for r in d['linhas']]
    n, pico = len(saldos)-1, max(saldos)
    with pdfplumber.open(arquivo) as pdf:
        dupla = d['na'] > 0 and n > 52
        capacidade = 112 if dupla else 52
        assert len(pdf.pages) == (1 if n <= 15 else 1+(n+capacidade-1)//capacidade)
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
            if dupla and i > 1:
                ler_colunas(pg, linhas, saldos)
                pg.close()
                continue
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


def ler_resumo(arquivo, mensal, d):
    # Agrupamento independente do JS. Datas e centavos já verificados pelo oráculo.
    grupos = {}
    for mes in d['linhas']:
        grupos.setdefault(mes[0][3:], []).append(mes)
    esperado = []
    abertura = d['inicial']
    for ano, periodo in grupos.items():
        assert periodo[0][1] == abertura
        soma = [sum(m[i] for m in periodo) for i in range(2,7)]
        fim = periodo[-1][7]
        assert fim == abertura+soma[0]-soma[1]+soma[3]+soma[4]
        esperado.append([ano, periodo[0][0][:2]+'-'+periodo[-1][0][:2]] +
                        [moeda(v) for v in [abertura, *soma, fim]])
        abertura = fim
    assert abertura == d['final']
    if d['base'] == '06/2027':
        assert len(grupos) == 66 and len(grupos['2027']) == len(grupos['2092']) == 6
        assert all(any(m[k] for m in grupos['2047']) for k in (2,3))
    lidas = []
    with pdfplumber.open(arquivo) as pdf, pdfplumber.open(mensal) as original:
        assert len(pdf.pages) == 1+(max(0,len(grupos)-14)+51)//52
        assert pdf.pages[0].curves[0]['pts'] == original.pages[0].curves[0]['pts']
        for i, pg in enumerate(pdf.pages, 1):
            assert abs(pg.width-595.28)<.01 and abs(pg.height-841.89)<.01
            assert all(c['x0']>=30 and c['x1']<=565 and c['top']>=26 and c['bottom']<815 for c in pg.chars)
            txt = pg.extract_text()
            assert 'EXTRATO ANUAL' in txt and f'Página {i} de {len(pdf.pages)}' in txt
            if i == 1:
                for k in ['inicial','aportes','saques','juros','ajustes','final']:
                    assert moeda(d[k]) in txt
            else:
                assert 'Abertura R$ '+lidas[-1][-1] in txt
            bloco = [s.split() for s in txt.splitlines() if re.match(r'^\d{4} \d\d-\d\d ', s)]
            assert 0 < len(bloco) <= (14 if i == 1 else 52)
            lidas.extend(bloco)
            assert ('Saldo final' if i==len(pdf.pages) else 'A transportar')+' R$ '+bloco[-1][-1] in txt
            palavras = pg.extract_words(x_tolerance=1)
            anos = [p for p in palavras if re.fullmatch(r'\d{4}', p['text']) and p['x0']==37]
            assert len(anos) == len(bloco)
            for ano in anos:
                linha = [p for p in palavras if abs(p['top']-ano['top'])<1]
                assert len(linha) == 9 and min(p['height'] for p in linha) >= 8.69
                assert all(b['x0']-a['x1']>=3.9 for a,b in zip(linha,linha[1:]))
        assert lidas == esperado
        return len(pdf.pages),len(lidas)


paginas = meses = resumos = anos = 0
nomes = [k+'-guiado' for k in guiados]+['roteiroReal-'+m for m in ('anual','fixo','mensal','anual-junho')]
for nome in nomes:
    dados = json.loads((pasta/(nome+'.json')).read_text(encoding='utf8'))
    assert dados['base'] == ('06/2027' if nome.endswith('junho') else '12/2026' if dados['na'] else '12/2025')
    conferir(dados)
    mensal = pasta/(nome+'.pdf')
    paginas += ler_pdf(mensal, dados)
    folhas, registros = ler_resumo(pasta/(nome+'-resumo.pdf'), mensal, dados)
    resumos += folhas
    anos += registros
    meses += len(dados['linhas'])
    print(nome, 'OK', flush=True)
print(paginas, 'folhas mensais,', resumos, 'folhas anuais,', meses, 'meses,', anos, 'linhas anuais,', meses+len(nomes), 'pontos por formato')
