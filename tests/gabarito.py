# Livra.me · JeanCarloEM.com · https://github.com/livra-me/core · MPL-2.0 · FT-025 N14
"""Oráculo independente. Não importa o produto nem altera o gabarito congelado."""
from decimal import Decimal as D, localcontext, ROUND_HALF_EVEN
from hashlib import sha256
from pathlib import Path
import json

ROOT = Path(__file__).parent
BASE = dict(versao=2, perfil='2.2', data='2026-01', relacao='patrimonio',
            base='futura', aporte='fixo', criterio='igual', inflacaoMensal='0')
A = dict(mi='0', pm='100', nm=12, i='0', cm='0')


def vetores():
    """Gera perguntas com respostas deduzidas das relações C1–C11."""
    def caso(id, dados, esperado, prova, op='projetar', **extras):
        pedido = {**BASE, 'dados': dados, **extras}
        if op == 'resolver':
            for key in ['perfil', 'data', 'aporte']:
                pedido.pop(key)
        if not isinstance(esperado, dict):
            esperado = dict(estado='unico', codigo='verificado', valor=esperado)
        return dict(id=id, operacao=op, entrada=pedido, esperado=esperado, prova=prova)
    def erro(codigo, estado='invalido'):
        return dict(estado=estado, codigo=codigo)
    for n in range(1441):
        yield caso(f'prazo-{n:04}', {**A, 'nm': n}, n*100, 'C3 · soma de n parcelas de 100')
    yield caso('aporte', dict(mi='0', mf='1200', nm=12, i='0', cm='0'), 100, 'C2 · 1200 / 12')
    yield caso('zero', {**A, 'pm': '0'}, 0, 'C1 · zero explícito')
    for n, valor in [(12, 1200), (13, 1310), (24, 2520), (25, 2641)]:
        yield caso(f'anual-{n}', {**A, 'nm': n, 'cm': '0.1'}, valor,
                   'C3 · 12 × 100, depois 12 × 110, depois 121', aporte='proprio')
    yield caso('taxa-negativa', {**A, 'i':'-0.1','mi':'100','nm':1,'pm':'0'},90,'C3 · 100 × 0,9')
    yield caso('juros', dict(mi='100', pm='10', nm=2, i='0.01', cm='0'), 122.11,
               'C3 · 100 × 1,01² + 10 × 2,01')
    for taxa, valor in [('0.005',1),('0.015',1.02)]:
        yield caso('empate-'+taxa, {**A,'mi':'1','pm':'0','nm':1,'i':taxa},valor,'C4a · empate para o par')
    yield caso('direto', A, dict(estado='unico',codigo='evolucao',valor=1200,final=1200),
               'C8 · abertura e 12 depósitos', op='evoluir', serie=True)
    yield caso('retirada',dict(mi='1200',pa='100',na=12,ca='0',i='0'),0,
               'C3 · 1200 − 12 × 100',relacao='retirada')
    yield caso('deficit',dict(mi='1199.99',pa='100',na=12,ca='0',i='0'),erro('deficit','nenhum'),
               'C5 · falta um centavo no mês 12',relacao='retirada')
    yield caso('renda',dict(**A,na=12,ca='0'),100,'C2 · 12 depósitos financiam 12 saques',relacao='renda')
    yield caso('duracao',dict(mi='0',pm='100',mf='1200',i='0',cm='0'),12,'C2 · 1200 / 100',horizonteMeses=24)
    yield caso('inicial',dict(pm='100',mf='1300',nm=12,i='0',cm='0'),100,'C2 · 1300 − 1200')
    yield caso('imposto',{**A,'pm':'0','nm':1,'mi':'100','i':'0.1'},108,
               'C10 · ganho bruto 10 descontado em 20%',retorno='bruto',impostoGanho='0.2')
    yield caso('variavel',{**A,'nm':2},110,'C3 · 100 × 1,1',retornos=['0','0.1'],
               sazonal=dict(pausas=[3],mes=12,reforco='0'))
    yield caso('reforco',{**A,'nm':2},150,'C3 · 100 + 50',sazonal=dict(pausas=[3],mes=2,reforco='50'))
    yield caso('precos',{**A,'nm':2},209,'C4 · 100 × 1,1 + 100 × 1,1 × 0,9',
               aporte='mensal',precos=['0.1','-0.1'])
    yield caso('inverter-i',dict(mi='100',pm='0',mf='101',nm=1,cm='0'),0.01,'C5 · 101 / 100 − 1')
    yield caso('v2',dict(mi='100',pm='10',nm=2,i='0.01',cm='0'),122.11,'C6 · equivalência v2',op='resolver')
    with localcontext() as ctx:
        ctx.prec=90
        alvo = 1000 * D('1.005')**12
        fator = (D('1.01')**12-1)/D('0.01')
        cent = lambda x: int((x*100).to_integral_value(rounding=ROUND_HALF_EVEN))
        assert cent(D('83.71')*fator)<cent(alvo)<=cent(D('83.72')*fator)==106178
        yield caso('poder-de-compra',dict(mi='0',mf='1000',nm=12,i='0.01',cm='0'),
                   dict(estado='unico',codigo='verificado',valor=83.72),
                   'C4b · soma geométrica e teste dos vizinhos',base='hoje',criterio='primeiro',
                   inflacaoMensal='0.005',serie=True)
    for id, campo, v in [('negativo','nm',-1),('fracionario','nm',1.5),('limite','nm',1441),
                         ('nulo','pm',None),('vazio','pm',''),('porcentagem','i','1%'),
                         ('taxa','i','-1'),('tipo','nm','12'),('precisao','mi','0.001')]:
        yield caso(id,{**A,campo:v},erro(campo),'C1 · formato ou limite inválido')
    for campo in ['versao','relacao','data','perfil','inflacaoMensal']:
        c=caso('sem-'+campo,A,erro('contrato'),'N1 · campo obrigatório ausente')
        del c['entrada'][campo]
        yield c
    yield caso('versao',A,erro('contrato'),'N1 · versão desconhecida',versao=3)
    yield caso('omissoes',dict(mi='0',nm=12,i='0',cm='0'),erro('faltam-dados','indeterminado'),
               'C2a · faltam aporte e meta')
    yield caso('conflito',A,erro('conflito'),'C2a · alvo já informado',alvo='pm')
    yield caso('calendario',A,erro('calendario'),'C8 · mês duplicado',sazonal=dict(pausas=[1,1],mes=1,reforco='1'))
    yield caso('serie-curta',A,erro('serie'),'C3 · cobertura insuficiente',retornos=['0'])
    yield caso('identidade',dict(mi='100',mf='100',pm='0',i='0',cm='0'),
               dict(estado='indeterminado',codigo='prazos',candidatos=[0,1,2]),'C5 · saldo constante',horizonteMeses=2)
    yield caso('multiplo',dict(mi='1200',mf='1200',pm='100',i='0',cm='1'),
               dict(estado='multiplo',codigo='prazos',candidatos=[0,12,24]),'C6 · coincidência anual v2',
               op='resolver',base='hoje',horizonteMeses=24)


