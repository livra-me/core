<?php

namespace jeancarloem\aposentar;

use jeancarloem\aposentar as aps;
use jeancarloem\lab\aposentar as jap;
?>

<div class="starvoto<?php echo votado() ? ' votado' : ''; ?>" data-votos='<?php echo getVotosMedia(); ?>' data-votado='<?php echo votado(); ?>'>  
  <i class='<?php echo getVotosMedia() == 5 ? 'votos' : ''; ?><?php echo votado() == 5 ? ' votado' : ''; ?>' data-v='5'></i>
  <i class='<?php echo getVotosMedia() == 4 ? 'votos' : ''; ?><?php echo votado() == 4 ? ' votado' : ''; ?>' data-v='4'></i>
  <i class='<?php echo getVotosMedia() == 3 ? 'votos' : ''; ?><?php echo votado() == 3 ? ' votado' : ''; ?>' data-v='3'></i>
  <i class='<?php echo getVotosMedia() == 2 ? 'votos' : ''; ?><?php echo votado() == 2 ? ' votado' : ''; ?>' data-v='2'></i>
  <i class='<?php echo getVotosMedia() == 1 ? 'votos' : ''; ?><?php echo votado() == 1 ? ' votado' : ''; ?>' data-v='1'></i>
</div>