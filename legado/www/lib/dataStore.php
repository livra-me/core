<?php

namespace jeancarloem\lab\aposentar;

use jeancarloem\lab\aposentar as jap;

require_once __DIR__ . DIRECTORY_SEPARATOR . 'matematica.php';

abstract class dataStore extends matematica {

  public static $data_dir = 'dados', $prazo_padrao = 60;
  protected static $_medias = [], $_efetivos = [], $dados = [];

  /*
   *
   */

  public static function filePath($name = null) {
    return static::$data_dir . DIRECTORY_SEPARATOR . ($name);
  }

  public static function lapso($file) {
    $r = ((!file_exists($file)) || ((\time() - \filemtime($file)) > (32 * 24 * 60 * 60)));
    return $r;
  }

  /*
   *
   */

  protected static function &_getdata(string $name, string $url = null, $atualizar = false, $show = false, $processContent = null) {
    /*
     * http://api.bcb.gov.br/dados/serie/bcdata.sgs.4447/dados/ultimos/?formato=json
     */

    $atualizar = (static::lapso(static::filePath($name)) || $atualizar);

    if (!array_key_exists($name, static::$dados) || empty(static::$dados[$name]) || $atualizar) {
      if ($atualizar) {
        /*
         * https://pt.stackoverflow.com/questions/188910/api-banco-central-ipca-e-selic
         */
        $ch = curl_init($url);
        curl_setopt_array($ch, [
            CURLOPT_CUSTOMREQUEST => "GET", //set request type post or get
            CURLOPT_POST => false, //set to GET
            CURLOPT_USERAGENT => 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/71.0.3578.98 Safari/537.36', //set user agent
            CURLOPT_RETURNTRANSFER => true, // return web page
            CURLOPT_HEADER => false, // don't return headers
            CURLOPT_FOLLOWLOCATION => true, // follow redirects
            CURLOPT_ENCODING => "", // handle all encodings
            CURLOPT_AUTOREFERER => true, // set referer on redirect
            CURLOPT_CONNECTTIMEOUT => 90, // timeout on connect
            CURLOPT_TIMEOUT => 90, // timeout on response
            CURLOPT_MAXREDIRS => 10, // stop after 10 redirects
            /* https://pt.stackoverflow.com/questions/110991/php-curl-emite-erro-unable-to-get-local-issuer-certificate */
            CURLOPT_SSL_VERIFYPEER => 0,
            CURLOPT_SSL_VERIFYHOST => 0,
            CURLOPT_HTTPHEADER => ['Accept: application/json']
        ]);

        $prev = \json_decode(\curl_exec($ch), true);
        curl_close($ch);
        $prev = \is_callable($processContent) ? $processContent($prev) : $prev;

        if (is_array($prev)) {
          static::$dados = is_array(static::$dados) ? static::$dados : [];
          static::$dados[$name] = $prev;
        }

        if ($show) {
          var_dump($prev);
        }

        if (array_key_exists($name, static::$dados) && !empty(static::$dados[$name]) && $atualizar) {
          @\mkdir(\dirname(static::filePath($name)), true);
          @\file_put_contents(static::filePath($name), json_encode(static::$dados[$name], JSON_NUMERIC_CHECK));
        }
      } else {
        static::$dados[$name] = \json_decode(\file_get_contents(static::filePath($name)), true);
      }
    }

    return static::$dados[$name];
  }

  /*
   *
   */

  public static function fileSerie($name) {
    return static::filePath($name) . ".json";
  }

  /*
   *
   */

  public static function fileSerieMedia($name) {
    return static::filePath($name) . ".media";
  }

  /*
   *
   */

  public static function fileEfetivo($name) {
    return static::filePath($name) . ".efetivo";
  }

  /*
   *
   */

