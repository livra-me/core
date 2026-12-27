# Livra.me · JeanCarloEM.com · https://github.com/livra-me/core · MPL-2.0 · FT-025 N14–15
"""Critérios partilhados pelo cliente de ABI e pela validação de promoção."""
from fractions import Fraction
import json
import math
from struct import unpack_from


def exigir(ok, motivo):
    if not ok:
        raise ValueError('Release bloqueada · '+motivo)


def conferir_armv7(b):
    """A17. Verificar DT_REL, DT_RELSZ e DT_JMPREL nos bytes do pacote ARM."""
    exigir(b[:6]==b'\x7fELF\x01\x01' and unpack_from('<HH',b,16)==(3,40),'ELF ARM32')
    offset=unpack_from('<I',b,28)[0]
    tamanho,n=unpack_from('<HH',b,42)
    exigir(tamanho==32 and offset+tamanho*n<=len(b),'cabeçalhos ARM')
    dinamico,=[h for h in (unpack_from('<8I',b,offset+i*tamanho) for i in range(n)) if h[0]==2]
    inicio,fim=dinamico[1],dinamico[1]+dinamico[4]
    exigir(fim<=len(b) and inicio<fim and (fim-inicio)%8==0,'tabela dinâmica ARM')
    tags=dict(unpack_from('<II',b,p) for p in range(inicio,fim,8))
    exigir(tags[19]==8 and tags[18]>0 and tags[20]==17 and tags[2]>0 and
           tags[17]+tags[18]==tags[23],'relocações ARMv7 incompatíveis com glibc 2.17')


def unicos(pares):
    saida = {}
    for k, v in pares:
        exigir(k not in saida, 'chave duplicada '+k)
        saida[k] = v
    return saida


def finito(texto):
    n = float(texto)
    exigir(math.isfinite(n), 'número não finito')
    return n


def decodificar(dados):
    return json.loads(dados, object_pairs_hook=unicos, parse_constant=finito, parse_float=finito)


def igual(a, b):
    """O JSON numérico admite 1 e 1.0. O booleano true nunca vale um real."""
    if type(a) in (int, float) and type(b) in (int, float):
        return a == b and (type(a) is int or math.isfinite(a))
    if type(a) is not type(b):
        return False
    if isinstance(a, dict):
        return a.keys() == b.keys() and all(igual(v, b[k]) for k, v in a.items())
    if isinstance(a, list):
        return len(a) == len(b) and all(igual(x, y) for x, y in zip(a, b))
    return a == b


def saldos(id):
    """Identidades manuais do caderno, em centavos. Nenhum motor é importado."""
    if id == 'poder-de-compra':
        # Cada aporte rende de zero a m-1 períodos. Soma geométrica racional.
        return [round(8372 * (Fraction(101, 100)**m - 1) * 100) for m in range(13)]
    if id.startswith('inversa-'):
        ramo = id.split('-')[1]
        a = 0 if ramo == 'retirada' else 24
        b = {'renda': 36, 'patrimonio': 0, 'retirada': 24}[ramo]
        inicial = 360000 if ramo == 'retirada' else 120000
        return [inicial+10000*(min(m, a)-max(m-a, 0)) for m in range(a+b+1)]
    if id.startswith('arredondamento-'):
        return [100, 101]
    if id == 'prazo-1440':
        return [10000*m for m in range(1441)]
    if id in ('direto', 'evolucao-dois'):
        return list(range(0, 120001 if id == 'direto' else 20001, 10000))
    raise ValueError('Falta memória de cálculo da série '+id)


