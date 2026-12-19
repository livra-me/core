<?php

namespace jeancarloem\aposentar;

use jeancarloem\aposentar as aps;
use jeancarloem\lab\aposentar as jap;
?>

<section class="global termos mapa" style="/*display: none;*/">
  <section class="faixa textos titulo">
    <div class="mainpanel colunabarra">
      <h1><i class="fas fa-map-marked-alt"></i> Mapa do Site</h1>
    </div>
  </section>

  <section class="faixa textos">
    <div class="mainpanel colunabarra">
      <article>
        <h2>Ligações Internas</h2>
        <p>A seguir, confira todas as páginas, ao menos as mais importantes, disponibilizadas sob este domínio:</p>

        <ul>
          <?php
          global $isLocalhost;

          $pgs = \array_merge([''], _ALL_PAGINAS);

          foreach ($pgs as $key => &$value) {
            $value = trim($value);
            echo "<li><i class='fas fa-link'></i> <a href='" . ((!$isLocalhost) ? '/' : '') . "$value'>" . (strlen($value) > 0 ? $value : 'Home') . "</a></li>\r\n";
          }
          ?>
        </ul>

        <h2>Todos os Domínios</h2>
        <p>Este site/serviço é disponibilizado sob outros domínios, que possuem o mesmo conteúdo, cujos endereços elencamos abaixo:</p>

        <div class="demais">
          <?php
          foreach (__DOMINIOS__ as $k => &$v) {
            ?>
            <h4><?php echo $v[0]; ?></h4>
            <ul>

              <?php
              global $isLocalhost;

              $pgs = \array_merge([''], _ALL_PAGINAS);

              foreach ($pgs as $key => &$value) {
                $value = trim($value);
                echo "<li><i class='fas fa-external-link-alt'></i> <a href='https://{$v[0]}/$value'>{$v[0]}/$value</a></li>\r\n";
              }
              ?>
            </ul>
            <?php
          }
          ?>
        </div>
      </article>
    </div>
  </section>

  <?php
  require_once '_footernotify.php';
  ?>
</section>