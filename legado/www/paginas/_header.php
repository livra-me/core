<?php
global $isLocalhost, $isMain, $_URL;

function classeURL($x) {
  return " " . preg_replace('|[^a-z0-1 ]|i', '', $x);
}

$_title = (($_URL === 'main' || $_URL === 'home') ? '' : \ucwords(\trim($_URL)) . ' :: ') . 'Livra.me | Calculadora de Renda e Investimento';
$_nome = 'Livra.me';
$_descri = 'Descubra quanto, como e quando será ser livre! Curtir a vida, viver de renda, aposentar... enfim, saiba como e quando obterá a liberdade financeira!';
$_cover = 'https://livra.me/assets/img/cover.png';

$_canonica = \in_array(_O_URL, _PAGINAS_REAIS) ? _O_URL : '';
?><!DOCTYPE html>
<HTML lang="pt-BR" prefix="og: https://ogp.me/ns# fb: https://ogp.me/ns/fb#" itemscope itemtype="https://schema.org/WebSite">
  <HEAD>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <link rel="preload" href="assets/img/eyJ1cmwiOiJodHRwczovL3B4aGVyZS5jb20vcHQvcGhvdG8vMTQ0NjY2OSIsICJsaWNlbnNlIjogImNjMCIsICJ0aW1lIjoxNTQ5NDA1MjQ5fQ==.jpg" as="image">
    <link rel="preload" href="assets/css/main.css?v=<?php echo \filemtime('assets/css/main.css'); ?>" as="style">
    <link rel="preload" href="https://cdnjs.cloudflare.com/ajax/libs/zepto/1.2.0/zepto.min.js" as="script">
    <link rel="preload" href="assets/js/main<?php echo!$isLocalhost ? ".min" : '' ?>.js?v=<?php echo \filemtime('assets/js/main.min.js'); ?>" as="script">
    <link rel="preload" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/5.13.0/css/fontawesome.min.css" as="style">
    <link rel="preload" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/5.13.0/css/solid.min.css" as="style">
    <?php flush(); ?>
    <!-- SEO -->
    <TITLE><?php echo $_title; ?></TITLE>
    <meta name="title" content="Livra.me, Aposente.me">
    <meta name="description" content="<?php echo $_descri; ?>">
    <meta name="keywords" content="calculadora, aposentadoria, investimento, finanças, fintech, liberdade financeira, viver de renda, aposentar, sistema, aplicativo">
    <meta name="robots" content="index, follow">
    <meta name="language" content="Portuguese">
    <meta name="author" content="JEAN CARLO ELIAS MOREIRA">
    <link rel="sitemap" type="application/xml" title="Sitemap" href="https://<?php echo $_SERVER['HTTP_HOST']; ?>/sitemap.xml" />
    <link rel='canonical' href='<?php echo 'https://' . $_SERVER['HTTP_HOST'] . '/' . $_canonica; ?>' />
    <!-- Facebook / OG -->
    <meta property="og:locale" content="pt_BR">
    <meta property="og:title" content="<?php echo $_title; ?>">
    <meta property="og:site_name" content="<?php echo $_nome; ?>">
    <meta property="og:url" content="<?php echo 'https://' . $_SERVER['HTTP_HOST']; ?>">
    <meta property="og:description" content="<?php echo $_descri; ?>">
    <meta property="og:type" content="business.business">
    <meta property="og:image" content="<?php echo $_cover; ?>">
    <meta property="og:image:type" content="image/png">
    <meta property="og:image:width" content="1200">
    <meta property="og:image:height" content="630">
    <!-- Google+ / Schema.org -->
    <meta itemprop='name' content='<?php echo $_title; ?>' />
    <meta itemprop='headline' content='<?php echo $_title; ?>' />
    <meta itemprop='url' content='<?php echo 'https://' . $_SERVER['HTTP_HOST']; ?>' />
    <meta itemprop='description' content='<?php echo $_descri; ?>' />
    <meta itemprop='image' content='<?php echo $_cover; ?>'/>
    <!--Twitter CARDs -->
    <meta name = 'twitter:title' content='<?php echo $_title; ?>' />
    <meta name = 'twitter:url' content='<?php echo 'https://' . $_SERVER['HTTP_HOST']; ?>' />
    <meta name = 'twitter:image' content='<?php echo $_cover; ?>' />
    <meta name = 'twitter:description' content='<?php echo $_descri; ?>' />
    <meta name = 'twitter:card' content='summary_large_image' />
    <!-- ICONES -->
    <meta name='apple-mobile-web-app-title' content='Livra.me'>
    <meta name='application-name' content='Livra.me'>
    <link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png">
    <link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png">
    <link rel="icon" type="image/png" sizes="194x194" href="/favicon-194x194.png">
    <link rel="icon" type="image/png" sizes="192x192" href="/android-chrome-192x192.png">
    <link rel="icon" type="image/png" sizes="16x16" href="/favicon-16x16.png">
    <link rel="manifest" href="/site.webmanifest">
    <link rel="mask-icon" href="/safari-pinned-tab.svg" color="#aca098">
    <meta name="msapplication-TileColor" content="#aca098">
    <meta name="theme-color" content="#f5f5f5">
    <!--[if IE]><link rel="shortcut icon" href="/favicon.ico"><![endif]-->

    <!-- RICH SNIPPETYS :: START --><script></script>

    <?php
    global $_entenda;

    $ld = [];

    $ld[] = [
        "@context" => "https://schema.org",
        "@type" => "SoftwareApplication",
        "name" => "Livra.me",
        "operatingSystem" => "ALL",
        "image" => [
            "https://" . $_SERVER['HTTP_HOST'] . "/assets/img/cover.png",
            "https://" . $_SERVER['HTTP_HOST'] . "/assets/img/cover2.png"
        ],
        "description" => $_descri,
        "applicationCategory" => "https://schema.org/GameApplication",
        "aggregateRating" => [
            "@type" => "AggregateRating",
            "ratingValue" => getVotosMedia(1),
            "ratingCount" => getVotosCount()
        ],
        "offers" => [
            "@type" => "Offer",
            "price" => "0.00",
            "priceCurrency" => "BRL"
        ]
    ];
    $ld[] = [
        "@context" => "https://schema.org",
        "@type" => "HowTo",
        "url" => "https://" . $_SERVER['HTTP_HOST'],
        "name" => "Como ser Livre Financeiramente",
        "image" => [
            "https://" . $_SERVER['HTTP_HOST'] . "/assets/img/cover.png",
            "https://" . $_SERVER['HTTP_HOST'] . "/assets/img/cover2.png"
        ],
        "description" => "$_descri",
        "tool" => [
            "@type" => "HowToTool",
            "name" => "Calculadora Livra.me"
        ],
        "step" => [
            [
                "@type" => "HowToStep",
                'name' => '"Estabeleça seu Alvo',
                "text" => \strip_tags($_entenda['alvo'])
            ],
            [
                "@type" => "HowToStep",
                "name" => "Conheça sua Localização e Limitações",
                "text" => \strip_tags($_entenda['auto'])
            ],
            [
                "@type" => "HowToStep",
                "name" => "Conheça os Caminhos da Rentabilidade",
                "text" => \strip_tags($_entenda['caminhos'])
            ],
            [
                "@type" => "HowToStep",
                "name" => ">Antecipe-se às Curvas da inflação",
                "text" => \strip_tags($_entenda['curvas'])
            ],
            [
                "@type" => "HowToStep",
                "name" => "Use 'Livra.me' para calcular a Melhor Rota",
                "text" => \strip_tags($_entenda['livrame'])
            ]
        ]
    ];

    $ld[] = [
        "@context" => "https://schema.org",
        "@type" => "WebSite",
        "url" => "https://" . $_SERVER['HTTP_HOST'],
        "image" => [
            "https://" . $_SERVER['HTTP_HOST'] . "/assets/img/cover.png",
            "https://" . $_SERVER['HTTP_HOST'] . "/assets/img/cover2.png"
        ],
        "description" => "$_descri",
    ];

    $ld[] = $ld[count($ld) - 1];
    $ld[count($ld) - 1]["@type"] = 'Organization';
    $ld[count($ld) - 1]["logo"] = "https://" . $_SERVER['HTTP_HOST'] . "/assets/img/logo.png";

    foreach ($ld as $value) {
      echo "\n\t" . '<script type="application/ld+json">' . \json_encode($value, JSON_UNESCAPED_UNICODE | JSON_NUMERIC_CHECK) . '</script>';
    }
    ?>

    <!-- RICH SNIPPETYS :: END -->
    <!-- ESTILOS -->
    <style><?php echo file_get_contents(dirname(__DIR__) . DIRECTORY_SEPARATOR . 'assets' . DIRECTORY_SEPARATOR . 'css' . DIRECTORY_SEPARATOR . 'loader.css'); ?></style>
    <link href="https://fonts.googleapis.com/css?family=Roboto&display=swap" rel="stylesheet">
    <link href="assets/css/main.css?v=<?php echo \filemtime('assets/css/main.css'); ?>" rel="stylesheet">
    <link href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/5.13.0/css/fontawesome.min.css" rel="stylesheet">
    <link href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/5.13.0/css/solid.min.css" rel="stylesheet">
    <link href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/5.13.0/css/regular.min.css" rel="stylesheet">
    <link href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/5.13.0/css/brands.min.css" rel="stylesheet">
    <!-- JAVASCRIPTS -->
    <script>
      var share_data = {
        texto: '<?php
    global $share_text;
    echo $share_text;
    ?>',
      };
    </script>
    <script type="text/javascript" src="https://cdnjs.cloudflare.com/ajax/libs/zepto/1.2.0/zepto.min.js"></script>
    <script type="text/javascript" src="assets/js/main<?php echo!$isLocalhost ? ".min" : '' ?>.js?v=<?php echo \filemtime('assets/js/main.js'); ?>"></script>
    <script type="text/javascript" src="assets/js/fieldcheck<?php echo!$isLocalhost ? ".min" : '' ?>.js?v=<?php echo \filemtime('assets/js/fieldcheck.min.js'); ?>"></script>
  </HEAD>

  <body class="default<?php echo $isMain ? ' mainpage' : ''; ?><?php echo classeURL($_URL); ?>" data-originador="<?php echo @$_SESSION['originado']; ?>" data-cmpl="<?php echo @$_SESSION['cmpl']; ?>" data-device-id="<?php echo @$_SESSION['device-rand-id']; ?>" entenda='<?php echo \filemtime(__DIR__ . DIRECTORY_SEPARATOR . '.entenda.php') ?>'>
    <div class='ocult'></div>
    <div class='osave'></div>
    <div class="__loader sk-rotating-plane show" style=""></div>
    <div class="__loader progressicon show"><div></div></div>
    <div class="calc_load">
      <img src="assets/img/calc-anime.gif" alt="animação calculadora"/>
      <div class="escondido">
        <h4>Demorando?</h4>
        <p>Alguns cálculos exigem mais tempo de processamento, podendo excepcionalmente ultrapassar 1 minuto que, por padrão, é tempo suficiente.</p>
        <p class="par2"><b>Ainda estamos aqui!</b></p>
        <p class="par3"><b>Cálculo complexo esse!</b></p>
        <p class="par4"><b>Demorando D+</b> Se o servidor não responder logo, desistiremos, mas, tente novamente em alguns minutos.</p>
      </div>
    </div>

    <div class="fa-body" style="display: none;">
      <div class="loading" style="display: none;">
        <div class="lds-ripple"><div></div><div></div></div>
      </div>

      <?php
      $bar = DIRECTORY_SEPARATOR;
