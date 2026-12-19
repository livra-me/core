<?php

namespace jeancarloem\aposentar;

use jeancarloem\aposentar as aps;
use jeancarloem\lab\aposentar as jap;

\session_start();
\date_default_timezone_set('America/Sao_Paulo');

global $isLocalhost, $isMain, $_URL, $share_text;

$share_text = "A #calculadoraDeInvestimento http://livra.me é sensacional para quem quer #viverDeRenda, #curtirAVida, ou #realizarUmSonho. É para quem deseja saber quanto, como e quando alcançará a #liberdadeFinanceira, um #sonho ou #aposentar. Use e compartilhe!";

$isLocalhost = (\trim(\strtolower($_SERVER['SERVER_NAME'])) === 'localhost') ? true : false;
$isMain = false;

\define('__alpha_vantage_apikey__', '__REMOVIDO__');
\define('_PAGINAS_REAIS', ['doe', 'sobre', 'mapa', 'termos', 'licenca', 'avisos', 'padroes']);
\define('_ALL_PAGINAS', \array_merge(_PAGINAS_REAIS, ['calcular']));

\define('__DOMINIOS__', [
    ['livra.me', 0, 79.99],
    ['aposente.me', 0, 79.99],
    ['libertar.me', 0, 79.99],
    ['aposentei.me', 0, 79.99],
    ['aposentar.se', 0, 124.90],
    ['vivaderenda.org', 0, 77, 99],
    ['aposentador.com', 0, 83.25],
    ['trabalhemenos.com', 0, 83.25],
    ['ganharavida.com', 0, 83.25],
    ['aposentar.app', 0, 111.01]
]);

require_once 'lib/loads.php';

global $_entenda;
$_entenda = [
    'alvo' => 'É de extrema importância saber exatamente o objetivo à que se espera chegar, pois do contrário, não sabendo exatamente o que deseja, qualquer coisa serve. Alcançar o desconhecido é uma tarefa impraticável, que inviabiliza traçar qualquer planejamento. Por isso, estabeleça de forma precisa e nítida o que espera alcançar!',
    'auto' => 'É vital possuir autoconhecimento! Saber exatamente em que estágio da vida se encontra e seus próprios limites. Todos possuem limitações e, reconhecê-las, não é sinal de fraqueza, mas de grandeza. Ciente de suas limitações, e do ponto em que está na jornada, é possível tomar decisões acertadas, além de prever e trabalhar melhor com diversas situações!',
    'caminhos' => 'Há no mercado diversos tipos de investimentos, cada um com suas peculiaridades, prós e contras. Não há uma solução perfeita e também não há uma solução mágica que garanta elevada rentabilidade à risco zero. Portanto, mais uma vez com o autoconhecimento é mais fácil decidir entre investimentos de Renda Fixa ou Multimercado, entre baixo, médio ou alto risco. Para objetivos de longo prazo, de forma genérica, recomenda-se maior exposição à riscos, já que há tempo para recuperar eventuais prejuízos ocorridos no curto prazo. Uma boa estratégia é diversificar seus investimentos para obter uma boa equalização ao seu perfil.',
    'curvas' => 'A inflação é como ferrúgem a desintegrar o dinheiro. Ter um bilhão em dez anos é mais do que ter este número em espécie, é ter o poder de comprar AMANHÃ, tudo que é possível comprar HOJE, com um bilhão. Ainda que acumule esta elevada fração, isso poderá não significar muito na hora de manter seu estilo de vida. Portanto, é fundamental prever e se planejar para a desvalorização da moeda, para não somente alcançar um número arbitrário, mas o que ele representa. ',
    'livrame' => 'O grande diferencial da calculadora <strong>livra.me</strong> é que ela faz os calculos com correção <strong>anual</strong> tanto dos valores de aposentadoria quanto dos valores de depósito, com o fim de acompanhar
      a desvalorização da moeda (inflação). Isso significa, que não é corrigido apenas o valor inicial com o qual
      deseja aposentar, mas calculado os reajustes anuais, no valor de depósito e na aposentadoria (retiradas). Isto torna a calculadora <strong>livra.me</strong> um dos sistemas <strong> mais eficientes da atualidade</strong>! Portanto, com simulações mais realistas fica muito mais fácil, simples e <strong>confiável</strong> tomar decisões de investimento.'
];

