# Livra.me · JeanCarloEM.com · https://github.com/livra-me/core · MPL-2.0 · FT-025 N15
"""Reavalia as respostas brutas da mesma revisão. Não gera atestado de promoção."""
from pathlib import Path
from hashlib import sha256
import os
import sys
import re
from cliente import historico
from glibc import ARQUIVOS
from auxiliares import auxiliares, assinatura
from gabarito import suite
from evidencias import decodificar, exigir, igual, validar_resposta


def conferir(pasta, commit):
    exigir(re.fullmatch('[0-9a-f]{40}',commit),'revisão ausente')
    raiz=Path(__file__).resolve().parents[1]
    alvos=decodificar((raiz/'config/alvos-core.json').read_bytes())
    casos,digest=suite()
    ids={c['id'] for c in casos}
    chaves={'rust','ts','wasm','worker',*alvos}
    chaves.update(a+'-21' for a in alvos if a.endswith('-android'))
    chaves.update(a+'-217' for a in alvos if a.endswith('-linux'))
    arquivos={}
    for p in pasta.glob('prova-*/*.json'):
        sufixo='-21' if p.parent.name.startswith('prova-api21-') else ''
        if p.parent.name.startswith('prova-glibc217-'):
            sufixo='-217'
        canal=p.stem+sufixo
        exigir(canal in chaves,canal+' desconhecido')
        tentativa=int(p.parent.name.rsplit('-',1)[1])
        if canal in arquivos:
            exigir(tentativa!=arquivos[canal][0],canal+' repetido')
            if tentativa<arquivos[canal][0]:
                continue
        arquivos[canal]=(tentativa,p)
    exigir(set(arquivos)==chaves,'faltam relatórios '+str(chaves-set(arquivos)))
    referencia={}
    legado=[r for _,r in historico()]
    extras=auxiliares()
    aux={c['id']:c['esperado'] for c in extras}
    for canal in ['ts',*sorted(chaves-{'ts'})]:
        _,p=arquivos[canal]
        alvo=p.stem
        r=decodificar(p.read_bytes())
        exigir(r['commit']==commit and r['suite']==digest and r['fallback'] is False,canal+' origem')
        exigir(set(r['casos'])==ids and r['target']==alvos.get(alvo,alvo),canal+' cobertura')
        if alvo!='rust':
            nome=alvo if alvo in alvos else 'wasm32-browser'
            arquivo=raiz/'dist/core'/('livra-'+nome+'.zip')
            exigir(sha256(arquivo.read_bytes()).hexdigest()==r['sha256'],canal+' pacote')
        exigir(r['assinaturaAuxiliares']==assinatura(extras) and igual(r['auxiliares'],aux),canal+' auxiliares')
        if alvo in alvos:
            exigir(type(r['memoria']) is int and r['memoria']>0 and
                   type(r['tempo']) in (int,float) and r['tempo']>0,canal+' medição')
            exigir(igual(r['legado'],legado),canal+' regressões')
            if canal.endswith('-217'):
                cpu=alvo.split('-')[0]
                g=r['glibc']
                exigir(g['versao']=='2.17' and g['pacote']==ARQUIVOS[cpu][2]
                       and all('dist/pisos/'+cpu+'/'+s in g['libs'] for s in ('libc.so.6','libdl.so.2')),
                       canal+' glibc')
            if alvo.endswith('-android'):
                exigir(r['apiAndroid']==('21' if canal.endswith('-21') else '30'),canal+' API')
        for c in casos:
            id=c['id']
            item=r['casos'][id]
            exigir(item['estado']=='aprovado' and item['operacao']==c['operacao'],canal+' '+id)
            resposta=item['observado']
            validar_resposta(alvo,c,resposta)
            dados={k:v for k,v in resposta.items() if k not in ('motor','passos','avaliacoes')}
            if canal=='ts':
                referencia[id]=dados
            else:
                exigir(igual(dados,referencia[id]),canal+' '+id+' diverge do TS')
        print(canal,len(casos),r['sha256'],r.get('memoria'),r.get('tempo'))
    print('Canais verificados',len(chaves),'suíte',digest,'revisão',commit)


if __name__=='__main__':
    conferir(Path(sys.argv[1]),sys.argv[2] if len(sys.argv)>2 else os.environ['GITHUB_SHA'])
