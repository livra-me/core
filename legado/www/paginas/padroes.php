<?php

namespace jeancarloem\aposentar;

use jeancarloem\aposentar as aps;
use jeancarloem\lab\aposentar as jap;
?>

<section class="global termos" style="/*display: none;*/">
  <section class="faixa textos titulo">
    <div class="mainpanel colunabarra">
      <h1><i class="fas fa-sliders-h"></i> Padrões de Configuração</h1>
    </div>
  </section>

  <section class="faixa textos">
    <div class="mainpanel colunabarra">
      <article>
        <h1>Rentabilidade e Inflação</h1>
        <p>Obtemos a taxa de inflação (IPCA), rentabilidades e demais indicadores de forma automatizada, diretamente de fontes oficiais e/ou confiáveis tais como <a href="https://www.bcb.gov.br/" target="_blank">Banco Central do Brasil</a>, <a href="https://www.ibge.gov.br/" target="_blank">IBGE</a>, <a href="http://www.b3.com.br/" target="_blank">B3</a>, entre outros que julgamos pertinentes e confiáveis. Por serem dados de terceiros, não nos responsabilizamos pelos mesmos.</p>

        <p>Para garantir cálculos estáveis e confiáveis, é usado a média dos últimos anos. Não garantimos, entretanto, o prazo que a média utilizará, contudo é estimado que o mesmo ocilará entre 36 à 120 meses.</p>
        <p>A escolha do prazo para cálculo da média dos indicadores é um trabalho crítico, pois escolher prazos longos, como 120 meses, implica em diminuir o impacto de tendencias sentidas recentemente, como foi o caso da decadência da SELIC, de forma prolongada a partir de 2016.</p>
        <p>Por outro porém, utilizar médias de prazo curto, implicam em valorizar de forma muito acentuada a tendência recente, que pode não figurar a realidade no médio e longo prazo.</p>
        <p>Por isso, parece sensato utilizar no cálculo das medias períodos intermédiarios, tais como 36 ou 60 meses, que incoporarão de forma mais equilibrada uma possível tendência permante contra oscilação temporária, como foi o caso da SELIC em 2011-2012.</p>
        <p>Assim, ao efetuar o cálculo, será observado que a rentabilidade bem como a correção nem sempre serão iguais aquela observada na atualidade, dado se tratar de média.</p>
        <p>Observe ainda que, o uso de série histórica se faz necessário como ponto de partida para o sistema, contudo, RENTABILIDADE PASSADA NÃO REPRESENTA GARANTIA DE RENTABILIDADE FUTURA.</p>

        <h1>Imposto de Renda</h1>

        <p>Valorizamos uma informação fidedigna que crie expectativas reais, de cenários reais. Por isso, exceto se você solicitar, nunca incluiremos no valor de resultado uma estimativa do valor líquido, real.</p>
        <p>Note que existem diversas regras de tributação. Por exemplo, para previdência privada existe a <i>tributação progressiva</i> e a <i>tributação regressiva</i>. Ainda, em previdência existe o <i>PGBL</i> e <i>VGBL</i>, que alteram sobre qual valor o IR inside, total e lucro, respectivamente. Para grande parte dos investimentos, a tributação geralmente segue um padrão regressivo chegando ao piso de 15%, porém é diferente da regressividade de um plano de previdência privada, que chega à 10%, contudo em um prazo maior.</p>
        <p>Considere também que há investimento, como é o caso de fundos de investimento, em que há o <i>come cotas</i>, que nada mais é que a dedução do imposto, independente de haver saque, o que implica em uma rentabilidade efetiva inferior à nominal.</h>
        <p>Há ainda, juros sobre capital próprio, dividendos entre outras modalidades de investimento que, tornam a tarefa de estimar a tributação inviável, principalmente levando em conta que uma boa estratégia de investimento será diversificada. Por isso, NÃO incluímos nos cálculos qualquer estimativa de IR.</p>

        <h5>Forçar Cálculo com IR</h5>

        <p>Apesar de todas estas considerações, fornecemos a liberdade e facilidade para informar um percentual de IR, com o qual queira que nossa calculadora trabalhe.</p>
        <p>Mas fique atento, pois não é em todos os calculos em que esta informação será utilizada, mas apenas em:</p>
        <ul>
          <li>cálculos em que for especificado a parcela de aposentadoria desejada;</li>
          <li>cálculos em que for especificado o montante final ao qual se deseja chegar.</li>
        </ul>
        <p>A título de exemplo, o cálculo para chegar à uma tributação liquida de 15% de IR, implica no bruto subtraído de 15%, restando 85%. Portanto, o que é feito
          resume-se em alterar o valor solicitado, majorando-o, para que 85% equivalha ao solicitado, como é demonstrado na fórmula abaixo:</p>
        <img src="assets/img/formula_ir.svg" alt="fórmula: bruto = liquido / (1 - (IR / 100))"  style="height: 4rem;"/>
        <p>Perceba que a inclusão do IR é feito de tal forma que também poderia ser realizado manualmente, de forma muito simples. Abaixo confira uma exemplo de aposentadoria líquida de IR no valor de R$ 1.000,00 com imposto de 15%. O sistema fará o cálculo de aposentadoria para R$ 1.176,47 e não para R$ 1.000,00:</p>
        <img src="assets/img/formula_ir_exemplo.svg" alt="fórmula: bruto = 1000 / ( 1 - (15 / 100) ) = 1.176,47" style="height: 4rem;" />
      </article>
    </div>
  </section>

  <?php
  require_once '_footernotify.php';
  ?>
</section>