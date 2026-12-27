# Livra.me · JeanCarloEM.com · https://github.com/livra-me/core · MPL-2.0 · A17–20
"""Autoriza exclusivamente os bytes qualificados. Sem rede, escrita ou fallback."""
import hashlib
import json
import math
import re
import sys
from pathlib import Path
from zipfile import ZipFile

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / 'tests'))
from gabarito import suite

WEB = 'livra-wasm32-browser.zip'
MATRIZ = {
    'windows': ('x86', 'x64', 'arm64'),
    'linux': ('x86', 'x64', 'arm32', 'arm64'),
    'macos': ('x64', 'arm64'),
    'android': ('x86', 'x64', 'arm32', 'arm64'),
}
NATIVOS = {cpu+'-'+so for so, cpus in MATRIZ.items() for cpu in cpus}
CANAIS = NATIVOS | {'wasm', 'worker', 'ts', 'rust'}
PROVAS = {'retrocompatibilidade', 'oraculo', 'memoria', 'concorrencia', 'cancelamento',
          'cobertura', 'desempenho', 'reversao', 'controles', 'autonomia', 'ci'}


def exigir(ok, motivo):
    if not ok:
        raise ValueError('Release bloqueada · '+motivo)


def unicos(pares):
    """Impede que uma chave repetida oculte falha, caso ou destino."""
    saida = {}
    for k, v in pares:
        exigir(k not in saida, 'chave duplicada '+k)
        saida[k] = v
    return saida


def ler(p):
    exigir(p.is_file() and not p.is_symlink(), 'arquivo ausente ou indireto '+p.name)
    return json.loads(p.read_bytes(), object_pairs_hook=unicos)


def digest(p):
    return hashlib.sha256(p.read_bytes()).hexdigest()


def pacote(alvo):
    return 'livra-'+alvo+'.zip' if alvo in NATIVOS else WEB


def conferir(m, alvos, casos, suite_hash, hashes):
    """Confere evidências de cada operação, mesmo em retomadas."""
    exigir(set(alvos) == NATIVOS and len(set(alvos.values())) == 13, 'matriz de alvos')
    exigir(m['suite'] == suite_hash and m['pacotes'] == hashes, 'suíte ou pacote divergente')
    exigir(set(m['provas']) == PROVAS and all(p is True for p in m['provas'].values()), 'provas')
    exigir(set(m['destinos']) == CANAIS, 'destinos')
    esperados = {c['id']: c for c in casos}
    exigir(esperados and len(casos)==len(esperados), 'suíte vazia ou duplicada')
    for alvo, r in m['destinos'].items():
        exigir(r['sha256'] == hashes[pacote(alvo)] and r['suite'] == suite_hash, alvo+' obsoleto')
        exigir(r['target'] == alvos.get(alvo, alvo), alvo+' arquitetura')
        exigir(r['execucao'] in ('hardware', 'emulacao') and r['fallback'] is False, alvo+' execução')
        exigir(all(r.get(c) for c in ('ambiente','compilador','comando')), alvo+' evidência')
        for campo in ('memoria','tempo'):
            valor=r.get(campo)
            exigir(type(valor) in (int,float) and math.isfinite(valor) and valor>0, alvo+' '+campo)
        exigir(set(r['casos']) == set(esperados), alvo+' IDs ausentes ou extras')
        for id, c in esperados.items():
            item = r['casos'][id]
            exigir(item['estado'] == 'aprovado' and item['operacao'] == c['operacao'], alvo+' '+id)
            exigir(item['observado'] == c['esperado'], alvo+' '+id+' divergente')


def validar(versao):
    """Recalcula hashes dos próprios ZIPs e rejeita o contrato limitado a fase."""
    exigir(re.fullmatch(r'\d+\.\d+\.\d+', versao), 'versão')
    pasta = ROOT/'dist/releases'/('v'+versao)
    m = ler(pasta/'release.json')
    exigir(m['version'] == versao == ler(ROOT/'package.json')['version'], 'versão divergente')
    alvos = ler(ROOT/'config/alvos-core.json')
    hashes = {}
    for item in m['assets']:
        nome = item['name']
        exigir(re.fullmatch(r'[a-zA-Z0-9._-]+', nome) and nome not in hashes, 'anexo duplicado ou inválido')
        p = pasta/nome
        exigir(p.is_file() and not p.is_symlink() and p.stat().st_size == item['size'] and
               digest(p) == item['sha256'], nome)
        hashes[nome] = item['sha256']
    exigir({n for n in hashes if n.endswith('.zip')} == {pacote(a) for a in CANAIS}, 'pacotes')
    for a in sorted(NATIVOS | {'wasm'}):
        with ZipFile(pasta/pacote(a)) as z:
            exigir(len(z.namelist()) == len(set(z.namelist())), 'entradas duplicadas')
            ext = {'windows':'dll','macos':'dylib'}.get(a.split('-')[-1],'so')
            arquivo = 'motor.wasm' if a == 'wasm' else f'livra-{a}.{ext}'
            binario=z.read(arquivo)
            simbolos=['fase','livra_executar','livra_dados','livra_tamanho','livra_liberar',
                      'livra_executar_controlado','livra_cancelar','livra_controle_liberar','livra_controle_novo']
            if a=='wasm':
                simbolos+=['livra_reservar','livra_devolver']
                exigir({'motor.js','livra.js','livra.d.ts','motor.d.ts'}<=set(z.namelist()),'web incompleta')
            else:
                cabecalho=z.read('livra.h')
                exigir(all(s.encode() in cabecalho for s in simbolos), a+' cabeçalho')
            exigir(all(s.encode() in binario for s in simbolos), a+' sem contrato integral')
    evidencia = ler(ROOT/'homologacao'/('v'+versao+'.json'))
    exigir(evidencia['commit'] == m['commit'] and evidencia['versao'] == versao, 'revisão divergente')
    conferir(evidencia, alvos, *suite(), hashes)


if __name__ == '__main__':
    validar(sys.argv[1])
