# Livra.me · JeanCarloEM.com · https://github.com/livra-me/core · MPL-2.0 · A17–20
"""Autoriza exclusivamente os bytes qualificados. Sem rede, escrita ou fallback."""
import hashlib
import math
import re
import sys
from pathlib import Path
from zipfile import ZipFile

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / 'tests'))
from gabarito import suite
from auxiliares import auxiliares, assinatura
from cliente import historico
from evidencias import conferir_armv7, decodificar, exigir, igual, validar_resposta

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


def ler(p, esperado=None):
    exigir(p.is_file() and not p.is_symlink(), 'arquivo ausente ou indireto '+p.name)
    dados = p.read_bytes()
    if esperado is not None:
        exigir(hashlib.sha256(dados).hexdigest()==esperado, 'hash incorreto '+p.name)
    return decodificar(dados)


def texto(valor):
    """Não aceitar booleanos, campos em branco ou estruturas como identificação."""
    return isinstance(valor, str) and bool(valor.strip())


def medicao(valor):
    """Distinguir um resultado zero de um recipiente vazio ou só com nulos."""
    if isinstance(valor, dict):
        return any(texto(k) and medicao(v) for k, v in valor.items())
    if isinstance(valor, list):
        return any(map(medicao, valor))
    return texto(valor) or type(valor) in (int, float) and math.isfinite(valor)


def provas(m, pasta, digest_aux):
    """A18. O manifesto guarda os hashes de relatórios distintos, sem caminhos externos."""
    exigir(pasta.is_dir() and not pasta.is_symlink(), 'pasta de evidências')
    refs = m['provas']
    exigir(isinstance(refs,dict) and set(refs)==PROVAS, 'conjunto de provas')
    for nome, sha in refs.items():
        exigir(isinstance(sha,str) and re.fullmatch('[0-9a-f]{64}',sha), nome+' sem relatório')
        dados=ler(pasta/(nome+'.json'),sha)
        exigir(dados.get('prova')==nome and dados.get('estado')=='aprovado',nome+' reprovado')
        for campo in ('commit','versao','suite','pacotes'):
            exigir(dados.get(campo)==m[campo],nome+' divergente em '+campo)
        itens=dados.get('resultados')
        exigir(isinstance(itens,list) and itens,nome+' sem medições')
        ids=set()
        for item in itens:
            id=item.get('id')
            exigir(texto(id) and id==id.strip() and id not in ids,nome+' ID inválido')
            ids.add(id)
            exigir(item.get('estado')=='aprovado' and isinstance(item.get('observado'),dict)
                   and medicao(item['observado']),nome+' sem resultado bruto aprovado '+id)
        if nome=='oraculo':
            # A aprovação documentada é específica da suíte e das fichas, não do plano.
            exigir(texto(dados.get('revisaoIndependente')) and texto(dados.get('aceite'))
                   and dados.get('assinaturaAuxiliares')==digest_aux, 'oráculo sem revisão ou aceite vinculado')
        if nome=='ci':
            exigir(texto(dados.get('execucao')) and dados.get('conclusao')=='success',
                   'CI sem execução aprovada')
            exigir(ids==CANAIS and all(i['observado'].get('conclusao')=='success' for i in itens),
                   'CI incompleta ou com falha')


def digest(p):
    return hashlib.sha256(p.read_bytes()).hexdigest()


def pacote(alvo):
    return 'livra-'+alvo+'.zip' if alvo in NATIVOS else WEB


def conferir(m, alvos, casos, suite_hash, hashes, pasta):
    """Confere evidências de cada operação, mesmo em retomadas."""
    exigir(set(alvos) == NATIVOS and len(set(alvos.values())) == 13, 'matriz de alvos')
    exigir(m['suite'] == suite_hash and m['pacotes'] == hashes, 'suíte ou pacote divergente')
    exigir(isinstance(m.get('commit'),str) and re.fullmatch('[0-9a-f]{40}',m['commit']), 'revisão inválida')
    exigir(set(m['destinos']) == CANAIS, 'destinos')
    esperados = {c['id']: c for c in casos}
    exigir(esperados and len(casos)==len(esperados), 'suíte vazia ou duplicada')
    # N2. Além do gabarito manual, exija igualdade dos demais dados públicos.
    # A ordem dos destinos no manifesto não define uma implementação de referência.
    extras = auxiliares()
    digest_a1 = assinatura(extras)
    provas(m, pasta, digest_a1)
    aux = {c['id']:c['esperado'] for c in extras}
    legado = [r for _,r in historico()]
    observados = {}
    for alvo, r in m['destinos'].items():
        exigir(r['sha256'] == hashes[pacote(alvo)] and r['suite'] == suite_hash, alvo+' obsoleto')
        exigir(r.get('commit') == m['commit'], alvo+' revisão')
        exigir(r.get('assinaturaAuxiliares') == digest_a1 and igual(r.get('auxiliares'),aux),
               alvo+' auxiliares')
        if alvo in NATIVOS:
            exigir(igual(r.get('legado'),legado), alvo+' regressões')
        exigir(r['target'] == alvos.get(alvo, alvo), alvo+' arquitetura')
        exigir(r['execucao'] in ('hardware', 'emulacao') and r['fallback'] is False, alvo+' execução')
        exigir(all(texto(r.get(c)) for c in ('ambiente','compilador','comando','dispositivo','so','abi','opcoes')),
               alvo+' evidência')
        for campo in ('memoria','tempo'):
            valor=r.get(campo)
            exigir(type(valor) in (int,float) and math.isfinite(valor) and valor>0, alvo+' '+campo)
        exigir(set(r['casos']) == set(esperados), alvo+' IDs ausentes ou extras')
        for id, c in esperados.items():
            item = r['casos'][id]
            exigir(item['estado'] == 'aprovado' and item['operacao'] == c['operacao'], alvo+' '+id)
            validar_resposta(alvo, c, item['observado'])
            dados = {k:v for k,v in item['observado'].items()
                     if k not in ('motor','passos','avaliacoes')}
            if id not in observados:
                observados[id] = (alvo,dados)
            else:
                origem, anterior = observados[id]
                exigir(igual(anterior,dados), id+' resposta divergente entre '+origem+' e '+alvo)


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
            if a=='arm32-linux':
                conferir_armv7(binario)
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
    conferir(evidencia, alvos, *suite(), hashes, ROOT/'homologacao'/('v'+versao))


if __name__ == '__main__':
    validar(sys.argv[1])
