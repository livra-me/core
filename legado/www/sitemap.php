<?php
header("Content-Type: text/xml; charset=UTF-8", true);
?><?xml version="1.0" encoding="UTF-8"?>
<urlset
  xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
  xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
  xsi:schemaLocation="http://www.sitemaps.org/schemas/sitemap/0.9
  http://www.sitemaps.org/schemas/sitemap/0.9/sitemap.xsd">
    <?php
    $x = 1.0;
    $pgs = [['', $x, 'monthly']];

    foreach (_ALL_PAGINAS as $key => $value) {
      $x = ($x === 0.1) ? $x : $x - 0.1;
      $pgs[] = [$value, $x, 'monthly'];
    }

    foreach ($pgs as $key => &$value) {
      $url = $_SERVER['HTTP_HOST'] . '/' . $value[0];
      $file = __DIR__ . DIRECTORY_SEPARATOR . 'paginas' . DIRECTORY_SEPARATOR . $value[0] . '.php';

      $data = ((strlen($value[0]) > 0) && \file_exists($file)) ? \filemtime($file) : @\filemtime(__DIR__ . DIRECTORY_SEPARATOR . 'dados' . DIRECTORY_SEPARATOR . 'indices');
      $data = \date("Y-m-d", $data);
      ?>

    <url>
      <loc><?php echo 'https://' . $url; ?></loc>
      <lastmod><?php echo $data; ?></lastmod>
      <priority><?php echo $value[1]; ?></priority>
      <changefreq><?php echo $value[2]; ?></changefreq>
    </url>
    <?php
  }
  ?>

</urlset>
<?php

