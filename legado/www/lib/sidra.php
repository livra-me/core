<?php

namespace jeancarloem\lab\aposentar;

use jeancarloem\lab\aposentar as jap;

require_once __DIR__ . DIRECTORY_SEPARATOR . 'dataStore.php';

/*
 * http://api.sidra.ibge.gov.br/
 */

abstract class sidra extends dataStore {

  const sidra_url = 'http://api.sidra.ibge.gov.br/values';

  /*
   * http://api.sidra.ibge.gov.br/
   */

  public static function &getSidra(string $serie, array $options, $atualizar = false) {
    return static::_getdata(static::_getSidraFileName($serie), static::_getSidraURL($serie, $options), $atualizar);
  }

  /*
   *
   */

  protected static function _getSidraURL(string $serie, array $options) {
    if (empty($serie) && ($serie !== 0)) {
      throw new \Exception("[" . __METHOD__ . "] Parametro nome NAO é uma string.");
    }

    if (\is_array($options)) {
      $options = \implode('', $options);
    }

    if (!\is_string($options)) {
      throw new \Exception("[" . __METHOD__ . "] Opções fornecidas NAO é uma string ou vetor.");
    }

    $options = "/t/$serie" . (($options{0} === '/') ? $options : "/$options");
    $url = static::sidra_url . $options;

    if (!\filter_var($url, FILTER_VALIDATE_URL)) {
      throw new \Exception("[" . __METHOD__ . "] URL de requisição inválida: '$url'.");
    }

    return $url;
  }

  /*
   *
   */

  protected static function _getSidraFileName($serie = null) {
    return "sidra." . ($serie ?? static::$serie);
  }

  /*
   *
   */

  public static function getSidraValue(array &$i) {
    if ((!\array_key_exists('v', $i)) && (!\array_key_exists('V', $i))) {
      throw new \Exception("[" . __METHOD__ . "] Indice sidra inexistente em vetor 'i': '" . json_encode($i) . "'.");
    }

    return \array_key_exists('v', $i) ? $i['v'] : $i['V'];
  }

  /*
   *
   */

  public static function sidraMedia($serie, $url, $prazo = null, $atualizar = false) {    
    return static::_media([__CLASS__, 'getSidraValue'], static::_getSidraFileName($serie), $url, $atualizar, $prazo);
  }

  /*
   *
   */

  public static function sidraEfetivoAM($serie, $url, $prazo = null, $atualizar = false) {    
    return static::_efetivoAM([__CLASS__, 'getSidraValue'], static::_getSidraFileName($serie), $url, $atualizar, $prazo);
  }

  /*
   *
   */

  public static function sidraGetIPCA(): array {
    return static::getSidra('1419', [
                '/p/' . date('Ym', strtotime('-121 months')) . "-" . date('Ym', strtotime('-2 months')),
                '/n1/all',
                '/c315/7169',
                '/f/c',
                '/h/n',
                '/v/63'
    ]);
  }

  /*
   *
   */

  public static function sidraIPCAMediaAM($prazo = null): float {
    return static::sidraMedia('1419', static::_getSidraURL('1419', [
                        '/p/' . date('Ym', strtotime('-121 months')) . "-" . date('Ym', strtotime('-2 months')),
                        '/n1/all',
                        '/c315/7169',
                        '/f/c',
                        '/h/n',
                        '/v/63'
                    ]), $prazo);
  }

  /*
   *
   */

  public static function sidraIPCAEfetivoAM($prazo = null): float {
    return static::sidraEfetivoAM('1419', static::_getSidraURL('1419', [
                        '/p/' . date('Ym', strtotime('-122 months')) . "-" . date('Ym', strtotime('-2 months')),
                        '/n1/all',
                        '/c315/7169',
                        '/f/c',
                        '/h/n',
                        '/v/63'
                    ]), $prazo)[1];
  }

  /*
   *
   */

  public static function sidraIPCA($prazo = null) {
    return (static::sidraIPCAEfetivoAM($prazo) >= static::sidraIPCAMediaAM($prazo)) ? static::sidraIPCAEfetivoAM($prazo) : static::sidraIPCAMediaAM($prazo);
  }

}
