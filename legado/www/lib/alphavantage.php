<?php

namespace jeancarloem\lab\aposentar;

use jeancarloem\lab\aposentar as jap;

/*
 *
 */

abstract class alphavantage extends dataStore {

  static $bc_meses = 120;

  /*
   *
   */

  protected static function _getAVFileName($serie = null) {
    return "alphavantage." . ($serie ?? static::$serie);
  }

  /*
   *
   */

  public static function &getAV($serie, $prazo = null, $atualizar = false, $show = false) {
    if (is_array($serie) && ($prazo === null) && ($atualizar === false)) {
      $atualizar = $serie[2];
      $url = $serie[1];
      $serie = $serie[0];
    }

    $prazo = ($prazo ?? 120) + 2;

    return static::_getdata(static::_getAVFileName($serie), $url ?? static::_url($serie, $prazo), $atualizar, $show, function($dados) use ($prazo) {
              //$dados = json_decode(\file_get_contents('F:\TRAMPO\TI\WEB\www\aposentar\www\t.json'), true);
              $novo = [];

              if (\is_array($dados) && \array_key_exists("Monthly Adjusted Time Series", $dados)) {
                foreach ($dados["Monthly Adjusted Time Series"] as $key => $value) {
                  $novo[(int) \preg_replace('|[^\d]+|i', '', $key)] = (float) $value["5. adjusted close"];
                  $prazo--;

                  if ($prazo <= 0) {
                    break;
                  }
                }
              }

              \ksort($novo);
              $novo = \array_values($novo);
              $percents = [];

              foreach ($novo as $key => $value) {
                if ($key > 0) {
                  $percents[] = round(($value - $novo[$key - 1]) / $novo[$key - 1], 4);
                }
              }

              return $percents;
            });
  }

  /*
   *
   */

  protected static function _url($serie, $prazo = null) {
    if (empty($serie) && ($serie !== 0)) {
      throw new \Exception("[" . __METHOD__ . "] Parametro serie NAO é uma string.");
    }

    $url = "https://www.alphavantage.co/query?function=TIME_SERIES_MONTHLY_ADJUSTED&symbol=" . $serie . "&apikey=" . __alpha_vantage_apikey__ . "&datatype=json";

    if (!\filter_var($url, FILTER_VALIDATE_URL)) {
      throw new \Exception("[" . __METHOD__ . "] URL de requisição inválida: '$url'.");
    }

    return $url;
  }

  /*
   *
   */

  public static function getAvValue($i) {
    return $i * 100;
  }

  /*
   *
   */

  public static function avMedia($serie, $prazo = null, $atualizar = false): float {
    return static::_media([__CLASS__, 'getAvValue'], static::_getAVFileName($serie), static::_url($serie, $prazo), $atualizar, $prazo + 2, [__CLASS__, 'getAV']);
  }

  /*
   *
   */

  public static function avEfetivoAM($serie, $prazo = null, $atualizar = false): array {
    return static::_efetivoAM([__CLASS__, 'getAvValue'], static::_getAVFileName($serie), static::_url($serie, $prazo), $atualizar, $prazo);
  }

  /*
   *
   */

  public static function ibovAM() {
    return static::avMedia('^BVSP', 120);
  }

  /*
   *
   */

  public static function petroAM() {
    return static::avMedia('PETR4.SAO', 120);
    //return static::avMedia('BRDT3.SAO', 120);
  }

  /*
   *
   */

  public static function valeAM() {
    return static::avMedia('VALE3.SAO', 120);
  }

}
