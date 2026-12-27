// Livra.me · JeanCarloEM.com · https://github.com/livra-me/core · MPL-2.0 · FT-025 N3
//! Perfil de migração. Os critérios históricos jamais participam de uma projeção 2.2.
use super::*;
const FALHA: &str = "Não foi possível confirmar o cálculo legado.";
fn ordem(nome: &str) -> R<&'static str> {
    Ok(match nome {
        "fv" => "mi i cm pm nm",
        "pm" => "mi i cm nm ca na pa mf",
        "na" => "mi i cm pm nm ca pa",
        "pa" => "mi i cm ca na pm nm",
        "xai" => "mi mf na i ca pa",
        "nmx" => "mi mf i cm pm corrigir mf",
        "nmflex" => "idade x0 i cm pm ca pa na",
        _ => return Err("Função não localizada!"),
    })
}
fn argumentos(nome: &str, p: &V) -> R<V> {
    let mut a = Vec::new();
    for (j, k) in ordem(nome)?.split_whitespace().enumerate() {
        let campo = if nome == "nmx" && j == 5 && p["corrigir"].as_f64().unwrap_or(0.) >= 1. {
            "idade"
        } else {
            k
        };
        exigir(p[campo].is_number(), campo)?;
        a.push(p[campo].clone());
    }
    if nome == "nmflex" {
        a.extend([json!(p["na"].as_f64().unwrap_or(0.) > 0.), json!(0)])
    }
    Ok(V::Array(a))
}
fn fases(nome: &str, r: &V) -> R<V> {
    let mut out = json!({});
    for (s, k) in [
        (
            "m",
            if nome == "xai" {
                "retirada"
            } else {
                "acumulacao"
            },
        ),
        ("a", "retirada"),
    ] {
        if nome == "xai" && s == "a" {
            break;
        }
        if let (Some(x), Some(p)) = (r[format!("x{s}")].as_array(), r[format!("p{s}")].as_array()) {
            exigir(
                !x.is_empty() && x.len() == p.len(),
                "Comprimentos incompatíveis.",
            )?;
            out[k] = json!({"saldo":x,"movimentos":&p[1..]});
        }
    }
    Ok(out)
}
// Number.toFixed arredonda a representação binária, inclusive empates para longe de zero.
fn fix(x: f64, n: usize) -> f64 {
    let y = x.abs();
    let escalado = y * (1u64 << n) as f64;
    if escalado < 4503599627370496. && escalado - libm::floor(escalado) == 0.5 {
        let s = libm::pow(10., n as f64);
        return libm::round(x * s) / s;
    }
    format!("{x:.n$}").parse().unwrap_or(f64::NAN)
}
fn round(x: f64) -> f64 {
    libm::floor(x + 0.5)
}
fn fim(r: &V) -> R<f64> {
    r["xm"]
        .as_array()
        .and_then(|x| x.last())
        .and_then(V::as_f64)
        .ok_or(FALHA)
}
fn fv(mi: f64, i: f64, c: f64, pm: f64, n: i64) -> R<V> {
    exigir(
        (1..=1440).contains(&n) && mi >= 0. && (0.0..=1.).contains(&i) && (0.0..=1.).contains(&c),
        FALHA,
    )?;
    let (mut p, mut b, mut cap, mut l, mut real) = (pm, mi, mi, 0., 0.);
    let mut x = vec![round(mi)];
    let mut a = x.clone();
    let mut pagamentos = vec![pm];
    let mut juros = Vec::new();
    let mut lucros = Vec::new();
    let mut poder = Vec::new();
    let taxa_real = i - (libm::pow(1. + c, 1. / 12.) - 1.);
    for j in 1..=n {
        if j % 12 == 0 {
            p *= 1. + c
        }
        p = fix(p, 2);
        let mut r = b * i;
        if j < n {
            r = fix(r, 2);
            l = fix(l + r, 2);
            real = fix(real + b * taxa_real, 2)
        } else {
            l = r;
            real = b * taxa_real
        }
        cap += if p < 0. { (p + r).min(0.) } else { p };
        b = b * (1. + i) + p;
        if j < n {
            b = fix(b, 2);
            cap = fix(cap, 2)
        }
        exigir(
            b.is_finite() && r.is_finite() && cap.is_finite() && real.is_finite(),
            FALHA,
        )?;
        pagamentos.push(p);
        x.push(if j == n { fix(b, 4) } else { b });
        a.push(if j == n { fix(cap, 4) } else { cap });
        let valor = |z| {
            let v = if j == n { fix(z, 4) } else { z };
            if j == 1 {
                round(v)
            } else {
                v
            }
        };
        juros.push(valor(r));
        lucros.push(valor(l));
        poder.push(valor(real));
    }
    Ok(json!({"pm":pagamentos,"xm":x,"am":a,"rm":juros,"lm":lucros,"vm":poder,"i":i,"cm":c,"ca":0}))
}
// Quando sobra só um mês no intervalo, a v1 percorre pares de parcelas
// a ±1% da tentativa anterior. Guardar apenas o par atual e o anterior.
// A comparação do lado superior também usa o saldo inferior anterior na v1.
struct Ajuste {
    par: [f64; 2],
    saldos: [f64; 2],
    anterior: Option<(f64, [f64; 2])>,
    escolhas: [Option<f64>; 2],
}
impl Ajuste {
    fn novo(pm: f64) -> Self {
        Self {
            par: [pm; 2],
            saldos: [0.; 2],
            anterior: None,
            escolhas: [None; 2],
        }
    }

