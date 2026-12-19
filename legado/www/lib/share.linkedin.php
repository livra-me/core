<?php

namespace jeancarloem\aposentar;

use jeancarloem\aposentar as aps;
use jeancarloem\lab\aposentar as jap;

global $share_text;

$uri = trim($_SERVER["REQUEST_URI"]);

/*
 *
 */

abstract class shareLinkedin {

  const linkedin_id = '__REMOVIDO__';
  const linkedin_secret = '__REMOVIDO__';
  const linkedin_redirect = '/social/linkedin/share';
  const postsShare = [
      '6663258700330881024' // https://www.linkedin.com/embed/feed/update/urn:li:share:6661983798739124224
  ];
  const postsLike = [
      '6663258700330881024', // https://www.linkedin.com/embed/feed/update/urn:li:share:6661983798739124224
      '6663258967306706944'
  ];

  /*
   *
   */

  public static function ajax($url, array $get = [], $post = [], array $headers = []) {
    /* GET */
    if (!empty($get)) {
      $g = \http_build_query($get, '', '&');
      $url .= ((\strpos($url, '?') === false) ? '?' : '&') . $g;
    }

    $ops = [
        CURLOPT_FRESH_CONNECT => 1,
        CURLOPT_RETURNTRANSFER => 1,
        CURLOPT_FORBID_REUSE => 1,
        CURLOPT_SSL_VERIFYPEER => 0,
        CURLOPT_SSL_VERIFYHOST => 0,
        CURLOPT_TIMEOUT => 50,
        CURLOPT_CONNECTTIMEOUT => 15
    ];

    /* HEADERS */
    $headers = (!empty($headers)) ? $headers : [];
    $headers = \array_merge($headers, ['X-Restli-Protocol-Version' => '2.0.0']);

    $h = [];
    foreach ($headers as $key => $value) {
      $h[] = "$key: $value";
    }

    $ops[CURLOPT_HTTPHEADER] = $h;

    /* POST */
    if (!empty($post)) {
      $ops[CURLOPT_POST] = 1;
      $ops[CURLOPT_POSTFIELDS] = is_array($post) ? \http_build_query($post, '', '&') : $post;
    }

    $ch = \curl_init($url);
    \curl_setopt_array($ch, $ops);

    if (!$data = curl_exec($ch)) {
      return false;
    }

    $r = [
        'status' => \curl_getinfo($ch, CURLINFO_HTTP_CODE),
        'response' => $data
    ];

    \curl_close($ch);

    return $r;
  }

  /*
   *
   */

  public static function getResponseKey(array $r, string $key) {
    $r = (\is_array($r) && (!empty($r))) ? $r : (\is_string($r) ? json_decode($r, true) : []);

    if ($key === null) {
      return \array_key_exists('status', $r) ? (\is_array($r['status']) ? $r['status'] : $r['status']) : [];
    }

    $r = \array_key_exists('response', $r) ? (\is_array($r['response']) ? $r['response'] : \json_decode($r['response'], true)) : [];
    return \array_key_exists($key, $r) ? $r[$key] : false;
  }

  /*
   *
   */

  public static function accessToken($code, $client_id, $client_secret, $redirect_uri) {
    return static::getResponseKey(static::ajax("https://www.linkedin.com/oauth/v2/accessToken", [], [
                        "grant_type" => 'authorization_code',
                        "client_id" => $client_id,
                        "client_secret" => $client_secret,
                        "code" => $code,
                        "redirect_uri" => $redirect_uri
                            ], [
                        'Content-Type' => 'application/x-www-form-urlencoded'
                    ]), 'access_token');
  }

  /*
   */

  public static function _get(string $url, string $ac, $content = [], array $header = []) {
    return static::ajax(trim($url), $content, [], \array_merge($header, [
                "Authorization" => "Bearer " . $ac
    ]));
  }

  /*
   *
   */

  public static function _post(string $url, string $ac, $content = [], array $header = []) {
    return static::ajax(trim($url), [], $content, \array_merge($header, [
                "Authorization" => "Bearer " . $ac
    ]));
  }

  /*
   *
   */

  public static function getURN(string $ac) {
    return static::getResponseKey(static::_post('https://api.linkedin.com/v2/me', $ac), 'id');
  }

  /*
   *
   */

  public static function postarLink(string $ac, string $person, string $text, string $url) {
    return shareLinkedin::postar($ac, [
                "author" => "urn:li:person:$person",
                "lifecycleState" => "PUBLISHED",
                "specificContent" => [
                    "com.linkedin.ugc.ShareContent" => [
                        "shareCommentary" => [
                            "text" => $text
                        ],
                        "shareMediaCategory" => "ARTICLE",
                        "media" => [
                            [
                                "status" => "READY",
                                "originalUrl" => $url
                            ]
                        ]
                    ]
                ],
                "visibility" => [
                    "com.linkedin.ugc.MemberNetworkVisibility" => "CONNECTIONS"
                ]
    ]);
  }

