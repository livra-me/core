# Livra.me · JeanCarloEM.com · MPL-2.0 · FT-025 N13–15
"""Fichas A1 e A2. Somente expectativas manuais. Não importa nem consulta o produto."""
from pathlib import Path
from hashlib import sha256
import json


def ficha():
    casos=[]
    def caso(op,e,r):
        casos.append(dict(id=f'A1-{len(casos)+1:03}',operacao=op,entrada=e,esperado=r))
    def erro(c):
        return dict(estado='inconclusivo' if c=='longevidade' else 'invalido',codigo=c)
    campos='mi pm nm i cm pa na ca mf ir pi'.split()
    caso('campos',{},campos)
    for campo in campos:
        prazo=campo in ('nm','na')
        taxa=campo in ('cm','ca','ir','pi','i')
        caso('prazo',dict(campo=campo),prazo)
        caso('taxa',dict(campo=campo),taxa)
        faixa=[0,24 if prazo else 10**12 if campo in ('mi','mf') else 10**9]
        if taxa:
            faixa=[0,.999999999999] if campo=='ir' else [-.999999999999,1]
        caso('faixa',dict(campo=campo,horizonteMeses=24),faixa)
    for c,v,r in [('nm',24,24),('nm',25,erro('nm')),('mi','0.01',.01),('mi','0.001',erro('mi')),
                  ('i','0.01',.01),('i','1%',erro('i'))]:
        caso('ler',dict(campo=c,valor=v,horizonteMeses=24),r)
    for v,r in [('0','0.000000000000'),('4095','1.000000000000'),('0.12','0.009488792935'),
                ('-1',erro('Taxa anual fora da faixa.')),('01',erro('Taxa anual inválida.'))]:
        caso('mensal',v,r)
    caso('duracao',dict(atual=120,final=480),360)
    caso('duracao',dict(atual=480,final=480),erro('Idades incompatíveis.'))
    for nome,lista in [('patrimonio','mi i pm nm cm mf'),('retirada','mi i pa ca na mf'),
                       ('renda','mi i pm nm cm pa ca na')]:
        caso('independentes',dict(relacao=nome),lista.split())
    caso('independentes',dict(relacao='renda',liquido=True,vincular=True),'mi i pm nm cm pa ca ir'.split())
    dados=dict(mi='0',pm='100',nm=12,cm='0',i='0')
    entrada=dict(versao=2,relacao='patrimonio',base='futura',dados=dados)
    d=dict.fromkeys(campos,0)
    d.update(pm=100,nm=12)
    caso('validar',entrada,dict(d=d,alvo='mf',h=1440,inflacao=0))
    caso('validar',{**entrada,'dados':{}},dict(estado='indeterminado',codigo='faltam-dados'))
    tabua=dict(origem='manual',grupo='teste',ano=2026,revisao='1',aberta=101,
               linhas=[dict(idade=99,vida=.5,sobreviventes=100),dict(idade=100,vida=0,sobreviventes=10)])
    politica=dict(margem=6,epsilon=.1,versao='1',justificativa='teste')
    caso('longevidade',dict(idade=1188,tabua=tabua,politica=politica),
         dict(H=1200,na=12,media=6,margem=6,riscoMaximo=.1))
    caso('longevidade',dict(idade=1188,tabua={**tabua,'linhas':tabua['linhas'][:1]},politica=politica),
         erro('longevidade'))
    linhas=[dict(mes=m,inicio=i,fim=f,mov=x,juro=j,ajuste=0,reforco=0,desconto=0,correcao=0)
            for m,i,f,x,j in [(0,10000,10000,0,0),(1,10000,11100,1000,100),(2,11100,9211,-2000,111)]]
    caso('fechar',dict(serie=linhas,nm=1),dict(inicial=10000,final=9211,aportes=1000,saques=2000,juros=211,ajustes=0))
    caso('fechar',dict(serie=linhas,nm=3),erro('Prazo inválido'))
    for m,c in [(0,'Abertura inválida'),(2,'Lançamento inválido')]:
        invalida=[dict(l) for l in linhas]
        invalida[m]['fim']+=1
        caso('fechar',dict(serie=invalida,nm=1),erro(c))
    p=dict(mi=1,i=2,cm=3,pm=4,nm=5,ca=6,na=7,pa=8,mf=9,idade=10,x0=11,corrigir=0)
    for nome,lista in [('fv',[1,2,3,4,5]),('pm',[1,2,3,5,6,7,8,9]),('na',[1,2,3,4,5,6,8]),
                       ('pa',[1,2,3,6,7,4,5]),('xai',[1,9,7,2,6,8]),('nmx',[1,9,2,3,4,0,9]),
                       ('nmflex',[10,11,2,3,4,6,8,7,True,0])]:
        caso('argumentos',dict(nome=nome,parametros=p),lista)
        parcial=p.copy()
        del parcial['idade' if nome=='nmflex' else 'mi']
        caso('executarCompatibilidade',dict(nome=nome,parametros=parcial,sugestao={'i':.02}),
             dict(ERRO=['Não foi possível confirmar o cálculo legado.']))
    caso('argumentos',dict(nome='nmx',parametros={**p,'corrigir':1}),[1,9,2,3,4,10,9])
    caso('fases',dict(nome='pa',resultado=dict(xm=[0,100],pm=[100,100],xa=[100,0],pa=[-100,-100])),
         dict(acumulacao=dict(saldo=[0,100],movimentos=[100]),retirada=dict(saldo=[100,0],movimentos=[-100])))
    caso('fases',dict(nome='xai',resultado=dict(xm=[100,0],pm=[-100,-100])),
         dict(retirada=dict(saldo=[100,0],movimentos=[-100])))
    caso('fases',dict(nome='fv',resultado=dict(xm=[0,100],pm=[0])),erro('Comprimentos incompatíveis.'))
    caso('executarCompatibilidade',dict(nome='fv',parametros=dict(mi=100,i=.01,cm=0,pm=10,nm=1),sugestao={'i':.02}),
         [dict(pm=[10,10],xm=[100,111],am=[100,110],rm=[1],lm=[1],vm=[1],i=.01,cm=0,ca=0),
          dict(pm=[10,10],xm=[100,112],am=[100,110],rm=[2],lm=[2],vm=[2],i=.02,cm=0,ca=0),{'i':.02}])
    return casos


def refinamento():
    casos=[]
    for id,p,meta,final in [('A2-001',10000,9400,9900),('A2-002',10000,9350,9801),
                            ('A2-003',200000,199000,200000),('A2-004',10000,9500,10000)]:
        def linha(i):
            return dict(pm=[final,final],xm=[0,final],am=[0,final],lm=[0],vm=[0],rm=[0],i=i,cm=0)
        e=dict(nome='xai',parametros=dict(mi=0,mf=meta,na=0,i=.01,ca=0,pa=p),sugestao={'i':.02})
        casos.append(dict(id=id,operacao='executarCompatibilidade',entrada=e,
                          esperado=[linha(.01),linha(.02),{'i':.02}]))
    return casos


def assinatura(casos):
    return sha256(json.dumps(casos,sort_keys=True,separators=(',',':')).encode()).hexdigest()


def auxiliares():
    casos=ficha()
    if assinatura(casos)!=Path(__file__).with_name('auxiliares.sha256').read_text().strip():
        raise ValueError('A1 alterada sem revisão')
    a2=refinamento()
    if assinatura(a2)!=Path(__file__).with_name('refinamento.sha256').read_text().strip():
        raise ValueError('A2 alterada sem revisão')
    return casos+a2


if __name__=='__main__':
    print(json.dumps(auxiliares()))
