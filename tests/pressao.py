# Livra.me · JeanCarloEM.com · https://github.com/livra-me/core · MPL-2.0 · FT-025 N15
"""Série máxima no cliente C, com limite aplicado somente ao processo testado."""
import json
from pathlib import Path
import re
import subprocess
import sys
from tempfile import TemporaryDirectory
from zipfile import ZipFile
from gabarito import suite
sys.path.insert(0, str(Path(__file__).resolve().parents[1]/'scripts'))
from evidencias import decodificar, exigir, validar_resposta


def testar(alvo, cliente):
    casos, _ = suite()
    original, = [c for c in casos if c['id']=='prazo-1440']
    caso = {**original, 'entrada': {**original['entrada'], 'serie': True}}
    pedido = dict(operacao=caso['operacao'], entrada=caso['entrada'], extra='')
    pedido['extra'] = 'a'*(2**20-len(json.dumps(pedido)))
    linha = json.dumps(pedido).encode()
    exigir(len(linha)==2**20, 'pedido de 1 MiB')
    curto = b'{"operacao":"duracao","entrada":{"atual":120,"final":480}}\n'
    pacote = Path('dist/core', 'livra-'+alvo+'.zip')
    linux = alvo=='x64-linux'
    exigir(linux or alvo in ('x64-windows','x86-windows'), 'alvo de pressão')
    nome = pacote.stem+('.so' if linux else '.dll')
    comando = ['prlimit','--as=67108864:67108864','--'] if linux else []
    with TemporaryDirectory(dir='dist/core') as tmp, ZipFile(pacote) as z:
        lib = Path(tmp)/nome
        lib.write_bytes(z.read(nome))
        proc = subprocess.run([*comando, str(Path(cliente).resolve()), str(lib.resolve())],
                              input=(linha+b'\n')*8+curto, stdout=subprocess.PIPE,
                              check=True, timeout=90)
    respostas = proc.stdout.splitlines()
    exigir(len(respostas)==10 and respostas[-2]==b'360', 'chamada curta após a série')
    exigir(re.fullmatch(rb'pico_bytes=[1-9][0-9]*', respostas[-1]), 'pico de memória')
    for resposta in respostas[:-2]:
        exigir(resposta==respostas[0], 'resposta não determinística')
        validar_resposta(alvo, caso, decodificar(resposta))
    print(alvo, '8 séries de 1441 posições e chamada curta', respostas[-1].decode())


if __name__=='__main__':
    testar(*sys.argv[1:])
