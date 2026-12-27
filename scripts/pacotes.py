# Livra.me · MPL-2.0 · A15–16
"""Gera os ZIPs por destino e prepara o histórico de navegador para Pages."""
from hashlib import sha256
from pathlib import Path
from zipfile import ZipFile, ZipInfo, ZIP_DEFLATED
import json
import re
import sys

saida = Path('dist/core')
alvos = json.loads(Path('config/alvos-core.json').read_bytes())
web = 'livra-wasm32-browser.zip'


def exigir(ok, nome):
    if not ok:
        raise ValueError(nome)


def empacotar(nome, pasta, arquivos):
    conteudo = {n: (saida / pasta / n).read_bytes() for n in arquivos}
    conteudo['LICENSE'] = (Path('LICENSE').read_bytes() + b'\n\n' +
                            Path('docs/licencas-rust.txt').read_bytes())
    with ZipFile(saida / nome, 'w') as z:
        for n, b in sorted(conteudo.items()):
            z.writestr(ZipInfo(n), b, compress_type=ZIP_DEFLATED, compresslevel=9)


def gerar():
    dados = json.loads((saida / 'browser.json').read_bytes())
    for n, meta in dados.items():
        exigir(re.fullmatch(r'[\w-]+\.(js|d\.ts)|motor\.wasm', n), n)
        exigir(sha256((saida / 'browser' / n).read_bytes()).hexdigest() == meta['sha256'], n)
    exigir({'motor.wasm', 'livra.js', 'motor.js', 'livra.d.ts', 'motor.d.ts'} <= dados.keys(), web)
    empacotar(web, 'browser', dados)
    for alvo in alvos:
        sufixos = {'windows': ['dll', 'lib'], 'macos': ['dylib']}.get(alvo.split('-')[1], ['so'])
        base = 'livra-' + alvo
        empacotar(base + '.zip', 'nativos', ['livra.h', *[base + '.' + s for s in sufixos]])


def distribuir(tipo):
    pastas = sorted(Path('dist/releases').glob('v*'))
    if tipo == 'nativos':
        versao = json.loads(Path('package.json').read_bytes())['version']
        pastas = [Path('dist/releases') / ('v' + versao)]
    exigir(pastas, 'Sem entrega')
    for pasta in pastas:
        exigir(re.fullmatch(r'v\d+\.\d+\.\d+', pasta.name), pasta)
        manifesto = json.loads((pasta / 'release.json').read_bytes())
        for item in manifesto['assets']:
            nome = item['name']
            if not nome.startswith('livra-') or not nome.endswith('.zip'):
                continue
            exigir(re.fullmatch(r'livra-[a-z0-9]+-[a-z]+\.zip', nome), nome)
            arquivo = pasta / nome
            exigir(sha256(arquivo.read_bytes()).hexdigest() == item['sha256'], arquivo)
            if (nome == web) != (tipo == 'cdn'):
                continue
            destino = Path('dist/cdn') / pasta.name if tipo == 'cdn' else saida / 'nativos'
            destino.mkdir(parents=True, exist_ok=True)
            with ZipFile(arquivo) as z:
                for n in z.namelist():
                    if n == 'LICENSE':
                        continue
                    padrao = r'[\w-]+\.(js|d\.ts)|motor\.wasm' if tipo == 'cdn' else r'livra\.h|livra-[\w-]+\.(dll|lib|dylib|so)'
                    exigir(re.fullmatch(padrao, n), n)
                    (destino / n).write_bytes(z.read(n))
        if tipo == 'cdn':
            exigir((Path('dist/cdn') / pasta.name / 'livra.js').is_file(), pasta)


if __name__ == '__main__':
    if len(sys.argv) == 1:
        gerar()
    elif sys.argv[1:] in (['cdn'], ['nativos']):
        distribuir(sys.argv[1])
    else:
        raise SystemExit('Use cdn ou nativos.')
