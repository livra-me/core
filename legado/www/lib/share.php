<?php

namespace jeancarloem\aposentar;

use jeancarloem\aposentar as aps;
use jeancarloem\lab\aposentar as jap;

$uri = trim($_SERVER["REQUEST_URI"]);

global $share_text;

/*
 *
 */

function share_response_send(string $social, $result = false, $dados = []) {
  $json = \trim(\json_encode($dados, JSON_FORCE_OBJECT | JSON_NUMERIC_CHECK | JSON_UNESCAPED_UNICODE));
  $json = (($json{0} === '"') || ($json{0} === "'")) ? $json : "'$json'";
  ?><!-- linkedin | <?php echo $result ? 1 : 0 ?> --><script>
    window.r = {shareResult:<?php echo $result ? 1 : 0 ?>, social: '<?php echo $social; ?>'};
    window.setTimeout(function () {
      window.top.postMessage(window.r, '*');
      window.opener.postMessage(window.r, '*');
      console.log(window.r);
      console.log("Mensagem de <?php echo $social; ?> enviado");
      window.close();
    }, 25);
    window.r.dados = <?php echo $json; ?>;
  </script><body>
    <div style="margin: 3rem; text-align: center; padding: 1rem 2rem; background: #f5f5f5; border: 1px solid #ddd;font-family: arial, tahoma, 'sans-serif'; font-size: 12pt;"><strong><?php echo $result ? 'Sucesso!' : 'Não compartilhado!' ?></strong></div>
  </body><?php
  die();
}

/*
 *
 */

function share_protocol_host() {
  return ($_SERVER['HTTP_HOST'] === 'localhost') ? 'http://localhost/aposentar/www' : 'https://livra.me';
}

if (strpos($uri, '/social/linkedin/share') !== false) {
  require_once 'share.linkedin.php';
} else if (strpos($uri, '/social/twitter/share') !== false) {
  require_once 'share.twitter.php';
}

die();
