# Livra.me · JeanCarloEM.com · https://github.com/livra-me/core · MPL-2.0 · FT-025
"""Reavalia as respostas brutas dos clientes web, sem executar a calculadora."""
from pathlib import Path
import sys
from gabarito import suite
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'scripts'))
from evidencias import decodificar, exigir, validar_resposta


def validar(alvo, raw):
    exigir(alvo in ('ts','wasm','worker'),'canal web desconhecido')
    saidas=decodificar(raw)
    casos, _=suite()
    exigir(set(saidas)=={v['id'] for v in casos},'IDs web incorretos')
    for v in casos:
        validar_resposta(alvo,v,saidas[v['id']])


if __name__=='__main__':
    validar(sys.argv[1],sys.stdin.buffer.read())
