// Livra.me · JeanCarloEM.com · https://github.com/livra-me/core · MPL-2.0 · FT-025 N12–15

//! Validação comum, conversão de unidades e despacho por versão do contrato.
use alloc::{format, string::ToString, vec, vec::Vec};
use fastnum::{
    decimal::{Context, RoundingMode},
    D256 as D,
};
use serde_json::{json, Value as V};
mod auxiliares;
mod compatibilidade;
mod decimal;
mod legado;
type R<T> = Result<T, &'static str>;
const K: [&str; 11] = [
    "mi", "pm", "nm", "i", "cm", "pa", "na", "ca", "mf", "ir", "pi",
];
const MI: usize = 0;
const PM: usize = 1;
const NM: usize = 2;
const I: usize = 3;
const CM: usize = 4;
const PA: usize = 5;
const NA: usize = 6;
const CA: usize = 7;
const MF: usize = 8;
const IR: usize = 9;
const PI: usize = 10;
const CTX: Context = Context::default()
    .with_rounding_mode(RoundingMode::HalfEven)
    .without_traps();
const Z: D = D::ZERO.with_ctx(CTX);
const U: D = D::ONE.with_ctx(CTX);
fn dec(n: i64) -> D {
    D::from(n).with_ctx(CTX)
}
/// C4a. Comparar a fração completa antes de decidir se há empate.
/// A casa seguinte isolada não distingue 100,50 de 100,56 centavos.
fn par_decimal(x: D, escala: i64) -> D {
    let s = dec(escala);
    let y = x.abs() * s;
    let inteiro = y.trunc().with_ctx(CTX);
    let dobro = (y - inteiro) * dec(2);
    let proximo = dobro > U || (dobro == U && inteiro % dec(2) != Z);
    let valor = if proximo { inteiro + U } else { inteiro };
    (if x < Z { -valor } else { valor }) / s
}
fn mes(k: usize) -> bool {
    k == NM || k == NA
}
fn taxa(k: usize) -> bool {
    matches!(k, I | CM | CA | IR | PI)
}
fn escala(k: usize) -> i64 {
    if mes(k) {
        1
    } else if taxa(k) {
        1_000_000_000_000
    } else {
        100
    }
}
fn faixa(k: usize, h: i64) -> (i64, i64) {
    let s = escala(k);
    match k {
        NM | NA => (0, h),
        IR => (0, s - 1),
        I | CM | CA | PI => (1 - s, s),
        MI | MF => (0, 100_000_000_000_000),
        _ => (0, 100_000_000_000),
    }
}
fn texto(v: &V) -> &str {
    v.as_str().unwrap_or("")
}
fn inteiro(v: &V) -> Option<i64> {
    v.as_i64().or_else(|| {
        v.as_f64()
            .filter(|n| n.is_finite() && *n == (*n as i64) as f64)
            .map(|x| x as i64)
    })
}
fn opcao(v: &V, k: &str, padrao: i64) -> R<i64> {
    v.get(k)
        .map_or(Ok(padrao), |n| inteiro(n).ok_or("conflito"))
}
fn exigir(ok: bool, e: &'static str) -> R<()> {
    if ok {
        Ok(())
    } else {
        Err(e)
    }
}
fn campo(k: &str) -> R<usize> {
    K.iter().position(|n| *n == k).ok_or("contrato")
}
fn unidade(k: usize) -> &'static str {
    if mes(k) {
        "meses"
    } else if taxa(k) {
        "fracao"
    } else {
        "BRL"
    }
}
/// C1. Rejeita expoentes, separadores de milhar, formas não canônicas e campos nulos.
fn numero(v: &V, k: usize, h: i64) -> R<D> {
    let (l, u) = faixa(k, h);
    if mes(k) {
        return inteiro(v)
            .filter(|n| *n >= l && *n <= u)
            .map(dec)
            .ok_or(K[k]);
    }
    let t = texto(v);
    let raw = t.strip_prefix('-').unwrap_or(t);
    let (a, b) = raw.split_once('.').unwrap_or((raw, ""));
    exigir(
        t.len() <= 27
            && !a.is_empty()
            && (a == "0" || !a.starts_with('0'))
            && !raw.ends_with('.')
            && a.bytes().chain(b.bytes()).all(|c| c.is_ascii_digit())
            && b.len() <= if taxa(k) { 12 } else { 2 },
        K[k],
    )?;
    let n = D::from_str(t, CTX).map_err(|_| K[k])?;
    let g = n * dec(escala(k));
    exigir(g >= dec(l) && g <= dec(u), K[k])?;
    Ok(n)
}
fn ativos(rel: &str, liq: bool, vinc: bool) -> Vec<usize> {
    let mut a = vec![MI, I];
    if rel != "retirada" {
        a.extend([PM, NM, CM])
    }
    if rel != "patrimonio" {
        a.extend([PA, CA]);
        if !vinc {
            a.push(NA)
        }
    }
    if rel != "renda" {
        a.push(MF)
    }
    if liq {
        a.push(IR)
    }
    a
}
#[derive(Clone)]
struct Pedido<'a> {
    e: &'a V,
    d: [D; 11],
    k: usize,
    h: i64,
    rel: &'a str,
    hoje: bool,
    vinc: bool,
    crit: &'a str,
    pi: D,
}
impl<'a> Pedido<'a> {
    fn ler(e: &'a V, perfil: bool) -> R<Self> {
        let rel = texto(&e["relacao"]);
        let vinc = e["vincular"] == true;
        let crit = e.get("criterio").map_or("igual", texto);
        exigir(
            e["versao"] == 2
                && matches!(rel, "patrimonio" | "retirada" | "renda")
                && matches!(texto(&e["base"]), "hoje" | "futura")
                && (!vinc || rel == "renda")
                && ["vincular", "liquido", "serie"]
                    .iter()
                    .all(|k| e.get(k).is_none_or(V::is_boolean)),
            "contrato",
        )?;
        let obj = e["dados"].as_object().ok_or("contrato")?;
        let h = if let Some(v) = e.get("horizonteMeses") {
            numero(v, NM, 1440)?.to_i64().map_err(|_| "nm")?
        } else {
            1440
        };
        let pi = e.get("inflacaoMensal").map_or(Ok(Z), |v| numero(v, I, h))?;
        let mut lista = ativos(rel, e["liquido"] == true, vinc);
        if perfil && e["alvo"] == "pi" {
            exigir(!obj.contains_key("pi"), "conflito")?;
            lista.push(PI)
        }
        let mut d = [Z; 11];
        for (ch, v) in obj {
            let k = campo(ch)?;
            exigir(lista.contains(&k), K[k])?;
            d[k] = numero(v, k, h)?;
        }
        let mut ausentes = lista.into_iter().filter(|k| !obj.contains_key(K[*k]));
        let k = ausentes.next().ok_or("escolha-alvo")?;
        exigir(ausentes.next().is_none(), "faltam-dados")?;
        exigir(
            e.get("alvo").is_none_or(|v| v == K[k])
                && d[NM] + d[NA] <= dec(h)
                && (crit == "igual" || matches!(crit, "primeiro" | "ultimo") && (perfil || mes(k))),
            "conflito",
        )?;
        Ok(Self {
            e,
            d,
            k,
            h,
            rel,
            hoje: e["base"] == "hoje",
            vinc,
            crit,
            pi,
        })
    }
    fn n(&self, k: usize) -> i64 {
        self.d[k].to_i64().unwrap_or(0)
    }
}
fn erro(c: &str) -> &'static str {
    match c {
        "precisao" | "limite" | "longevidade" | "monotonicidade" => "inconclusivo",
        "faltam-dados" | "escolha-alvo" => "indeterminado",
        "abortado" | "interrompido" => "cancelado",
        _ => "invalido",
    }
}
fn estado(s: &str, c: &str) -> V {
    json!({"estado":s,"codigo":c})
}
/// Resolve localmente o pedido. A camada externa só serializa e identifica o motor.
pub fn executar(req: &V) -> V {
    controlado(req, None)
}
pub fn controlado(req: &V, sinal: Option<&core::sync::atomic::AtomicBool>) -> V {
    let op = texto(&req["operacao"]);
    let e = &req["entrada"];
    let wasm = cfg!(target_arch = "wasm32");
    let perfil = op != "resolver";
    if !matches!(op, "projetar" | "evoluir" | "resolver") {
        return auxiliares::operar(op, e).unwrap_or_else(|c| estado(erro(c), c));
    }
    let mut stats = Stats {
        sinal,
        perfil,
        ..Stats::default()
    };
    let mut alvo = None;
    let res = (|| -> R<V> {
        if req["cancelado"] == true || stats.cancelado() {
            return Err(if perfil { "abortado" } else { "interrompido" });
        }
        if perfil {
            let t = texto(&e["data"]);
            exigir(
                e["perfil"] == "2.2"
                    && t.len() == 7
                    && t.as_bytes()[4] == b'-'
                    && t.bytes()
                        .enumerate()
                        .all(|(i, c)| i == 4 || c.is_ascii_digit())
                    && matches!(
                        &t[5..],
                        "01" | "02"
                            | "03"
                            | "04"
                            | "05"
                            | "06"
                            | "07"
                            | "08"
                            | "09"
                            | "10"
                            | "11"
                            | "12"
                    )
                    && matches!(texto(&e["aporte"]), "fixo" | "anual" | "mensal" | "proprio")
                    && matches!(texto(&e["criterio"]), "igual" | "primeiro" | "ultimo")
                    && (if e["alvo"] == "pi" {
                        e.get("inflacaoMensal").is_none() && e.get("precos").is_none()
                    } else {
                        e["inflacaoMensal"].is_string()
                    }),
                "contrato",
            )?;
        }
        let p = Pedido::ler(e, perfil)?;
        alvo = Some(p.k);
        if perfil {
            decimal::projetar(&p, &mut stats, op == "evoluir")
        } else {
            legado::resolver(&p, &mut stats)
        }
    })();
    let mut r = res.unwrap_or_else(|c| estado(erro(c), c));
    r["motor"] = json!(match (wasm, perfil) {
        (true, true) => "rust-wasm-decimal",
        (true, false) => "rust-wasm-v2",
        (false, true) => "rust-nativo-decimal",
        _ => "rust-nativo-v2",
    });
    r["versao"] = json!(2);
    r["avaliacoes"] = json!(stats.av);
    if let Some(k) = alvo {
        r["alvo"] = json!(K[k]);
        if perfil {
            r["unidade"] = json!(unidade(k))
        }
    }
    if perfil {
        r["entrada"] = e.clone();
        r["perfil"] = json!("2.2");
        r["pontos"] = V::Array(stats.pontos);
        r["passos"] = json!(stats.passos);
        r["diagnostico"] = json!({"motivo":r["codigo"]});
        if let Ok(k) = campo(texto(&r["codigo"])).or(alvo.ok_or("contrato")) {
            r["diagnostico"]["campo"] = json!(K[k])
        }
        if let Some((l, u, s)) = stats.limites {
            r["limites"] = json!([l as f64 / s as f64, u as f64 / s as f64]);
            r["precisao"] = json!(1. / s as f64)
        }
    }
    r
}
#[derive(Default)]
struct Stats<'a> {
    sinal: Option<&'a core::sync::atomic::AtomicBool>,
    perfil: bool,
    av: u32,
    passos: u32,
    pontos: Vec<V>,
    limites: Option<(i64, i64, i64)>,
}
impl Stats<'_> {
    fn cancelado(&self) -> bool {
        self.sinal
            .is_some_and(|s| s.load(core::sync::atomic::Ordering::Relaxed))
    }
    fn verificar(&self) -> R<()> {
        exigir(
            !self.cancelado(),
            if self.perfil {
                "abortado"
            } else {
                "interrompido"
            },
        )
    }
    fn tentativa(&mut self) -> R<()> {
        self.verificar()?;
        self.av += 1;
        exigir(self.av <= 1500, "limite")
    }
    fn passo(&mut self) -> R<()> {
        self.verificar()?;
        self.passos += 1;
        exigir(self.passos <= 2200000, "limite")
    }
}
