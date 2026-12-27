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


def suite():
    """Vincula todos os pedidos e resultados à revisão aprovada."""
    rows=list(vetores())
    assert len(rows)==len({r['id'] for r in rows})
    raw=json.dumps(rows, ensure_ascii=False, sort_keys=True,separators=(',',':')).encode()
    h=sha256(raw).hexdigest()
    if (ROOT/'suite-v1.sha256').read_text().strip()!=h:
        raise ValueError('Gabarito alterado sem revisão')
    return rows,h


if __name__=='__main__':
    rows,digest=suite()
    print(json.dumps(rows,ensure_ascii=True))