  protected static function &_efetivoAM(callable $getVlr, string $name, string $url = null, $atualizar = false, $prazo = null, $_func = null): array {
    $calcular = function(callable $getVlr, $name, &$prazo = null, $url = null, $atualizar = false, $_func = null) {
      $vlr = \is_callable($_func) ? $_func($name, $url, $atualizar) : static::_getdata($name, $url, $atualizar);
      $prazo = $prazo > count($vlr) ? count($vlr) : $prazo;

      if (is_array($vlr) && (count($vlr) > 0) && ($prazo <= count($vlr))) {
        $sum = 100;
        for ($i = (count($vlr) - ($prazo ?? 0)); $i < count($vlr); $i++) {
          $sum *= 1 + ($getVlr($vlr[$i]) / 100);
        }

        if ($sum > 0) {
          return ($sum / 100);
        }
      }

      return 0;
    };

    $prazo = (!is_numeric($prazo) || ($prazo < 1)) ? static::$prazo_padrao : $prazo;
    $update = (static::lapso(static::fileEfetivo($name) . "." . $prazo) || $atualizar);

    if (!array_key_exists($name, static::$_efetivos) || empty(static::$_efetivos[$name]) || $update) {
      if ($update) {
        static::$_efetivos = is_array(static::$_efetivos) ? static::$_efetivos : [];
        static::$_efetivos[$name] = array_key_exists($name, static::$_efetivos) && is_array(static::$_efetivos[$name]) ? static::$_efetivos[$name] : [];
        static::$_efetivos[$name][$prazo] = $calcular($getVlr, $name, $prazo, $url, $atualizar, $_func);

        if (!array_key_exists(1, static::$_efetivos[$name])) {
          static::$_efetivos[$name][1] = \round(static::taxa($prazo, 100, 100 * static::$_efetivos[$name][$prazo]), 7);
        }

        static::$_efetivos[$name][$prazo] = \round(static::$_efetivos[$name][$prazo], 7);

        if (array_key_exists($name, static::$_efetivos) && !empty(static::$_efetivos[$name]) && $update) {
          @\mkdir(\dirname(static::fileSerie($name)), true);
          @\file_put_contents(static::fileEfetivo($name) . "." . $prazo, json_encode(static::$_efetivos[$name]), JSON_NUMERIC_CHECK);
        }
      } else {
        static::$_efetivos[$name] = json_decode(\file_get_contents(static::fileEfetivo($name) . "." . $prazo), true);
      }
    }

    return static::$_efetivos[$name];
  }

  /*
   *
   */

  protected static function _media(callable $getVlr, string $name, string $url = null, $atualizar = false, $prazo = null, $_func = null): float {
    $calcular = function(callable $getVlr, $name, &$prazo = null, $url = null, $atualizar = null, $_func = null) {
      $vlr = \is_callable($_func) ? $_func([$name, $url, $atualizar]) : static::_getdata($name, $url, $atualizar);

      $prazo = $prazo > count($vlr) ? count($vlr) : $prazo;

      if (is_array($vlr) && (count($vlr) > 0) && ($prazo <= count($vlr))) {
        $sum = 0;

        for ($i = (count($vlr) - ($prazo ?? 0)); $i < count($vlr); $i++) {
          $sum += $getVlr($vlr[$i]) / 100;
        }

        if ($sum > 0) {
          return $sum / ($prazo ?? static::$bc_meses);
        }
      }

      return 0;
    };


    $prazo = (!is_numeric($prazo) || ($prazo < 1)) ? static::$prazo_padrao : $prazo;
    $update = (static::lapso(static::fileSerieMedia($name) . "." . $prazo) || $atualizar);

    if (!array_key_exists($name, static::$_medias) || empty(static::$_medias[$name]) || $update) {
      if ($update) {
        static::$_medias = is_array(static::$_medias) ? static::$_medias : [];
        static::$_medias[$name] = \round($calcular($getVlr, $name, $prazo, $url, $atualizar, $_func), 7);

        if (array_key_exists($name, static::$_medias) && !empty(static::$_medias[$name]) && $update) {
          @\mkdir(\dirname(static::fileSerie($name)), true);
          @\file_put_contents(static::fileSerieMedia($name) . "." . $prazo, static::$_medias[$name]);
        }
      } else {
        static::$_medias[$name] = (float) trim(\file_get_contents(static::fileSerieMedia($name) . "." . $prazo));
      }
    }

    return static::$_medias[$name];
  }

}
