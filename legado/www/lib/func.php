<?php

global $_require_pendentes;
$_require_pendentes = [];

/*
 *
 */

function &CONN() {
  global $_DB, $isLocalhost;

  if (!$_DB) {
    try {
      $_DB = new PDO('mysql:host=localhost;dbname=jeancarlo_livrame', $isLocalhost ? 'root' : 'jeancarlo', $isLocalhost ? '__REMOVIDO__' : '__REMOVIDO__', [
          PDO::ATTR_ERRMODE => true,
          PDO::ERRMODE_EXCEPTION => true
      ]);
    } catch (PDOException $e) {
      die('ERROR: ' . $e->getMessage());
    }
  }

  return $_DB;
}

/*
 *
 */

function includePHPs($dir, $ignore, $infer = false) {
  if (!\is_array($dir) && !\is_dir($dir)) {
    return;
  }

  global $_require_pendentes;

  $pdt = [];

  $dir = is_array($dir) ? $dir : \glob(\realpath($dir) . "/*");

  foreach ($dir as $filename) {
    $filename = \realpath($filename);

    if (\is_dir($filename)) {
      includePHPs($filename, $ignore, true);
    } else if ((trim(strtolower(@\pathinfo($filename)["extension"])) == "php") && (!in_array(basename($filename), $ignore))) {
      //echo "\n,'".substr($filename, strlen(\realpath($_SERVER['DOCUMENT_ROOT']))+1)."'";

      try {
        require_once $filename;
      } catch (\Exception $e) {
        $pdt[] = $filename;
      }
    }
  }

  foreach ($pdt as $value) {
    try {
      require_once $values;
    } catch (\Exception $e) {
      //
    }
  }

  if (\count($pdt) > 0) {
    $_require_pendentes = \array_merge($_require_pendentes, $pdt);
  }

  while (!$infer && \count($_require_pendentes) > 0) {
    try {
      require_once $_require_pendentes[0];
      $_require_pendentes[0] = null;
      $_require_pendentes = array_values($_require_pendentes);
    } catch (\Exception $e) {
      //
    }
  }
}

/*
 *
 */

function humanLikes($bytes) {
  $thresh = 1000;

  if ($bytes < $thresh)
    return $bytes;

  $units = ['K', 'M', 'G', 'T', 'P', 'E', 'Z', 'Y'];

  $u = -1;

  do {
    $bytes /= $thresh;
    ++$u;
  } while ($bytes >= $thresh);

  return \round($bytes, 1) . $units[$u];
}

/*
 *
 */

function getLikes() {
  try {
    $dt = CONN()->query('SELECT COUNT(*) AS TOTAL FROM likes;', PDO::FETCH_NUM)->fetch();

    $r = $dt[0];
  } catch (PDOException $e) {
    $r = 0;
  }

  return humanLikes((int) $r);
}

/*
 *
 */

function codigo_vote($c = false) {
  if ($c) {
    $_SESSION['CODE_VOTE'] = $c;
  }

  return @$_SESSION['CODE_VOTE'] ?? '';
}

/*
 * VERIFICA SE JA FOI FEITO O LIKE
 */

function votado() {
  return (\array_key_exists('_starvoto', $_SESSION) && $_SESSION['_starvoto']) ? $_SESSION['_starvoto'] : ( cookie('_starvoto') ?? false);
}

/*
 *
 */

function codigo($c = false) {
  if ($c) {
    $_SESSION['CODE'] = $c;
  }

  return @$_SESSION['CODE'] ?? '';
}

/*
 * VERIFICA SE JA FOI FEITO O LIKE
 */

function likedo() {
  return (cookie('_likedo') || (\array_key_exists('_likedo', $_SESSION) && $_SESSION['_likedo'])) ? true : false;
}

/*
 *
 */

function like() {
  if (likedo()) {
    return json_encode([['ERRO' => 'Uso incorreto do "like", pois o mesmo somente pode ser executado uma única vez!']]);
  }

  try {
    $stmt = CONN()->prepare('INSERT INTO likes(likes.lk_geoip) VALUES(?);');
    $ip = @$_SERVER['REMOTE_ADDR'] ?? @$_SERVER['HTTP_CLIENT_IP'];

    $stmt->execute(['{"remoteAddress": "' . $ip . '", "x_forwarded_for": "' . (@$_SERVER['HTTP_X_FORWARDED_FOR']) . '"}']);

    if ($stmt->rowCount() > 0) {
      cookie('_likedo', 1, 60 * 60 * 24 * 7);
      $_SESSION['_likedo'] = true;

      return json_encode([getLikes()]);
    }

    return json_encode([['ERRO' => 'Comunicação com o banco de dados em "like" não ocorreu como prevista!']]);
  } catch (PDOException $e) {
    return json_encode([['ERRO' => 'Falha na comunicação com o banco de dados em "like"!']]);
  }
}

/*
 *
 */

