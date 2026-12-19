<?php

namespace jeancarloem\lab\aposentar;

use jeancarloem\lab\aposentar as jap;

require_once __DIR__ . DIRECTORY_SEPARATOR . 'sidra.php';
require_once __DIR__ . DIRECTORY_SEPARATOR . 'bcb.php';
require_once __DIR__ . DIRECTORY_SEPARATOR . 'alphavantage.php';

abstract class indices {
  /*
   *
   */

  public static function IpcaAM(): float {
    return (bcb::bcbIPCA() >= sidra::sidraIPCA()) ? bcb::bcbIPCA() : sidra::sidraIPCA();
  }

  /*
   *
   */

  public static function CdiAM(): float {
    return bcb::bcbCDI();
  }

  /*
   *
   */

  public static function poupancaAM(): float {
    return bcb::bcbPoupMediaDia();
  }

  /*
   *
   */

  public static function selicAM(): float {
    return bcb::bcbSelicNowAM();
  }

  /*
   *
   */

  public static function ibovAM(): float {
    return alphavantage::ibovAM();
  }

  /*
   *
   */

  public static function petroAM(): float {
    return alphavantage::petroAM();
  }

  /*
   *
   */

  public static function valeAM(): float {
    return alphavantage::valeAM();
  }

  /*
   *
   */

  public static function toAA($am) {
    return ((1 + $am) ** 12) - 1;
  }

  /*
   *
   */

  public static function indices($atualizar = false) {
    global $isLocalhost;

    if ($isLocalhost) {
      $files = glob(dataStore::filePath('*'));
      foreach ($files as $file) {
        if (is_file($file))
          @unlink($file);
      }
    }

    $r = \file_exists(dataStore::filePath('indices')) ? \json_decode(trim(\file_get_contents(dataStore::filePath('indices'))), true) : ["am" => ["ibov" => 0]];
    $DividendYeld = 0.03;
    $DividendYeldMES = (\pow(1 + $DividendYeld, 1 / 12) - 1);
    $ibov = (static::ibovAM() > 0) ? static::ibovAM() : static::CdiAM();
    /* IBOV DEVE SE PELO MENOS O MESMO VALOR DE INDICES RENDA FIXA */
    $ibov = ($ibov < static::CdiAM()) ? static::CdiAM() : $ibov;
    $ibov = ($ibov < static::selicAM()) ? static::selicAM() : $ibov;
    $ibov = ($ibov < static::IpcaAM()) ? static::IpcaAM() : $ibov;
    $atualizar = (dataStore::lapso(dataStore::filePath('indices')) || $atualizar || ($r['am']['ibov'] <= 0) || (static::ibovAM() <= 0) || ($DividendYeldMES == $r['am']['ibov']));

    if ($atualizar) {
      $r = [
          'am' => [
              'poupanca' => static::poupancaAM(),
              'ipca' => static::IpcaAM(),
              'selic' => static::selicAM(),
              'cdi' => static::CdiAM(),
              'ibov' => ($ibov) + $DividendYeldMES
          ],
          'aa' => [
              'poupanca' => static::toAA(static::poupancaAM()),
              'ipca' => static::toAA(static::IpcaAM()),
              'selic' => static::toAA(static::selicAM()),
              'cdi' => static::toAA(static::CdiAM()),
              'ibov' => (static::toAA($ibov)) + $DividendYeld
          ]
      ];

      @\mkdir(\dirname(dataStore::filePath('indices')), true);
      @\file_put_contents(dataStore::filePath('indices'), \json_encode($r));
    }

    return $r;
  }

}
