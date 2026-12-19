<?php

namespace jeancarloem\aposentar;

use jeancarloem\aposentar as aps;
use jeancarloem\lab\aposentar as jap;

global $isLocalhost;
?>
<footer>
  <div class='back_blur'><div></div></div>

  <div class="colunabarra">
    <p><b>Importante:</b> Ao acessar este e qualquer domínio e/ou subdomínios de <b>#(HOSTNAME)</b>, você concorda de forma irretratável e irrevogável com a <a href="<?php echo (!$isLocalhost) ? '/' : ''; ?>licenca" >Licença</a>, <a href="<?php echo (!$isLocalhost) ? '/' : ''; ?>avisos" target="_blank">Avisos</a> e <a href="<?php echo (!$isLocalhost) ? '/' : ''; ?>termos">Termos</a>; declarando-se ciênte das mesmas e de que, caso não as aceite/concorde, NÃO usará, acessará, compartilhará e/ou replicará (mesmo que parcialmente) qualquer site/blog e informações de <b>#(HOSTNAME)</b> (e subdomínios) e ainda, abandonará (sairá) imediatamente e impreterivelmente de qualquer domínio e subdominios de #(HOSTNAME).</p>
    <br>
    <p><b>AVISO DE CONTEÚDO:</b> Este e qualquer site de <b>#(HOSTNAME)</b> e seu(s) subdomínio(s) pode(m) conter informações, opiniões pessoais, sugestões, dicas, orientações, propagandas, patrocínios explicitos e implicitos, dentre outros conteúdos, e, são de responsabilidade exclusiva do autor e não implicam em concordância e/ou endosso por parte deste(s) site(s) e de seu(s) proprietário(s);  as mesmas são fornecidas pelo autor e disponibilizadas "como estão", sem quaisquer garantias implícitas e/ou explícitas, diretas e/ou indiretas nos termos da <a href="<?php echo (!$isLocalhost) ? '/' : ''; ?>licenca">licença</a>; podendo conter ainda, teor polêmico, religioso, filosófico, político, dentre outros que, podem ser considerados inapropriado(s) e até ofensivo(s) à depender da cultura, crença ou localidade, porém, por direito resguardado(s) pela <a href="http://www.senado.leg.br/atividade/const/con1988/con1988_15.12.2016/art_5_.asp" target="_blank">Contituição Federal do Brasil, em seu artigo 5º, parágrafos IV, VI, VIII e IX</a>, que legisla acerca da liberdade em exercer e manifestar pensamento, religião e comunicação, independente de censura ou licença.</p>
    <br>
    <p><b>BETA:</b> Este serviço está em fase de testes, podendo conter erros no sistema e erros de ortografia/conteúdo. Por favor nos comunique de erros encontrados.</p>

    <?php
    global $isMain;

    if ($isMain) {
      ?>
      <div style='text-align: center !important;'>
        <?php require 'paginas/_starsvote.php'; ?>
      </div>
    <?php } ?>

    <div class='globe bar acao share'>
      <i class="nohover share fas fa-share-alt"></i>
      <div class='social facebook btb fab fa-facebook-f' data-social="facebook"></div>
      <div class='social twitter btb fab fa-twitter' data-social='twitter'></div>
      <div class='social linkedin btb fab fa-linkedin-in' data-social='linkedin'></div>
    </div>
  </div>

  <div class='colunabarra fobar'>
    <ul class="menulist right">
      <li>
        <!--<a href='<?php echo (!$isLocalhost) ? '/' : ''; ?>entrar'>Entrar</a>-->
      </li>
    </ul>

    <ul class="menulist">
      <li>&COPY; <?php echo "<small>2019-" . date("Y"); ?></small> <a target="_blank" href="//jeancarloem.com">jcem</a></li>
      <li><a href="<?php echo (!$isLocalhost) ? '/' : ''; ?>sobre">Sobre</a></li>
      <li><a href="<?php echo (!$isLocalhost) ? '/' : ''; ?>termos">Termos</a></li>
      <li><a href="<?php echo (!$isLocalhost) ? '/' : ''; ?>licenca">Licença</a></li>
      <li><a href="<?php echo (!$isLocalhost) ? '/' : ''; ?>avisos">Avisos</a></li>
      <li><a href="<?php echo (!$isLocalhost) ? '/' : ''; ?>mapa">Mapa</a></li>
      <li><a href="<?php echo (!$isLocalhost) ? '/' : ''; ?>doe">Doe</a></li>
    </ul>
  </div>
</footer>