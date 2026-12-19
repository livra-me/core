<?php

namespace jeancarloem\aposentar;

use jeancarloem\aposentar as aps;
use jeancarloem\lab\aposentar as jap;
use Abraham\TwitterOAuth as tauth;

global $share_text;

$uri = trim($_SERVER["REQUEST_URI"]);

// http://localhost/aposentar/www/social/twitter/share
require_once('vendor/twitteroauth/autoload.php');

/*
 * https://developer.twitter.com/en/docs/tweets/post-and-engage/api-reference/post-statuses-retweet-id
 * https://developer.twitter.com/en/docs/basics/authentication/overview
 * https://github.com/twitterdev/twauth-web
 * https://developer.twitter.com/en/docs/basics/authentication/oauth-1-0a/obtaining-user-access-tokens
 */

abstract class shareTwitter {

  const url = 'https://api.twitter.com/1.1/statuses/retweet/:1255652953953796096.json';
  const twitter_id = '__REMOVIDO__';
  const twitter_secret = '__REMOVIDO__';
  const twitter_callback = 'https://livra.me/social/twitter/share';
  const tk = '__REMOVIDO__';
  const tk_secret = '__REMOVIDO__';
  const twitter_redirect = '/social/twitter/share';
  const request_token_url = 'https://api.twitter.com/oauth/request_token';
  const access_token_url = 'https://api.twitter.com/oauth/access_token';
  const authorize_url = 'https://api.twitter.com/oauth/authorize';
  const show_user_url = 'https://api.twitter.com/1.1/users/show.json';
  const oauth_token = 'twitter_oauth_token';
  const oauth_token_secret = 'twitter_oauth_token_secret';
  const post_id = '1257460715436355587';

  private static $connection = null;

  /*
   */

  public static function &conn() {
    static::$connection = (static::$connection !== null) ? static::$connection : new tauth\TwitterOAuth(static::twitter_id, static::twitter_secret, static::tk, static::tk_secret);
    return static::$connection;
  }

  /*
   *
   */

  public static function sep1() {
    // Instanciando objeto para acessar a API
    $_SESSION['share-twitter-verifier'] = ChaveSeguraAleatoria(64);
    $access_token = static::conn()->oauth("oauth/request_token", ["oauth_verifier" => $_SESSION['share-twitter-verifier'], 'oauth_callback' => share_protocol_host() . static::twitter_redirect]);
    $url = static::conn()->url("oauth/authorize", ["oauth_token" => $access_token['oauth_token']]);
    \header("location: {$url}");
    die();
  }

  /*
     * [exemplo privado removido]
   * localhost/aposentar/www/social/twitter/share
   */

  public static function retweet(&$ac) {
    return static::conn()->post("statuses/retweet/" . static::post_id, ["oauth_token" => $ac['oauth_token']]);
  }

  /*
   *
   */

  public static function like(&$ac) {
    return static::conn()->post("favorites/create", ["id" => static::post_id, "oauth_token" => $ac['oauth_token']]);
  }

  /*
   *
   */

  public static function sep2() {
    /*
     * [exemplo privado removido]
     * [exemplo privado removido]
     * [exemplo privado removido]
     * [exemplo privado removido]
     */
    return static::conn()->oauth("oauth/access_token", ["oauth_token" => $_GET['oauth_token'], "oauth_verifier" => $_GET['oauth_verifier']]);
  }

}

if (isset($_GET['denied'])) {
  share_response_send('twitter', false);
}

if (isset($_GET['oauth_verifier']) && (strlen(trim($_GET['oauth_verifier'])) > 0) && isset($_GET['oauth_token']) && (strlen(trim($_GET['oauth_token'])) > 0)) {
  try {
    $ac = shareTwitter::sep2();
  } catch (Exception $e) {
    throw $e;
    //share_response_send('twitter', false, ['fail'=>2]);
  }

  /* RETWEETAR */
  try {
    $r = shareTwitter::retweet($ac);
    $r = (!\array_key_exists('erros', $r) && \array_key_exists('id', $r));
  } catch (Exception $e) {
    share_response_send('twitter', false, ['fail' => 3]);
  }

  /* CURTIR */
  try {
    $l = shareTwitter::like($ac);
    $l = (!\array_key_exists('erros', $l) && \array_key_exists('id', $l));
  } catch (Exception $e) {
    share_response_send('twitter', false, ['fail' => 4]);
  }

  if ($r && $l) {
    share_response_send('twitter', true);
  }

  share_response_send('twitter', false);
}

try {
  shareTwitter::sep1();
} catch (Exception $e) {
  share_response_send('twitter', false, ['fail' => 1]);
}