  public static function postar(string $ac, array $post) {
    $content = \json_encode($post, JSON_NUMERIC_CHECK | JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    return static::_post(
                    'https://api.linkedin.com/v2/ugcPosts',
                    $ac,
                    $content,
                    ['Content-Length' => strlen($content), 'Content-Type' => 'application/json']
    );
  }

  /*
   *
   */

  public static function sharePost(string $ac, string $person, string $postID) {
    $content = \json_encode([
        'owner' => "urn:li:person:$person",
        "originalShare" => "urn:li:share:$postID",
        "resharedShare" => "urn:li:share:$postID",
        "text" => [
            'text' => ""
        ]
            ], JSON_NUMERIC_CHECK | JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);

    return static::_post(
                    'https://api.linkedin.com/v2/shares',
                    $ac,
                    $content,
                    ['Content-Length' => strlen($content), 'Content-Type' => 'application/json']
    );
  }

  /*
   *
   */

  public static function likePost(string $ac, string $person, string $postID) {
    $content = \json_encode([
        'actor' => "urn:li:person:$person",
        "object" => "urn:li:share:$postID"
            ], JSON_NUMERIC_CHECK | JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);

    $url = "https://api.linkedin.com/v2/socialActions/urn%3Ali%3Ashare%3A{$postID}/likes";

    return static::_post(
                    $url,
                    $ac,
                    $content,
                    ['Content-Length' => strlen($content), 'Content-Type' => 'application/json']
    );
  }

  /*
   * https://docs.microsoft.com/en-us/linkedin/marketing/integrations/community-management/shares/share-api#post-shares
   */

  public static function atividade(string $ac, string $atividadeID) {
    //string $url, string $ac, $content = [], array $header = []
    return static::_get('https://api.linkedin.com/v2/activities', $ac, ['ids' => "urn:li:activity:$atividadeID"], ['Content-Type' => 'application/json']);
  }

  /*
   * https://docs.microsoft.com/en-us/linkedin/marketing/integrations/community-management/shares/share-api#post-shares
   */

  public static function postsFind(string $ac, array $q) {
    //string $url, string $ac, $content = [], array $header = []
    return static::_get('https://api.linkedin.com/v2/shares', $ac, $q, ['Content-Type' => 'application/json']);
  }

}

/*
 * https://docs.microsoft.com/en-us/linkedin/shared/authentication/authorization-code-flow?context=linkedin/context
 */
if ((\array_key_exists('share-linkedin-status', $_SESSION)) && (isset($_GET['state'])) && (\strlen(\trim($_GET['state'])) > 12) && (trim($_SESSION['share-linkedin-status']) === trim($_GET['state']))) {
  unset($_SESSION['share-linkedin-status']);

  if ((\array_key_exists('error', $_GET)) || (isset($_GET['error_description'])) || (!isset($_GET['code'])) || (empty(trim($_GET['code'])))) {
    echo "nao autorizado ou falaha";
  } else {
    $ac = shareLinkedin::accessToken(\trim($_GET['code']), shareLinkedin::linkedin_id, shareLinkedin::linkedin_secret, share_protocol_host() . shareLinkedin::linkedin_redirect);

    if (!empty($ac)) {
      $urn = shareLinkedin::getURN($ac);

      if (!empty($urn)) {
        //$p = shareLinkedin::postarLink($ac, $urn, $share_text, 'https://livra.me');

        $falha = false;

        $r = [];

        foreach (shareLinkedin::postsShare as $key => $value) {
          $p = shareLinkedin::sharePost($ac, $urn, $value);
          $r[] = $p;
          $r[count($r) - 1]["acao"] = "share";

          if ($p['status'] === 201) {
            $falha = true;
          }
        }

        foreach (shareLinkedin::postsLike as $key => $value) {
          $p = shareLinkedin::likePost($ac, $urn, $value);
          $r[] = $p;
          $r[count($r) - 1]["acao"] = "like";

          if ($p['status'] === 201) {
            $falha = true;
          }
        }

        if (!$falha) {
          share_response_send('linkedin', true, $r);
        }

        share_response_send('linkedin', false, $r);
      }
    }
  }
} else {
  $_SESSION['share-linkedin-status'] = ChaveSeguraAleatoria(64);
  $state = $_SESSION['share-linkedin-status'];
  $url = "https://www.linkedin.com/oauth/v2/authorization?response_type=code&client_id=__REMOVIDO__&redirect_uri=" . share_protocol_host() . shareLinkedin::linkedin_redirect . "&state={$state}&scope=w_member_social r_liteprofile r_emailaddress";
  \header("Location: $url");
}

share_response_send('linkedin', false);


// https://livra.me/?originador=linkedin&cmpl=estatico
// A #calculadoraDeInvestimento http://livra.me é sensacional para quem quer #viverDeRenda, #curtirAVida, ou #realizarUmSonho. É para quem deseja saber quanto, como e quando alcançará a #liberdadeFinanceira, um #sonho ou #aposentar. Use e compartilhe!