if (\array_key_exists('likebtb', $_POST) && ($_POST['likebtb'])) {
  die((codigo() === $_POST['likebtb']) ? like() : json_encode([["ERRO" => 'Uso incorreto do sistema em "like": ']]));
}

if (\array_key_exists('starvoto', $_POST) && ($_POST['starvoto']) && \array_key_exists('nota', $_POST) && ($_POST['nota']) && (\is_numeric($_POST['nota'])) && ($_POST['nota'] > 0 && ($_POST['nota'] <= 5))) {
  die((codigo_vote() === $_POST['starvoto']) ? starvoto() : json_encode([["ERRO" => 'Uso incorreto do sistema em "votos": ']]));
}

if ((\array_key_exists('get', $_REQUEST)) && (!empty(trim($_REQUEST['get'])))) {
  $get = trim($_REQUEST['get']);

  if ($get === 'entenda') {
    require_once 'paginas/.entenda.php';
  }

  die();
}

/* APENAS PARA VERIFICAR ATUALIZACAO DOS INDICES - SE FOR O CASO */
jap\indices::indices();

/* TRATANDO A URL */
$_pos = trim(explode("?", trim($_SERVER["REQUEST_URI"]))[0]);
$pos = strripos(rtrim($_pos, '/'), '/');
$_URL = \strtolower(($pos >= 0) ? \substr($_pos, -1 * (\strlen($_pos) - $pos)) : $_pos);
$_URL = \trim(\trim(\trim($_URL, '/'), '\\'));

\define('_O_URL', $_URL);

if ((isset($_GET)) && ((\array_key_exists('originador', $_GET) && (!empty(trim($_GET['originador'])))) || (\array_key_exists('cmpl', $_GET) && (!empty(trim($_GET['cmpl'])))))) {
  $_SESSION['originado'] = \trim(\array_key_exists('originador', $_GET) ? $_GET['originador'] : '');
  $_SESSION['cmpl'] = \trim(\array_key_exists('cmpl', $_GET) ? $_GET['cmpl'] : '');
  $_SESSION['cmpl'] = (empty($_SESSION['originado'])) ? '' : $_SESSION['cmpl'];

  header('location: ' . (\array_key_exists('HTTPS', $_SERVER) && $_SERVER['HTTPS'] === 'on' ? "https" : "http") . '://' . $_SERVER['HTTP_HOST'] . (_O_URL ? explode('?', $_SERVER['REQUEST_URI'])[0] : ''));
  die();
}

/* UM CÓDIGO PARA IDENTIFICAR O DISPOSITIVO/NAVEGADOR
 * COM A IDEIA DE SABER SE É UM NOVO USUARIO
 */
$_SESSION['device-rand-id'] = (\array_key_exists('device-rand-id', $_SESSION) && $_SESSION['device-rand-id']) ? $_SESSION['device-rand-id'] : \time() . '-' . ChaveSeguraAleatoria(32);

if (!empty($_URL) && \file_exists("paginas" . DIRECTORY_SEPARATOR . $_URL . '.php')) {
  require_once 'paginas/_header.php';
  require_once "paginas" . DIRECTORY_SEPARATOR . $_URL . '.php';
  require_once 'paginas/_footer.php';
} else {
  /* IDENTIFICANDO A PÁGINA */
  switch ($_URL) {
    case 'share':
      require_once 'lib/share.php';

      break;

    case 'robots.txt':
      require_once 'robots.php';

      break;

    case 'sitemap.xml':
      require_once 'sitemap.php';

      break;

    default:
      $isMain = true;
      $_URL = 'main';
      require_once 'paginas/_header.php';
      require_once 'paginas/index.main.php';
      require_once 'paginas/_footer.php';

      break;
  }
}