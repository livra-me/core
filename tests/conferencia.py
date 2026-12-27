# Livra.me · JeanCarloEM.com · https://github.com/livra-me/core · MPL-2.0 · FT-025 N14
"""Confere identidades aritméticas do caderno por frações exatas, sem carregar motor."""
from fractions import Fraction as F
from gabarito import suite


def verificar():
    """Confere casos regulares, empates e as duas fronteiras da meta real."""
    casos, digest = suite()
    valores = {x['id']: x['esperado'].get('valor') for x in casos}
    saldo = 0
    for n in range(1441):
        assert valores[f'prazo-{n:04}'] == saldo
        saldo += 100
    for n in (12, 13, 24, 25):
        assert sum(100 * F(11, 10)**(i//12) for i in range(n)) == valores[f'anual-{n}']
    for taxa in ('0.005','0.015'):
        assert round((1+F(taxa))*100) == 100*F(str(valores['empate-'+taxa]))
    meta = round(100000 * F(201, 200)**12)
    saldos = [round(sum(pm * F(101,100)**i for i in range(12))) for pm in (8371,8372,8373)]
    assert meta == 106168 and saldos == [106165,106178,106191]
    assert F(str(valores['poder-de-compra'])) == F(8372,100)
    for i in ('0.0056','0.0149'):
        assert round(100*(1+F(i)))==101==F(str(valores['arredondamento-'+i]))*100
    for ramo,x,y,n,m in [('patrimonio',1200,3600,24,0),('retirada',3600,1200,0,24),
                         ('renda',1200,0,24,36)]:
        prefixo='inversa-'+ramo+'-'
        assert x==valores[prefixo+'mi'] and x+100*(n-m)==y
        if n:
            assert (y+100*m-x)//n==valores[prefixo+'pm']
            assert (y+100*m-x)//100==valores[prefixo+'nm']
        if m:
            assert (x+100*n-y)//m==valores[prefixo+'pa']
            assert (x+100*n-y)//100==valores[prefixo+'na']
    assert valores['vinculado-1440']==1440//2
    assert 100*2018977585869**12 < 112*2000000000000**12 < 100*2018977585871**12
    print(len(casos),digest)


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Executar sem -O')
    verificar()
