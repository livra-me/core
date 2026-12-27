# Livra.me · JeanCarloEM.com · https://github.com/livra-me/core · MPL-2.0 · FT-025 N15
"""Executa a suíte pelo cliente C contra um único pacote final, também sob emulação."""
import json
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


def historico():
    """Regressão de esquema e dados antigos separada das respostas manuais."""
    p=dict(mi=0,i=.01,cm=0,ca=0,pm=100,pa=100,nm=12,na=12,mf=0,x0=0,idade=480,corrigir=0)
    familia={'fv':dict(p,mi=100),'pm':dict(p,na=0,pa=0,mf=1200),'pa':p,'na':p,
             'xai':p,'nmflex':dict(p,na=24),'nmx':dict(p,mf=1200)}
    arquivo=Path('tests/__snapshots__/compatibilidade.test.ts.snap').read_text(encoding='utf8')
    linhas=dict(re.findall(r'de (\w+) sem banco ou servidor 1.*?= `"(.*)"`;',arquivo))
    if set(linhas)!=set(familia):
        raise ValueError('Inventário legado incompleto')
    for nome,parametros in familia.items():
        yield dict(operacao='executarCompatibilidade',entrada=dict(nome=nome,parametros=parametros,
                   sugestao={'i':.012})),json.loads(linhas[nome])


def executar(alvo, comando):
    """O comando inclui o emulador opcional e termina com o executável de teste."""
    targets = json.loads(Path('config/alvos-core.json').read_bytes())
    arquivo = Path('dist/core', 'livra-'+alvo+'.zip')
    nome = arquivo.stem + {'windows':'.dll','macos':'.dylib'}.get(alvo.split('-')[1], '.so')
    casos, digest = suite()
    linhas = ''.join(json.dumps({k:v[k] for k in ('operacao','entrada')})+'\n' for v in casos)
    legado=list(historico())
    linhas+=''.join(json.dumps(req)+'\n' for req,_ in legado)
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
    if len(saida)!=len(casos)+len(legado):
        raise ValueError('Resultado incompleto')
    for (req,esperado),line in zip(legado,saida[len(casos):]):
        if json.loads(line)!=esperado:
            raise ValueError('Divergência histórica em '+req['entrada']['nome'])
    resultados={}
    for v,line in zip(casos,saida):
        id=v['id']
        r=json.loads(line)
        if not r.get('motor','').startswith('rust-nativo-'):
            raise ValueError(id+' · motor incorreto')
        if r.get('estado')!='unico' and 'valor' in r:
            raise ValueError(id+' · valor indevido')
        observado={k:r[k] for k in v['esperado']}
        if observado!=v['esperado']:
            raise ValueError((id,observado,v['esperado']))
        if id=='poder-de-compra' and r['serie'][-1]['fim']!=106178:
            raise ValueError(id)
        if id=='direto' and [l['fim'] for l in r['serie']]!=list(range(0,120001,10000)):
            raise ValueError(id)
        if id=='deficit' and r['pontos'][0]['deficit']!={'mes':12,'falta':.01}:
            raise ValueError(id)
        if id.startswith('inversa-'):
            ramo=v['entrada']['relacao']
            a=0 if ramo=='retirada' else 24
            b={'renda':36,'patrimonio':0,'retirada':24}[ramo]
            inicial=360000 if ramo=='retirada' else 120000
            saldos=[inicial+10000*(min(m,a)-max(m-a,0)) for m in range(a+b+1)]
            if [x['fim'] for x in r['serie']]!=saldos:
                raise ValueError(id+' · saldo mensal')
        resultados[id]=dict(estado='aprovado',operacao=v['operacao'],observado=observado)
    if sha256(arquivo.read_bytes()).hexdigest()!=pacote:
        raise ValueError('Pacote alterado durante a execução')
    relatorio=dict(suite=digest,sha256=pacote,target=targets[alvo],fallback=False,
                   comando=comando,tempo=duracao,ambiente=platform.platform(),casos=resultados)
    pasta=Path('dist/provas')
    pasta.mkdir(exist_ok=True)
    (pasta/(alvo+'.json')).write_text(json.dumps(relatorio),encoding='utf8')
    print(alvo,len(resultados),'casos + 7 regressões pelo cliente C',round(duracao,3),'s',pacote)


if __name__=='__main__':
    if len(sys.argv)<3:
        raise SystemExit('Uso: python -B tests/cliente.py alvo [emulador ...] cliente')
    executar(sys.argv[1],sys.argv[2:])
