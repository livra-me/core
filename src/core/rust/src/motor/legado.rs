// Livra.me · JeanCarloEM.com · https://github.com/livra-me/core · MPL-2.0 · FT-025 N12–15

//! Perfil v2 congelado. O fluxo e a resolução acontecem na mesma instância Rust.
use super::*;
fn par(x: f64, n: i16) -> R<f64> {
    if !x.is_finite() {
        return Err("precisao");
    }
    Ok(par_decimal(
        D::from_str(&x.to_string(), CTX).map_err(|_| "precisao")?,
        10i64.pow(n as u32),
    )
    .to_f64())
}
pub(super) fn resolver(p: &Pedido, a: &mut Stats) -> R<V> {
    let k = p.k;
    let (l, u) = faixa(k, p.h - p.n(NM) - p.n(NA));
    let escala = escala(k) as f64;
    let (min, max) = (l as f64 / escala, u as f64 / escala);
    let mut serie = Vec::new();
    let infl = p.pi.to_f64();
    let mut avaliar = |x: f64, unidade: bool, emitir: bool| -> R<f64> {
        a.tentativa()?;
        let mut d = p.d.map(|n| n.to_f64());
        if unidade {
            for i in [MI, MF, PM, PA] {
                d[i] = 0.
            }
        }
        d[k] = x;
        if p.vinc {
            d[NA] = p.h as f64 - d[NM]
        }
        let fator = |c: f64| {
            if p.hoje {
                libm::pow(1. + c, d[NM] / 12.) / (1. - d[IR])
            } else {
                1. / (1. - d[IR])
            }
        };
        let mut principal = d[MI];
        let mut liquidos = principal;
        let (mut acum, mut dep, mut saq) = (0., 0., 0.);
        let mut anterior = principal;
        let mut valido = true;
        let mut linha = |saldo: f64, juros: f64, fluxo: f64| {
            if !emitir {
                return;
            }
            let m = serie.len();
            if m == d[NM] as usize + 1 {
                principal = anterior;
                acum = 0.
            }
            anterior = saldo;
            let f = libm::pow(1. + infl, m as f64);
            let real = saldo / f;
            if !real.is_finite() || !f.is_finite() {
                valido = false;
                return;
            }
            principal += if m <= d[NM] as usize {
                fluxo
            } else {
                (juros + fluxo).min(0.)
            };
            acum += juros;
            dep += fluxo.max(0.);
            saq -= fluxo.min(0.);
            liquidos += fluxo / f;
            serie.push(json!({"mes":m,"saldo":saldo,"juros":juros,"fluxo":fluxo,"principal":principal,
 "acumulados":acum,"real":real,"ganhoReal":real-liquidos,"perda":saldo-real,"depositos":dep,"saques":saq}));
        };
        linha(d[MI], 0., 0.);
        let cap = crate::evoluir(d[MI], d[PM], d[NM] as u32, d[I], d[CM], &mut linha);
        let pa = if p.rel == "renda" {
            d[PA] * fator(d[CA])
        } else {
            d[PA]
        };
        let saldo = crate::evoluir(cap, -pa, d[NA] as u32, d[I], d[CA], linha);
        let meta = d[MF] * fator(d[CM]);
        exigir(
            valido
                && cap.is_finite()
                && saldo.is_finite()
                && meta.is_finite()
                && !(d[MI] > 0. && d[PM] == 0. && cap == 0. && k != I)
                && !(d[MF] > 0. && meta == 0.),
            "precisao",
        )?;
        Ok(saldo - meta)
    };
    let x = if mes(k) {
        let mut opcoes = Vec::new();
        for i in 0..=u {
            let v = avaliar(i as f64, false, false)?;
            if if p.crit == "igual" {
                par(v, 2)? == 0.
            } else {
                v >= 0.
            } {
                opcoes.push(i)
            }
        }
        if opcoes.is_empty() {
            return Ok(estado("nenhum", "prazo"));
        }
        if p.crit == "igual" && opcoes.len() > 1 {
            let mut v = estado(
                if opcoes.len() as i64 == u + 1 {
                    "indeterminado"
                } else {
                    "multiplo"
                },
                "prazos",
            );
            v["candidatos"] = json!(opcoes);
            return Ok(v);
        }
        (if p.crit == "ultimo" {
            opcoes[opcoes.len() - 1]
        } else {
            opcoes[0]
        }) as f64
    } else if !taxa(k) {
        let b = avaliar(0., false, false)?;
        let coef = avaliar(1., true, false)?;
        if coef == 0. {
            return Ok(if b == 0. {
                estado("indeterminado", "identidade")
            } else {
                estado("nenhum", "fora-da-faixa")
            });
        }
        let sol = -b / coef;
        let arred = par(sol, 2)?;
        if ((sol * 100. % 1.).abs() - 0.5).abs() < 1e-6 || sol.abs() > 1e7 {
            let mut d = p.d;
            let calcular = |d: &[D; 11]| {
                let f = |c: D| {
                    if p.hoje {
                        (U + c).nth_root(12).powi(p.n(NM) as i32) / (U - d[IR])
                    } else {
                        U / (U - d[IR])
                    }
                };
                let mut b = d[MI];
                for (n, v, c) in [
                    (p.n(NM), d[PM], d[CM]),
                    (
                        if p.vinc { p.h - p.n(NM) } else { p.n(NA) },
                        -d[PA] * if p.rel == "renda" { f(d[CA]) } else { U },
                        d[CA],
                    ),
                ] {
                    let mut fluxo = v;
                    for m in 0..n {
                        if m > 0 && m % 12 == 0 {
                            fluxo *= U + c
                        }
                        b = b * (U + d[I]) + fluxo
                    }
                }
                b - d[MF] * f(d[CM])
            };
            let b = calcular(&d);
            for i in [MI, MF, PM, PA] {
                d[i] = Z
            }
            d[k] = U;
            let coef = calcular(&d);
            exigir(coef != Z, "precisao")?;
            par_decimal(-b / coef, 100).to_f64()
        } else {
            arred
        }
    } else {
        if k == CM && p.hoje && p.rel != "renda" && p.d[MF] > Z && p.d[PM] > Z && p.n(NM) > 12 {
            return Err("monotonicidade");
        }
        let (mut lo, mut hi) = (min, max);
        let left = avaliar(lo, false, false)?;
        let right = avaliar(hi, false, false)?;
        if left == right {
            return Ok(if left == 0. {
                estado("indeterminado", "identidade")
            } else {
                estado("nenhum", "fora-da-faixa")
            });
        }
        let v = if left == 0. {
            lo
        } else if right == 0. {
            hi
        } else {
            if left.signum() == right.signum() {
                return Ok(estado("nenhum", "fora-da-faixa"));
            }
            for _ in 0..64 {
                let m = (lo + hi) / 2.;
                if m == hi || m == lo {
                    break;
                }
                let r = avaliar(m, false, false)?;
                if r == 0. {
                    lo = m;
                    hi = m;
                    break;
                }
                if r.signum() == left.signum() {
                    lo = m
                } else {
                    hi = m
                }
            }
            (lo + hi) / 2.
        };
        par(v, 12)?
    };
    if x < min || x > max {
        return Ok(estado("nenhum", "fora-da-faixa"));
    }
    let r = avaliar(x, false, p.e["serie"] == true)?;
    if p.crit == "igual" && r.abs() > 0.005000000001 {
        return Ok(json!({"estado":"inconclusivo","codigo":"grade","residuo":r,"candidatos":[x]}));
    }
    let mut v = json!({"estado":"unico","codigo":"verificado","valor":x,"residuo":r});
    if p.e["serie"] == true {
        v["serie"] = V::Array(serie)
    }
    Ok(v)
}
