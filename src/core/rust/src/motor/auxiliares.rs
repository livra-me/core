// Livra.me · JeanCarloEM.com · https://github.com/livra-me/core · MPL-2.0 · FT-025 N12–15

use super::*;
/// I8. Calcula o limite pela sobrevivência condicional ao próximo aniversário.
pub(super) fn sobrevida(a: i64, x: &V) -> R<V> {
    let c = "longevidade";
    let t = &x["tabua"];
    let p = &x["politica"];
    let ext = opcao(x, "extensao", 0).map_err(|_| c)?;
    let mg = inteiro(&p["margem"]).ok_or(c)?;
    let eps = p["epsilon"].as_f64().ok_or(c)?;
    let aberta = inteiro(&t["aberta"]).ok_or(c)?;
    exigir(
        a >= 0
            && a < 1440
            && ext >= 0
            && mg > 0
            && mg <= 1440
            && eps > 0.
            && eps < 1.
            && inteiro(&t["ano"]).is_some()
            && [
                &t["origem"],
                &t["grupo"],
                &t["revisao"],
                &p["versao"],
                &p["justificativa"],
            ]
            .iter()
            .all(|v| !texto(v).is_empty()),
        c,
    )?;
    let l = t["linhas"].as_array().ok_or(c)?;
    let idade = (a + 11) / 12;
    let mut anterior = None;
    let mut inicio = None;
    let mut limite = None;
    for v in l {
        let i = inteiro(&v["idade"]).ok_or(c)?;
        let vida = v["vida"].as_f64().ok_or(c)?;
        let s = v["sobreviventes"].as_f64().ok_or(c)?;
        exigir(s > 0. && vida >= 0. && i >= 0 && i <= i32::MAX as i64, c)?;
        if let Some((j, r)) = anterior {
            exigir(i == j + 1 && r >= s, c)?
        }
        anterior = Some((i, s));
        if i == idade {
            inicio = Some((s, vida))
        } else if let Some((origem, _)) = inicio {
            if limite.is_none() && i < aberta && s / origem <= eps {
                limite = Some(i)
            }
        }
    }
    let (origem, vida) = inicio.ok_or(c)?;
    exigir(vida <= 120., c)?;
    let media = idade * 12 - a + libm::ceil(vida * 12.) as i64;
    let h = 1200.max(a + media + mg).max(limite.ok_or(c)? * 12).max(ext);
    exigir(
        h <= 1440 && (h + 11) / 12 < aberta && anterior.ok_or(c)?.0 >= (h + 11) / 12,
        c,
    )?;
    let fim = l.iter().find(|v| v["idade"] == h / 12).ok_or(c)?;
    Ok(
        json!({"H":h,"na":h-a,"media":media,"margem":h-a-media,"riscoMaximo":fim["sobreviventes"].as_f64().ok_or(c)?/origem}),
    )
}
/// C9. Reconcilia o extrato em centavos e rejeita lacunas e sinais inconsistentes.
fn fechar(e: &V) -> R<V> {
    let c = "Lançamento inválido";
    let l = e["serie"].as_array().ok_or("Prazo inválido")?;
    let nm = inteiro(&e["nm"]).ok_or("Prazo inválido")?;
    exigir(nm >= 0 && (nm as u64) < l.len() as u64, "Prazo inválido")?;
    let mut total = [0i64; 4];
    let mut ant = 0;
    let mut inicial = 0;
    for (i, v) in l.iter().enumerate() {
        let n = |k: &str| {
            inteiro(&v[k])
                .filter(|x| x.unsigned_abs() <= 9007199254740991)
                .ok_or(c)
        };
        let fim = n("fim")?;
        let mov = n("mov")?;
        let j = n("juro")?;
        let aj = n("ajuste")?;
        if i == 0 {
            exigir(
                n("mes")? == 0 && fim >= 0 && fim == n("inicio")? && mov == 0 && j == 0 && aj == 0,
                "Abertura inválida",
            )?;
            inicial = fim
        } else {
            for k in ["correcao", "reforco", "desconto"] {
                n(k)?;
            }
            exigir(
                n("mes")? == i as i64
                    && n("inicio")? == ant
                    && fim == ant + mov + j + aj
                    && aj.abs() <= 2
                    && fim >= 0
                    && (if i as i64 <= nm { mov >= 0 } else { mov <= 0 }),
                c,
            )?;
            for (v, d) in total.iter_mut().zip([mov.max(0), (-mov).max(0), j, aj]) {
                *v += d;
                exigir(v.abs() <= 9007199254740991, "Totais")?
            }
            exigir(inicial + total[0] <= 9007199254740991, "Totais")?;
        }
        ant = fim;
    }
    Ok(
        json!({"inicial":inicial,"final":ant,"aportes":total[0],"saques":total[1],"juros":total[2],"ajustes":total[3]}),
    )
}
pub(super) fn operar(op: &str, e: &V) -> R<V> {
    let k = || campo(texto(&e["campo"]));
    let h = || {
        opcao(e, "horizonteMeses", 1440).and_then(|n| {
            if (0..=1440).contains(&n) {
                Ok(n)
            } else {
                Err("nm")
            }
        })
    };
    match op {
        "argumentos" | "fases" | "executarCompatibilidade" => compatibilidade::operar(op, e),
        "mensal" => {
            let t = texto(e);
            let raw = t.strip_prefix('-').unwrap_or(t);
            let (a, b) = raw.split_once('.').unwrap_or((raw, ""));
            exigir(
                t.len() <= 22
                    && !a.is_empty()
                    && (a == "0" || !a.starts_with('0'))
                    && !t.ends_with('.')
                    && b.len() <= 12
                    && a.bytes().chain(b.bytes()).all(|x| x.is_ascii_digit()),
                "Taxa anual inválida.",
            )?;
            let a = D::from_str(t, CTX).map_err(|_| "Taxa anual inválida.")?;
            exigir(
                t.len() <= 22 && a.is_finite() && a > -U && a <= dec(4095),
                "Taxa anual fora da faixa.",
            )?;
            let r = par_decimal((a + U).nth_root(12) - U, 1_000_000_000_000);
            exigir(r > -U && r <= U, "Conversão fora da grade.")?;
            let v = (r * dec(1_000_000_000_000))
                .to_i64()
                .map_err(|_| "precisao")?;
            Ok(json!(format!(
                "{}{}.{:012}",
                if v < 0 { "-" } else { "" },
                v.abs() / 1_000_000_000_000,
                v.abs() % 1_000_000_000_000
            )))
        }
        "longevidade" => sobrevida(inteiro(&e["idade"]).ok_or("longevidade")?, e),
        "fechar" => fechar(e),
        "taxa" => Ok(json!(taxa(k()?))),
        "prazo" => Ok(json!(mes(k()?))),
        "faixa" => {
            let k = k()?;
            let (l, u) = faixa(k, h()?);
            let s = escala(k) as f64;
            Ok(json!([l as f64 / s, u as f64 / s]))
        }
        "ler" => Ok(json!(numero(&e["valor"], k()?, h()?)?.to_f64())),
        "duracao" => {
            let a = opcao(e, "atual", -1)?;
            let b = opcao(e, "final", -1)?;
            exigir(a >= 0 && b <= 1440 && a < b, "Idades incompatíveis.")?;
            Ok(json!(b - a))
        }
        "campos" => Ok(json!(K)),
        "independentes" => Ok(json!(ativos(
            texto(&e["relacao"]),
            e["liquido"] == true,
            e["vincular"] == true
        )
        .iter()
        .map(|&k| K[k])
        .collect::<Vec<_>>())),
        "validar" => {
            let p = Pedido::ler(e, e["perfil"] == "2.2")?;
            let mut d = json!({});
            for (i, ch) in K.iter().enumerate() {
                d[*ch] = json!(p.d[i].to_f64())
            }
            Ok(json!({"d":d,"alvo":K[p.k],"h":p.h,"inflacao":p.pi.to_f64()}))
        }
        _ => Err("operacao"),
    }
}
