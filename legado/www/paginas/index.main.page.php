<?php

namespace jeancarloem\aposentar;

use jeancarloem\aposentar as aps;
use jeancarloem\lab\aposentar as jap;
?>

<section class="global main">
  <nav class='janela prop'>
  </nav>

  <side class="lateral">
    <div class="saving"></div>
    <div class="listsave">0</div>
    <ul>
      <li class="save habilitado sempre" hint="Faz upload das imagens e salva as alterações."></li>
      <li class="open habilitado sempre" hint="Abrir um boletim anterior."></li>
      <li class="historico habilitado sempre" hint="Recuperar salvamento anteiror."></li>
      <li class="dados habilitado sempre" hint='Preencher dados de contato.'></li>
      <li class="escalas habilitado sempre" hint='Preencher escalas.'></li>

      <li class="separador"></li>

      <li class="capa habilitado sempre" hint="Carregar imagem de capa.<br />Clique com botão direito para remover."></li>
      <li class="folha1 habilitado sempre" hint="Carregar imagem de fundo da página 1.<br />Clique com botão direito para remover."></li>
      <li class="folha2 habilitado sempre" hint="Carregar imagem de fundo da página 2.<br />Clique com botão direito para remover."></li>

      <li class="separador"></li>

      <li class="exibir habilitado sempre" opento='left' openalign='tl' hint="Exibir/ocultar">
        <nav class="suspenso submenu vertical col2">
          <ul>
            <li origem='body' check='margens' class="margens habilitado sempre" hint="Exibir/Ocultar linhas de margens."></li>
            <li origem='div.quemsabeprova' check='exibir' class="quest habilitado sempre" hint="Exibir/Ocultar 'Quem Sabe Prova'."></li>
            <li origem='div.tesoura.conviteestudo' check='exibir' class="estudar habilitado sempre" hint='Exibir/Ocultar convite para estudo.'></li>
            <li origem='div.programacao' check='exibir' class="programacao habilitado sempre" hint="Exibir/Ocultar escala o cronograma da programação."></li>
            <li origem='div.escalapregadores' check='exibir' class="escala pregadores habilitado sempre" hint="Exibir/Ocultar escala de Pregadores."></li>
            <li origem='div.escalarecepcao' check='exibir' class="escala recepcao habilitado sempre" hint="Exibir/Ocultar escala de Recepcionistas."></li>
            <li origem='div.escalamusica' check='exibir' class="escala musica habilitado sempre" hint="Exibir/Ocultar escala de Regentes e Pianistas."></li>
            <li origem='div.escaladiaconos' check='exibir' class="escala diaconos habilitado sempre" hint="Exibir/Ocultar escala de diágonos/diaconisas."></li>
            <li origem='div.anciaomes' check='exibir' class="anciaomes habilitado sempre" hint="Exibir/Ocultar indicativo de Ancião do Mês."></li>
            <li origem='div.container.pordosol' check='exibir' class="pordosol habilitado sempre" hint="Exibir/Ocultar horários do pôr-do-sol."></li>
            <li origem='div.coluna' check='showscrool' class="scrollbar habilitado sempre" hint="Exibir/Ocultar barra de Scrool nas Colunas."></li>
          </ul>
        </nav>
      </li>

      <li class="separador"></li>

      <li class="delete" hint='Deletar Item.'></li>

      <li class="separador"></li>

      <li class="clone" hint='Clonar/Duplicar Item.'></li>
      <li class="edit edicao" hint='Inicar / Concluir edição.'></li>
      <li class="class habilitado" hint="Editar propriedades/classes."></li>

      <li class="separador"></li>

      <li class="up" hint="Mover para cima."></li>
      <li class="down" hint="Mover para baixo."></li>

    </ul>
  </side>

  <div class='notifi'><div class="colunabarra"></div></div>
  <div class='notifi alerte'><div class="colunabarra"></div></div>

  <section class="faixa principal splash">
    <div class='mainback_container'>
      <div class='mainback'>
      </div>
    </div>

    <div class="mainpanel colunabarra">
      <label for='calc_show' class='btb begin'><i class="fas fa-calculator"></i>COMEÇAR<i class="fas fa-chevron-down"></i></label>
      <p>Descubra <strong>quanto</strong>, <strong>como</strong> e <strong>quando</strong> será <strong class='destaque livre'>livre</strong> ou realizará seu <strong class='destaque'>sonho</strong>!</p>
      <p class='descri' style='display: none;'><a href="#details_start">> Quer entender?</a></p>
    </div>
  </section>

  <section class="faixa entenda replace">
    <div class="mainpanel colunabarra" style='text-align: center !important;'>
      <img src='assets/img/loading.gif' style='margin: 5rem 2rem;' />
    </div>
  </section>

  <?php
  require_once '_footernotify.php';
  ?>
</section>