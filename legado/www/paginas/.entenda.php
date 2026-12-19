<?php

namespace jeancarloem\aposentar;

use jeancarloem\aposentar as aps;
use jeancarloem\lab\aposentar as jap;

global $_entenda;
?>
<section id="details_start" class="faixa textos funcionamento">
  <div class="mainpanel colunabarra">
    <div class="quadrante">
      <div>
        <img class='main' src='assets/img/calc_quest.png' alt='tela com as opções avancadas' />
      </div>
    </div>

    <div class='titulo'>
      <span>F</span>
      <h2>acilidade<br />para calcular</h2>
    </div >
    <BLOCKQUOTE>Poucos cliques te separam do conhecimento!</BLOCKQUOTE>
    <p>Com uma interface amigável baseada em perguntas que te direcionam pelo caminho. Conte ainda com um breve resumo do cálculo além de gráficos e uma tabela evolutiva completa em CSV/Excel disponibilizada para download gratuitamente.</p>
    <p class='calc_p'><label for="calc_show" class="inline_calc"><i class="fas fa-chevron-right"></i> Calcular agora</label></p>
  </div>
</section>

<section class="faixa textos funcionamento">
  <div class="mainpanel colunabarra">
    <div class="quadrante">
      <div>
        <img class='main' src='assets/img/calc_livre.png' alt='tela com as opções avancadas' />
      </div>
    </div>

    <div class='titulo'>
      <span>C</span>
      <h2>alculadora<br />Livre</h2>
    </div >
    <BLOCKQUOTE>Liberdade para calcular como você quiser!</BLOCKQUOTE>
    <p>Para fazer cálculos personalizados de forma ágil, você conta com a calculadora livre. Nela basta preencher os campos que são pré requisitos e clicar no símbolo de calculadora ao lado do campo cuja informação deseja saber, e pronto! A resposta virá logo em seguida.</p>
    <p class='calc_p'><label for="calc_show" class="inline_calc"><i class="fas fa-chevron-right"></i> Calcular agora</label></p>
  </div>
</section>

<section class="faixa textos funcionamento">
  <div class="mainpanel colunabarra">
    <div class="quadrante">
      <div>
        <img class='main' src='assets/img/acancado.png' alt='tela com as opções avancadas' />
      </div>
    </div>

    <div class='titulo'>
      <span>P</span>
      <h2>ersonalize<br />as Configurações</h2>
    </div >
    <BLOCKQUOTE>Liberdade para customizar</BLOCKQUOTE>
    <p>É possível definir manualmente a taxa de rendimentos mensal a ser aplicado sobre o investimento, além de ser possível definir também, a taxa de correção (inflação), à ser aplicada ao valor de depósito e ao valor da aposentadoria, separadamente para cada situação, capitalização e descapitalização.</p>
    <p class='calc_p'><label for="calc_show" class="inline_calc"><i class="fas fa-chevron-right"></i> Calcular agora</label></p>
  </div>
</section>

<section class="faixa divisor">
  <div class="mainpanel colunabarra">
    <h3>Veja como se planejar</h3>
  </div>
</section>

<section class="faixa textos explique">
  <div class="mainpanel colunabarra">
    <!--<p>Cinco passos são necessários para chegar ao destino:</p>-->
    <div class='mapa'>
      <img src='assets/img/mapa.png?v=3' class='mapa' alt='mapa de passoas para investir corretamente' />
    </div>
    <br />
    <!--<button class='btb begin'>COMEÇAR<i class="fas fa-chevron-down"></i></button>-->
  </div>
</section>

