/* NODEJS NO CENTOS 7
 * https://www.digitalocean.com/community/tutorials/how-to-set-up-a-node-js-application-for-production-on-centos-7
 */

if (typeof CALCULADORA === 'undefined') {
  var CALCULADORA = {};
}

(function (_, C) {
  C.CLUSTER = require('cluster');
  C.NUM_CPUs = require('os').cpus().length;

  C.CLC = require('./calc.js');
  C.FCK = require('../www/assets/js/fieldcheck.js');

  C.__HTTP = require("http");
  C.__QS = require('querystring');
  C.__MYSQL = require('mysql');
  C.__FS = require('fs');

  C.__pathIndices = '../www/dados/indices';
  C.__loadedIndices = null;
  C.__loadedIndicesTime = 0;
  C.contador = 0;
  C.notify_contador = 0;

  C.host = 'localhost';
  C.port = 3000;

  C.nodemailer = require('nodemailer').createTransport({
    host: "livra.me",
    port: 25,
    tls: {rejectUnauthorized: false}
  });

  C.CONN = null;
  C.datacon = {
    host: 'localhost',
    database: 'jeancarlo_livrame'
  };

  if (process.platform !== 'linux') {
    C.datacon.user = 'root';
    C.datacon.password = '__REMOVIDO__';
  } else {
    C.datacon.user = 'jeancarlo';
    C.datacon.password = '__REMOVIDO__';
  }


  C.senderMail = require('sendmail')();

  C.sendmail = function (dados, callback) {
    C.senderMail(dados, callback);
  };

  C.timestamp = function () {
    return Math.round((new Date()).getTime() / 1000);
  };

  /*
   *
   * @returns {undefined}
   */
  C.loadIndices = function () {
    var now = C.timestamp();

    if ((C.__loadedIndicesTime === 0) || (C.__loadedIndices === null) || (Math.abs(now - C.__loadedIndicesTime) >= (1 * 24 * 60 * 60))) {
      C.__loadedIndicesTim = now;
      C.__loadedIndices = JSON.parse(C.__FS.readFileSync(C.__pathIndices));
    }

    return C.__loadedIndices;
  };


  /*
   *
   * @param {type} c
   * @param {type} d
   * @returns {Number}
   */
  C.floatCasas = function (c, d) {
    d = C.CLC.isNum(d) ? d : 2;
    return parseFloat(parseFloat(c).toFixed(d));
  };

  /*
   *
   * @param {type} k
   * @returns {undefined}
   */
  C.post = function (k, __POST) {
    return C.has(k, __POST) ? __POST[k].trim() : '';
  };

  C.defAA = function () {
    return C.loadIndices()['aa'];
  };

  C.defAM = function () {
    return C.loadIndices()['am'];
  };

  /*
   *
   * @param {type} t
   * @returns {getDefault.pdr|pdr}
   */
  C.getDefault = function (t) {
    var pdr = {
      i: C.floatCasas(C.defAM().poupanca, 4),
      ca: C.floatCasas(C.defAA().ipca, 4),
      cm: C.floatCasas(C.defAA().ipca, 4),
      ia: 0
    };

    return t ? pdr[t] : pdr;
  };

  /*
   *
   * @returns {undefined}
   */
  C.getRendimento = function () {

  };

  /*
   *
   * @param {type} t
   * @returns {Number|V.temp|getDefault.pdr|pdr|String}
   */
  C.V = function (t, __POST) {
    if (typeof t === 'object') {
      return t[Object.keys(t)[0]];
    } else {
      var temp = C.post(t, __POST);

      if ((t === 'origem') || (t === 'originador')) {
        return temp;
      }

      if ((temp === null) || (typeof temp === 'undefined') || (temp.trim() === '')) {
        temp = 0;
      }

      if (['i', 'ca', 'cm', 'ia', 'ir'].indexOf(t) >= 0) {
        if (temp <= 0) {
          temp = C.getDefault(t);

          if (t === 'i') {
            var rend = C.post('rendimento', __POST);

            if ((typeof rend !== 'undefined') && ((rend + "").trim().length > 0) && (C.has(rend, C.loadIndices()['am']))) {
              temp = C.loadIndices()['am'][rend];
            }
          }
        }

        /* LEMBRANDO QUE É 4 CASAS, POIS AQUI ESTA NO REAL, 0.001 PARA 1% E 0.0011 PARA 1.1% */
        temp = C.floatCasas(temp, 4);
      } else if ((temp + '').match(/[\d,\.]/gi)) {
        temp = C.floatCasas(temp, 0);
      } else {
        return temp;
      }

      return C.CLC.isNum(temp) ? temp : 0;
    }
  };

  /*
   *
   * @param {type} f
   * @param {type} p
   * @param {type} v
   * @param {type} callback
   * @returns {unresolved}
   */
  C.query = function (str, p, v, callback) {
    (function (clback) {
      if (!C.CONN) {
        C.CONN = C.__MYSQL.createPool(C.datacon);
      }

      clback(null);
    }(function (err) {
      if (err) {
        console.log(err);
        callback({
          ERRO: ['[QUERY-A] Problemas ao estbelecer conexão!']
        });
      } else {
        C.CONN.getConnection(function (err, connection) {
          if (err) {
            console.log(err);
            callback({
              ERRO: ['[QUERY-A] Problemas ao obter conexão!']
            });
          } else {
            /* PREFIXA COM NOME DA FUNCAO, E POSFIXA, COM GEOIP E O VALOR */
            var params = p.concat([v ? JSON.stringify(v) : v]);

            connection.query(str, params, function (err, Q_RESULT, fi) {
              connection.release();

              if (err) {
                console.log(err);
                callback(err, {
                  ERRO: ['[QUERY-C] Consulta com erro: "' + err + '"']
                }, fi);
              } else {
                callback(err, Q_RESULT, fi);
              }
            });
          }
        });
      }
    }));
  };

  /*
   *
   * @param {type} f
   * @param {type} p
   * @param {type} v
   * @param {type} callback
   * @returns {unresolved}
   */
  C.queryFluxo = function (p, v, callback) {
    C.query('CALL estimarfluxo(?, ?, ?, ?, ?, ?, ?);', p, v, callback);
  };

  /*
   *
   * @param {type} server
   * @returns {calculadora.serverL#9.C.getGeoIP.calculadora.serverAnonym$6}
   */
  C.getGeoIP = function (server) {
    return {
      remoteAddress: server.REQUEST.connection.remoteAddress,
      x_forwarded_for: server.REQUEST.headers['x-forwarded-for'] ? server.REQUEST.headers['x-forwarded-for'] : null
    };
  };

  /*
   *
   * @param {type} f
   * @param {type} p
   * @param {type} v
   * @param {type} callback
   * @returns {unresolved}
   */
  C.queryCalculo = function (server, f, p, v, naoContar, outros, callback) {
    p = [f].concat(p).concat([JSON.stringify(C.getGeoIP(server))]).concat([naoContar ? 1 : 0]);

    p.push(outros.originador);
    p.push(outros.cmpl);
    p.push(outros.novo_semana);
    p.push(outros.novo_mes);
    p.push(outros.device_novo);
    p.push(outros.device_id);

    C.query('CALL calculo(?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?);', p, v, callback);
  };

  /*
   * REGISTRA UM NOVO CALCULO NO MYSQL
   * @param {type} f
   * @param {type} p
   * @param {type} v
   * @returns {undefined}
   */
  C.saveCalculo = function (server, f, p, v, naoContar, callback) {
    C.queryCalculo(server, f, p.sqlOrdenado, v, naoContar, p.outros, function (error, results, fields) {
      callback(error, results, fields);
    });
  };

  /*
   *
   * @returns {undefined}
   */
  C.getSugestProd = function (rr) {
    var modo = {
      selic: {
        i: C.defAM().selic,
        name: '100% da SELIC',
        img: '',
        descri: 'A taxa de referência nacional'
      },
      ibov: {
        i: C.defAM().ibov,
        name: 'IBOVESPA',
        img: '',
        descri: 'Rentabilidade média da Ibovespa'
      },
      cdi: {
        i: C.defAM().cdi,
        name: '100% do CDI',
        img: '',
        descri: 'CDI - Certificado de Depósito Interbancário'
      }
    };

    return (rr === 'selic') ? modo.ibov : modo.selic;
  };

  /* ARMZENA O RESULTADO DE ESTIMAR FLUXO
   *
   * @returns {undefined}
   */
  C.efSQL = function (mi, mf, prazo, i, ip, pm, v, callback, fail) {
    if (fail) {
      /* FAÇA LOG DO ERRO SE HOUVER */
      setTimeout(function () {
        C.query('INSERT INTO fluxos_erros(fluxos_erros.mi, fluxos_erros.mf, fluxos_erros.prazo, fluxos_erros.i, fluxos_erros.ip, fluxos_erros.pm, fluxos_erros.fr_identificador) VALUES(?, ?, ?, ?, ?, ?, ?);', [mi, mf, prazo, i, ip, pm], fail, function () {});
      }, 1);
    } else {
      C.queryFluxo([mi, mf, prazo, i, ip, pm], v, callback);
    }
  };

  /*
   * RESPONSAVEL POR PRIMEIRO VERIFICAR SE O CALCULO EXISTE E,
   * SE JÁ NAO ESTÁ SALVO, CALCULO E SALVA
   * DEPOIS RETORNA O RESULTADO
   *
   * @param {type} f
   * @param {type} func
   * @param {type} p
   * @param {type} r_callback
   * @returns {undefined}
   */
  C.obterOuCalcular = function (f, func, p, server, naoContar, r_callback) {
    /* PRIMEIRO VERIFICAMOS SE JÁ ESTA SALVO (CALCULADO) */
    C.saveCalculo(server, f, p, null, naoContar, function (e1, r_get, f1) {
      if (e1) {
        r_callback(1);
        throw e1;
      } else {
        /* ESTE ENCLOUSE É FEITO PARA PERMITIR DOIS TIPOS DE TRATAMENTO DIFERENTE
         * UM PARA QUANDO HOUVER R1, E OUTRO PARA QUANDO NAO HOUVER  */
        (function (r1, clback) { /* clback é a funcao passada apos r_get, abaixo */
          if ((!r1) || (C.isCommentedQueryResult(r1)) || (Array.isArray(r1) && (r1.length <= 0))) {
            /* CASO NAO ESTEJA SALVO, ENTÃO, FAZEMOS O CALCULO, E SALVAMOS */
            func.apply(null, p.funcOrder.concat([function (mi, mf, prazo, i, ip, pm, v, callback, fail) {
                if (fail) {
                  C.mailNotiFy('FALHA em nova requisição', "\n<hr />\n" + JSON.stringify([mi, mf, prazo, i, ip, pm, v, p.identificador]));
                }

                return C.efSQL(mi, mf, prazo, i, ip, pm, v, callback, fail ? p.identificador : false);
              }, function (valor) {
                /* NÃO SALVE O ERRO */
                if (C.has('ERRO', valor) && (valor.ERRO.length > 0)) {
                  clback(null, valor, null);

                  /* FAÇA LOG DO ERRO SE HOUVER */
                  setTimeout(function () {
                    C.query('INSERT INTO calculos_erros(calculos_erros.cr_postdata, calculos_erros.cr_erros, calculos_erros.cr_identificador) VALUES(?, ?, ?);', [JSON.stringify(p), JSON.stringify(valor.ERRO)], p.identificador, function () {});
                  }, 1);
                } else {
                  C.saveCalculo(server, f, p, valor, naoContar, clback);
                }
              }]));
          } else {
            clback(null, r1, null);
          }
        }(r_get, function (e2, r_novo_calc, f2) { /* parte1 PODE SER O R1, OU UM NOVO CADASTRAMENTO */
          if (e2) {
            r_callback(2);
          } else {
            r_callback(r_novo_calc);
          }
        }));
      }
    });
  };

  /* https://github.com/mysqljs/mysql/issues/2249
   *
   * @param {type} re
   * @returns {undefined}
   */
  C.isCommentedQueryResult = function (re) {
    return C.CLC.isCommentedQueryResult(re);
  };


  /*
   *
   * @param {type} re
   * @returns {Boolean}
   */
  C.isValidQueryResult = function (re) {
    return C.CLC.isValidQueryResult(re);
  };

  /*
   *
   * @param {type} re
   * @returns {Boolean}
   */
  C.isValidResult = function (re) {
    return C.CLC.isValidQueryResult(re) || ((typeof re === 'object') && C.has('i', re));
  };

  /*
   *
   * @param {type} f
   * @param {type} func
   * @param {type} p
   * @param {type} i_index      o indice no "i" no funcOrder
   * @param {type} callback
   * @returns {undefined}
   */
  C.autoCalculo = function (f, func, p, i_index, callback) {
    /* PRIMEIRO O CALCULO SOLICITADO */
    C.obterOuCalcular(f, func, p, callback, false, function (calculo1) {
      calculo1 = C.isCommentedQueryResult(calculo1) ? [] : calculo1;

      if (!C.isValidResult(calculo1)) {
        callback({
          ERRO: ((calculo1 === 1)
                  ? ['[AC-E1-1] Estamos com problemas para conversar com o banco de dados, falha ao obter dados!']
                  : ['[AC-E1-2] Estamos com problemas para conversar com o banco de dados, falha ao obter e salvar dados!']).concat(C.has('ERRO', calculo1) ? calculo1.ERRO : [])
        });
      } else {
        /* AGORA, FAREMOS O CALCULO SUGERIDO */
        var s = C.getSugestProd(p.rendimento);
        p.funcOrder[i_index] = s.i;
        p.nomeado.i = s.i;
        p.sqlOrdenado[0] = s.i;

        /* FAZENDO O CALCULO SUGERIDO */
        C.obterOuCalcular(f, func, p, callback, true, function (calculo2) {
          calculo2 = C.isCommentedQueryResult(calculo2) ? [] : calculo2;

          if (!C.isValidResult(calculo2)) {
            callback({
              ERRO: ((calculo2 === 1)
                      ? ['[AC-E2-1] Estamos com problemas para conversar com o banco de dados, falha ao obter dados!']
                      : ['[AC-E2-2] Estamos com problemas para conversar com o banco de dados, falha ao obter e salvar dados!']).concat(C.has('ERRO', calculo1) ? calculo1.ERRO : [])
            });
          } else {
            /* INVOCA A FUNCAO COM O RETORNO */
            callback([
              JSON.parse(C.resultToRest(calculo1)),
              JSON.parse(C.resultToRest(calculo2)),
              s
            ]);
          }
        });
      }
    });
  };

  /*
   *
   * @param {type} re
   * @returns {undefined}
   */
  C.resultToRest = function (re) {
    return C.CLC.resultToRest(re);
  };

  /*
   *
   * @param {type} p
   * @returns {undefined}
   */
  C.makeParams = function (__REQUEST, p, __code) {
    var r = [];

    for (var i = 0; i < p.length; i++) {
      r.push(__REQUEST(p[i]));
    }

    var msquery = {};
    var listed = [];
    var ps = ['i', 'cm', 'ca', 'pm', 'nm', 'pa', 'na', 'mi', 'mf'];

    for (var i = 0; i < ps.length; i++) {
      if (typeof ps[i] === 'object') {
        msquery = Object.assign(msquery, ps[i]);
        listed.push(ps[i][Object.keys(ps)[i]]);
      } else {
        var index = p.indexOf(ps[i]);
        msquery[ps[i]] = (index >= 0) ? r[index] : 0;
        listed.push(msquery[ps[i]]);
      }
    }

    /* OBTEM A ORIGEM (DOMINIO) */
    listed.push(__REQUEST('origem'));

    /* funcOrder: na ordem passada, para bater com a funcao
     * nomeado: nomeado
     * sqlOrdenado: ordenado com base na SQL, na ordem de 'ps'
     * p: O INDICE DE PARAMETROS FORNECIDO
     */
    return {
      'funcOrder': r,
      'nomeado': msquery,
      'sqlOrdenado': listed,
      'p': p,
      'rendimento': __REQUEST('rendimento'),
      'identificador': __code,
      'outros': {
        'originador': __REQUEST('originador', true),
        'cmpl': __REQUEST('cmpl', true),
        'novo_semana': __REQUEST('novo_semana', true),
        'novo_mes': __REQUEST('novo_mes', true),
        'device_novo': __REQUEST('device_novo', true),
        'device_id': __REQUEST('device_id', true)
      }
    };
  };

  /*
   *
   * @type type
   */
  C.run = {
    pm: function (callback, __REQUEST, __code) {
      C.autoCalculo('pm', C.CLC.__pm, C.makeParams(__REQUEST, ['mi', 'i', 'cm', 'nm', 'ca', 'na', 'pa', 'mf'], __code), 1, callback);
    },
    xai: function (callback, __REQUEST, __code) {
      C.autoCalculo('xai', C.CLC.__xai, C.makeParams(__REQUEST, ['mi', 'mf', 'na', 'i', 'ca', 'pa'], __code), 3, callback);
    },
    fv: function (callback, __REQUEST, __code) {
      C.autoCalculo('fv', C.CLC.__fv, C.makeParams(__REQUEST, ['mi', 'i', 'cm', 'pm', 'nm'], __code), 1, callback);
    },
    pa: function (callback, __REQUEST, __code) {
      C.autoCalculo('pa', C.CLC.__pa, C.makeParams(__REQUEST, ['mi', 'i', 'cm', 'ca', 'na', 'pm', 'nm'], __code), 1, callback);
    },
    nmx: function (callback, __REQUEST, __code) {
      C.autoCalculo('nmx', C.CLC.__nmX, C.makeParams(__REQUEST, ['mi', 'mf', 'i', 'cm', 'pm', (__REQUEST('corrigir') >= 1) ? 'idade' : 'corrigir', 'mf'], __code), 2, callback);
    },
    nmflex: function (callback, __REQUEST, __code) {
      C.autoCalculo('nmflex', C.CLC.__nmFlex, C.makeParams(__REQUEST, ['idade', 'x0', 'i', 'cm', 'pm', 'ca', 'pa', 'na', {'fixedNA': __REQUEST('na') > 0 ? true : false}, {'range': 0}], __code), 2, callback);
    },
    na: function (callback, __REQUEST, __code) {
      C.autoCalculo('na', C.CLC.__na, C.makeParams(__REQUEST, ['mi', 'i', 'cm', 'pm', 'nm', 'ca', 'pa'], __code), 1, callback);
    },
    none: function (callback) {
      callback({
        ERRO: ['Função não localizada!']
      });
    }
  };


  /*
   *
   * @returns {String}
   */
  C.getFunctionName = function (__REQUEST) {
    var r = __REQUEST('fname').toLowerCase();
    return C.has(r, C.FCK.prepare) ? r : 'none';
  };

  /*
   *
   * @param {type} k
   * @param {type} obj
   * @returns {undefined}
   */
  C.has = function (k, obj) {
    return C.CLC.has(k, obj);
  };

  C.rand = function (max) {
    var r = Math.floor((1 + Math.random()) * 0x10000);
    return ((isFinite(max) && !isNaN(max)) && max > 0) ? r % (max + 1) : r;
  };

  C.guid = function () {
    function s4() {
      return  C.rand()
              .toString(16)
              .substring(1);
    }
    return C.rand(26) + s4() + s4() + '-' + s4() + '-' + s4() + '-' +
            s4() + '-' + s4() + s4() + s4();
  };

  /*
   *
   * @param {type} callback
   * @returns {undefined}
   */
  C.prepare = function (callback, __REQUEST) {
    var f = C.getFunctionName(__REQUEST);

    if (C.has(f, C.FCK.prepare)) {
      var erros = C.FCK.validateNums(__REQUEST).concat(C.FCK.prepare[f](__REQUEST));

      if ((Array.isArray(erros)) && (erros.length > 0)) {
        callback('{"ERRO":' + JSON.stringify(erros) + '}');
        return false;
      }

      C.run[f](callback, __REQUEST, C.guid());
    } else {
      callback('{"ERRO":["Função solicitada inválida: \'' + f + '\'"]}');
      return false;
    }
  };

  /*
   *
   * @param {type} request
   * @param {type} response
   * @param {type} callback
   * @returns {undefined}
   */
  C.processPost = function (callback) {
    C.server_restModel(callback.REQUEST, callback.RESPONSE, function (die, V, __POST) {
      var caller2 = function (r) {
        var erro = (C.has('ERRO', r[0]) && (r[0].ERRO.length > 0)) || (C.has('ERRO', r[1]) && (r[1].ERRO.length > 0));
        C.mailNotiFy('Nova Requisição ' + (erro ? 'com erro' : 'Sem erro'), "\n<hr />\n\n"
                + 'originador: ' + __POST.originador + " <br />\n"
                + 'cmpl: ' + __POST.cmpl + " <br />\n"
                + 'novo_semana: ' + __POST.novo_semana + " <br />\n"
                + 'novo_mes: ' + __POST.novo_mes + " <br />\n"
                + 'device_novo: ' + __POST.device_novo + " <br />\n"
                + ((parseInt(__POST.device_novo) == 0) ? 'device_criado_em: ' + ((new Date(1000 * __POST.device_id.split('-')[0])).toDateString()) + " <br />\n" : '')
                + 'device_id: ' + __POST.device_id + " <br />\n"
                + "\n\n<hr />\nPost: " + JSON.stringify(__POST) + "\n<hr />\nErros: " +
                JSON.stringify((C.has('ERRO', r[0]) && Array.isArray(r[0].ERRO) ? r[0].ERRO : [])).concat((C.has('ERRO', r[1]) && Array.isArray(r[1].ERRO) ? r[1].ERRO : []))
                );

        callback(r);
      };

      caller2.REQUEST = callback.REQUEST;
      caller2.RESPONSE = callback.RESPONSE;

      C.prepare(caller2, function (k, entire) {
        if (entire) {
          return __POST[k];
        }
        return C.V(k, __POST);
      });
    });
  };

  C.formatInt = function (v) {
    return v.toLocaleString('pt-BR', {minimumFractionDigits: 0, maximumFractionDigits: 0});
  };

  /*
   *
   * @param {type} RESPONSE
   * @param {type} code
   * @param {type} content
   * @param {type} mime
   * @returns {undefined}
   */
  C.server_sendCode = function (RESPONSE, code, content, mime) {
    code = C.CLC.isNum(code) ? code : 404;

    mime = (typeof mime === 'string') ? mime : (
            ((typeof content === 'object') || (Array.isArray(content))) ? {"Content-Type": "application/json"} : false
            );

    RESPONSE.writeHead(code, mime ? mime : 'OK', );

    if (content) {
      RESPONSE.write(content);
    }

    RESPONSE.end();
  };

  /*
   *
   * @param {type} REQUEST
   * @param {type} RESPONSE
   * @returns {undefined}
   */
  C.server_calculo = function (REQUEST, RESPONSE) {
    var ide = ++C.contador;
    console.log((new Date()).toISOString().replace(/T/, ' ').replace(/\..+/, '').replace(/\-/g, '/') + " [" + C.formatInt(ide) + "] " +
            'Nova requisição de ' + REQUEST.connection.remoteAddress + " => " + REQUEST.headers['x-forwarded-for'] + `, processo ${process.pid} respondendo...`);

    var caller = function (r) {
      RESPONSE.writeHead(200, {"Content-Type": "application/json"});
      RESPONSE.write(JSON.stringify(r));
      RESPONSE.end();

      if ((C.has('ERRO', r[0]) && (r[0].ERRO.length > 0)) || (C.has('ERRO', r[1]) && (r[1].ERRO.length > 0))) {
        console.log("[" + C.formatInt(ide) + "] Enviado COM erro(s)!");
      } else {
        console.log("[" + C.formatInt(ide) + "] Enviado!");
      }
    };

    caller.REQUEST = REQUEST;
    caller.RESPONSE = RESPONSE;

    C.processPost(caller);
  };

  /*
   *
   * @param {type} REQUEST
   * @param {type} RESPONSE
   * @returns {undefined}
   */
  C.server_restModel = function (REQUEST, RESPONSE, run) {
    var body = '';

    REQUEST.on('data', function (data) {
      body += data;

      // Too much POST data, kill the connection!
      // 1e6 === 1 * Math.pow(10, 6) === 1 * 10000 ~~~ 10kb
      if (body.length > 1e4) {
        REQUEST.connection.destroy();
      }
    });

    REQUEST.on('end', function () {
      var __POST = C.__QS.parse(body);

      /* DEIXAR ASSINCRONOS */
      setTimeout(function () {
        run(function (code, content) {
          C.server_sendCode(RESPONSE, code, content);
        }, function (k) {
          return C.post(k, __POST);
        }, __POST, REQUEST, RESPONSE);
      }, 0);
    });
  };
  /*
   *
   * @param {type} REQUEST
   * @param {type} RESPONSE
   * @returns {undefined}
   */
  C.server_share = function (REQUEST, RESPONSE) {
    C.server_restModel(REQUEST, RESPONSE, function (die, V) {
      if ((typeof V('social') === 'string') && (['facebook', 'linkedin', 'twitter'].indexOf(V('social').trim().toLowerCase()) >= 0)) {
        C.query('INSERT INTO shares(shares.sh_rede, shares.sh_geoip) VALUES(?, ?);', [V('social').trim().toLowerCase(), JSON.stringify(C.getGeoIP({'REQUEST': REQUEST, 'RESPONSE': RESPONSE}))], [], function (e, r) {
          if (e || (!C.isCommentedQueryResult(r))) {
            die(500);
          } else {
            die(201);
          }
        });
      } else {
        die(406);
      }
    });
  };

  /*
   *
   * @returns {undefined}
   */
  C.createServer = function () {
    /*
     *
     */
    C.server = C.__HTTP.createServer(function (REQUEST, RESPONSE) {
      if (REQUEST.method === 'POST') {
        if (REQUEST.url.indexOf('/notify/') >= 0) {
          var ide = ++C.notify_contador;
          console.log((new Date()).toISOString().replace(/T/, ' ').replace(/\..+/, '').replace(/\-/g, '/') + " [" + C.formatInt(ide) + "] " +
                  'Nova notificação ' + REQUEST.connection.remoteAddress + " => " + REQUEST.headers['x-forwarded-for'] + `, processo ${process.pid} respondendo...`);

          if (REQUEST.url.indexOf('/notify/share') >= 0) {
            C.server_share(REQUEST, RESPONSE);
          }
        } else {
          C.server_calculo(REQUEST, RESPONSE);
        }
      } else {
        C.server_sendCode(RESPONSE, 404);
      }
    }).listen(C.port, C.host); // beter way for create

    console.log(`Processo filho ${process.pid} escutando em //${C.host}:${C.port}`);
  };


  C.mailNotiFy = function (titulo, acrescimos) {
    if (process.platform !== 'linux') {
      //return;
    }

    setTimeout(function () {
      C.query('SELECT count(*) AS TOTAL FROM resultados;', [], [], function (e1, r1) {
        C.query('SELECT count(*) AS TOTAL FROM requests;', [], [], function (e2, r2) {
          C.query('SELECT count(starvoto.vt_nota) AS TOTAL FROM starvoto;', [], [], function (e3, votos) {
            C.query('SELECT AVG(starvoto.vt_nota) AS MEDIA FROM starvoto;', [], [], function (e4, media) {
              C.query('SELECT COUNT(*) AS TOTAL FROM likes;', [], [], function (e5, likes) {
                C.query('SELECT COUNT(*) AS TOTAL FROM shares WHERE shares.sh_rede = \'facebook\';', [], [], function (e5, facebook) {
                  C.query('SELECT COUNT(*) AS TOTAL FROM shares WHERE shares.sh_rede = \'twitter\';', [], [], function (e5, twitter) {
                    C.query('SELECT COUNT(*) AS TOTAL FROM shares WHERE shares.sh_rede = \'linkedin\';', [], [], function (e5, linkedin) {

                      var msg = 'Nova requição processada em ' + ((new Date()).toLocaleString('pt-BR', {hour12: false})) + '. <br />\n Quadro atual é de: <b>' + r1[0].TOTAL + '</b> cálculos, <b>' + r2[0].TOTAL + '</b> requisições, <b>' + votos[0].TOTAL + '</b> votos com média de <b>' + media[0].MEDIA + '</b>, <b>' + likes[0].TOTAL + '</b> likes e, <b>' + (parseInt(facebook[0].TOTAL) + parseInt(twitter[0].TOTAL) + parseInt(linkedin[0].TOTAL)) + '</b> compartilhamentos. ' +
                              " <hr />\n Facebook: " + facebook[0].TOTAL + " <br />\n" +
                              "Twitter: " + twitter[0].TOTAL + " <br />\n" +
                              "Linkedin: " + facebook[0].TOTAL + " <hr />\n" +
                              ((typeof acrescimos === 'string') ? acrescimos : '');

                      C.sendmail({
                        from: 'livra.me.server@livra.me',
                        to: 'jeancarlo@livra.me',
                        subject: ((process.platform !== 'linux') ? '[TESTE] ' : '') + titulo,
                        html: msg
                      }, function (error, info) {
                        if (error) {
                          console.log(error);
                        } else {
                          console.log('Email enviado: ' + info.response);
                        }
                      });
                    });
                  });
                });
              });
            });
          });
        });
      });
    }, 50);
  };


  /*
   *
   */
  C.main = function () {
    if (C.CLUSTER.isMaster) {
      C.CLUSTER.on('exit', function (worker, code, signal) {
        console.log(`Processo filho ${worker.process.pid} morreu com código: '${code}'', e sinal: '${signal}'.`);
        console.log('Iniciando novo processo filho...');
        C.CLUSTER.fork();
      });

      console.log(`Processo Master ${process.pid} está rodando.`);

      for (var i = 0; i < C.NUM_CPUs * 2; i++) {
        C.CLUSTER.fork();
      }
    } else {
      C.createServer();
    }
  };


  C.main();

})(this, (typeof module !== 'undefined') ? module.exports : CALCULADORA);
