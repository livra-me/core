# Livra.me · JeanCarloEM.com · https://github.com/livra-me/core · MPL-2.0 · A19
"""Provas negativas sem credenciais, rede, publicação ou produção de relatórios."""
from pathlib import Path
import sys
import json
from tempfile import TemporaryDirectory
import unittest
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'scripts'))
import homologar as h
from evidencias import decodificar, validar_resposta, validar_fluxos


class Controle(unittest.TestCase):
    def setUp(self):
        self.alvos = h.ler(h.ROOT/'config/alvos-core.json')
        self.casos = [dict(id='exemplo',operacao='projetar',entrada={},esperado={'estado':'unico','valor':1})]
        self.hashes = {h.pacote(a):a for a in sorted(h.CANAIS)}
        self.m = dict(versao='1.0.0',commit='a'*40,suite='v',pacotes=self.hashes,provas={},destinos={})
        tmp=TemporaryDirectory(dir=h.ROOT)
        self.addCleanup(tmp.cleanup)
        self.pasta=Path(tmp.name)
        extras=h.auxiliares()
        self.assinatura=h.assinatura(extras)
        legado=[r for _,r in h.historico()]
        for nome in h.PROVAS:
            self.relatorio(nome)
        for a in h.CANAIS:
            motor={'ts':'ts','wasm':'rust-wasm','worker':'rust-wasm'}.get(a,'rust-nativo')+'-decimal'
            self.m['destinos'][a]=dict(commit=self.m['commit'],sha256=self.hashes[h.pacote(a)],suite='v',target=self.alvos.get(a,a),
                execucao='hardware',fallback=False,ambiente='teste',compilador='teste',comando='teste',
                dispositivo='simulado',so='teste',abi=a,opcoes='teste',
                memoria=1,tempo=1,casos={'exemplo':dict(estado='aprovado',operacao='projetar',observado=dict(estado='unico',valor=1,motor=motor,versao=2))})

            self.m['destinos'][a].update(assinaturaAuxiliares=self.assinatura,
                auxiliares={c['id']:c['esperado'] for c in extras})
            if a in h.NATIVOS:
                self.m['destinos'][a]['legado']=legado

    def test_anexos_web_e_rust(self):
        for alvo in h.CANAIS-h.NATIVOS:
            for campo in ('assinaturaAuxiliares','auxiliares'):
                r=self.m['destinos'][alvo]
                anterior=r.pop(campo)
                with self.assertRaisesRegex(ValueError,'auxiliares'):
                    self.validar()
                r[campo]=anterior

    def test_anexos_nativos(self):
        self.validar()
        for alvo in h.NATIVOS:
            r=self.m['destinos'][alvo]
            for campo in ('commit','assinaturaAuxiliares','auxiliares','legado'):
                with self.subTest(alvo=alvo,campo=campo):
                    anterior=r.pop(campo)
                    with self.assertRaises(ValueError):
                        self.validar()
                    r[campo]=anterior
            with self.subTest(alvo=alvo):
                r['legado'].reverse()
                with self.assertRaisesRegex(ValueError,'regressões'):
                    self.validar()
                r['legado'].reverse()
                id=next(iter(r['auxiliares']))
                anterior=r['auxiliares'][id]
                r['auxiliares'][id]={'erro':'troca'}
                with self.assertRaisesRegex(ValueError,'auxiliares'):
                    self.validar()
                r['auxiliares'][id]=anterior

    def relatorio(self,nome,**alteracoes):
        doc={k:self.m[k] for k in ('commit','suite','versao','pacotes')}
        doc.update(prova=nome,estado='aprovado',
                   resultados=[dict(id='controle',estado='aprovado',observado={'amostras':1})])
        if nome=='oraculo':
            doc.update(revisaoIndependente='teste',aceite='teste',assinaturaAuxiliares=self.assinatura)
        if nome=='ci':
            doc.update(execucao='teste',conclusao='success',
                       resultados=self.canais())
        doc.update(alteracoes)
        p=self.pasta/(nome+'.json')
        p.write_text(json.dumps(doc),encoding='utf8')
        self.m['provas'][nome]=h.digest(p)

    def validar(self):
        h.conferir(self.m,self.alvos,self.casos,'v',self.hashes,self.pasta)

    def canais(self):
        """Evidências sintéticas exclusivas da pasta temporária desta prova negativa."""
        return [dict(id=a,estado='aprovado',observado={'conclusao':'success'}) for a in sorted(h.CANAIS)]

    def test_procedencia(self):
        for campo in ('ambiente','compilador','comando','so','abi','dispositivo','opcoes'):
            r=self.m['destinos']['ts']
            for valor in (True, '  ', {}, None):
                anterior=r[campo]
                r[campo]=valor
                with self.assertRaisesRegex(ValueError,'evidência'):
                    self.validar()
                r[campo]=anterior
        for valor in [None,True,[],{'v':[None,' ']},'  ']:
            self.relatorio('oraculo',resultados=[dict(id='teste',estado='aprovado',observado={'v':valor})])
            with self.assertRaisesRegex(ValueError,'sem resultado bruto'):
                self.validar()
        for campo in ('revisaoIndependente','aceite','assinaturaAuxiliares'):
            self.relatorio('oraculo',**{campo:None})
            with self.assertRaisesRegex(ValueError,'oráculo'):
                self.validar()
        self.relatorio('oraculo')
        self.validar()

    def test_ci(self):
        canais=self.canais()
        for mudanca in (dict(execucao=''),dict(conclusao='failure'),dict(resultados=canais[:-1]),
                        dict(resultados=canais+canais[:1])):
            self.relatorio('ci',**mudanca)
            with self.assertRaises(ValueError):
                self.validar()
        for falha in ('failure','cancelled','skipped'):
            canais[0]['observado']['conclusao']=falha
            self.relatorio('ci',resultados=canais)
            with self.assertRaisesRegex(ValueError,'CI incompleta'):
                self.validar()
        self.relatorio('ci')
        self.validar()

    def test_controles(self):
        self.validar()
        for campo,valor in [('suite','outra'),('sha256','troca'),('target','outro'),('fallback',True),
                            ('execucao','compilado'),('casos',{}),('tempo',None),('tempo',-1),
                            ('memoria',True),('memoria',float('nan'))]:
            with self.subTest(campo=campo):
                self.setUp()
                self.m['destinos']['wasm'][campo]=valor
                with self.assertRaises(ValueError):
                    self.validar()

    def test_incompleto(self):
        for canal in h.CANAIS:
            self.setUp()
            self.m['destinos'].pop(canal)
            with self.assertRaises(ValueError):
                self.validar()
        for k in h.PROVAS:
            self.setUp()
            self.m['provas'][k]=False
            with self.assertRaises(ValueError):
                self.validar()

    def test_caso(self):
        for campo,valor in [('estado','ignorado'),('operacao','fase'),('observado',{'valor':2})]:
            self.setUp()
            self.m['destinos']['ts']['casos']['exemplo'][campo]=valor
            with self.assertRaises(ValueError):
                self.validar()
        with self.assertRaises(ValueError):
            decodificar('{"id":1,"id":2}')

    def test_paridade(self):
        # O valor principal é correto, mas só um alvo acrescentou um déficit indevido.
        for alvo in h.CANAIS:
            with self.subTest(alvo=alvo):
                r=self.m['destinos'][alvo]['casos']['exemplo']['observado']
                r['pontos']=[{'deficit':{'mes':1,'falta':.01}}]
                with self.assertRaisesRegex(ValueError,'resposta divergente'):
                    self.validar()
                del r['pontos']
                r.update(passos=42,avaliacoes=2)
                self.validar()

    def test_provas_externas(self):
        for mudanca in (dict(commit='antigo'),dict(pacotes={}),dict(suite='outra'),
                        dict(versao='0'),dict(prova='ci'),dict(estado='falhou'),dict(resultados=[]),
                        dict(resultados=[dict(id='a',estado='ignorado',observado={'v':1})])):
            with self.subTest(mudanca=mudanca):
                self.relatorio('memoria',**mudanca)
                with self.assertRaises(ValueError):
                    self.validar()
        self.relatorio('memoria')
        (self.pasta/'memoria.json').write_text('{}',encoding='utf8')
        with self.assertRaises(ValueError):
            self.validar()
        self.m['provas']=dict.fromkeys(h.PROVAS,True)
        with self.assertRaises(ValueError):
            self.validar()

    def test_resultado_bruto(self):
        for campo,valor in [('valor',True),('versao',True),('motor','ts-decimal'),
                            ('motor','rust-wasm-v2'),('serie',[])]:
            with self.subTest(campo=campo):
                r=self.m['destinos']['worker']['casos']['exemplo']['observado']
                with self.assertRaises(ValueError):
                    validar_resposta('worker',self.casos[0],{**r,campo:valor})
        for x in ['NaN','Infinity','1e999']:
            with self.assertRaises(ValueError):
                decodificar(x)

    def test_serie(self):
        c=dict(id='evolucao-dois',operacao='evoluir',entrada={'serie':True},
               esperado={'estado':'unico','valor':200})
        r=dict(estado='unico',motor='rust-wasm-decimal',versao=2,valor=200,serie=[
            dict(mes=m,inicio=max(m-1,0)*10000,mov=10000 if m else 0,
                 juro=0,ajuste=0,fim=m*10000) for m in range(3)])
        validar_resposta('wasm',c,r)
        for campo in ('mes','mov','inicio','fim','juro','ajuste'):
            with self.subTest(campo=campo):
                r['serie'][1][campo]+=1
                with self.assertRaises(ValueError):
                    validar_resposta('wasm',c,r)
                r['serie'][1][campo]-=1
        # A soma fecha, mas os juros foram indevidamente classificados como depósito.
        r['serie'][1].update(mov=9999,juro=1)
        with self.assertRaises(ValueError):
            validar_resposta('wasm',c,r)

    def test_retiradas(self):
        """O extrato fecha, mas a deflação, o principal ou um saque pode estar incorreto."""
        # Em reais de hoje saem 100 por mês. A 90% e 81% o custo é 90 e 81.
        linhas=[]
        for m,(ini,mov,fim,fator,saques) in enumerate([
                (200,0,200,1,0),(200,-90,110,.9,90),(110,-81,29,.81,171)]):
            linhas.append(dict(mes=m,inicio=ini*100,mov=mov*100,fim=fim*100,juro=0,ajuste=0,
                               desconto=0,reforco=0,correcao=0 if not m else 100*(-mov-100),
                               saldo=fim,principal=fim,fluxo=mov,juros=0,acumulados=0,
                               depositos=200,saques=saques,fator=fator,real=fim/fator,
                               perda=fim-fim/fator,ganhoReal=fim/fator-200+100*m))
        caso=next(c for c in h.suite()[0] if c['id']=='real-serie')
        def conferir():
            validar_fluxos(caso['id'],linhas,caso['linhas'])
        conferir()
        for campo in linhas[1]:
            with self.subTest(campo=campo):
                original=linhas[1][campo]
                linhas[1][campo]+=1
                with self.assertRaisesRegex(ValueError,'mês 1 '+campo):
                    conferir()
                linhas[1][campo]=original
        caso['linhas'][2]['mov']+=1
        with self.assertRaisesRegex(ValueError,'ficha mês 2 mov'):
            conferir()


if __name__ == '__main__':
    unittest.main()
