# Livra.me · JeanCarloEM.com · https://github.com/livra-me/core · MPL-2.0 · FT-016 N12
"""Confere a matriz compilada e executa a ABI nativa na arquitetura do hospedeiro."""
from ctypes import CDLL, CFUNCTYPE, c_double, c_uint32
from pathlib import Path
from platform import machine, system
from struct import unpack_from
import json
import random
import sys
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'scripts'))
from evidencias import conferir_armv7


def biblioteca(alvo):
    """Exige o formato e a máquina declarados, inclusive nos alvos cruzados."""
    cpu, so = alvo.split('-')
    sufixo = {'windows': 'dll', 'macos': 'dylib'}.get(so, 'so')
    arquivo = Path('dist/core/nativos', f'livra-{alvo}.{sufixo}')
    b = arquivo.read_bytes()
    if alvo=='arm32-linux':
        conferir_armv7(b)
    if so == 'windows':
        pe = unpack_from('<I', b, 60)[0]
        assert b[:2] == b'MZ' and b[pe:pe+4] == b'PE\0\0'
        assert unpack_from('<H', b, pe+4)[0] == {'x86': 332, 'x64': 34404, 'arm64': 43620}[cpu]
        assert arquivo.with_suffix('.lib').read_bytes().startswith(b'!<arch>')
    elif so == 'macos':
        assert unpack_from('<II', b) == (0xfeedfacf, {'x64': 0x1000007, 'arm64': 0x100000c}[cpu])
        assert unpack_from('<I', b, 12)[0] == 6
    else:
        assert b[:4] == b'\x7fELF' and b[4] == (2 if cpu.endswith('64') else 1)
        assert unpack_from('<HH', b, 16) == (3, {'x86': 3, 'x64': 62, 'arm32': 40, 'arm64': 183}[cpu])
    for funcao in (b'fase', b'livra_executar', b'livra_dados', b'livra_tamanho', b'livra_liberar',
                   b'livra_controle_novo',b'livra_controle_liberar',b'livra_cancelar',b'livra_executar_controlado'):
        assert funcao+b'\0' in b, (alvo,funcao)
    return arquivo.resolve()


def verificar(arquivo):
    """Compara cada linha com e sem callback, incluindo virada de ano e saques."""
    callback = CFUNCTYPE(None, c_double, c_double, c_double)
    fase = CDLL(str(arquivo)).fase
    fase.argtypes = [c_double, c_double, c_uint32, c_double, c_double, callback]
    fase.restype = c_double
    gerador = random.Random(1947)
    for n in [0, 1, 12, 13, 1440] + [gerador.randrange(180) for _ in range(128)]:
        i, c = gerador.uniform(-.02, .02), gerador.uniform(-.1, .1)
        s, p = 1000., gerador.uniform(-200., 200.)
        entrada = (s, p, n, i, c)
        real, esperado = [], []
        for t in range(n):
            if t and t % 12 == 0:
                p += p * c
            juros = s * i
            s = s + juros + p
            esperado.append((s, juros, p))
        assert fase(*entrada, callback(lambda *linha: real.append(linha))) == s
        assert real == esperado
        assert fase(*entrada, callback()) == s


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Executar sem -O para verificar as asserções.')
    alvos = json.loads(Path('config/alvos-core.json').read_text(encoding='utf8'))
    arquivos = {k: biblioteca(k) for k in alvos}
    cpu = {'amd64': 'x64', 'x86_64': 'x64', 'i686': 'x86', 'aarch64': 'arm64', 'armv7l': 'arm32'}
    so = {'Darwin': 'macos'}.get(system(), system().lower())
    host = cpu.get(machine().lower(), machine().lower()) + '-' + so
    verificar(arquivos[host])
    print(len(arquivos), 'formatos conferidos, 133 fluxos executados em', host)