//require_once __DIR__ . $bar . "lib$bar" . "FastAuth$bar" . "www$bar" . "html$bar" . "form.php";
      ?>
    </div>

    <?php if ($isMain) { ?>
      <input id="calc_show" type="checkbox" class='shower'<?php echo ((\trim(\strtolower(_O_URL)) === 'calcular') ? ' checked' : ''); ?> />
    <?php } ?>

    <input id="mainmenu" type="checkbox" class="menu" />

    <header class='first' code='<?php
    echo strlen(codigo()) > 0 ? codigo() : codigo(ChaveSeguraAleatoria());
    ?>' code2='<?php
            echo strlen(codigo_vote()) > 0 ? codigo_vote() : codigo_vote(ChaveSeguraAleatoria());
            ?>'>
      <div class="colunabarra">
        <a href='./'><img src="assets/img/logo_nome.svg?v=<?php echo \filemtime('assets/img/logo_nome.svg'); ?>" class="logoheader" atl="logo" /></a>
        <ul class="menu">
          <li class='likes'><span<?php echo likedo() ? ' class="likedo"' : ''; ?>><?php
              echo getLikes();
              ?></span><img alt='Loading' src="assets/img/loading.gif" class="loading" /><?php
              if (likedo()) {
                echo '<i class="fas fa-thumbs-up likedo"></i>';
              } else {
                echo '<i class="far fa-thumbs-up"></i>';
              }
              require 'paginas/_starsvote.php';
              ?></li>
            <?php if ($isMain) { ?>
            <li class="play"><i class="fas fa-play"></i></li>
            <li class="home"><i class="fas fa-home"></i></li>
          <?php } ?>
          <li>
            <label for='mainmenu' class="fas fa-bars"></label>
            <div class='ofuscate'></div>
            <nav class="menu">
              <ul class="open">
                <label for='mainmenu'></label>
                <!--<li><label for='mainmenu'></label><a class='entrar' href="<?php echo (!$isLocalhost) ? '/' : ''; ?>entrar"><span>Entrar</span></a></li>-->
                <li><label for='mainmenu'></label><hr /></li>
                <?php if ($isMain) { ?>
                  <li><label for='mainmenu'></label><a class='home'><span>Início</span></a></li>
                  <li><label for='mainmenu'></label><a class='start'><span>Começar</span></a></li>
                  <li><label for='mainmenu'></label><hr /></li>
                <?php } ?>
                <li><label for='mainmenu'></label><a class='sobre' href="<?php echo (!$isLocalhost) ? '/' : ''; ?>sobre"><span>Sobre</span></a></li>
                <li><label for='mainmenu'></label><a class='termos' href="<?php echo (!$isLocalhost) ? '/' : ''; ?>termos"><span>Termos</span></a></li>
                <li><label for='mainmenu'></label><a class='avisos' href="<?php echo (!$isLocalhost) ? '/' : ''; ?>avisos"><span>Avisos</span></a></li>
                <li><label for='mainmenu'></label><a class='licenca' href="<?php echo (!$isLocalhost) ? '/' : ''; ?>licenca"><span>Licença</span></a></li>
                <li><label for='mainmenu'></label><hr /></li>
                <li><label for='mainmenu'></label><a class='doe' href="<?php echo (!$isLocalhost) ? '/' : ''; ?>doe"><span>Doe</span></a></li>
                <li><label for='mainmenu'></label><hr /></li>
                <li><h4>Compartilhe</h4></li>
                <li><label for='mainmenu' class="social" data-social="facebook"></label><a target='_blank' class='social facebook' data-social="facebook"><span>Facebook</span></a></li>
                <li><label for='mainmenu' class="social" data-social="twitter"></label><a target='_blank' class='social twitter' data-social="twitter"><span>Twitter</span></a></li>
                <li><label for='mainmenu' class="social" data-social="linkedin"></label><a target='_blank' class='social linkedin' data-social="linkedin"><span>Linkedin</span></a></li>
                <li><label for='mainmenu'></label><a target='_blank' class='social whatsapp' href="https://api.whatsapp.com/send?text=Eu%20descobri%20quando%20e%20como%20ser%20livre%20financeiramente,%20e%20voc%C3%AA?%20%E2%80%94%20#(HOST)" data-social="whasapp"><span>Whatsapp</span></a></li>
              </ul>
            </nav>
          </li>
        </ul>
      </div>
    </header>

    <?php
    ob_flush();
    flush();
