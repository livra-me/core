# Livra.me · JeanCarloEM.com · https://github.com/livra-me/core · MPL-2.0 · FT-025 N15
"""Executa a suíte pelo cliente C contra um único pacote final, também sob emulação."""
import json
import os
import platform
import re
import subprocess
import sys
import time
from hashlib import sha256
from pathlib import Path
from tempfile import TemporaryDirectory
from zipfile import ZipFile
from gabarito import suite
from auxiliares import auxiliares, assinatura
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'scripts'))
from evidencias import decodificar, igual, validar_resposta


def historico():
    """Regressão de esquema e dados antigos separada das respostas manuais."""
    p=dict(mi=0,i=.01,cm=0,ca=0,pm=100,pa=100,nm=12,na=12,mf=0,x0=0,idade=480,corrigir=0)
    familia={'fv':dict(p,mi=100),'pm':dict(p,na=0,pa=0,mf=1200),'pa':p,'na':p,
             'xai':p,'nmflex':dict(p,na=24),'nmx':dict(p,mf=1200)}
    arquivo=(Path(__file__).resolve().parent/'__snapshots__/compatibilidade.test.ts.snap').read_text(encoding='utf8')
    linhas=dict(re.findall(r'de (\w+) sem banco ou servidor 1.*?= `"(.*)"`;',arquivo))
    if set(linhas)!=set(familia):
        raise ValueError('Inventário legado incompleto')
    for nome,parametros in familia.items():
        yield dict(operacao='executarCompatibilidade',entrada=dict(nome=nome,parametros=parametros,
                   sugestao={'i':.012})),json.loads(linhas[nome])


def executar(alvo, comando, glibc=None):
    """O comando inclui o emulador opcional e termina com o executável de teste."""
    targets = json.loads(Path('config/alvos-core.json').read_bytes())
    arquivo = Path('dist/core', 'livra-'+alvo+'.zip')
    nome = arquivo.stem + {'windows':'.dll','macos':'.dylib'}.get(alvo.split('-')[1], '.so')
    casos, digest = suite()
    linhas = ''.join(json.dumps({k:v[k] for k in ('operacao','entrada','cancelado') if k in v})+'\n' for v in casos)
    legado=list(historico())
    linhas+=''.join(json.dumps(req)+'\n' for req,_ in legado)
    extras=auxiliares()
    linhas+=''.join(json.dumps({k:c[k] for k in ('operacao','entrada')})+'\n' for c in extras)
    pacote = sha256(arquivo.read_bytes()).hexdigest()
    with TemporaryDirectory(dir='dist/core') as pasta, ZipFile(arquivo) as z:
        if z.namelist().count(nome)!=1:
            raise ValueError('Biblioteca ausente ou duplicada')
        lib=Path(pasta)/nome
        lib.write_bytes(z.read(nome))
        inicio=time.monotonic()
        proc=subprocess.run([*comando,str(lib.resolve())],input=linhas.encode(),
                            stdout=subprocess.PIPE,timeout=600,check=True)
        duracao=time.monotonic()-inicio
    saida=proc.stdout.splitlines()
    pico=re.fullmatch(rb'pico_bytes=([0-9]+)',saida.pop())
    if not pico or int(pico[1])<=0:
        raise ValueError('Pico de memória ausente')
    if len(saida)!=len(casos)+len(legado)+len(extras):
        raise ValueError('Resultado incompleto')
    for (req,esperado),line in zip(legado,saida[len(casos):]):
        if not igual(decodificar(line),esperado):
            raise ValueError('Divergência histórica em '+req['entrada']['nome'])
    aux={}
    for c,line in zip(extras,saida[len(casos)+len(legado):]):
        observado=decodificar(line)
        if not igual(observado,c['esperado']):
            raise ValueError(f"{c['id']} {c['operacao']} divergente: {observado}")
        aux[c['id']]=observado
    resultados={}
    for v,line in zip(casos,saida):
        id=v['id']
        r=decodificar(line)
        validar_resposta(alvo,v,r)
        resultados[id]=dict(estado='aprovado',operacao=v['operacao'],observado=r)
    if sha256(arquivo.read_bytes()).hexdigest()!=pacote:
        raise ValueError('Pacote alterado durante a execução')
    emulado=alvo.endswith('-android') or any('qemu-' in a for a in comando)
    relatorio=dict(suite=digest,sha256=pacote,target=targets[alvo],fallback=False,
                   commit=os.environ.get('GITHUB_SHA'),execucao='emulacao' if emulado else 'hardware',
                   memoria=int(pico[1]),medida='pico de memória residente do processo em bytes',
                   apiAndroid=os.environ.get('API_ANDROID'),glibc=glibc,arquiteturaHost=platform.machine(),
                   legado=[decodificar(l) for l in saida[len(casos):len(casos)+len(legado)]],
                   auxiliares=aux,assinaturaAuxiliares=assinatura(extras),
                   comando=comando,tempo=duracao,ambiente=platform.platform(),casos=resultados)
    pasta=Path(os.environ.get('LIVRA_PASTA_PROVAS','dist/provas'))
    pasta.mkdir(exist_ok=True)
    (pasta/(alvo+'.json')).write_text(json.dumps(relatorio),encoding='utf8')
    print(alvo,len(resultados),'casos + 7 regressões +',len(aux),'auxiliares pelo cliente C',round(duracao,3),'s',pacote)


if __name__=='__main__':
    if len(sys.argv)<3:
        raise SystemExit('Uso: python -B tests/cliente.py alvo [emulador ...] cliente')
    executar(sys.argv[1],sys.argv[2:])
