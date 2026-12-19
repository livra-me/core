<?php
header("Content-Type: text/plain; charset=UTF-8", true);
?>User-agent: *
Allow: /
Disallow: /.*
Disallow: /*.php
Disallow: /lib
Disallow: /lib/
Disallow: /dados
Disallow: /dados/
Disallow: /paginas
Disallow: /paginas/
Disallow: /vendor
Disallow: /vendor/
Disallow: /calculo
Disallow: /calculo/
Disallow: /social
Disallow: /social/
<?php
foreach (_ALL_PAGINAS as $key => $value) {
  echo "Allow: /$value\n";
  echo "Allow: /$value/\n";
}
echo "Sitemap: https://" . $_SERVER['HTTP_HOST'] . "/sitemap.xml\n";
echo "Sitemap: http://" . $_SERVER['HTTP_HOST'] . "/sitemap.xml";
