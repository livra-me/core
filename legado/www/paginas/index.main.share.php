<?php

namespace jeancarloem\aposentar;

use jeancarloem\aposentar as aps;
use jeancarloem\lab\aposentar as jap;
?>

<section class="global sharerpage">
  <section class="faixa colunabarra">
    <div class="mainpanel">
      <h2>Gostou de <strong class='destaque livre'>livra.me</strong>?</h2>
      <img class='arrow' src='assets/img/arrow-up-share.svg' />
      <div class='arrow-bk'></div>
      <p class='avisolike'>Para fazer, <u>gratuitamente</u>, mais de <strong>3</strong> cálculos por hora ou mais de <strong>7</strong> cálculos por dia, durante <strong>7 dias</strong>, <span class='red'>curta ou vote, e compartilhe</span>!</p>

      <h3 class='acao'>Compartilhe</h3>

      <div class='globe bar acao share'>
        <div class='social facebook btb fab fa-facebook-f' data-social="facebook"></div>
        <div class='social twitter btb fab fa-twitter' data-social='twitter'></div>
        <div class='social linkedin btb fab fa-linkedin-in' data-social='linkedin'></div>
      </div>

      <h3 class='acao'>Vote</h3>

      <div class='acao'>
        <?php require 'paginas/_starsvote.php'; ?>
      </div>

      <h3 class='acao'>Doe</h3>
      <p>Há elevados custos para fornecer este serviço funcionando e disponível. Faça agora mesmo uma <strong><a href='doe/'>doação</a></strong>.</p>
      <p>Somente com sua ajuda seremos capazes de disponibilizar este serviço. Em algumas situações, oferecemos recompensas!</p>

      <h3 class='acao'>Status</h3>

      <div class='acao'>
        <table class='status' cellpadding='0' cellspacing='5' border='0'>
          <tr>
            <td>
              <ul>
                <li class='like'><i class="far fa-check-circle"></i> Curtido, ou</li>
                <li class='voto'><i class="far fa-check-circle"></i> Voto maior que 3</li>
              </ul>
            </td>

            <td>0</td>
          </tr>

          <tr class='and'><td colspan='2'>E</td></tr>

          <tr>
            <td>
              <ul>
                <li class='facebook'><i class="far fa-check-circle"></i> Compartilhado no Facebook, ou</li>
                <li class='twitter'><i class="far fa-check-circle"></i> Compartilhado no Twitter, ou</li>
                <li class='linkedin'><i class="far fa-check-circle"></i> Compartilhado no LinkedIn</li>
              </ul>
            </td>

            <td>0</td>
          </tr>
        </table>
      </div>
    </div>
  </section>
  <br />
</section>