def ampliacao():
    """Ficha manual v2. Cada posição conhecida é omitida uma única vez."""
    for relacao, dados in [
        ('patrimonio',dict(mi='1200',i='0',pm='100',nm=24,cm='0',mf='3600',ir='0')),
        ('retirada',dict(mi='3600',i='0',pa='100',na=24,ca='0',mf='1200',ir='0')),
        ('renda',dict(mi='1200',i='0',pm='100',nm=24,cm='0',pa='100',na=36,ca='0',ir='0'))
    ]:
        for alvo in [*dados,'pi']:
            e={**BASE,'relacao':relacao,'alvo':alvo,'horizonteMeses':60,'aporte':'proprio',
               'base':'hoje','liquido':True,'serie':True,'dados':{k:v for k,v in dados.items() if k!=alvo}}
            if alvo=='pi':
                del e['inflacaoMensal']
            unidade='meses' if alvo in ('na','nm') else 'fracao' if alvo in ('cm','ca','i','ir','pi') else 'BRL'
            valor=int(dados.get(alvo,0))
            yield dict(id='inversa-'+relacao+'-'+alvo,operacao='projetar',entrada=e,
                       esperado=dict(estado='unico',codigo='verificado',valor=valor,alvo=alvo,
                                     unidade=unidade,final={'patrimonio':3600,'retirada':1200,'renda':0}[relacao]),
                       prova='C7 · ficha manual de inversões v2')
    for qual in ['atual','final','aposentadoria']:
        aposentadoria=qual=='aposentadoria'
        dados=dict(mi='1200',pm='100',pa='100',cm='0',ca='0',i='0')
        dados.update(dict(na=24) if aposentadoria else dict(nm=12))
        e={**BASE,'relacao':'renda','base':'hoje','calcularIdade':qual,'minimoRenda':1,
           'criterio':'primeiro' if aposentadoria else 'ultimo','dados':dados}
        e.update(dict(horizonteMeses=756) if qual=='atual' else dict(idade=720))
        yield dict(id='idade-'+qual,operacao='projetar',entrada=e,
                   esperado=dict(estado='unico',codigo='verificado',valor=12 if aposentadoria else 24,
                                 idades=dict(atual=720,aposentadoria=732,final=756)),
                   prova='C11 · 720 + 12 + 24 = 756')
    yield dict(id='vinculado-1440',operacao='projetar',
               entrada={**BASE,'relacao':'renda','base':'hoje','vincular':True,'minimoRenda':1,
                        'horizonteMeses':1440,'criterio':'primeiro',
                        'dados':dict(mi='0',pm='100',pa='100',i='0',cm='0',ca='0')},
               esperado=dict(estado='unico',codigo='verificado',valor=720,final=0),
               prova='C2 · cada mês de depósito financia um mês de retirada')
    yield dict(id='evolucao-dois',operacao='evoluir',entrada={**BASE,'serie':True,'dados':{**A,'nm':2}},
               esperado=dict(estado='unico',codigo='evolucao',valor=200,final=200),
               prova='C3 · 100 + 100 = 200')
    yield dict(id='tributacao-dupla',operacao='projetar',
               entrada={**BASE,'dados':A,'retorno':'liquido','impostoGanho':'0.15'},
               esperado=dict(estado='invalido',codigo='imposto-duplicado'),
               prova='C4 · não tributar retorno líquido de novo')


