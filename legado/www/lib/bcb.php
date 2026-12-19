<?php

namespace jeancarloem\lab\aposentar;

use jeancarloem\lab\aposentar as jap;

require_once __DIR__ . DIRECTORY_SEPARATOR . 'sidra.php';

abstract class bcb extends dataStore {

  static $bc_meses = 120;

  /*
   *
   */

  protected static function _getBcFileName($serie = null) {
    return "bcb." . ($serie ?? static::$serie);
  }

  /*
   *
   */

  public static function &getBcb($serie, $prazo = null, $atualizar = false, $show = false) {
    return static::_getdata(static::_getBcFileName($serie), static::_bcbUrl($serie, $prazo), $atualizar, $show);
  }

  /*
   *
   */

  protected static function _bcbUrl($serie, $prazo = null) {
    if (empty($serie) && ($serie !== 0)) {
      throw new \Exception("[" . __METHOD__ . "] Parametro serie NAO é uma string.");
    }
https://api.bcb.gov.br/dados/serie/bcdata.sgs.4391dados/ultimos/120?formato=json
    $url = "https://api.bcb.gov.br/dados/serie/bcdata.sgs." . ($serie ?? static::$serie) . "/dados/ultimos/" . ($prazo ?? static::$bc_meses) . "?formato=json";

    if (!\filter_var($url, FILTER_VALIDATE_URL)) {
      throw new \Exception("[" . __METHOD__ . "] URL de requisição inválida: '$url'.");
    }

    return $url;
  }

  /*
   *
   */

  public static function getBcValue(array &$i) {
    if (!\array_key_exists('valor', $i)) {
      throw new \Exception("[" . __METHOD__ . "] Indice inexistente em vetor 'i': '" . json_encode($i) . "'.");
    }

    return $i['valor'];
  }

  /*
   *
   */

  public static function bcbMedia($serie, $prazo = null, $atualizar = false): float {    
    return static::_media([__CLASS__, 'getBcValue'], static::_getBcFileName($serie), static::_bcbUrl($serie, $prazo), $atualizar, $prazo);
  }

  /*
   *
   */

  public static function bcbEfetivoAM($serie, $prazo = null, $atualizar = false): array {    
    return static::_efetivoAM([__CLASS__, 'getBcValue'], static::_getBcFileName($serie), static::_bcbUrl($serie, $prazo), $atualizar, $prazo);
  }

  /*
   *
   */

  public static function &bcbGetIPCA() {
    return static::getBcb('4447');
  }

  /*
   *
   */

  public static function &bcbGetPoupDia() {
    return static::getBcb('195', 1080);
  }

  /*
   *
   */

  public static function &bcbGetSelic() {
    return static::getBcb('4189');
  }

  /*
   *
   */

  public static function bcbSelicNowAA(): float {
    //return (float) static::getBcb('1178', 120, false)[count(static::getBcb('1178', 120)) - 1]['valor'] / 100;
    return static::bcbMedia('1178', 360 * 3);
  }

  /*
   *
   */

  public static function bcbSelicNowAM(): float {    
    return static::taxa(12, 100, 100 * (1 + static::bcbSelicNowAA()));
  }

  /*
   *
   */

  public static function bcbIPCAEfetivoAM($prazo = null): float {
    return static::bcbEfetivoAM('4447', $prazo)[1];
  }
  
  /*
   *
   */

  public static function bcbIPCAMediaAM($prazo = null): float {
    return static::bcbMedia('4447', $prazo);
  }
  
  /*
   *
   */

  public static function bcbCDIMediaAM($prazo = null): float {
    return static::bcbMedia('4391', $prazo);
  }

  /*
   * 
   */
  public static function bcbCDIEfetivoAM($prazo = null): float {
    return static::bcbEfetivoAM('4391', $prazo)[1];
  }
  

  /*
   *
   */

  public static function bcbPoupMediaDia($prazo = null): float {
    return static::bcbMedia('195', $prazo ?? 1080);
  }

  /*
   *
   */
  public static function bcbCDI($prazo = null): float {
    return (static::bcbCDIEfetivoAM($prazo) >= static::bcbCDIMediaAM($prazo)) ? static::bcbCDIMediaAM($prazo) : static::bcbCDIMediaAM($prazo);
  }
  
  /*
   *
   */

  public static function bcbIPCA($prazo = null): float {
    return (static::bcbIPCAEfetivoAM($prazo) >= static::bcbIPCAMediaAM($prazo)) ? static::bcbIPCAEfetivoAM($prazo) : static::bcbIPCAMediaAM($prazo);
  }

  /*
   *
   */

  public static function mediaSelicAM($prazo = null): float {
    return static::bcbMedia('4189', $prazo);
  }

}