def fluxos_manuais(nome):
    """C3–C11. Movimentos em centavos e fatores exatos do caderno, sem ler o motor."""
    unidade = Fraction(1)
    cem = 10000
    bloco = [cem]*12+[11000]
    planos = {
        'virada': (0, [cem,5000,cem]),
        'queda': (cem, [0,0]),
        'indice': (0, [11000,9900]),
        'real': (20000, [-9000,-8100]),
        'liquido': (20000, [-8000*5//4]*2),
        'passagem': (0, [cem]*2+[-cem]*2),
        'reajuste': (131000, [-v for v in bloco]),
        'anual': (0, bloco),
        'tabua': (0, [cem]*12+[-cem]*12),
    }
    abertura, movimentos = planos[nome]
    fatores = {'indice':[Fraction(11,10),Fraction(99,100)],
               'real':[Fraction(9,10),Fraction(81,100)],
               'anual':[Fraction(11,10)]*13}.get(nome,[unidade]*len(movimentos))
    juros = [800,-1080] if nome=='queda' else [0]*len(movimentos)
    fluxos = [0]+movimentos
    fatores = [unidade]+fatores
    # Valor presente dos lançamentos individuais. Não reproduzir o acumulador do cliente.
    anterior = abertura
    for mes, mov in enumerate(fluxos):
        depositos = abertura+sum(max(0,v) for v in fluxos[:mes+1])
        saques = sum(max(0,-v) for v in fluxos[:mes+1])
        saldo = depositos-saques+sum(juros[:mes])
        real = saldo/fatores[mes]
        ganho = real-abertura-sum(fluxos[i]/fatores[i] for i in range(1,mes+1))
        correcao = abs(mov)-cem if mes and nome in ('indice','anual','real','reajuste') else 0
        yield dict(mes=mes,inicio=anterior,fim=saldo,mov=mov,juro=juros[mes-1] if mes else 0,
                   ajuste=0,reforco=5000 if nome=='virada' and mes==2 else 0,
                   desconto=200 if nome=='queda' and mes==1 else 0,correcao=correcao,
                   depositos=depositos,saques=saques,real=real,ganhoReal=ganho,
                   perda=saldo-real,principal=min(saldo,max(0,depositos-saques)),
                   saldo=saldo,fluxo=mov,juros=juros[mes-1] if mes else 0,
                   acumulados=sum(juros[:mes]),fator=fatores[mes])
        anterior=saldo


def validar_fluxos(id, serie, linhas):
    """Confronta a ficha publicada e cada observação com as contas independentes."""
    previstos=list(fluxos_manuais(id.removesuffix('-serie')))
    exigir(isinstance(serie,list) and len(serie)==len(linhas)==len(previstos),id+' série incompleta')
    for mes,(linha,ref,prev) in enumerate(zip(serie,linhas,previstos)):
        for k,v in ref.items():
            exigir(igual(prev[k],v),f'{id} ficha mês {mes} {k}')
        for k,v in prev.items():
            dado=linha.get(k)
            ok=type(dado) in (int,float) and math.isfinite(dado)
            if ok and k=='fator':
                ok=abs(Fraction(str(dado))-v)<=Fraction(1,10**12)
            elif ok and k in ('mes','inicio','fim','mov','juro','ajuste','reforco','desconto','correcao'):
                ok=type(dado) is int and dado==v
            elif ok:
                ok=round(Fraction(str(dado))*100)==round(v)
            exigir(ok,f'{id} mês {mes} {k}')
        if id=='anual-serie':
            exigir(igual(linha['ganhoReal'],0),f'{id} mês {mes} ganho real')


def validar_resposta(alvo, caso, resposta):
    id = caso['id']
    prefixo = {'ts':'ts', 'worker':'rust-wasm', 'wasm':'rust-wasm'}.get(alvo,'rust-nativo')
    motor = prefixo + ('-v2' if caso['operacao']=='resolver' else '-decimal')
    exigir(isinstance(resposta, dict) and resposta.get('motor') == motor, alvo+' '+id+' motor')
    exigir(igual(resposta.get('versao'), 2), id+' versão')
    for k, valor in caso['esperado'].items():
        exigir(k in resposta and igual(resposta[k],valor), alvo+' '+id+' divergente em '+k)
    exigir(('valor' in resposta) == (resposta['estado']=='unico'), id+' valor indevido ou ausente')
    if id.startswith('inversa-') and id.split('-')[-1] in ('ir','pi','ca'):
        vizinhos = [0] if id.endswith('-ir') else [-1e-12,0]
        exigir(igual([p['valor'] for p in resposta['pontos']],vizinhos), id+' fronteira da taxa')
    if id=='deficit-antecipado':
        exigir(igual(resposta['pontos'][0]['deficit'], {'mes':2,'falta':50}), id)
    if id=='deficit':
        exigir(igual(resposta['pontos'][0]['deficit'], {'mes':12,'falta':.01}), id)
    com_serie = caso['entrada'].get('serie') is True and resposta['estado']=='unico'
    exigir(('serie' in resposta)==com_serie, id+' presença da série')
    if com_serie:
        serie = resposta['serie']
        if 'linhas' in caso:
            validar_fluxos(id,serie,caso['linhas'])
            return
        previstos = saldos(id)
        exigir(isinstance(serie,list) and len(serie)==len(previstos), id+' série incompleta')
        for m, (linha, fim) in enumerate(zip(serie,previstos)):
            inicio = previstos[max(0, m-1)]
            exigir(igual(linha['mes'],m) and igual(linha['fim'],fim) and igual(linha['inicio'],inicio),
                   id+' saldo no mês '+str(m))
            for campo in ('mov','juro','ajuste'):
                exigir(type(linha[campo]) is int, id+' centavos de '+campo)
            mov, juro = fim-inicio, 0
            if m and id=='poder-de-compra':
                mov, juro = 8372, round(8372*(Fraction(101,100)**(m-1)-1))
            elif m and id.startswith('arredondamento-'):
                mov, juro = 0, 1
            exigir(linha['mov']==mov and linha['juro']==juro, id+' componentes no mês '+str(m))
            exigir(inicio+linha['mov']+linha['juro']+linha['ajuste']==fim and abs(linha['ajuste'])<=2,
                   id+' fechamento no mês '+str(m))