def fronteiras():
    """Ficha v4. Lançamentos manuais em centavos, incluindo o mês zero."""
    def fluxo(id, dados, saldo, juros=None, valor=None, **extras):
        pedido={**BASE,'dados':dados,**extras}
        juros=juros or [0]*len(saldo)
        assert len(juros)==len(saldo)
        linhas=[dict(mes=m,inicio=saldo[max(m-1,0)],fim=fim,juro=juros[m],
                     mov=fim-saldo[max(m-1,0)]-juros[m],ajuste=0) for m,fim in enumerate(saldo)]
        esperado=dict(estado='unico',codigo='verificado',final=saldo[-1]/100,residuo=0,
                      valor=saldo[-1]/100 if valor is None else valor)
        for serie in (False,True):
            yield dict(id=id+('-serie' if serie else '-simples'),operacao='projetar',
                       entrada={**pedido,'serie':serie},esperado=esperado,
                       **({'linhas':linhas} if serie else {}),prova='C3–11 · ficha manual v4 '+id)

    for c in ampliacao():
        if c['id'].startswith('inversa-'):
            yield {**c,'id':'simples-'+c['id'],'entrada':{**c['entrada'],'serie':False}}
    yield from fluxo('virada',{**A,'nm':3},[0,10000,15000,25000],data='2026-11',
                     sazonal=dict(pausas=[1],mes=1,reforco='50'))
    yield from fluxo('queda',{**A,'mi':'100','pm':'0','nm':2},[10000,10800,9720],[0,800,-1080],
                     retornos=['0.1','-0.1'],retorno='bruto',impostoGanho='0.2')
    yield from fluxo('indice',{**A,'nm':2},[0,11000,20900],aporte='mensal',precos=['0.1','-0.1'])
    saque=dict(mi='200',pa='100',na=2,i='0',ca='0')
    yield from fluxo('real',saque,[20000,11000,2900],relacao='retirada',base='hoje',inflacaoMensal='-0.1')
    yield from fluxo('liquido',{**saque,'pa':'80','ir':'0.2'},[20000,10000,0],
                     relacao='retirada',liquido=True)
    yield from fluxo('passagem',{**A,'nm':2,'na':2,'ca':'0'},[0,10000,20000,10000,0],
                     valor=100,relacao='renda')
    anual=[m*10000 for m in range(13)]+[131000]
    yield from fluxo('reajuste',{**saque,'mi':'1310','na':13,'ca':'0.1'},
                     [131000-x for x in anual],relacao='retirada')
    yield from fluxo('anual',{**A,'nm':13},anual,aporte='anual',precos=['0.1']+['0']*12)
    tabela=dict(origem='manual',grupo='teste',ano=2026,revisao='1',aberta=101,
                linhas=[dict(idade=99,vida=.5,sobreviventes=100),dict(idade=100,vida=0,sobreviventes=10)])
    politica=dict(margem=6,epsilon=.1,versao='1',justificativa='teste')
    renda=dict(relacao='renda',vincular=True,idade=1176,
               estimativa=dict(tabua=tabela,politica=politica))
    for c in fluxo('tabua',{**A,'ca':'0'},[10000*min(m,24-m) for m in range(25)],valor=100,**renda):
        c['esperado']['sobrevida']=dict(H=1200,na=12,media=6,margem=6,riscoMaximo=.1)
        yield c

    def falha(id,codigo,dados=A,estado='invalido',**extras):
        return dict(id=id,operacao='projetar',entrada={**BASE,'dados':dados,**extras},
                    esperado=dict(estado=estado,codigo=codigo),prova='C1–11 · ficha manual v4 '+id)
    yield falha('tabua-aberta','longevidade',{**A,'ca':'0'},'inconclusivo',
                **{**renda,'estimativa':dict(tabua={**tabela,'linhas':tabela['linhas'][:1]},politica=politica)})
    yield falha('extremos','precisao',{**A,'mi':'1000000000000','nm':6,'i':'1','pm':'0'},'inconclusivo')
    yield falha('deficit-antecipado','deficit',{**saque,'mi':'150','na':3},'nenhum',relacao='retirada')
    yield {**falha('cancelamento','abortado',estado='cancelado'),'cancelado':True}
    for campo,invalidos in [('mi',['1000000000000.01','-0.01','00',True,{},[]]),
                            ('pm',['1000000000.01','1e2','+1','1,00',' 1','1 ']),
                            ('i',['NaN','Infinity','-Infinity','1.000000000001','0.0000000000001','-1.1']),
                            ('nm',[True,False,-.1,1440.1,None,'0'])]:
        for i,v in enumerate(invalidos):
            yield falha(f'formato-{campo}-{i}',campo,{**A,campo:v})
    for i,data in enumerate(['2026-00','2026-13','2026-1','26-01','2026/01']):
        yield falha('data-'+str(i),'contrato',data=data)
    for i,s in enumerate([None,False,1,'x',{},[1]]):
        yield falha('dados-'+str(i),'contrato',s)
    yield falha('precos-curtos','serie',precos=['0']*11)
    yield falha('precos-longos','serie',precos=['0']*1441)
    yield falha('cobertura-invalida','conflito',horizonteMeses=11)
    yield falha('mes-invalido','calendario',sazonal=dict(pausas=[0],mes=1,reforco='0'))
    yield falha('retorno-desconhecido','conflito',retorno='outro')


