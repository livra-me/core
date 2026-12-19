<?php

namespace jeancarloem\aposentar;

use jeancarloem\aposentar as aps;
use jeancarloem\lab\aposentar as jap;

global $isLocalhost;
?>

<section class="global sobre" style="/*display: none;*/">
  <section class="faixa textos">
    <div class="mainpanel colunabarra">
      <article>
        <h1>Sobre</h1>

        <img src='assets/img/logo_nome_abaixo.svg' class='logo' alt='logotipo' />

        <div class='texto'>
          <p><big><b>Livra.me</b></big> é um sistema gratuito que auxilia nos cálculos para alcançar um sonho ou atingir a liberdade financeira.</p>
          <p>O que é oferecido é, em essência, uma calculadora, que permite realizar projeções considerando a taxa de rentabilidade média solicitada bem como a inflação média dos últimos meses ou anos.</p>
          <p>Diante de uma inevitável disputa comercial, natural do capitalismo, entre os agentes financeiros é comum que mais e mais informações, em muitos casos tendenciosas e até certo ponto, ludibriantes, sejam disseminadas, o que leva milhões de brasileiros a tomar decisões equivocadas, cujo resultados poderão ser sentidos até o fim da vida.</p>
          <p>Por isso, nasce este projeto. Uma calculadora gratuita, fácil, prática e acessível à qualquer um que queira obter informações, fazer comparações e verificar <i>in loco</i> como atingir seus objetivos.</p>
          <p>Livra.me é um empreendimento educacional, gratuito e público, com fins lucrativos.</p>
          <p><small>* Build 6 de <?php echo date('d/M/Y', \filemtime(__FILE__)); ?></small>.</p>
          <p><small>* Já são <?php echo getCalcsCount(); ?> cálculos e <?php echo getRequestsCount(); ?> requisições realizados!</small></p>
        </div>
    </div>
  </section>

  <section class="faixa ajude">
    <div class="mainpanel colunabarra">
      Ajude-nos a ficar online!
      <div>
        <a class='doe fas fa-hand-holding-usd' href='<?php echo (!$isLocalhost) ? '/' : ''; ?>doe'><span>Doe</span></a>
        <a target="_blank" class="fab fa-facebook-square" href="https://facebook.com/sharer/sharer.php?u=http://localhost&amp;quote=Eu%20descobri%20quando%20e%20como%20ser%20livre%20financeiramente,%20e%20voc%C3%AA?%20%E2%80%94"><span>Facebook</span></a>
        <a target="_blank" class="fab fa-twitter-square" href="https://twitter.com/share?url=http://localhost&amp;text=Eu%20descobri%20quando%20e%20como%20ser%20livre%20financeiramente,%20e%20voc%C3%AA?%20%E2%80%94"><span>Twitter</span></a>
        <a target="_blank" class="fab fa-linkedin" href="https://www.linkedin.com/shareArticle?mini=true&amp;url=http://localhost&amp;title=Livra.me&amp;summary=Eu%20descobri%20quando%20e%20como%20ser%20livre%20financeiramente,%20e%20voc%C3%AA?%20%E2%80%94%20&amp;source="><span>Linkedin</span></a>
        <a target="_blank" class="fab fa-whatsapp-square" href="https://api.whatsapp.com/send?text=Eu%20descobri%20quando%20e%20como%20ser%20livre%20financeiramente,%20e%20voc%C3%AA?%20%E2%80%94%20http://localhost"><span>Whatsapp</span></a>
      </div>
    </div>
  </section>

  <section class="faixa textos">
    <div class="mainpanel colunabarra">
      <article>
        <div class='texto'>
          <h2>Missão</h2>
          <p>Ser uma calculadora gratuita, pública, acessível e confiável para projetar a conquista de sonhos e a liberdade financeira.</p>

          <h2>Valores</h2>
          <blockquote><span>Existe apenas um bem, o saber, e apenas um mal, a ignorância.<cite>Frase atribuída à Sócrates</cite></span></blockquote>
          <p>Cremos que a informação de qualidade, verificável e não tendenciosa é a única capaz de prover segurança na tomada de decisão.</p>

          <h2>Subsistência</h2>
          <p>A subsistência deste serviço é dada por meio de doações, patrocínio e adsense. Quanto à estes dois últimos, nos preocupamos em manter a usabilidade e experiência elevadas, evitando assim, poluição visual, além disso, procuramos garantir imparcialidade e confiabilidade. Para saber mais detalhes, por favor, <a href='<?php echo (!$isLocalhost) ? '/' : ''; ?>doe'>clique aqui</a>. </p>
        </div>

      </article>
    </div>
  </section>


  <section class="faixa textos">
    <div class="mainpanel colunabarra">
      <article>
        <div class='texto'>
          <h2>Conteúdo de terceiros</h2>
          <ul>
            <li>Font Awesome</li>
          </ul>
        </div>

      </article>
    </div>
  </section>

  <?php
  require_once '_footernotify.php';
  ?>
</section>
