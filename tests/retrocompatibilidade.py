# Livra.me · JeanCarloEM.com · https://github.com/livra-me/core · MPL-2.0 · FT-025 N13
"""Compila somente contra a distribuição histórica e testa troca e retorno sem recompilar."""
from hashlib import sha256
from pathlib import Path
from tempfile import TemporaryDirectory
from zipfile import ZipFile
import json
import subprocess
import sys


def hash_arquivo(p):
    return sha256(p.read_bytes()).hexdigest()


def membro(zip_, nome):
    if zip_.namelist().count(nome)!=1:
        raise ValueError('Membro ausente ou duplicado '+nome)
    return zip_.read(nome)


def preparar(alvo, pasta):
    alvos=json.loads(Path('config/alvos-core.json').read_bytes())
    if alvo not in alvos:
        raise ValueError('Alvo inválido')
    so=alvo.split('-')[1]
    base='livra-'+alvo
    nome=base+{'windows':'.dll','macos':'.dylib'}.get(so,'.so')
    anterior=Path('dist/releases/v0.1.22',base+'.zip')
    manifesto=json.loads(anterior.with_name('release.json').read_bytes())
    item,=[a for a in manifesto['assets'] if a['name']==anterior.name]
    if manifesto['version']!='0.1.22' or item['sha256']!=hash_arquivo(anterior):
        raise ValueError('Pacote histórico divergente')
    with ZipFile(anterior) as z:
        (pasta/'livra.h').write_bytes(membro(z,'livra.h'))
        if so=='windows':
            (pasta/(base+'.lib')).write_bytes(membro(z,base+'.lib'))
        antigo=membro(z,nome)
    if b'livra_executar' in antigo or b'livra_executar' in (pasta/'livra.h').read_bytes():
        raise ValueError('Referência não é a ABI inicial')
    (pasta/nome).write_bytes(antigo)
    return nome,antigo


def testar(alvo, compilador, executor):
    so=alvo.split('-')[1]
    fonte=Path('tests/cliente_anterior.c').resolve()
    with TemporaryDirectory(dir='dist/core') as d:
        pasta=Path(d).resolve()
        nome,antigo=preparar(alvo,pasta)
        biblioteca=pasta/nome
        exe=pasta/('anterior.exe' if so=='windows' else 'anterior')
        if compilador[0].lower() in ('cl','cl.exe'):
            args=['/nologo','/std:c11','/O2','/DNDEBUG','/I.',str(fonte),
                  biblioteca.with_suffix('.lib').name,'/Fe:'+exe.name]
        else:
            link=[nome,'-Wl,-rpath,'+('@loader_path' if so=='macos' else '$ORIGIN')]
            if so=='windows':
                link=[biblioteca.with_suffix('.lib').name]
            args=['-std=c11','-DNDEBUG','-O2','-I.',str(fonte),*link,'-o',exe.name]
        subprocess.run([*compilador,*args],check=True,cwd=pasta,timeout=180)
        cliente=hash_arquivo(exe)
        pacote=Path('dist/core','livra-'+alvo+'.zip')
        digest=hash_arquivo(pacote)
        with ZipFile(pacote) as z:
            novo=membro(z,nome)
        if antigo==novo or b'livra_executar' not in novo:
            raise ValueError('Biblioteca candidata incorreta')
        for etapa,conteudo in [('anterior',antigo),('candidato',novo),('retorno',antigo)]:
            biblioteca.write_bytes(conteudo)
            if hash_arquivo(exe)!=cliente or biblioteca.read_bytes()!=conteudo:
                raise ValueError('Bytes divergentes antes da execução')
            programa='./'+exe.name if executor else str(exe)
            subprocess.run([*executor,programa],cwd=pasta,check=True,timeout=60)
            if hash_arquivo(exe)!=cliente or biblioteca.read_bytes()!=conteudo:
                raise ValueError('Bytes alterados durante a execução')
            print(alvo,etapa,'8 verificações, cliente',cliente,'biblioteca',hash_arquivo(biblioteca))
        if hash_arquivo(pacote)!=digest:
            raise ValueError('Pacote trocado')
        print('ABI anterior e retorno OK',alvo,digest)


if __name__=='__main__':
    alvo,*args=sys.argv[1:]
    if args[:1]==['--android']:
        pasta=Path(args[1])
        nome,_=preparar(alvo,pasta)
        print(nome)
    else:
        i=args.index('--') if '--' in args else len(args)
        testar(alvo,args[:i] or ['cc'],args[i+1:])
