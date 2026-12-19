<?php

namespace jeancarloem\aposentar;

use jeancarloem\aposentar as aps;
use jeancarloem\lab\aposentar as jap;
?>

<section class="global calc" style="/*display: none;*/">
  <input id="calc_none" value='none' type="radio" name='modselect' class="modsel none" />
  <input id="calc_xai" value='xai' type="radio" name='modselect' class="modsel xai" />
  <input id="calc_xmf" value='xmf' type="radio" name='modselect' class="modsel xmf" />
  <input id="calc_pm" value='pm' type="radio" name='modselect' class="modsel pm" />
  <input id="calc_nmo" value='nmo' type="radio" name='modselect' class="modsel nmo" />
  <input id="calc_nma" value='nma' type="radio" name='modselect' class="modsel nma" />
  <input id="calc_pa" value='pa' type="radio" name='modselect' class="modsel pa" />
  <input id="calc_na" value='na' type="radio" name='modselect' class="modsel na" />
  <input id="calc_full" value='full' type="radio" name='modselect' do='full' class="modsel full" />

  <section class='calculadora form'>
    <div class="mainpanel colunabarra">
      <div>
        <h2 class="full">Calculadora Livre</h2>
        <h2 class="nmo">Quando vou realizar meu sonho?</h2>
        <h2 class="nma">Quando serei livre?</h2>
        <h2 class="na">Por quanto tempo serei livre?</h2>
        <h2 class="pm">Que valor depositar?<span>Dos campos com borda colorida, preencha apenas uma das cores.</span></h2>
        <h2 class="pa">Qual o valor da aposentadoria?</h2>
        <h2 class="xai">Quanto devo acumular?</h2>
        <h2 class="xmf">Quanto vou juntar?</h2>

        <?php echo aps\fields::newFields(aps\fields::createCampoMeta("idade", "number", 'Quantos anos tenho?', ['f' => 'nm', "class" => "idade", 'min' => 0, 'max' => 70, 'explain' => 'Digite a sua idade atual.', 'inner' => '<i class="fas fa-calculator go"></i>'])); ?>
        <?php echo aps\fields::newFields(aps\fields::createCampoMeta("idadeap", "number", 'Quero ser livre aos...?', ['f' => 'nm', "class" => "idade", 'min' => 20, 'max' => 80, 'explain' => 'Diga a idade na qual deseja conquistar a liberdade, aposentar ou realizar seu sonho.', 'inner' => '<i class="fas fa-calculator go"></i>'])); ?>

        <?php echo aps\fields::newFields(aps\fields::createCampoMeta("pm", "currency", 'Depósito Mensal', ['inputmode' => 'numeric', 'f' => 'pm', "class" => "deposito coin", 'min' => 0, 'explain' => 'Digite, sem centavos, o valor que consegue guardar mensalmente.', 'inner' => '<i class="fas fa-calculator go"></i>'])); ?>
        <?php echo aps\fields::newFields(aps\fields::createCampoMeta("nm", "number", 'Tempo de Depósito', ['f' => 'nm', "class" => "prazo", 'min' => 2, 'max' => 60, 'explain' => 'Informe o número de anos que quer guardar mensalmente.', 'inner' => '<i class="fas fa-calculator go"></i>'])); ?>

        <?php echo aps\fields::newFields(aps\fields::createCampoMeta("pa", "currency", 'Valor da Aposentadoria', ['inputmode' => 'numeric', 'f' => 'pa', "class" => "aposentadoria coin", 'min' => 0, 'explain' => 'Digite, sem centavos, o valor que deseja receber mensalmente para ser livre ou como aposentadoria', 'inner' => '<i class="fas fa-calculator go"></i>'])); ?>
        <?php echo aps\fields::newFields(aps\fields::createCampoMeta("na", "number", 'Tempo Aposentado', ['f' => 'na', "class" => "prazo", 'min' => 2, 'max' => 720, 'explain' => 'Informe o número de anos que deseja ser livre ou ficar aposentado. Padrão é atingir a idade de 100 anos.', 'inner' => '<i class="fas fa-calculator go"></i>'])); ?>

        <?php echo aps\fields::newFields(aps\fields::createCampoMeta("mi", "currency", 'Quanto tenho agora?', ['inputmode' => 'numeric', 'f' => 'mi', "class" => "montante coin", 'min' => 0, 'explain' => 'Digite, sem centavos, o valor que já possui guardado ou investido.', 'inner' => '<i class="fas fa-calculator go"></i>'])); ?>
        <?php echo aps\fields::newFields(aps\fields::createCampoMeta("mf", "currency", 'Quanto terei?', ['inputmode' => 'numeric', 'f' => 'mf', "class" => "montante coin", 'min' => 0, 'explain' => 'Digite, sem centavos, o valor que deseja acumular / atingir no final dos "depósitos".', 'inner' => '<i class="fas fa-calculator go"></i>'])); ?>

        <div class="rendimento">
          <h5>Rentabilidade Padrão</h5>
          <?php echo aps\fields::newFields(aps\fields::createCampoMeta("rendimento", "radio", 'Poup.', ['data-v' => 'poupanca', "class" => "", 'min' => 0])); ?>
          <?php echo aps\fields::newFields(aps\fields::createCampoMeta("rendimento", "radio", 'SELIC', ['data-v' => 'selic', "class" => "", 'min' => 0])); ?>
          <?php echo aps\fields::newFields(aps\fields::createCampoMeta("rendimento", "radio", 'CDI', ['data-v' => 'cdi', "class" => "", 'min' => 0])); ?>
          <?php echo aps\fields::newFields(aps\fields::createCampoMeta("rendimento", "radio", 'Ações', ['data-v' => 'ibov', "class" => "", 'min' => 0])); ?>
        </div>

        <div class="avancado">
          <input id="calc_advfig" name='advfig' type="checkbox" class='advfig' />

          <div class="cfg">
            <h3>Avançado</h3>
            <p>Não se preocupe com estas configurações, exceto se souber exatamente o que está fazendo, pois nós as defineremos automaticamente, da melhor forma possível. Para saber exatamente como configuramos <a href="<?php echo (!$isLocalhost) ? '/' : ''; ?>padroes">clique aqui</a></p>
            <?php echo aps\fields::newFields(aps\fields::createCampoMeta("i", "number", 'Rentabilidade Mensal', ['inputmode' => 'decimal', "class" => "taxa", 'step' => 0.1, 'min' => 0.1, 'max' => 10, 'explain' => "Informe aqui a taxa de juros mensal (a.m.) média, de rentabilidade de seus investimentos, com no máximo uma casa decimal."])); ?>
            <?php echo aps\fields::newFields(aps\fields::createCampoMeta("ia", "number", 'Rentabilidade Anual', ['inputmode' => 'decimal', "class" => "taxa", 'step' => 0.1, 'min' => 0.1, 'max' => 10, 'explain' => "Informe aqui a taxa de juros anual (a.a.) média, de rentabilidade de seus investimentos, com no máximo uma casa decimal."])); ?>
            <?php echo aps\fields::newFields(aps\fields::createCampoMeta("cm", "number", 'Inflação no depósito', ['inputmode' => 'decimal', "class" => "taxa", 'step' => 0.1, 'min' => 0, 'max' => 35, 'explain' => 'Aqui, informe a taxa de correção anual (inflação) com a qual os valores de depósitos mensais everão ser atualizados anualmente.'])); ?>
            <?php echo aps\fields::newFields(aps\fields::createCampoMeta("ca", "number", 'Inflação na aposentadoria', ['inputmode' => 'decimal', "class" => "taxa", 'step' => 0, 'min' => 0.1, 'max' => 35, 'explain' => 'Digite aqui, a taxa de correção anual (inflação), com a qual deseja atualizar anualmene sua aposentadoria / liberdade.'])); ?>
            <?php echo aps\fields::newFields(aps\fields::createCampoMeta("ir", "number", 'Imposto de Renda*', ['inputmode' => 'decimal', "class" => "taxa", 'step' => 0, 'min' => 0.1, 'max' => 35, 'explain' => 'Informe aqui, sem decimal, a taxa de IR a ser considerada no cálculo. Padrão é o melhor caso: 15%.'])); ?>

            <p><small>* O percentual de IR somente é deduzido em algumas situações, portanto, há casos em que o valor informado é bruto. Para saber exatamente como configuramos</small> <a href="<?php echo (!$isLocalhost) ? '/' : ''; ?>padroes">clique aqui</a>.</p>
          </div>

          <label move='section.calc section.perguntas' for='calc_none' class="fas fa-reply btb back"></label>
          <label for='calc_advfig' class="fas fa-cog btb config"><span class='fontpadrao'>Avançado</span></label>
          <button class="fas fa-calculator btb executar"><span class='fontpadrao'>Calcular</span></button>
        </div>
      </div>
    </div>
  </section>

  <section class='perguntas'>
    <div class="mainpanel colunabarra">
      <div>
        <h2>O que deseja?</h2>
        <input id="calc_op_none" type="radio" name='optselect' class='opt none' />
        <input id="calc_prazo" type="radio" name='optselect' class='opt' />
        <label for='calc_prazo' class='sec top tempo'>Quero saber quando<i class="fas fa-chevron-right"></i><i class="fas fa-chevron-down"></i></label>

        <div>
          <label move='0' for='calc_nmo' class='msel'>Quando realizarei o sonho?<i class="fas fa-chevron-right"></i><i class="fas fa-chevron-down"></i></label>
          <label move='0' for='calc_nma' class='msel'>Quando serei livre?<i class="fas fa-chevron-right"></i><i class="fas fa-chevron-down"></i></label>
          <label move='0' for='calc_na' class='msel'>Até quando serei livre?<i class="fas fa-chevron-right"></i><i class="fas fa-chevron-down"></i></label>
        </div>

        <input id="calc_valor" type="radio" name='optselect' class='opt' />
        <label for='calc_valor' class='sec top valores'>Quero saber o quanto<i class="fas fa-chevron-right"></i><i class="fas fa-chevron-down"></i></label>

        <div>
          <label move='0' for='calc_pm' class="pm msel">Quanto devo depositar?<i class="fas fa-chevron-right"></i><i class="fas fa-chevron-down"></i></label>
          <label move='0' for='calc_xai' class="xai msel">Quanto devo acumular?<i class="fas fa-chevron-right"></i><i class="fas fa-chevron-down"></i></label>
          <label move='0' for='calc_xmf' class="xmf msel">Quanto juntarei?<i class="fas fa-chevron-right"></i><i class="fas fa-chevron-down"></i></label>
          <label move='0' for='calc_pa' class="pa msel">Quanto receberei por mês?<i class="fas fa-chevron-right"></i><i class="fas fa-chevron-down"></i></label>
        </div>

        <label move='0' for='calc_full' class="top msel free">Calcular Livremente</label>
        <label move='0' for='calc_show' class="top msel goback">Voltar</label>
      </div>
    </div>
  </section>
</section>