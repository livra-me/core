<?php

namespace jeancarloem\lab\aposentar;

use jeancarloem\lab\aposentar as jap;

abstract class matematica {
  /* FV = VP * ( 1 + I ) ^ N
   *
   *
   * @param   float   $i    taxxa de juros
   * @param   float   $n    tempo/prazo
   * @param   float   $pv   valor do capital
   * @return  float         valor futuro
   */

  static public function futuro(float $i, int $n, float $pv): float {
    return round($pv * \pow(1 + $i, $n), 2);
  }

  /* FV = VP * ( 1 + I ) ^ N
   * VP = FV / ( ( 1 + I ) ^ N )
   *
   *
   * @param   float   $i    taxxa de juros
   * @param   float   $n    tempo/prazo
   * @param   float   $fv   valor futuro
   * @return  float         capital
   */

  static public function capital(float $i, int $n, float $fv): float {
    return round($fv / \pow(1 + $i, $n), 2);
  }

  /* https://calculadorajuroscompostos.com.br/calcular-o-tempo-de-aplicacao-juros-compostos/
   * N = LOG( 1 + I) / LOG( 1 + I)
   *
   *
   * @param   float   $n    taxa de juros
   * @param   float   $pv   valor presente (capital)
   * @param   float   $fv   valor futuro
   * @return  float         valor ta taxa de juros
   */

  static public function prazo(float $i, float $pv, float $fv): float {
    return \round(\log10($fv / $pv) / \log10(1 + $i), 1);
  }

  /* https://www.youtube.com/watch?v=asnE_I028Ic
   * I = ( (1 + TAXATOTAL) ^(1/N) ) - 1
   *
   *
   * @param   int     $n    tempo/prazo
   * @param   float   $pv   valor presente (capital)
   * @param   float   $fv   valor futuro
   * @return  float         valor ta taxa de juros
   */

  static public function taxa(int $n, float $pv, float $fv): float {
    return \pow($fv / $pv, 1 / $n) - 1;
  }

  /*
   * CALCULA A PARCELA QUE DEVE TER UM CAPITAL INICIAL (PV) PARA
   * NO FINAL DO PRAZO (N), ESTAR CAPITALIZADO PELA PICE, COM O JUROS (I)
   * PV NAO EH O VALOR FINAL, MAS O VALOR INICIAL
   * https://brasilescola.uol.com.br/matematica/financiamentos-utilizando-tabela-price.htm
   *
   * PMT = PV * ( (1 + I) ^ N ) / ( ( (1 + I) ^ N ) - 1 )
   *
   * @param   int     $n    tempo/prazo
   * @param   float   $pv   valor presente (capital)
   * @param   float   $n    prazo
   * @return  float         valor ta taxa de juros
   */

  static public function pmt(float $i, int $n, float $pv): float {
    return \round($pv * ( ( \pow(1 + $i, $n) * $i) / ( \pow(1 + $i, $n) - 1 ) ), 2);
  }

  /*
   * A PARTIR DE UMA TAXA DE JUROS (I), UM PRAZO (N), VALOR DE PARCELA (PMT),
   * AMORTIZA O VALOR FINAL (FV), RETORNANDO O VALOR LIQUIDO (OU CAPITAL)
   * https://brasilescola.uol.com.br/matematica/financiamentos-utilizando-tabela-price.htm
   *
   * @param   int     $n    tempo/prazo
   * @param   float   $pv   valor presente (capital)
   * @param   float   $pmt  valor da parcela
   * @param   float   $n    prazo remanescente
   * @return  float         valor ta taxa de juros
   */

  static public function amort(float $i, int $n, float $pmt): float {
    return \round($pmt / ( ( \pow(1 + $i, $n) * $i) / ( \pow(1 + $i, $n) - 1 ) ), 2);
  }

  /*
   * CALCULA O VALOR A SER CONTRIBUIDI MENSALMENTE (PMT) PARA SE CHEGAR A UM
   * VALOR FUTURO (FV) COM UMA TAXA (I) DURANTE UM PRAZO (N), INICIANDO
   * COM UM CAPITAL OU NAO (PV)
   * http://ghiorzi.org/amortiza.htm
   *
   * @param   int     $n    tempo/prazo
   * @param   float   $pmt  valor da parcela
   * @param   float   $fv   valor futuro
   * @param   float   $pv   valor presente (capital)
   * @param   float   $n    prazo
   * @return  float         valor ta taxa de juros
   */

  static public function pmtFV(float $i, int $n, float $fv, float $pv = 0): float {
    /**/
    $capitalCorrigido = ($pv > 0) ? static::futuro($i, $n, $pv) : 0;
    $fv -= $capitalCorrigido;

    return round($fv / ( ( 1 + $i ) * ( ( pow(1 + $i, $n) - 1 ) / $i ) ), 2);
  }

/* RETROCEDE APENAS UM MES, N-1 :: X(n-1)
   * VER retrocedeRetiradas
   *
   * Retrocede um montante Xn, onde N e o prazo em meses,
   * com a rentabilidade REAL i com saque de um valor de parcela no periodo N,
   * reajustável  anualmente pela inflacao par_reajuste (que é descapitalizada,
   * retroagindo para o valor inicial, periodo 0, de X0.
   * Xn [+ parcela] = X(n-1) . (1+i)   :: X(n-1) = (Xn [+ parcela]) / (1+i)
   */

  public static function retrocedeJuros(float $valor, float $taxa): float {
    return abs($valor / ( ($taxa < 0) ? (-1 - $taxa) : (1 + $taxa) ));
  }

  /* RETROCEDE ATEH O PERIODO, N = 0 :: X0
   * VER retrocedeJuros
   *
   * Retrocede um montante Xn, onde N e o prazo em meses,
   * com a rentabilidade REAL i com saque de um valor de parcela no periodo N,
   * reajustável  anualmente pela inflacao par_reajuste (que é descapitalizada,
   * retroagindo para o valor inicial, periodo 0, de X0.
   *
   * NOTA: O PRIMEIRO ANO POSSUI APENAS 11 RETIRADAS, POIS O PRIMEIRO MES (0)
   * EH CONSIDERADO A 'ENTRADA', UM MES SEM MOVIMENTACAO, APENAS RENTABILIDADE
   *
   * Xn [+ parcela] = X(n-1) . (1+i)   :: X(n-1) = (Xn [+ parcela]) / (1+i)
   */

  public static function retrocedeRetiradas(float $xn, float $i_real, int $n, float $parcela = 0, float $par_reajuste = 0, callable $callback = null): float {
    $x0 = $xn;

    if (is_callable($callback)) {
      $callback($n, $x0, $n === 0 ? 0 : -$parcela);
    }

    echo "> $n :: " . round($x0, 2) . " :: " . ($n === 0 ? '' : -$parcela) . "<br/>";

    for ($j = $n - 1; $j >= 0; $j--) {
      $parcela = ($parcela === 0 || $par_reajuste === 0) ? $parcela : ( ((($j + 1) % 12) !== 11) ? $parcela : static::retrocedeJuros($parcela, $par_reajuste) );
      $x0 = static::retrocedeJuros($x0 + $parcela, $i_real);

      if (is_callable($callback)) {
        $callback($j, $x0, $j === 0 ? 0 : -$parcela);
      }

      echo "> $j :: " . round($x0, 2) . " :: " . ($j === 0 ? '' : -$parcela) . "<br/>";
    }

    return round($x0, 2);
  }  
  
}