def assinatura(rows):
    raw=json.dumps(rows,ensure_ascii=False,sort_keys=True,separators=(',',':')).encode()
    return sha256(raw).hexdigest()


def anteriores():
    """Verifica separadamente o conjunto histórico e sua extensão."""
    rows=list(vetores())
    if (ROOT/'suite-v1.sha256').read_text().strip()!=assinatura(rows):
        raise ValueError('Gabarito original alterado')
    rows.extend(ampliacao())
    h=assinatura(rows)
    if len(rows)!=len({r['id'] for r in rows}) or (ROOT/'suite-v2.sha256').read_text().strip()!=h:
        raise ValueError('Gabarito alterado sem revisão')
    for taxa in ('0.0056','0.0149'):
        rows.append(dict(id='arredondamento-'+taxa,operacao='projetar',
                         entrada={**BASE,'serie':True,'dados':dict(mi='1',pm='0',i=taxa,nm=1,cm='0')},
                         esperado=dict(estado='unico',codigo='verificado',valor=1.01),
                         prova='C4a · 100,56 e 101,49 centavos dão 101'))
    h=assinatura(rows)
    if (ROOT/'suite-v3.sha256').read_text().strip()!=h:
        raise ValueError('Revisão de arredondamento divergente')
    return rows


def proposta_v4():
    rows=anteriores()
    rows.extend(fronteiras())
    h=assinatura(rows)
    if len(rows)!=len({c['id'] for c in rows}) or (ROOT/'suite-v4.sha256').read_text().strip()!=h:
        raise ValueError('Gabarito v4 divergente')
    return rows


def revisao():
    # C2a. Objeto vazio continua sendo mapa. O limite do campo precede a soma.
    rows=proposta_v4()
    for c in rows:
        if c['id']=='dados-4':
            c.update(esperado=dict(estado='indeterminado',codigo='faltam-dados'),
                     prova='C2a · mapa válido, várias incógnitas')
        if c['id']=='cobertura-invalida':
            c.update(esperado=dict(estado='invalido',codigo='nm'),
                     prova='C1 · 12 meses fora do intervalo de 0 a 11')
    return rows


def suite():
    rows=revisao()
    h=assinatura(rows)
    if (ROOT/'suite-v5.sha256').read_text().strip()!=h:
        raise ValueError('Gabarito v5 divergente')
    return rows,h


if __name__=='__main__':
    rows,digest=suite()
    print(json.dumps(rows,ensure_ascii=True))
