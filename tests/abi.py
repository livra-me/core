# Livra.me · JeanCarloEM.com · https://github.com/livra-me/core · MPL-2.0 · FT-025 N15
"""Exercita a ABI nativa sem importar JS, TS ou bibliotecas de cálculo."""
import ctypes as c
import json
from pathlib import Path
import platform
import threading
import time
import sys
import subprocess
from zipfile import ZipFile
from tempfile import TemporaryDirectory
from gabarito import suite


def cliente(arquivo):
    """Configura larguras nativas e copia bytes antes de liberar a resposta."""
    lib=c.CDLL(str(Path(arquivo).resolve()))
    for nome, args, retorno in [
        ('livra_executar',[c.c_char_p, c.c_size_t],c.c_void_p),
        ('livra_dados',[c.c_void_p],c.c_void_p),
        ('livra_tamanho',[c.c_void_p],c.c_size_t),
        ('livra_liberar',[c.c_void_p],None),
        ('livra_controle_novo',[],c.c_void_p),
        ('livra_controle_liberar',[c.c_void_p],None),
        ('livra_cancelar',[c.c_void_p],None),
        ('livra_executar_controlado',[c.c_char_p,c.c_size_t,c.c_void_p],c.c_void_p)]:
        fn=getattr(lib,nome)
        fn.argtypes=args
        fn.restype=retorno
    assert not lib.livra_executar(None,0)
    assert not lib.livra_executar(b'x',4*1024*1024+1)

    # Busca longa em duas fases. A chamada externa de ctypes libera o GIL.
    pedido=json.dumps(dict(operacao='projetar',entrada=dict(versao=2,perfil='2.2',relacao='renda',
        base='futura',aporte='fixo',criterio='igual',data='2026-01',inflacaoMensal='0',
        dados=dict(mi='0',pa='100',pm='100',na=720,i='0',cm='0',ca='0')))).encode()
    ctrl=lib.livra_controle_novo()
    assert ctrl
    resultado=[]
    def longa():
        r=lib.livra_executar_controlado(pedido,len(pedido),ctrl)
        if r:
            try:
                resultado.append(json.loads(c.string_at(lib.livra_dados(r),lib.livra_tamanho(r))))
            finally:
                lib.livra_liberar(r)
    t=threading.Thread(target=longa)
    t.start()
    time.sleep(.02)
    lib.livra_cancelar(ctrl)
    t.join()
    lib.livra_controle_liberar(ctrl)
    assert len(resultado)==1 and resultado[0]['estado']=='cancelado' and resultado[0]['passos']>0
    print('Cancelamento cooperativo após',resultado[0]['passos'],'passos')

    def executar(v):
        dados=json.dumps(v,separators=(',',':')).encode()
        r=lib.livra_executar(dados,len(dados))
        if not r:
            raise ValueError('Resposta nula')
        try:
            return json.loads(c.string_at(lib.livra_dados(r),lib.livra_tamanho(r)))
        finally:
            lib.livra_liberar(r)
    return executar


def verificar(path):
    executar=cliente(path)
    casos,hash_suite=suite()
    falhas=[]
    for caso in casos:
        r=executar({k:caso[k] for k in ('operacao','entrada','cancelado') if k in caso})
        if (not r.get('motor','').startswith('rust-nativo-') or
                any(r.get(k)!=v for k,v in caso['esperado'].items()) or
                (r['estado']!='unico' and 'valor' in r) or
                (caso['id']=='poder-de-compra' and r['serie'][-1]['fim']!=106178) or
                (caso['id']=='direto' and [x['fim'] for x in r['serie']]!=list(range(0,120001,10000))) or
                (caso['id']=='deficit' and r['pontos'][0]['deficit']['mes']!=12)):
            falhas.append(caso['id'])
            if len(falhas)<=5:
                print(caso['id'],str(r)[:350],flush=True)
    if falhas:
        raise ValueError(f'{len(falhas)} falhas: {falhas[:10]}')
    print(platform.platform(),platform.machine(),len(casos),'casos aprovados',hash_suite)


if __name__=='__main__':
    if not __debug__:
        raise RuntimeError('Executar sem -O')
    p=Path(sys.argv[1])
    if p.suffix=='.zip':
        with TemporaryDirectory(dir=p.parent) as d, ZipFile(p) as z:
            nome=p.stem+('.dll' if sys.platform=='win32' else '.dylib' if sys.platform=='darwin' else '.so')
            if z.namelist().count(nome)!=1:
                raise ValueError(nome)
            arq=Path(d)/nome
            arq.write_bytes(z.read(nome))
            # O Windows mantém a DLL aberta até o término do processo que a carregou.
            subprocess.run([sys.executable,'-B',__file__,str(arq.resolve())],check=True)
    else:
        verificar(p)
