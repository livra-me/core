(function (M) {
  M._NAX_ITER_ = 50;
  M._NAX_ITER_ = 500;
  M._IDADE_MAXIMA_FLEX_ = 12 * 300;
  M._IDADE_MAXIMA_MORTE_ = 12 * 100;
  M._PER_MARGEM_ERRO_ = 0.015;

  M.nmod12 = function (n, c) {
    return 1 + (Math.abs(parseInt(((n % 12) / 12) - 1)) * c);
  };

  M.isNum = function (c) {
    return (!isNaN(c) && isFinite(c) && (c !== null) && (c !== null) && (typeof c !== undefined) && (typeof c !== "undefined"));
  };

  M.floatCasas = function (c, d) {
    d = M.isNum(d) ? d : 2;
    return parseFloat((c).toFixed(d));
  };

  /*
   * @param   x0    float   o montante inicial
   * @param   i     float   taxa a.m. de atualizacao (rendimento) do montante
   * @param   t     float   o numero de meses *
   */
  M.FV2 = function (x0, i, t) {
    return x0 * Math.pow(1 + i, t);
  };

  M.descapitalizar = function (xf, i, t) {
    if (i > 0) {
      return xf / Math.pow(1 + i, t);
    }

    return xf;
  };

  /*
   * @param   x0    float   o montante inicial
   * @param   i     float   taxa a.m. de atualizacao (rendimento) do montante
   * @param   c     float   taxa a.a. de correcao/atualizacao da parcela a cada 12 meses
   * @param   pm    float   o valor inicial da parcela de deposito
   * @param   nm    float   o numero de meses de depositos*
   */
  M.FV = function (x0, i, c, pm, nm, fixed2) {
    var pms = [];
    var xms = [];
    var t = 1 + i;
    var capital = [];
    var lucro = [];
    var lucro_r = [];
    var renta = [];

    fixed2 = (fixed2 === false || fixed2 === true || fixed2 === 0 || fixed2 === 1) ? fixed2 : true;

    xms.push(x0);
    capital.push(x0);

    if (M.isNum(nm) && M.isNum(pm)) {
      pms.push(0);
      pms.push(pm);

      for (j = 1; j <= nm; j++) {
        var xx = pms[pms.length - 1] * M.nmod12(j, c);

        pms.push(fixed2 ? M.floatCasas(xx) : xx);

        /* REGISTRANDO APENAS A RENTABILIDADE DO MES ESPECIFICO */
        renta.push(xms[xms.length - 1] * i);
        if (fixed2 && j < nm) {
          renta[renta.length - 1] = M.floatCasas(renta[renta.length - 1]);
        }

        /* REGISTRANDO APENAS O LUCRO (ACUMULADO) */
        lucro.push(renta[renta.length - 1]);
        if (fixed2 && j < nm) {
          lucro[lucro.length - 1] = M.floatCasas((lucro.length > 1 ? lucro[lucro.length - 2] : 0) + lucro[lucro.length - 1]);
        }

        /* REGISTRANDO APENAS O LUCRO (ACUMULADO) DESCONTADA A INFLACAO */
        lucro_r.push(xms[xms.length - 1] * (i - (Math.pow(1 + c, 1 / 12) - 1)));
        if (fixed2 && j < nm) {
          lucro_r[lucro_r.length - 1] = M.floatCasas((lucro_r.length > 1 ? lucro_r[lucro_r.length - 2] : 0) + lucro_r[lucro_r.length - 1]);
        }

        /* FORMULA: X(n) = X(n-1).(1+i) + P(n) */
        xx = (xms[xms.length - 1] * (1 + i)) + pms[pms.length - 1];

        xms.push((fixed2 && j < nm) ? M.floatCasas(xx) : xx);

        /* SEM JUROS - CAPITAL APENAS */

        /* O CAPITAL APENAS DEVE USAR A RENTABILIDADE PARA IMPEDIR REDUCAO
         * DO CAPITAL, NÃO PARA INCREMENTAR
         * PORTANTO, SE A RETIRA (-PM) SOMADA A RENTABILIDADE FOR POSITIVA
         * ENTAO, O PM_RENTA DEVE SER ZERO, POREM SE FOR NEGATIVA, ENTAO DEVE
         * IMPACTAR O CAPITAL
         */
        var pm_renta = (pms[pms.length - 1] < 0) ? pms[pms.length - 1] + renta[renta.length - 1] : 0;
        pm_renta = (pms[pms.length - 1] < 0) ? ((pm_renta < 0) ? pm_renta : 0) : pms[pms.length - 1];
        xx = capital[capital.length - 1] + pm_renta;
        capital.push((fixed2 && j < nm) ? M.floatCasas(xx) : xx);
      }
    }

    pms.shift();

    if (!fixed2) {
      for (var i = 0; i < pms.length; i++) {
        pms[i] = M.floatCasas(pms[i]);
        xms[i] = M.floatCasas(xms[i]);
        capital[i] = M.floatCasas(capital[i]);
        lucro[i] = M.floatCasas(lucro[i]);
        lucro_r[i] = M.floatCasas(lucro_r[i]);
        renta[i] = M.floatCasas(renta[i]);
      }
    }

    xms[xms.length - 1] = M.floatCasas(xms[xms.length - 1], 4);
    capital[capital.length - 1] = M.floatCasas(capital[capital.length - 1], 4);
    lucro[lucro.length - 1] = M.floatCasas(lucro[lucro.length - 1], 4);
    lucro_r[lucro_r.length - 1] = M.floatCasas(lucro_r[lucro_r.length - 1], 4);
    renta[renta.length - 1] = M.floatCasas(renta[renta.length - 1], 4);

    xms[0] = Math.round(xms[0]);
    capital[0] = Math.round(capital[0]);
    lucro[0] = Math.round(lucro[0]);
    lucro_r[0] = Math.round(lucro_r[0]);
    renta[0] = Math.round(renta[0]);

    return M.normalizeOrdem({
      "pm": pms,
      "xm": xms,
      'am': capital, /* ACUMULO MENSAL (CAPITAL) */
      'lm': lucro,
      'rm': renta,
      'vm': lucro_r /* LUCRO DESINFLACIONADO */
    }, i, c, 0);
  };

  M.pmt = function (vp, i, n) {
    return vp * ((i * Math.pow((1 + i), n)) / (Math.pow((1 + i), n) - 1));
  };


  M._vp = function (pmt, i, n) {
    return pmt / ((i * Math.pow((1 + i), n)) / (Math.pow((1 + i), n) - 1));
  };

  /*
   *
   * @param {type} re
   * @returns {undefined}
   */
  M.resultToRest = function (re) {
    try {
      var x = ((Array.isArray(re) && (re.length > 0)) && (Array.isArray(re[0]) && (re[0].length > 0)) && ((typeof re[0][0] === 'object') && (M.has('res_resultado', re[0][0])))) ? re[0][0].res_resultado : (M.has('ERRO', re) ? JSON.stringify(re) : '[]');
    } catch (err) {
      return {
        ERRO: ['Falha ao analisar resultado (query)!']
      };
    }

    return x;
  };

  /*
   *
   * @param {type} k
   * @param {type} obj
   * @returns {undefined}
   */
  M.has = function (k, obj) {
    return ((k.trim() !== '') && (((typeof obj === 'object') && (Object.prototype.hasOwnProperty.call(obj, k))) || ((Array.isArray(obj)) && (k in obj))));
  };

  /* https://github.com/mysqljs/mysql/issues/2249
   *
   * @param {type} re
   * @returns {undefined}
   */
  M.isCommentedQueryResult = function (re) {
    return ((typeof re === 'object') && (M.has('affectedRows', re)));
  };


  /*
   *
   * @param {type} re
   * @returns {Boolean}
   */
  M.isValidQueryResult = function (re) {
    return (Array.isArray(re)) || M.isCommentedQueryResult(re);
  };

  /*
   * @param   mi    float   montante inicial
   * @param   mf    float   montante final
   * @param   i     float   taxa a.m. de atualizacao (rendimento) do montante
   * @param   ip    float   taxa a.a. de correcao/atualizacao da parcela de aposentadoria/depósito
   * @param   pm    float   o valor inicial da parcela de deposito/retirada
   */
  M.estimarFluxo = function (mi, mf, prazo, i, ip, pm, SQL, callback) {
    mi = M.floatCasas(mi, 0);
    mf = M.floatCasas(mf, 0);
    prazo = M.floatCasas(prazo, 0);
    i = M.floatCasas(i, 4);
    ip = M.floatCasas(ip, 4);
    pm = M.floatCasas(pm, 1);

    var o_mi = mi;
    var o_mf = mf;
    var o_prazo = prazo;
    var o_i = i;
    var o_ip = ip;
    var o_pm = pm;

    (function (calcular) {
      if (typeof SQL === 'function') {
        SQL(mi, mf, prazo, i, ip, pm, null, function (e1, r_get, f1) {
          if (e1) {
            callback({
              ERRO: ['[EF-A] Estamos com problemas para conversar com o banco de dados, falha ao obeter dados!']
            });
          } else {
            (function (r1, clback) {
              if ((!r1) || (M.isCommentedQueryResult(r1)) || (Array.isArray(r1) && (r1.length <= 0))) {
                var valor = calcular(function () {
                  SQL(mi, mf, prazo, i, ip, pm, valor, clback, true);
                });

                if (M.has('ERRO', valor)) {
                  /* NÃO SALVAR O ERRO */
                  clback(null, valor, null);
                } else {
                  /* CASO NAO ESTEJA SALVO, ENTÃO, FAZEMOS O CALCULO, E SALVAMOS */
                  SQL(mi, mf, prazo, i, ip, pm, valor, clback);
                }
              } else {
                clback(null, r1, null);
              }
            }(r_get, function (e2, r_novo_calc, f2) {
              if (e1) {
                callback({
                  ERRO: ['[EF-A] Estamos com problemas para conversar com o banco de dados, falha ao obeter dados!']
                });
              } else {
                callback(JSON.parse(M.resultToRest(r_novo_calc)));
              }
            }));
          }
        });
      } else {
        callback(calcular(function () {
          (typeof SQL === 'function' ? SQL : function () {
            console.error('[EF>4000]...');
          })(o_mi, o_mf, o_prazo, o_i, o_ip, o_pm, '{}', function () {}, true);
        }));
      }
    }(function (sql_log) {
      var ERRO = {};

      if ((!M.isNum(mi)) || (!M.isNum(mf)) || (!M.isNum(prazo)) || (!M.isNum(i)) || (!M.isNum(ip))) {
        var pars = ["mf", "prazo", "i", "ip"];
        var vars = [mi, mf, prazo, i, ip];
        var msg = "";
        for (var j = 0; j < pars.length; j++) {
          msg += " \n\t- " + pars[j] + " = " + "'" + vars[j] + "'";
        }
        return M.addErro("[EF-0] - Valores passados para calcular parcela não são numéricos: \n" + msg, ERRO);
      }


      /* CHECKAGEM GERAL */
      var ck = M.check(mi, i, ip, null, prazo, null, null, null, mf);

      if (ck !== false) {
        return ck;
      }

      if ((M.isNum(pm)) && (!M.isNum(mi))) {
        return M.addErro("[EF-1] Se 'pm' for numérico, 'mi' não pode ser numérico: mi = " + mi + ", mf = " + mf + ", pm = " + pm + "!", ERRO);
      }

      mi = M.isNum(mi) ? mi : 0;

      /*
       * zerar|acumular = descobrir a parcela que sacada/depositada permite iniciar
       *                  com 'mi' e terminar com 'mf'. 'Zerar', a parcela é de saque;
       *                  'acumular', a parcela é de depósito
       * x0             = descobrir x0, sanbendo o valor da parcela e o mf
       * prazo          = descobrir o prazo para com pm, iniciar com mi e terminar com mf
       */
      var modo = (mi > mf) ? "zerar" : ((mi < mf) ? "acumular" : ((M.isNum(pm) && (pm > 0)) ? "x0" : null));

      if (modo === null) {
        return M.addErro("[EF-2] Montante inicial e final possuem o mesmo valor e não foi fornecido parcela positiva: " + mi + " = " + mf + ", parcela = " + pm + "!", ERRO);
      }

      if ((prazo === null) && (!M.isNum(mi) || mi === 0) && (!M.isNum(mf) || mf === 0)) {
        return M.addErro("[EF-3] Se prazo estiver zerado, então mi e mf no podem ser ambos zeros ou não-numerico: " + mi + " = " + mf + ", prazo = " + prazo + "!", ERRO);
      }

      var desc_prazo = (prazo === 0) ? 1 : 0;

      /* PMT: https://www.renatrader.com.br/matematica-financeira.html */
      var k = 0; /* CONTADOR DE INTERACOES */
      var sentido = 0;
      var novo_sentido = 0;

      if (desc_prazo) {
        /* https://fazaconta.com/financiamentos-M.pmt-rate-nper.htm
         * https://www.youtube.com/watch?v=USF3V9wJ2-s
         * https://edisciplinas.usp.br/pluginfile.php/3382688/mod_resource/content/0/Cap%C3%ADtulo%207.pdf
         *
         * olhar a imagem 'formula-pmt-prazo.png'
         *
         */
        //var media_prazo = Math.abs(Math.log(Math.abs((pm - (i * mf)) / (pm + (i * mi)))) / Math.log(1 + i));
        //var media_prazo = Math.ceil(Math.abs(Math.log(((Math.abs(pm) / mf) * (1 + i)) / i) / Math.log(1 + i)));
        var media_prazo = Math.ceil(Math.log(((mf / Math.abs(pm)) * i) + 1) / Math.log(1 + i));
        prazo = media_prazo;
      }

      if (modo === "x0") {
        var pestima = pm;
        var montante = M._vp(pestima, i, prazo);
      } else {
        var montante = mi;
        var pestima = (!desc_prazo) ? M.pmt((mf > mi) ? mf : mi, i, prazo) : pm;
      }

      var _r = M.isNum(montante) ? {"xm": montante} : 0;
      var range = (modo === "x0") ? [montante * 0.5, montante * 10] : ((!desc_prazo) ? [0, pestima * 2] : [Math.round(media_prazo * 0.1), Math.round(media_prazo * 3)]);
      pestima_centavos = 0;
      var lastresult = false;

      /* CALCULA ATEH CHEGAR NO VALOR */
      do {
        if (k > M._NAX_ITER_) {
          sql_log();
          return M.addErro("[EF>4000] Pedimos desculpa, ainda estamos em fase beta. Este erro é armazenado no LOG e o administrador já foi notificado.", ERRO);
        }
        k++;
        novo_sentido = ((_r.xm[_r.xm.length - 1] > 0) ? ((modo === "x0") ? -1 : 1) : ((modo === "x0") ? 1 : -1));

        /* DESCOBRIR O MONTANTE INICIAL QUE PERMITIRA CHEGA AO MF COM A PARCELA  */
        if (sentido !== 0) {
          if (modo === "x0") {
            if (novo_sentido > 0) {
              range[0] = montante;
            } else {
              range[1] = montante;
            }

            montante = Math.round((range[0] + range[1]) / 2);

          } else if (!desc_prazo) {
            if (Math.abs(Math.round(range[0]) - Math.round(range[1])) <= 1) {
              pestima_centavos = 1;
            }

            if (_r.xm[_r.xm.length - 1] > mf) {
              range[(modo === "zerar") ? 0 : 1] = pestima;
            } else {
              range[(modo === "zerar") ? 1 : 0] = pestima;
            }
            pestima = Math.round((range[0] + range[1]) / 2);
          } else {
            /* DESCOBRIR O PRAZO DE (DES)CAPITALIZACAO */

            if (lastresult === true) {
              break;
            }

            /* SE A DIFERENCA DE RANGE FOR DE APENAS 1 UNIDADE, ENTÃO NÃO COMPENSA CONTINUAR
             */
            if (Math.abs(Math.round(range[0]) - Math.round(range[1])) <= 1) {
              var inc = 0.01;

              /* INICIALIZA E INCREMENTE LASTRESULT */
              if (!lastresult) {
                lastresult = [[mf, false, false], [[pestima, pestima], 0, 0]];
              } else {
                /* INICIALIZA O INDICE 1 */
                if (lastresult[lastresult.length - 1][1] === 0) {
                  lastresult[lastresult.length - 1][1] = _r.xm[_r.xm.length - 1];
                  /* INICIALIZA O INDICE 2 */
                } else if ((lastresult[lastresult.length - 1][1] !== 0) && (lastresult[lastresult.length - 1][2] === 0)) {
                  lastresult[lastresult.length - 1][2] = _r.xm[_r.xm.length - 1];
                } else {
                  /* CRIA UM NOVO REGISTRO BASEADO NO ANTERIOR, COM O QUAL
                   * FAREMOS OS NOVOSO CALCULOS, ESTE NOVO REGISTRO POSSUI
                   * O VALOR DA PARCELA PARA AMBAS AS DIREÇÕES, MENOR E MAIOR
                   */
                  lastresult.push([[lastresult[lastresult.length - 1][0][0] * (1 - inc), lastresult[lastresult.length - 1][0][1] * (1 + inc)], 0, 0]);
                }
              }

              /* FAZ AJUSTE DO VALOR DA PARCELA
               * O QUE ESSE AJUSTE FAZ?
               */
              if (!lastresult[0][1] && lastresult[lastresult.length - 1][1] === 0) {
                pestima = lastresult[lastresult.length - 1][0][0];
              } else if ((lastresult[lastresult.length - 1][1] !== 0) && (lastresult[lastresult.length - 1][2] === 0)) {
                if (!lastresult[0][1] && _r.xm[_r.xm.length - 1] < (mf - M._NAX_ITER_)) {
                  if (lastresult.length === 2) {
                    lastresult[0][1] = 1;
                  } else {
                    var dif1 = Math.abs(Math.abs(_r.xm[_r.xm.length - 1]) - Math.abs(mf));
                    var dif2 = Math.abs(Math.abs(lastresult[lastresult.length - 2][1]) - Math.abs(mf));

                    if (dif1 <= dif2) {
                      lastresult[0][1] = lastresult.length - 1;
                    } else {
                      lastresult[0][1] = lastresult.length - 2;
                    }
                  }
                }

                pestima = lastresult[lastresult.length - 1][0][1];
              } else {
                if (!lastresult[0][2] && _r.xm[_r.xm.length - 1] > (mf + M._NAX_ITER_)) {
                  if (lastresult.length === 2) {
                    lastresult[0][2] = 1;
                  } else {
                    var dif1 = Math.abs(Math.abs(_r.xm[_r.xm.length - 1]) - Math.abs(mf));
                    var dif2 = Math.abs(Math.abs(lastresult[lastresult.length - 2][1]) - Math.abs(mf));

                    if (dif1 <= dif2) {
                      lastresult[0][2] = lastresult.length - 1;
                    } else {
                      lastresult[0][2] = lastresult.length - 2;
                    }
                  }
                }

                pestima = lastresult[lastresult.length - 1][0][0];
              }

              /* ENCONTRAMOS O MELHOR PONTOS EM AMBOS O SENTIDOS (MAIS E MENOS)
               * AGORA, TEMOS QUE VER QUAL DELES ESTÁ MAIS PRÓXIMO DO VALOR DA
               * PARCELA SOLICITADA E RECALCULAR PARA ELE
               */
              if (lastresult[0][1] && lastresult[0][2]) {
                var d1 = Math.abs(lastresult[lastresult[0][1]][0][0] - pm);
                var d2 = Math.abs(lastresult[lastresult[0][2]][0][1] - pm);

                if (d1 <= d2) {
                  pestima = pm - d1;
                } else {
                  pestima = pm + d2;
                }

                /* RECALCULAR E RETORNAR = BREAK */
                lastresult = true;
              }
            } else {
              /* A DIFERENÇA NO RANGE É MAIOR QUE 1, PORTANTO, VAMOS CONTINUAR PROCURANDO */
              if (_r.xm[_r.xm.length - 1] > (mf + M._NAX_ITER_)) {
                range[(modo === "zerar") ? 0 : 1] = prazo;
              } else {
                range[(modo === "zerar") ? 1 : 0] = prazo;
              }
              prazo = Math.round((range[0] + range[1]) / 2);
            }
          }
        }

        sentido = novo_sentido;

        /* CALCULOS DAS PARCELAS E MONTANTES */
        _r = M.FV(montante, i, ip, (((modo === "zerar") || (modo === "x0")) ? -1 : 1) * Math.abs(pestima), prazo);
      } while ((Math.abs(_r.xm[_r.xm.length - 1] - mf) > M._NAX_ITER_) && (!pestima_centavos));

      _r.tentativas = k;

      if (_r.xm[_r.xm.length - 1] < 0) {
        _r.xm.pop();
        _r.pm.pop();
        _r.am.pop();
      }

      return M.normalizeOrdem(_r, i, ip);
    }));
  };

  M.addErro = function (t, r) {
    r = (typeof r !== 'object') ? {} : r;
    console.error(t);
    r.ERRO = Array.isArray(r.ERRO) ? r.ERRO : [];
    r.ERRO.push(t);
    return r;
  };

  M.check = function (x0, i, cm, ca, na, nm, pm, pa, xn) {
    var r = {};

    if (M.isNum(x0) && ((x0 < 0))) {
      M.addErro("[CK-1] O montante inicial (x0) nao pode ser negativo.", r);
    }

    if (M.isNum(xn) && ((x0 < 0))) {
      M.addErro("[CK-2] O montante final (xn) nao pode ser negativo.", r);
    }

    if (M.isNum(i) && ((i > 1) || (i < 0))) {
      M.addErro("[CK-3] Taxa de juros (i) com valor incorreto. { 0 >= i < 1 } ", r);
    }

    if (M.isNum(cm) && ((cm > 1) || (cm < 0))) {
      M.addErro("[CK-4] Taxa de correção da parcela mensal (cm) com valor incorreto. { 0 >= cm < 1 } [" + cm + "].", r);
    }

    if (M.isNum(ca) && ((ca > 1) || (ca < 0))) {
      M.addErro("[CK-5] Taxa de correção da aposentadoria (ca) com valor incorreto. { 0 >= ca < 1 } [" + ca + "].", r);
    }

    if (M.isNum(na) && ((na > 70 * 12) || (na < 0))) {
      M.addErro("[CK-6] Prazo de aposentadoria (ca) fora do range permitido. { 0 >= na < " + (70 * 12) + " } [" + na + "].", r);
    }

    if (M.isNum(nm) && ((nm > 70 * 12) || (nm < 0))) {
      M.addErro("[CK-7] Prazo de capitalização (nm) fora do range permitido. { 0 >= nm < " + (70 * 12) + " } [" + nm + "].", r);
    }

    if (M.isNum(nm) && M.isNum(na) && ((nm + na) > 110 * 12)) {
      M.addErro("[CK-8] Prazo total (nm+na), referente a estimativa de vida, não pode ser superior a 110*12.", r);
    }

    if (M.isNum(pm) && (pm < 0)) {
      M.addErro("[CK-9] Parcela de capitalização (pm) não pode ser inferior à 0.", r);
    }

    if (M.isNum(pa) && (pa < 0)) {
      M.addErro("[CK-A] Valor de aposentadoria (pa) não pode ser inferior à 0.", r);
    }

    if (!r.hasOwnProperty("ERRO") || (!Array.isArray(r.ERRO)) || (r.ERRO.length <= 0)) {
      return false;
    }

    return r;
  };

  /*
   *
   */
  M.normalizeOrdem = function (z, im, cm, ca, add) {
    var r = {};

    var ns = ["pm", 'xm', 'am', 'aa', 'vm', 'va', 'rm', 'ra', 'la', 'lm', 'td', 'pa', 'xa', 'ta', 'naoda', 'ERRO'];

    for (var i = 0; i < ns.length; i++) {
      if (z.hasOwnProperty(ns[i])) {
        r[ns[i]] = z[ns[i]];
      }
    }

    if (z.hasOwnProperty("xa") && z.xa) {
      r.dif_xa = M.floatCasas(z.xa[z.xa.length - 1]);

      if (z.hasOwnProperty("xm") && (z.xm)) {
        r.dif_xmxa = M.floatCasas(z.xm[z.xm.length - 1] - z.xa[0]);
      }
    }

    if (typeof im !== 'undefined') {
      r.i = im;
    }

    if (typeof cm !== 'undefined') {
      r.cm = cm;
    }

    if (typeof ca !== 'undefined') {
      r.ca = ca;
    }

    if (typeof add === 'object') {
      Object.keys(add).forEach(function (key) {
        r[key] = add[key];
      });
    }

    return r;
  };

  /* 1° DO SVG
   *
   * @param   x0    float   valor de montante inicial
   * @param   i     float   taxa a.m. de atualizacao (rendimento) do montante
   * @param   cm    float   taxa a.a. de correcao/atualizacao da parcela de deposito mensal
   * @param   ca    float   taxa a.a. de correcao/atualizacao da aposentadoria
   * @param   na    float   o numero de meses de aposentadoria
   * @param   pm    float   o valor inicial da parcela de deposito
   * @param   nm    float   o numero de meses de depositos
   */
  M.__pa = function (x0, i, cm, ca, na, pm, nm, SQL, callback) {
    var ck = M.check(x0, i, cm, ca, na, nm, pm);

    if (ck !== false) {
      return ck;
    }

    /* CALCULA O MONTANTDE ACUMULADO */
    var acumulo = M.FV(x0, i, cm, pm, nm);

    /*
     * POR TENTATIVA E ERRO CALCULA
     * QUE VALOR DE APOSENTADORIA SERA POSSIVEL OBTER POSSUINDO UM MONTANTE INICIAL
     * ATEH QUE ELE ZERE
     */
    M.estimarFluxo(acumulo.xm[acumulo.xm.length - 1], 0, na, i, ca, 0, SQL, function (r) {
      if (typeof r !== 'object') {
        r = {
          ERRO: ['[PA-NO-R] Retorno do cálculo não é valido']
        };
      }

      if (M.has('pm', r)) {
        acumulo.pa = r.pm;
      }

      if (M.has('xm', r)) {
        acumulo.xa = r.xm;
      }

      if (M.has('am', r)) {
        acumulo.aa = r.am;
      }

      if (M.has('am', r)) {
        acumulo.la = r.lm;
      }

      if (M.has('rm', r)) {
        acumulo.ra = r.rm;
      }

      if (M.has('vm', r)) {
        acumulo.va = r.vm;
      }

      callback(M.normalizeOrdem(acumulo, i, cm, ca));
    });
  };


  /*
   *
   * @param {type} x0
   * @param {type} i
   * @param {type} c
   * @param {type} pm
   * @param {type} nm
   * @param {type} SQL
   * @param {type} callback
   * @returns {undefined}
   */
  M.__fv = function (x0, i, c, pm, nm, SQL, callback) {
    callback(M.normalizeOrdem(M.FV(x0, i, c, pm, nm), i, c, 0));
  };


  /*
   *
   * @param {type} mi
   * @param {type} mf
   * @param {type} prazo
   * @param {type} i
   * @param {type} ip
   * @param {type} pm
   * @param {type} SQL
   * @param {type} callback
   * @returns {undefined}
   */
  M.__xai = function (mi, mf, prazo, i, ip, pm, SQL, callback) {
    M.estimarFluxo(mi, mf, prazo, i, ip, pm, SQL, callback);
  };

  /* 2º VALOR A GUARDAR
   *
   * @param   x0    float   valor de montante inicial
   * @param   i     float   taxa a.m. de atualizacao (rendimento) do montante
   * @param   cm    float   taxa a.a. de correcao/atualizacao da parcela de deposito mensal
   * @param   ca    float   taxa a.a. de correcao/atualizacao da aposentadoria
   * @param   na    float   o numero de meses de aposentadoria
   * @param   pa    float   o valor inicial da aposentadoria
   * @param   nm    float   o numero de meses de depositos
   */
  M.__pm = function (x0, i, cm, nm, ca, na, pa, xai, SQL, callback) {
    var ERRO = {};

    var ck = M.check(x0, i, cm, ca, na, nm, null, pa);

    if (ck !== false) {
      return ck;
    }

    if ((pa > 0) && (nm > 0)) {
      pa = M.FV2(pa, ca, nm / 12);
    }

    (function (clback) {
      if ((na > 0 && pa > 0) && (xai === 0)) {
        M.estimarFluxo(0, 0, na, i, ca, pa, SQL, function (ap) {
          if (typeof ap !== 'object') {
            ap = {
              ERRO: ['[PM-NO-R] Retorno do cálculo não é valido']
            };
          }

          if (M.has('ERRO', ap)) {
            clback({
              'ERRO': ap.ERRO,
              "xa": ap.xm,
              "pa": ap.pm,
              "aa": ap.am,
              "la": ap.lm,
              "ra": ap.rm,
              "va": ap.vm
            });
          } else {
            clback({
              "xa": ap.xm,
              "pa": ap.pm,
              "aa": ap.am,
              "la": ap.lm,
              "ra": ap.rm,
              "va": ap.vm
            });
          }
        });
      } else if (xai > 0) {
        clback({
          xa: [M.FV2(xai, cm, nm / 12)]
        });
      } else {
        clback(M.addErro("Para calcular o valor do depósito você deve fornecer o valor que deseja cumular ou então, o valor da aposentadoria e o tempo de aposentadoria.", ERRO));
      }
    }(function (acumulo) {
      M.estimarFluxo(x0, acumulo.xa[0], nm, i, cm, 0, SQL, function (dp) {
        if (M.has('ERRO', dp)) {
          acumulo.ERRO = (Array.isArray(acumulo.ERRO) ? acumulo.ERRO : []).concat(dp.ERRO);
        }

        acumulo.pm = dp.pm;
        acumulo.xm = dp.xm;
        acumulo.am = dp.am;
        acumulo.lm = dp.lm;
        acumulo.rm = dp.rm;
        acumulo.vm = dp.vm;
        callback(M.normalizeOrdem(acumulo, i, cm, ca));
      });
    }));
  };

  /* 3º TEMPO GUARDANDO
   *
   * @param   x0    float   valor de montante inicial
   * @param   i     float   taxa a.m. de atualizacao (rendimento) do montante
   * @param   cm    float   taxa a.a. de correcao/atualizacao da parcela de deposito mensal
   * @param   ca    float   taxa a.a. de correcao/atualizacao da aposentadoria
   * @param   na    float   o numero de meses de aposentadoria
   * @param   pa    float   o valor inicial da aposentadoria
   * @param   pm    float   o valor inicial da parcela de deposito
   */
  M.__nm = function (x0, i, cm, pm, ca, na, pa, SQL, callback) {
    var ck = M.check(x0, i, cm, ca, na, null, pm, pa);

    if (ck !== false) {
      return ck;
    }

    //           (mi, mf, prazo, i, ip, pm, SQL, callback)
    M.estimarFluxo(0, 0, na, i, ca, pa, SQL, function (ap) {
      var acumulo = {
        "xa": M.returnArray('xm', ap),
        "pa": M.returnArray('pm', ap),
        "aa": M.returnArray('am', ap),
        "la": M.returnArray('lm', ap),
        "ra": M.returnArray('rm', ap),
        "va": M.returnArray('vm', ap),
        "ta": M.returnArray('tentativas', ap),
        "ERRO": M.returnArray('ERRO', ap)
      };

      //     (x0,            xn, i, cm, pm, corrigir, vl_original, SQL, callback) {
      M.__nmX(x0, acumulo.xa[0], i, cm, pm, null, 0, SQL, function (acumulo2) {
        acumulo.ERRO = M.returnArray('ERRO', acumulo).concat(M.returnArray('ERRO', acumulo2));
        callback(M.normalizeOrdem(Object.assign(acumulo, acumulo2), i, cm, ca));
      });
    });
  };


  M.debugVariables = function (xxx, nnn, warn) {
    var str = "";
    for (var kk = 0; kk < xxx.length; kk++) {
      str += nnn[kk] + " = " + ((typeof xxx[kk] === 'object') ? JSON.stringify(xxx[kk]) : xxx[kk]) + ", ";
    }
    if (warn) {
      console.warn(str);
    } else {
      console.log(str);
    }
  };

  /* 3º TEMPO GUARDANDO - SEM SABER O TEMPO DE APOSENTADORIA
   *
   * @param   x0    float   valor de montante inicial
   * @param   i     float   taxa a.m. de atualizacao (rendimento) do montante
   * @param   cm    float   taxa a.a. de correcao/atualizacao da parcela de deposito mensal
   * @param   ca    float   taxa a.a. de correcao/atualizacao da aposentadoria
   * @param   map   float   o número de meses máximo (tipo idade de 100 anos) por
   *                        padrão 1200
   * @param   pa    float   o valor inicial da aposentadoria
   * @param   pm    float   o valor inicial da parcela de deposito
   */
  M.__nmFlex = function (start, x0, i, cm, pm, ca, pa, map, fixedNA, range, SQL, callback) {
    start = M.isNum(start) ? start : 0;
    map = (M.isNum(map) && map > 12) ? map : 1200;

    var ck = M.check(x0, i, cm, ca, null, null, pm, pa);

    if (ck !== false) {
      return ck;
    }

    range = Array.isArray(range) ? range : [[], Math.round((fixedNA ? M._IDADE_MAXIMA_FLEX_ - map - start : (map - start)) / 2), 0];

    var na = fixedNA ? map : range[1];
    var nm = fixedNA ? range[1] : map - na - start;

    /* O VALOR QUE O PA DEVE TER */
    var npa = M.FV2(pa, ca, nm / 12);

    /*
     M.debugVariables(
     [start, x0, i, cm, pm, ca, pa, map, fixedNA, range],
     ['start', 'x0', 'i', 'cm', 'pm', 'ca', 'pa', 'map', 'fixedNA', 'range']
     );
     */

    M.__nm(x0, i, cm, pm, ca, na, npa, SQL, function (acumular) {
      var PM_PA = (M.hasArray('pm', acumular) && M.hasArray('pa', acumular));

      var _nm = nm;

      (function (clback) {
        if (PM_PA) {
          nm = acumular.pm.length;
          var pa_corrigida = M.FV2(pa, cm, nm / 12);
        }

        if (PM_PA) {
          var idadefinal = start + acumular.pm.length + acumular.pa.length;
        }

        var naodeucerto = (!fixedNA && ((pa < 12) || (idadefinal > (M._IDADE_MAXIMA_MORTE_ + 12)) || (idadefinal < (M._IDADE_MAXIMA_MORTE_ - 12)))) || (fixedNA && (PM_PA && ((idadefinal > M._IDADE_MAXIMA_MORTE_) || (Math.abs(pa_corrigida) > Math.abs(acumular.pa[0] * (1 + M._PER_MARGEM_ERRO_))) || (Math.abs(pa_corrigida) < Math.abs(acumular.pa[0] * (1 - M._PER_MARGEM_ERRO_)))) && (range[0].length <= 200) && (na >= 12)));

        /*
         M.debugVariables(
         [naodeucerto, PM_PA, _nm, nm, na, idadefinal, pa_corrigida, acumular.pa[0]],
         ['naodeucerto', 'PM_PA', '_nm', 'nm', 'na', 'idadefinal', 'pa_corrigida', 'acumular.pa[0]'],
         true
         );
         */

        /*
         * ENQUANTO PA FOR MAIOR OU MENOR EM 2% DO QUE O VALOR CORRIGIDO
         * SOLICITADO
         */
        if ((nm > 12) && (range[1] > 12) && naodeucerto) {
          /* APOSENTADORIA FIXA, REAJUSTA O VA */
          if (fixedNA) {
            if (((idadefinal > (fixedNA ? M._IDADE_MAXIMA_FLEX_ : map)) || (Math.abs(pa_corrigida) > (acumular.pa[0] * (1 + M._PER_MARGEM_ERRO_))))) {
              range[1] -= 12;
            } else {
              range[1] += 12;
            }
          } else {
            if (idadefinal > (M._IDADE_MAXIMA_MORTE_ + 6)) {
              range[1] -= 12;
            } else {
              range[1] += 12;
            }
          }

          range[0].push(range[1]);

          if ((range[0].length >= 3) && ((range[0][range[0].length - 3] == range[1]) || (range[0][range[0].length - 2] == range[1]))) {
            clback(naodeucerto);
          } else {
            /* https://stackoverflow.com/questions/20936486/node-js-maximum-call-stack-size-exceeded */
            setTimeout(function () {
              M.__nmFlex(start, x0, i, cm, pm, ca, pa, map, fixedNA, range, SQL, callback);
            }, 0);
          }
        } else {
          clback(naodeucerto);
        }
      }(function (naorealiza) {
        if (PM_PA) {
          nm = acumular.pm.length;
          var pa_corrigida = M.FV2(pa, cm, nm / 12);
        }

        /*
         M.debugVariables(
         ["ZZZZ", nm, pa, Math.abs(acumular.pa[0]), pa_corrigida, M.floatCasas(Math.abs(pa_corrigida - acumular.pa[0]) / pa_corrigida)],
         ["####", 'nm', 'pa-original', 'pa-real', 'pa_corrigida', 'Diff']
         );
         */

        callback(M.normalizeOrdem(acumular, i, cm, ca, PM_PA ? {naoda: naorealiza ? 1 : 0, natotal: na, nmtotal: fixedNA ? nm : nm, npa: pa_corrigida} : {}));
      }));
    });
  };

  /*
   *
   * @param {type} k
   * @param {type} o
   * @returns {nm$_calc.calcL#1.M.returnArray.o|Array}
   */
  M.returnArray = function (k, o) {
    return M.hasArray(k, o) ? o[k] : [];
  };

  /*
   *
   * @param {type} key
   * @param {type} obj
   * @returns {Boolean}
   */
  M.hasArray = function (key, obj) {
    return M.has(key, obj) && Array.isArray(obj[key]);
  };

  /*
   *
   * @param {type} v
   * @returns {unresolved}
   */
  M.formatReal = function (v) {
    return v.toLocaleString('pt-BR', {minimumFractionDigits: 2, maximumFractionDigits: 2});
  };


  /* 3º e 4º O PRAZO PARA QUE X0 SE TORNE XN, COM (DES)CAPITALICAÇÃO DE PM
   *
   * @param   x0    float   valor de montante inicial
   * @param   xn    float   o valor do montante final
   * @param   i     float   taxa a.m. de atualizacao (rendimento) do montante
   * @param   cm    float   taxa a.a. de correcao/atualizacao da parcela de deposito mensal
   * @param   pm    float   o valor inicial da parcela de deposito
   *
   * corrigir E vl_original são para que ele tene fazer a aproximacao do valor
   * com correcao
   */
  M.__nmX = function (x0, xn, i, cm, pm, corrigir, vl_original, SQL, callback) {
    var ck = M.check(x0, i, cm, null, null, null, pm, null, xn);

    if (ck !== false) {
      return ck;
    }

    var acumulo = {};

    M.estimarFluxo(x0, xn, 0, i, cm, pm, SQL, function (dp) {
      (function (terminar) {
        if (corrigir) {
          /* SE A IDADE SUPERAR A IDADE DE MORTE,
           * ENTÃO NAO DEU CERTO */
          if (((corrigir * 12) + dp.pm.length) > 1200) {
            M.__nmX(x0, xn, i, cm, pm, false, vl_original, SQL, function (x) {
              x.naoda = 1;
              callback(x);
            });
          } else {
            /*
             * AQUI ATULIZAREMOS O VALOR E, SE ESTIVER FORA DA MARGEM DE ERRO,
             * EXECUTAMOS RECURSIVAMENTE
             */
            var mf_corrigido = M.FV2(vl_original, cm, dp.pm.length / 12);

            if ((mf_corrigido > (dp.xm[dp.xm.length - 1] * (1 + M._PER_MARGEM_ERRO_))) || (mf_corrigido < (dp.xm[dp.xm.length - 1] * (1 - M._PER_MARGEM_ERRO_)))) {
              M.__nmX(x0, mf_corrigido, i, cm, pm, corrigir, vl_original, SQL, callback);
            } else {
              terminar();
            }
          }
        } else {
          terminar();
        }
      }(function () {
        var add = {};

        if (x0 < xn) {
          if (!acumulo.hasOwnProperty('td')) {
            acumulo.td = M.returnArray('tentativas', dp).length;
            acumulo.pm = M.returnArray('pm', dp);
            acumulo.xm = M.returnArray('xm', dp);
            acumulo.am = M.returnArray('am', dp);
            acumulo.lm = M.returnArray('lm', dp);
            acumulo.rm = M.returnArray('rm', dp);
            acumulo.vm = M.returnArray('vm', dp);
            acumulo.ERRO = M.returnArray('ERRO', dp);
          }
        } else {
          acumulo.ta = M.returnArray('tentativas', dp).length;
          acumulo.pa = M.returnArray('pm', dp);
          acumulo.xa = M.returnArray('xm', dp);
          acumulo.aa = M.returnArray('am', dp);
          acumulo.la = M.returnArray('lm', dp);
          acumulo.ra = M.returnArray('rm', dp);
          acumulo.va = M.returnArray('vm', dp);
          acumulo.ERRO = M.returnArray('ERRO', dp);
        }

        if (M.has('xm', dp)) {
          add.target = M.FV2(vl_original ? vl_original : xn, cm, Math.round(dp.xm.length / 12));
          add.descap = M.descapitalizar(dp.xm[dp.xm.length - 1], cm, Math.round(dp.xm.length / 12));
        }

        //         normalizeOrdem(      z,im, cm,ca, add)
        callback(M.normalizeOrdem(acumulo, i, cm, 0, add));
      }));
    });
  };


  /* 3º TEMPO GUARDANDO
   *
   * @param   x0    float   valor de montante inicial
   * @param   i     float   taxa a.m. de atualizacao (rendimento) do montante
   * @param   cm    float   taxa a.a. de correcao/atualizacao da parcela de deposito mensal
   * @param   ca    float   taxa a.a. de correcao/atualizacao da aposentadoria
   * @param   na    float   o numero de meses de aposentadoria
   * @param   pa    float   o valor inicial da aposentadoria
   * @param   pm    float   o valor inicial da parcela de deposito
   * @param   nm    float   o numero de meses de depositos
   */
  M.__na = function (x0, i, cm, pm, nm, ca, pa, SQL, callback) {
    var ck = M.check(x0, i, cm, ca, null, nm, pm, pa, null);

    if (ck !== false) {
      return ck;
    }

    if ((pa > 0) && (nm > 0)) {
      pa = M.FV2(pa, ca, nm / 12);
    }

    var ap = M.FV(x0, i, cm, pm, nm);

    var acumulo = {
      "xm": ap.xm,
      "pm": ap.pm,
      "am": ap.am,
      "lm": ap.lm,
      "rm": ap.rm,
      "vm": ap.vm,
      "td": 0
    };

    //       M.estimarFluxo(                             mi,mf, prazo,  i, ip, pm) {
    M.estimarFluxo(acumulo.xm[acumulo.xm.length - 1], 0, 0, i, ca, pa, SQL, function (dp) {
      acumulo.ta = dp.tentativas;
      acumulo.pa = dp.pm;
      acumulo.xa = dp.xm;
      acumulo.la = dp.lm;
      acumulo.ra = dp.rm;

      callback(M.normalizeOrdem(acumulo, i, cm, ca));
    });
  };

})((typeof module !== 'undefined') ? module.exports : this);