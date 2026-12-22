# Livra.me · JeanCarloEM.com · FT-005 · I17
"""Extrai apenas as variações do benchmark em lâminas públicas ODbL."""
import csv
import hashlib
import io
import json
import sys
import urllib.request
import zipfile
from collections import Counter, defaultdict
from decimal import Decimal

INDICES = {"IBOVESPA": "ibov", "IFIX": "ifix", "IDIV": "idiv", "SP500 BR": "sp500"}


def ler(raw, data):
    arquivo = zipfile.ZipFile(io.BytesIO(raw))
    def registros(prefixo):
        nome = 'lamina_fi_' + prefixo + data + '.csv'
        if arquivo.getinfo(nome).file_size > 150_000_000:
            raise ValueError('Tamanho inesperado')
        with arquivo.open(nome) as f:
            yield from csv.DictReader(io.TextIOWrapper(f, encoding='latin1', newline=''), delimiter=';')

    def chave(r):
        return (r.get('CNPJ_FUNDO_CLASSE') or r.get('CNPJ_FUNDO'), r.get('ID_SUBCLASSE'), r['DT_COMPTC'])

    alvos = {}
    for r in registros(''):
        k = chave(r)
        if k[0] and k[2][:7].replace('-', '') == data:
            nome = INDICES.get(r['INDICE_REFER'].strip().upper())
            if nome:
                alvos[k] = nome if k not in alvos else None
    linhas = defaultdict(dict)
    for r in registros('rentab_mes_'):
        k = chave(r)
        if not alvos.get(k):
            continue
        try:
            mes = int(r['MES_RENTAB'])
            if not 1 <= mes <= int(data[4:]):
                continue  # o restante pertence ao ano anterior
            pontos = Decimal(r['PR_VARIACAO_INDICE_REFER_MES']) * 100
            if not pontos.is_finite() or not -10000 < pontos <= 10000 or pontos != int(pontos):
                raise ValueError()
            linhas[k][mes] = int(pontos) if mes not in linhas[k] else None
        except (ValueError, ArithmeticError, TypeError):
            linhas[k][0] = None

    return registros, chave, alvos, linhas


def extrair(raw, data):
    _, _, alvos, linhas = ler(raw, data)
    saida = {}
    for nome in INDICES.values():
        completas = [v for k, v in linhas.items() if alvos[k] == nome and len(v) == int(data[4:])
                     and None not in v.values() and any(v.values()) and list(v.values()).count(0) < 2]
        serie = []
        for m in range(1, int(data[4:]) + 1):
            votos = Counter(v[m] for v in completas)
            if not votos:
                break
            # Não aceitar um empate material. Tratar diferenças de até 0,01 p.p.
            # na publicação como arredondamento, escolhendo a menor moda.
            n = max(votos.values())
            modas = sorted(p for p, v in votos.items() if v == n)
            if modas[-1] - modas[0] > 1 or sum(v for p, v in votos.items() if abs(p-modas[0]) <= 1)*2 <= len(completas):
                break
            serie.append(modas[0])
        if len(serie) == int(data[4:]):
            saida[nome] = dict(a=serie, n=len(completas))
    return dict(data=data, sha256=hashlib.sha256(raw).hexdigest(), indices=saida)


def baixar(data):
    pasta = 'HIST/' if data < '201901' else ''
    url = 'https://dados.cvm.gov.br/dados/FI/DOC/LAMINA/DADOS/' + pasta + 'lamina_fi_' + data + '.zip'
    with urllib.request.urlopen(url, timeout=22) as resposta:
        if resposta.geturl() != url or resposta.status != 200:
            raise ValueError('Origem inesperada')
        raw = resposta.read(32_000_001)
        if len(raw) > 32_000_000:
            raise ValueError('Arquivo excessivo')
    return raw


if __name__ == '__main__':
    saida = []
    for data in sys.argv[1:]:
        if not (data.isdigit() and len(data) == 6 and 1 <= int(data[4:]) <= 12):
            raise ValueError('Competência inválida')
        try:
            saida.append(extrair(baixar(data), data))
        except Exception as erro:
            print('CVM', data, type(erro).__name__, file=sys.stderr)
    print(json.dumps(saida, separators=(',', ':')))