<section class="faixa textos">
  <div class="mainpanel colunabarra">
    <img class='main' src='assets/img/alvo.svg' alt='alvo' />
    <div class='titulo'>
      <span>1</span>
      <h2>Estabeleça<br />seu Alvo</h2>
    </div >
    <BLOCKQUOTE>Se não sabes onde quer chegar, qualquer caminho serve!<cite> Paráfrase de <strong>Lewis Carroll</strong> em <i>Alice no Paise das Maravilhas</i>.</cite></BLOCKQUOTE>
    <p><?php echo $_entenda['alvo']; ?></p>
    <p class='calc_p'><label for="calc_show" class="inline_calc"><i class="fas fa-chevron-right"></i> Calcular agora</label></p>
  </div>
</section>

<section class="faixa textos">
  <div class="mainpanel colunabarra">
    <img class='main' src='assets/img/autoconhecimento.svg' alt='ilustração de autoconhecimento' />
    <div class='titulo'>
      <span>2</span>
      <h2>Conheça sua<br />Localização e Limitações</h2>
    </div >
    <BLOCKQUOTE>...somos indivíduos únicos com experiências únicas<cite> <strong>Jhon Gray</strong> em <i>Homens são de Marte e mulheres são de Vênus, pg. 8</i>.</cite></BLOCKQUOTE>
    <p><?php echo $_entenda['auto']; ?></p>
    <p class='calc_p'><label for="calc_show" class="inline_calc"><i class="fas fa-chevron-right"></i> Calcular agora</label></p>
  </div>
</section>

<section class="faixa textos">
  <div class="mainpanel colunabarra">
    <img class='main' src='assets/img/maze.svg' alt='labirinto, ilustraçãp de caminhos' />
    <div class='titulo'>
      <span>3</span>
      <h2>Conheça os<br />Caminhos da Rentabilidade</h2>
    </div >
    <BLOCKQUOTE>...lá estava Alice se enfiando na toca atrás dele, sem nem pensar de que jeito conseguiria sair depois.<cite> <strong>Lewis Carroll</strong> em <i>Alice no Paise das Maravilhas</i>.</cite></BLOCKQUOTE>
    <p><?php echo $_entenda['caminhos']; ?></p>
    <p class='calc_p'><label for="calc_show" class="inline_calc"><i class="fas fa-chevron-right"></i> Calcular agora</label></p>
  </div>
</section>

<section class="faixa textos">
  <div class="mainpanel colunabarra">
    <img class='main' src='assets/img/chart.svg' alt='grafico, ilustração de curvas de inflação' />
    <div class='titulo'>
      <span>4</span>
      <h2>Antecipe-se<br />às Curvas da inflação</h2>
    </div >
    <BLOCKQUOTE>Sabe... o melhor é estar preparado para tudo<cite> <strong>Lewis Carroll</strong> em <i>Alice no Paise das Maravilhas</i>.</cite></BLOCKQUOTE>
    <p><?php echo $_entenda['curvas']; ?></p>
    <p class='calc_p'><label for="calc_show" class="inline_calc"><i class="fas fa-chevron-right"></i> Calcular agora</label></p>
  </div>
</section>

<section class="faixa textos">
  <div class="mainpanel colunabarra">
    <img class='main' src='assets/img/rota.svg' alt='ilustração de rota' />
    <div class='titulo'>
      <span>5</span>
      <h2>Use <big>Livra.me</big> para<br />Calcular a Melhor Rota</h2>
    </div >
    <BLOCKQUOTE>Experimente desparafusar um parafuso sextavado com chave Philips, e perceberá como a ferramenta certa faz toda diferença!</BLOCKQUOTE>
    <p><?php echo $_entenda['livrame']; ?></p>
    <p class='calc_p'><label for="calc_show" class="inline_calc"><i class="fas fa-chevron-right"></i> Calcular agora</label></p><br />
    <p style='text-align: center !important;'><img src='assets/img/infla.svg' style="max-width: 90%;display: inline;" alt='ilustração de entrada/saída de capital' /></p>
  </div>
</section>

<!--
<section class="faixa textos video">
  <div class='back_blur'><div></div></div>

  <div class="mainpanel colunabarra">
    <div class='play'></div >
  </div>
</section>
-->