function starvoto() {
  if (votado()) {
    return json_encode([['ERRO' => 'Uso incorreto do "starvoto", pois o mesmo somente pode ser executado uma única vez!']]);
  }

  if (!\array_key_exists('nota', $_POST) || (!$_POST['nota'])) {
    return json_encode([['ERRO' => 'Valor enviado de nota inválido!']]);
  }

  if ((!\is_numeric($_POST['nota'])) || ((int) $_POST['nota'] < 0) || ((int) $_POST['nota'] > 5)) {
    return json_encode([['ERRO' => 'Nota deve ser numérica e estar entre 1 e 5, enviado: "' . $_POST['nota'] . '"!']]);
  }

  try {
    $stmt = CONN()->prepare('INSERT INTO starvoto(starvoto.vt_nota, starvoto.vt_geoip) VALUES(?, ?);');
    $ip = @$_SERVER['REMOTE_ADDR'] ?? @$_SERVER['HTTP_CLIENT_IP'];

    $stmt->execute([$_POST['nota'], '{"remoteAddress": "' . $ip . '", "x_forwarded_for": "' . (@$_SERVER['HTTP_X_FORWARDED_FOR']) . '"}']);

    if ($stmt->rowCount() > 0) {
      cookie('_starvoto', $_POST['nota'], 60 * 60 * 24 * 15);
      $_SESSION['_starvoto'] = $_POST['nota'];

      return json_encode([getLikes()]);
    }

    return json_encode([['ERRO' => 'Comunicação com o banco de dados em "like" não ocorreu como prevista!']]);
  } catch (PDOException $e) {
    return json_encode([['ERRO' => 'Falha na comunicação com o banco de dados em "like"!']]);
  }
}

function getVotosMedia($digits = 0) {
  try {
    $dt = CONN()->query('SELECT AVG(starvoto.vt_nota) AS MEDIA FROM starvoto;', PDO::FETCH_NUM)->fetch();

    $r = $dt[0];
  } catch (PDOException $e) {
    $r = 0;
  }

  return \round((float) $r, $digits, PHP_ROUND_HALF_UP);
}

function getVotosCount() {
  try {
    $dt = CONN()->query('SELECT count(starvoto.vt_nota) AS TOTAL FROM starvoto;', PDO::FETCH_NUM)->fetch();

    $r = $dt[0];
  } catch (PDOException $e) {
    $r = 0;
  }

  return (int) $r;
}

function getCalcsCount() {
  try {
    $dt = CONN()->query('SELECT count(*) AS TOTAL FROM resultados;', PDO::FETCH_NUM)->fetch();

    $r = $dt[0];
  } catch (PDOException $e) {
    $r = 0;
  }

  return (int) $r;
}

function getRequestsCount() {
  try {
    $dt = CONN()->query('SELECT count(*) AS TOTAL FROM requests;', PDO::FETCH_NUM)->fetch();

    $r = $dt[0];
  } catch (PDOException $e) {
    $r = 0;
  }

  return (int) $r;
}

/**
 * Gera uma Chave aleatória usando OPENSSL - BINARIA
 * em caso de falha usa random_bytes
 *
 * @param  integer $tmh O TAMANHO DA CHAVE, PADRÃO 128, MINIMO 32
 * @return string       A STRING DA CHAVE
 */
function ChaveSeguraAleatoria($tmh = 32, $hex = true) {// 32 = 256BITS
  $tmh = (intval($tmh) < 8) ? 8 : intval($tmh);

  $retorno = false;

  // TENTA PELO MELHOR METODO
  if ((defined('PHP_VERSION_ID')) && (PHP_VERSION_ID >= 70000) && (function_exists('\random_bytes'))) {
    $retorno = (@random_bytes($tmh));
  }

  // DEPOIS TENTA PELO PSEUDO SSL
  if (!$retorno) {
    if (function_exists('\openssl_random_pseudo_bytes')) {
      $rnd = @\openssl_random_pseudo_bytes($tmh, $strong);

      # CONFERINDO SE É FORTE...
      if ($strong === true) {
        $retorno = ($rnd);
      }
    }
  }

  // POR ULTIMO POR MYCRIP
  if (!$retorno) {
    if ((function_exists('\mcrypt_create_iv'))) {
      $retorno = (@mcrypt_create_iv($length, MCRYPT_DEV_URANDOM));
    }
  }

  if ($retorno) {
    return $hex ? bin2hex($retorno) : $retorno;
  }

  // SE CHEGOU AQUI, HA PROBLEMA
  throw new \Exception("Não foi possível gerar uma Chave Aleatória Segura. Obrigatório a presença de OpenSSL ou extenção Mcrypt.");
  return false;
}

/*
 * @param string  $nome   a chave ID de cookie
 * @param mixed   $valor  padrão (FALSE), se FALSE, retorna o valor do cookie
 *                        se NULL elimina o COOKIE, qualquer outro valor,
 *                        grava o cookie
 * @param int     $TIME   contem o tempo de duracao do cookie,
 *                        padrão 10 minutos (600 segundos)
 *
 * @ return mixed         o valor do cookie
 */

function cookie($nome, $valor = false, $TIME = 60 * 60 * 24 * 7) {
  if ($valor || $valor === null) {
    if (setcookie($nome, $valor === null ? '' : $valor, $valor === null ? 1 : ($TIME + ($TIME > time() ? 0 : time())), null, null, ((!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off') || $_SERVER['SERVER_PORT'] == 443), true)) {
      if ($valor === null) {
        unset($_COOKIE[$nome]);
      } else {
        $_COOKIE[$nome] = $valor;
      }

      return $valor;
    }
  } else {
    if (array_key_exists($nome, @$_COOKIE)) {
      return @$_COOKIE[$nome];
    } else {
      return null;
    }
  }
}
