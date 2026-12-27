# Livra.me · JeanCarloEM.com · https://github.com/livra-me/core · MPL-2.0 · FT-025
"""Reavalia as respostas brutas dos clientes web, sem executar a calculadora."""
from pathlib import Path
import sys
import os
import json
from hashlib import sha256
from gabarito import suite
from auxiliares import auxiliares, assinatura
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'scripts'))
from evidencias import decodificar, exigir, igual, validar_resposta


def validar(alvo, raw):
    exigir(alvo in ('ts','wasm','worker','rust'),'canal web desconhecido')
    saidas=decodificar(raw)
    casos, digest=suite()
    exigir(set(saidas)=={v['id'] for v in casos},'IDs web incorretos')
    for v in casos:
        validar_resposta(alvo,v,saidas[v['id']])
    if os.environ.get('LIVRA_REGISTRAR')=='1':
        pasta=Path('dist/provas')
        pasta.mkdir(exist_ok=True,parents=True)
        arquivo=Path('dist/core/livra-wasm32-browser.zip')
        rel=dict(commit=os.environ.get('GITHUB_SHA'),target=alvo,suite=digest,fallback=False,
                 sha256=None if alvo=='rust' else sha256(arquivo.read_bytes()).hexdigest(),
                 casos={v['id']:dict(estado='aprovado',operacao=v['operacao'],observado=saidas[v['id']])
                        for v in casos})
        (pasta/(alvo+'.json')).write_text(json.dumps(rel),encoding='utf8')


def anexar(alvo, raw):
    exigir(alvo in ('ts','wasm','worker','rust'),'canal desconhecido')
    extras=auxiliares()
    observado=decodificar(raw)
    exigir(igual(observado,{c['id']:c['esperado'] for c in extras}),alvo+' auxiliares')
    p=Path('dist/provas')/(alvo+'.json')
    rel=decodificar(p.read_bytes())
    exigir(rel['commit']==os.environ['GITHUB_SHA'] and rel['target']==alvo,alvo+' revisão')
    rel.update(assinaturaAuxiliares=assinatura(extras),auxiliares=observado)
    p.write_text(json.dumps(rel),encoding='utf8')


if __name__=='__main__':
    if sys.argv[2:]==['aux']:
        anexar(sys.argv[1],sys.stdin.buffer.read())
    else:
        validar(sys.argv[1],sys.stdin.buffer.read())
