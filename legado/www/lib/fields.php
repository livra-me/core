<?php

namespace jeancarloem\aposentar;

use jeancarloem\aposentar as aps;

abstract class fields {

  static function toNome($str) {
    return strtolower(preg_replace('|[^0-9a-zA-Z_\-]|i', '', preg_replace('|[ ]+|i', '_', iconv('utf-8', 'ascii//TRANSLIT', $str))));
  }

  /*
   *
   */

  static function createCampoMeta($name, $type, $placeholder, $args = null) {
    $r = [
        'name' => static::toNome($name),
        'placeholder' => $placeholder,
        'type' => $type
    ];

    if (is_array($args)) {
      return array_merge($r, $args);
    }

    return $r;
  }

  static function newFields($form) {
    if (\is_array($form) && (!\array_key_exists("campos", $form))) {
      $form = ["campos" => ((!\array_key_exists("name", $form)) ? $form : [$form])];
    }

    $r = "";

    foreach ($form['campos'] as $fc => $campo) {
      /* TRATANDO A PROP NAME PARA GARANTIR QUE POSSUA O PREFIXO */
      $campo['name'] = static::toNome($campo['name']);

      $r = ($campo['type'] !== 'hidden') ? ( "<div class='input {$campo['name']} {$campo['type']} " . ($campo['class'] ?? '') . "'>" ) : '';

      if (($campo['type'] === 'image') || ($campo['type'] === 'imagem')) {
        $r .= "<button type='button' class='open'></button><button type='button' class='upload'></button>";
        $campo['type'] = 'text';
      } else if (\array_key_exists("submit", $campo)) {
        $r .= "<button type='submit' class='submit'></button>";
      }

      if (($campo['type'] === 'radio')) {
        $campo['value'] = ($campo['value'] ?? static::toNome($campo['placeholder']));
      }

      $r .= static::createCampoTag($campo, null, null, null);
      $r .= array_key_exists('inner', $campo) ? $campo['inner'] : '';
      $r .= array_key_exists('explain', $campo) ? '<div class="explain">' . $campo['explain'] . '</div>' : '';
      $r .= ($campo['type'] !== 'hidden') ? "</div>" : '';
    }

    return $r;
  }

  /*
   *
   */

  static function createCampoTag($nameOrArray, $placeholder = null, $type = null, $args = null) {
    $args = (!is_array($nameOrArray)) ? static::createCampoMeta($nameOrArray, $type, $placeholder, $args) : $nameOrArray;

    $args['type'] = strtolower($args['type']);

    if (in_array($args['type'], ['text', 'tel', 'select', 'date', 'hidden', 'currency', 'number', 'email', 'password', 'textarea', 'checkbox', 'radio'])) {
      $props = '';
      foreach ($args as $key => $value) {
        if ((($args['type'] !== 'textarea') && ($args['type'] !== 'checkbox') && ($args['type'] !== 'radio')) || ($key !== 'value')) {
          $props .= (empty($props) ? '' : ' ') . "$key='$value'";
        }
      }


      if (($args['type'] === 'checkbox') && (@$args['value'])) {
        $props .= ' checked';
      }

      if (($args['type'] === 'radio')) {
        $props .= " value='" . $args['value'] . "'";

        if ($args['value'] === static::toNome($args['name'])) {
          $props .= ' checked';
        }
      }

      if (($args['type'] === 'select') && \is_array($args['options'])) {
        $retorno = "<select $props selected=''><option value='' disabled selected>{$args['placeholder']}</option>";

        foreach ($args['options'] as $key => $value) {
          $v = $value;
          $value = \strtolower(\trim($value));
          $checked = ($args['value'] === $value) ? " checked" : '';
          $retorno .= "\n\t<option value='$value'$checked>" . $v . "</option>";
        }

        $retorno .= "</select>";
        return $retorno;
      }

      if ($args['type'] === 'textarea') {
        return @"<textarea $props>{$args['value']}</textarea>";
      } else if (in_array($args['type'], ['checkbox', 'radio'])) {
        return "<label>{$args['placeholder']}</label><input $props /><span class='checkmark'></span>";
      } else {
        return "<input $props />";
      }
    }


    if ($args['type'] === 'color') {
      $props = '';
      foreach ($args as $key => $value) {
        $props .= (empty($props) ? '' : ' ') . "$key='$value'";
      }

      return "<input $props /><label>{$args['placeholder']}</label>";
    }
  }

}
