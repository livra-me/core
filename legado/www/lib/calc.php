<?php

namespace jeancarloem\lab\aposentar;

use jeancarloem\lab\aposentar as jap;

require_once __DIR__ . DIRECTORY_SEPARATOR . 'indices.php';

abstract class CALC extends indices {

  static
          $serie = "4447"

  ;
  public static $ipca_json = [];

  /*
   *
   */

  static public function init() {
    /*
     * http://api.bcb.gov.br/dados/serie/bcdata.sgs.4447/dados/ultimos/?formato=json
     *
     *
     * http://dados.gov.br/dataset?q=rentabilidade
     */

    echo matematica::taxa(12, 100, 107) . "<br />\n";
    echo matematica::retrocedeRetiradas(0, -.001, 24, 4579.60, .07);

//    var_dump(static::indices());
    echo "\n\n<<<";
  }

  /*
   *
   */

  public static function process(int $idade, int $idadeApo, float $sal, float $pv = 0, $idadeMorte = 100, float $taxa = null, float $infla = null, float $inflaIncre = null) {
    $r = [];
    /* VERIFICAMOS A CORRECAO DO DALARIO PARA A IDADE DE MORTE  */
    $r['salario'] = [];
    $r['salario']['hoje'] = $sal;
    /* VERIFICAMOS A CORRECAO DO DALARIO PARA A IDADE DE APOSENTADORIA  */
    $r['salario']['apo'] = static::atualizaVlrInflacao($sal, ($idadeApo - $idade) * 12, $infla, $inflaIncre);
    $r['salario']['morte'] = static::atualizaVlrInflacao($sal, ($idadeMorte - $idade) * 12, $infla, $inflaIncre);

    /* VERIFICA A TAXA DE CORRECAO E O BASICO DA POUPANCA */
    $r['rentabilidade'] = $taxa ?? (static::getSelicAtualAm() >= 8.5 ? .5 : (static::getSelicAtualAm() * .7));

    /* OBTEMOS A INFLACAO/DESVALORIZACAO */
    $r['inflacao'] = $infla ?? (static::efetivoIPCAAM() > static::mediaIPCAAM()) ? static::efetivoIPCAAM() : static::mediaIPCAAM();
    $r['adddepre'] = $inflaIncre ?? 0;
    $r['depreciacao'] = $r['inflacao'] + $r['adddepre'];

    $r['taxaefetiva'] = $r['rentabilidade'] - $r['depreciacao'];

    $r['capital'] = static::amort($r['taxaefetiva'], ($idadeMorte - $idadeApo) * 12, $r['salario']['apo']);

    $r['pmt'] = static::pmtFV($r['rentabilidade'], ($idadeApo - $idade) * 12, $r['capital'], $pv);

    echo $r['capital'] . " ? ";
    echo $r['pmt'];
  }

}
