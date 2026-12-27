# Livra.me · JeanCarloEM.com · https://github.com/livra-me/core · MPL-2.0 · A19
"""Provas negativas sem credenciais, rede, publicação ou produção de relatórios."""
from pathlib import Path
import sys
import unittest
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'scripts'))
import homologar as h


class Controle(unittest.TestCase):
    def setUp(self):
        self.alvos = h.ler(h.ROOT/'config/alvos-core.json')
        self.casos = [dict(id='exemplo',operacao='projetar',esperado={'valor':1})]
        self.hashes = {h.pacote(a):a for a in sorted(h.CANAIS)}
        self.m = dict(suite='v',pacotes=self.hashes,provas=dict.fromkeys(h.PROVAS,True),destinos={})
        for a in h.CANAIS:
            self.m['destinos'][a]=dict(sha256=self.hashes[h.pacote(a)],suite='v',target=self.alvos.get(a,a),
                execucao='hardware',fallback=False,ambiente='teste',compilador='teste',comando='teste',
                memoria=1,tempo=1,casos={'exemplo':dict(estado='aprovado',operacao='projetar',observado={'valor':1})})

    def validar(self):
        h.conferir(self.m,self.alvos,self.casos,'v',self.hashes)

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
            h.unicos([('id',1),('id',2)])


if __name__ == '__main__':
    unittest.main()