    fn proxima(&mut self, saldo: f64, meta: f64, pm: f64) -> (f64, bool) {
        if self.saldos[0] == 0. {
            self.saldos[0] = saldo;
        } else if self.saldos[1] == 0. {
            self.saldos[1] = saldo;
        } else {
            self.anterior = Some((self.saldos[0], self.par));
            self.par = [self.par[0] * 0.99, self.par[1] * 1.01];
            self.saldos = [0.; 2];
        }
        if self.escolhas[0].is_none() && self.saldos[0] == 0. {
            return (self.par[0], false);
        }
        let inferior = self.saldos[0] != 0. && self.saldos[1] == 0.;
        let lado = usize::from(!inferior);
        let cruzou = if inferior {
            saldo < meta - 500.
        } else {
            saldo > meta + 500.
        };
        if self.escolhas[lado].is_none() && cruzou {
            let par = match self.anterior {
                Some((z, par)) if (saldo.abs() - meta).abs() > (z.abs() - meta).abs() => par,
                _ => self.par,
            };
            self.escolhas[lado] = Some(par[lado]);
        }
        if let [Some(a), Some(b)] = self.escolhas {
            let (da, db) = ((a - pm).abs(), (b - pm).abs());
            return (if da <= db { pm - da } else { pm + db }, true);
        }
        (self.par[1 - lado], false)
    }
}
/// Limites históricos de iterações e diferença. Não tratar a tolerância v1 como precisão decimal.
fn estimar(mi: f64, mf: f64, n: f64, i: f64, c: f64, pm: f64) -> R<V> {
    let (mut b, mf, mut n, i, c, pm) = (
        fix(mi, 0),
        fix(mf, 0),
        fix(n, 0),
        fix(i, 4),
        fix(c, 4),
        fix(pm, 1),
    );
    exigir(
        b >= 0. && mf >= 0. && n >= 0. && n <= 840. && i > 0. && i <= 1. && pm >= 0.,
        FALHA,
    )?;
    let inicial = b == mf;
    let prazo = n == 0.;
    let saque = b >= mf;
    if prazo {
        exigir(pm > 0. && mf > 0., FALHA)?;
        n = libm::ceil(libm::log(mf / pm * i + 1.) / libm::log(1. + i))
    }
    let q = libm::pow(1. + i, n);
    let f = (i * q) / (q - 1.);
    let mut p = if inicial || prazo { pm } else { b.max(mf) * f };
    if inicial {
        exigir(pm > 0., FALHA)?;
        b = p / f
    }
    let (mut lo, mut hi) = if inicial {
        (b * 0.5, b * 10.)
    } else if prazo {
        (round(n * 0.1), round(n * 3.))
    } else {
        (0., p * 2.)
    };
    let mut encerrar = false;
    let mut ajuste: Option<Ajuste> = None;
    for _ in 0..=500 {
        let mut r = fv(b, i, c, if saque { -p } else { p }, n as i64)?;
        let z = fim(&r)?;
        if (z - mf).abs() <= 500. || encerrar {
            if z < 0. {
                for k in ["xm", "pm", "am"] {
                    r[k].as_array_mut().ok_or(FALHA)?.pop();
                }
            }
            r.as_object_mut().ok_or(FALHA)?.remove("ca");
            return Ok(r);
        }
        if inicial {
            if z > 0. {
                hi = b
            } else {
                lo = b
            }
            b = round((lo + hi) / 2.);
        } else if prazo {
            if (round(lo) - round(hi)).abs() <= 1. {
                if let Some(a) = &mut ajuste {
                    (p, encerrar) = a.proxima(z, mf, pm);
                } else {
                    ajuste = Some(Ajuste::novo(p));
                }
                continue;
            }
            if (z > mf + 500.) == saque {
                lo = n
            } else {
                hi = n
            }
            n = round((lo + hi) / 2.)
        } else {
            encerrar = (round(lo) - round(hi)).abs() <= 1.;
            if (z > mf) == saque {
                lo = p
            } else {
                hi = p
            }
            p = round((lo + hi) / 2.);
        }
    }
    Err(FALHA)
}
fn anexar(r: &mut V, s: &V) {
    for k in ["p", "x", "a", "r", "l", "v"] {
        r[format!("{k}a")] = s[format!("{k}m")].clone()
    }
}
fn calcular(nome: &str, p: &V) -> R<V> {
    argumentos(nome, p)?;
    let num = |k: &str| p[k].as_f64().unwrap_or(0.);
    let (mi, i, cm, pm, nm, ca, na, pa, mf) = (
        num("mi"),
        num("i"),
        num("cm"),
        num("pm"),
        num("nm"),
        num("ca"),
        num("na"),
        num("pa"),
        num("mf"),
    );
    let mut r = match nome {
        "fv" => return fv(mi, i, cm, pm, nm as i64),
        "xai" => return estimar(mi, mf, na, i, ca, pa),
        "pa" => {
            let mut r = fv(mi, i, cm, pm, nm as i64)?;
            let s = estimar(fim(&r)?, 0., na, i, ca, 0.)?;
            anexar(&mut r, &s);
            r
        }
        "pm" => {
            let mut r;
            if mf > 0. {
                let meta = mf * libm::pow(1. + cm, nm / 12.);
                r = estimar(mi, meta, nm, i, cm, 0.)?;
                r["xa"] = json!([meta])
            } else {
                let s = estimar(0., 0., na, i, ca, pa * libm::pow(1. + ca, nm / 12.))?;
                r = estimar(mi, s["xm"][0].as_f64().ok_or(FALHA)?, nm, i, cm, 0.)?;
                anexar(&mut r, &s)
            }
            r
        }
        "nmx" => {
            let mut alvo = mf;
            let mut res = None;
            for _ in 0..64 {
                let mut s = estimar(mi, alvo, 0., i, cm, pm)?;
                let n = s["pm"].as_array().ok_or(FALHA)?.len() as f64;
                if num("corrigir") != 0. {
                    if num("idade") * 12. + n > 1200. {
                        s["naoda"] = json!(1)
                    } else {
                        let ajustado = mf * libm::pow(1. + cm, n / 12.);
                        if (ajustado - fim(&s)?).abs() > fim(&s)?.abs() * 0.015 {
                            alvo = ajustado;
                            continue;
                        }
                    }
                }
                let fator = libm::pow(1. + cm, round(n / 12.));
                s["target"] = json!(mf * fator);
                s["descap"] = json!(fim(&s)? / fator);
                s["td"] = json!(0);
                s["ERRO"] = json!([]);
                s["ca"] = json!(0);
                res = Some(s);
                break;
            }
            return res.ok_or(FALHA);
        }
        "nmflex" => {
            let idade = num("idade");
            let mut meses = if na > 12. { na } else { 1200. };
            let mut tentativa = round((if na > 0. { 3600. - meses } else { meses } - idade) / 2.);
            let mut anterior = None;
            let mut res = None;
            for _ in 0..=200 {
                let n = if na > 0. {
                    tentativa
                } else {
                    meses = tentativa;
                    1200. - meses - idade
                };
                let s = estimar(0., 0., meses, i, ca, pa * libm::pow(1. + ca, n / 12.))?;
                let mut r = estimar(num("x0"), s["xm"][0].as_f64().ok_or(FALHA)?, 0., i, cm, pm)?;
                anexar(&mut r, &s);
                let t = r["pm"].as_array().ok_or(FALHA)?.len() as f64;
                let fim = idade + t + meses + 1.;
                let valor = pa * libm::pow(1. + cm, t / 12.);
                let base = r["pa"][0].as_f64().ok_or(FALHA)?;
                let erro = if na > 0. {
                    fim > 1200. || (valor.abs() - base.abs()).abs() > base.abs() * 0.015
                } else {
                    pa < 12. || (fim - 1200.).abs() > 12.
                };
                let proxima = tentativa
                    + if (na > 0. && (fim > 3600. || valor.abs() > base * 1.015))
                        || (na <= 0. && fim > 1206.)
                    {
                        -12.
                    } else {
                        12.
                    };
                if erro && tentativa > 12. && t > 12. && anterior != Some(proxima) {
                    anterior = Some(tentativa);
                    tentativa = proxima;
                    continue;
                }
                r["td"] = json!(0);
                r["ta"] = json!([]);
                r["ERRO"] = json!([]);
                r["naoda"] = json!(u8::from(erro));
                r["natotal"] = json!(meses);
                r["nmtotal"] = json!(t);
                r["npa"] = json!(valor);
                res = Some(r);
                break;
            }
            res.ok_or(FALHA)?
        }
        // A v1 chama o estimador com prazo e meta nulos em na.
        // O executor original falha antes de entregar a série nessa combinação.
        _ => return Err(FALHA),
    };
    r["i"] = json!(i);
    r["cm"] = json!(cm);
    r["ca"] = json!(ca);
    if let Some(x) = r["xa"].as_array() {
        let z = x.last().and_then(V::as_f64).ok_or(FALHA)?;
        let dif = fim(&r)? - x[0].as_f64().ok_or(FALHA)?;
        r["dif_xa"] = json!(fix(z, 2));
        r["dif_xmxa"] = json!(fix(dif, 2));
    }
    Ok(r)
}
pub(super) fn operar(op: &str, e: &V) -> R<V> {
    let nome = texto(&e["nome"]);
    let p = &e["parametros"];
    match op {
        "argumentos" => argumentos(nome, p),
        "fases" => fases(nome, &e["resultado"]),
        _ => {
            let s = &e["sugestao"];
            let resolver = || -> R<V> {
                exigir(p.is_object() && s["i"].is_number(), FALHA)?;
                let mut outro = p.clone();
                outro["i"] = s["i"].clone();
                Ok(json!([calcular(nome, p)?, calcular(nome, &outro)?, s]))
            };
            Ok(resolver().unwrap_or_else(|_| json!({"ERRO":[FALHA]})))
        }
    }
}
