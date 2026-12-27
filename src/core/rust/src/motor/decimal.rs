// Livra.me · JeanCarloEM.com · https://github.com/livra-me/core · MPL-2.0 · FT-025 N12–15

//! Perfil 2.2. Uma trajetória para avaliação, prova dos vizinhos e publicação.
use super::*;

fn cents(d: D) -> R<i64> {
    exigir(d.is_finite() && d.abs() <= dec(40000000000000), "precisao")?;
    par_decimal(d * dec(100), 1)
        .to_i64()
        .map_err(|_| "precisao")
}
#[derive(Clone, Copy)]
struct Prefixo {
    n: i64,
    saldo: D,
    fator: D,
    anual: D,
    extra: D,
    deficit: Option<(i64, D)>,
}
struct Contexto<'a> {
    p: &'a Pedido<'a>,
    idade: i64,
    minimo: i64,
    precos: Vec<D>,
    indices: Vec<D>,
    retornos: Vec<D>,
    pausas: [bool; 13],
    mes: i64,
    reforco: D,
    base: i64,
    imposto: D,
    prefixo: core::cell::Cell<Option<Prefixo>>,
}
struct Amostra {
    g: i64,
    s: D,
    m: D,
    b: D,
    deficit: Option<(i64, D)>,
    vida: Option<V>,
    serie: Vec<V>,
}
impl Amostra {
    fn erro(&self) -> D {
        self.s - self.m
    }
    fn ok(&self) -> bool {
        self.deficit.is_none()
    }
    fn aceita(&self, c: &str) -> bool {
        self.ok()
            && if c == "igual" {
                par_decimal(self.s, 100) == par_decimal(self.m, 100)
            } else {
                par_decimal(self.s, 100) >= par_decimal(self.m, 100)
            }
    }
    fn incluir(&self, a: &mut Stats, s: i64) {
        let x = self.g as f64 / s as f64;
        if self.s.to_f64().is_finite()
            && self.m.to_f64().is_finite()
            && !a.pontos.iter().any(|p| p["valor"] == x)
        {
            let mut v = json!({"valor":x,"saldo":self.s.to_f64(),"meta":self.m.to_f64(),"viavel":self.ok()});
            if let Some((mes, falta)) = self.deficit {
                v["deficit"] = json!({"mes":mes,"falta":falta.to_f64()})
            }
            a.pontos.push(v);
        }
    }
}
impl<'a> Contexto<'a> {
    fn novo(p: &'a Pedido<'a>, stats: &mut Stats) -> R<Self> {
        let e = p.e;
        let k = p.k;
        let h = p.h;
        let nm = p.n(NM);
        let na = p.n(NA);
        let idade = opcao(e, "idade", 0)?;
        let minimo = opcao(e, "minimoRenda", 0)?;
        let est = e.get("estimativa").is_some();
        if let Some(x) = e.get("calcularIdade") {
            exigir(
                p.rel == "renda"
                    && !est
                    && match texto(x) {
                        "atual" => {
                            k == NA
                                && e.get("idade").is_none()
                                && h > 0
                                && e.get("horizonteMeses").is_some()
                                && !p.vinc
                        }
                        "final" => k == NA && e.get("idade").is_some(),
                        "aposentadoria" => k == NM && e.get("idade").is_some(),
                        _ => false,
                    },
                "idade",
            )?;
        }
        let mut pausas = [false; 13];
        let mut mes = 0;
        let mut reforco = Z;
        if let Some(x) = e.get("sazonal") {
            let dia = |v: &V| {
                inteiro(v)
                    .filter(|n| (1..=12).contains(n))
                    .ok_or("calendario")
            };
            exigir(p.rel != "retirada", "calendario")?;
            mes = dia(&x["mes"])?;
            for v in x["pausas"].as_array().ok_or("calendario")? {
                let n = dia(v)? as usize;
                exigir(!pausas[n], "calendario")?;
                pausas[n] = true
            }
            reforco = numero(&x["reforco"], PM, h)?;
        }
        let imposto = if let Some(v) = e.get("impostoGanho") {
            let n = numero(v, IR, h)?;
            exigir(
                e["retorno"] == "bruto" && e["liquido"] != true,
                "imposto-duplicado",
            )?;
            n
        } else {
            Z
        };
        exigir(
            (0..=1440).contains(&idade)
                && (0..=1440).contains(&minimo)
                && e.get("retorno")
                    .is_none_or(|v| v == "bruto" || v == "liquido")
                && (!est || p.vinc && e.get("idade").is_some())
                && (!p.vinc || est || e.get("horizonteMeses").is_some() && idade + h <= 1440)
                && (p.vinc || idade + nm + na <= 1440)
                && (e["aporte"] == "proprio" || p.d[CM] == Z && k != CM)
                && (k != I || e.get("retornos").is_none())
                && (!taxa(k) || p.crit == "igual"),
            "conflito",
        )?;
        let teto = h.min(1440 - idade);
        let limite = if mes_alvo(k) {
            teto - nm - na - if p.vinc { minimo } else { 0 }
        } else if p.vinc {
            teto
        } else {
            na + nm
        };
        exigir(
            limite >= 0
                && (p.vinc || k == NA || na >= minimo)
                && (!p.vinc || est || teto - nm >= minimo),
            "duracao",
        )?;
        let cob = if mes_alvo(k) || p.vinc { teto } else { limite } as usize;
        let vetor = |nome: &str| -> R<Vec<D>> {
            if let Some(x) = e.get(nome) {
                let v = x.as_array().ok_or("serie")?;
                exigir(v.len() >= cob && v.len() <= 1440, "serie")?;
                v.iter().map(|v| numero(v, I, h)).collect()
            } else {
                Ok(Vec::new())
            }
        };
        let indices = vetor("precos")?;
        let retornos = vetor("retornos")?;
        let mut precos = vec![U];
        if k != PI {
            for j in 0..cob {
                precos.push(precos[j] * (U + indices.get(j).copied().unwrap_or(p.pi)))
            }
        }
        let (mut l, u) = faixa(k, limite);
        if k == NA {
            l = minimo
        }
        exigir(l <= u, "duracao")?;
        stats.limites = Some((l, u, escala(k)));
        Ok(Self {
            p,
            idade,
            minimo,
            precos,
            indices,
            retornos,
            pausas,
            mes,
            reforco,
            base: texto(&e["data"])[5..].parse().map_err(|_| "contrato")?,
            imposto,
            prefixo: core::cell::Cell::new(None),
        })
    }
    /// Evolução sem série durante a busca. Os acumuladores contábeis só atuam na emissão.
    fn avaliar(&self, g: i64, emitir: bool, a: &mut Stats) -> R<Amostra> {
        a.tentativa()?;
        let p = self.p;
        let e = p.e;
        let k = p.k;
        let mut d = p.d;
        d[k] = dec(g) / dec(escala(k));
        let nm = d[NM].to_i64().map_err(|_| "nm")?;
        let vida = if let Some(x) = e.get("estimativa") {
            let v = auxiliares::sobrevida(self.idade + nm, x)?;
            exigir(
                inteiro(&v["H"]).ok_or("longevidade")? - self.idade <= p.h
                    && inteiro(&v["na"]).ok_or("longevidade")? >= self.minimo,
                "longevidade",
            )?;
            Some(v)
        } else {
            None
        };
        let na = if let Some(v) = &vida {
            inteiro(&v["na"]).ok_or("longevidade")?
        } else if p.vinc {
            p.h - nm
        } else {
            d[NA].to_i64().map_err(|_| "na")?
        };
        let liq = U - d[IR];
        let pa = d[PA] / liq;
        let mut b = d[MI];
        let mut depositos = b;
        let mut saques = Z;
        let mut ganho_real = Z;
        let mut acum = Z;
        let mut extra = U;
        let mut f = U;
        let mut anual = U;
        let mut deficit = None;
        let mut serie = Vec::new();
        if emitir {
            let cent = cents(b)?;
            let x = b.to_f64();
            serie.push(json!({"mes":0,"saldo":x,"real":x,"principal":x,"fluxo":0,"juros":0,"acumulados":0,"ganhoReal":0,
 "perda":0,"depositos":x,"saques":0,"inicio":cent,"fim":cent,"mov":0,"juro":0,"ajuste":0,"fator":1,"parcelaReal":0,
 "publicadoReal":0,"desconto":0,"reforco":0,"correcao":0}));
        }
        // N7. Só reutilizar um prefixo se a duração não alterar os meses anteriores.
        let reutilizar = !emitir && (k == NA || k == NM && p.rel == "patrimonio");
        let mut primeiro = 1;
        if reutilizar {
            if let Some(pre) = self.prefixo.get().filter(|pre| pre.n + 1 == nm + na) {
                primeiro = nm + na;
                b = pre.saldo;
                f = pre.fator;
                anual = pre.anual;
                extra = pre.extra;
                deficit = pre.deficit;
            }
        }
        for m in primeiro..=nm + na {
            a.passo()?;
            let r = m > nm;
            let t = if r { m - nm } else { m };
            if t == 1 {
                extra = U;
                acum = Z
            } else if t % 12 == 1 {
                extra *= U + d[if r { CA } else { CM }]
            }
            if (t - 1) % 12 == 0 {
                anual = f
            }
            f = if k == PI {
                f * (U + d[PI])
            } else {
                *self.precos.get(m as usize).ok_or("serie")?
            };
            let corr = if r {
                if p.hoje {
                    f
                } else {
                    U
                }
            } else {
                match texto(&e["aporte"]) {
                    "mensal" => f,
                    "anual" => anual,
                    _ => U,
                }
            };
            let mes = (self.base + m - 1) % 12 + 1;
            let regular = if r {
                pa
            } else if self.pausas[mes as usize] {
                Z
            } else {
                d[PM]
            };
            let reforco = if !r && mes == self.mes {
                self.reforco
            } else {
                Z
            };
            let parcela = regular * corr * extra;
            let fluxo = if r { -parcela } else { parcela + reforco };
            let anterior = b;
            let bruto = b * self.retornos.get(m as usize - 1).copied().unwrap_or(d[I]);
            let desconto = if bruto > Z { bruto * self.imposto } else { Z };
            let j = bruto - desconto;
            b = b + j + fluxo;
            if b < Z && deficit.is_none() {
                deficit = Some((m, -b))
            }
            if emitir {
                let inicio = cents(anterior)?;
                let fim = cents(b)?;
                let mov = cents(fluxo)?;
                let juro = cents(j)?;
                let ajuste = fim - inicio - mov - juro;
                exigir(
                    ajuste.abs() <= 2 && f.to_f64().is_finite() && f.to_f64() != 0.,
                    "precisao",
                )?;
                if r {
                    saques -= fluxo
                } else {
                    depositos += fluxo
                }
                acum += j;
                // O fluxo do próprio mês não gera ganho real neste vencimento.
                let indice = if k == PI {
                    d[PI]
                } else {
                    self.indices.get(m as usize - 1).copied().unwrap_or(p.pi)
                };
                ganho_real += (j - anterior * indice) / f;
                let real = b / f;
                let principal = b.min(depositos - saques).max(Z);
                cents(real)?;
                cents(depositos)?;
                cents(saques)?;
                let em_reais = |c: i64| cents(dec(c) / dec(100) * (if r { liq } else { U }) / f);
                let publicado = em_reais(mov.abs())?;
                let ideal = fluxo.abs() / f * (if r { liq } else { U });
                let dif = if r { publicado - cents(ideal)? } else { 0 };
                let mut v = json!({"mes":m,"inicio":inicio,"fim":fim,"mov":mov,"juro":juro,"ajuste":ajuste,
 "desconto":cents(desconto)?,"reforco":cents(reforco)?,"correcao":cents(parcela)?-cents(regular)?,
 "fator":f.to_f64(),"parcelaReal":ideal.to_f64(),"publicadoReal":publicado as f64/100.,
 "saldo":b.to_f64(),"real":real.to_f64(),"principal":principal.to_f64(),"fluxo":fluxo.to_f64(),"juros":j.to_f64(),
 "acumulados":acum.to_f64(),"ganhoReal":ganho_real.to_f64(),"perda":(b-real).to_f64(),"depositos":depositos.to_f64(),"saques":saques.to_f64()});
                if dif != 0 {
                    v["conferencia"] = json!({"diferenca":dif,"inferior":em_reais((-mov-1).max(0))?,"superior":em_reais(-mov+1)?})
                }
                serie.push(v);
            }
        }
        let s = if p.rel == "patrimonio" { b * liq } else { b };
        let m = d[MF]
            * (if p.hoje && p.rel == "patrimonio" {
                f
            } else {
                U
            });
        if k == MF {
            cents(s)?;
        }
        exigir(
            b.is_finite() && s.is_finite() && m.is_finite() && (taxa(k) || b.to_f64().is_finite()),
            "precisao",
        )?;
        if reutilizar {
            self.prefixo.set(Some(Prefixo {
                n: nm + na,
                saldo: b,
                fator: f,
                anual,
                extra,
                deficit,
            }));
        }
        Ok(Amostra {
            g,
            b,
            s,
            m,
            deficit,
            vida,
            serie,
        })
    }
}
fn mes_alvo(k: usize) -> bool {
    mes(k)
}

/// Grade inteira por unidade. A escolha final é sempre reavaliada com o vizinho.
pub(super) fn projetar(p: &Pedido, a: &mut Stats, direto: bool) -> R<V> {
    let x = Contexto::novo(p, a)?;
    let k = p.k;
    let e = p.e;
    let c = p.crit;
    let (l, u, s) = a.limites.ok_or("limite")?;
    let avaliar = |g, a: &mut Stats| x.avaliar(g, false, a);
    if direto {
        exigir(
            k == MF
                && p.rel == "patrimonio"
                && !p.hoje
                && e["serie"] == true
                && e["liquido"] != true
                && p.n(NM) > 0,
            "contrato",
        )?;
        let r = x.avaliar(0, true, a)?;
        exigir(r.ok(), "precisao")?;
        return Ok(
            json!({"estado":"unico","codigo":"evolucao","serie":r.serie,"final":r.b.to_f64(),"valor":cents(r.s)? as f64/100.}),
        );
    }
    let mut g = None;
    if k == MF && (!p.hoje || p.rel == "retirada") && c == "igual" {
        let r = avaliar(0, a)?;
        if !r.ok() || r.s > dec(u) / dec(s) {
            r.incluir(a, s);
            return Ok(estado(
                "nenhum",
                if r.ok() { "fora-da-faixa" } else { "deficit" },
            ));
        }
        g = Some(cents(r.s)?)
    } else if taxa(k) {
        let cresce = k == CM || k == I || k == PI && !p.hoje;
        // Na fronteira exata, inverter o sentido da busca não deve tornar
        // o zero negativo menor que a própria raiz.
        let sinal = |r: &Amostra| {
            let erro = r.erro();
            if erro.is_zero() {
                Z
            } else if cresce {
                erro
            } else {
                -erro
            }
        };
        let esq = avaliar(l, a)?;
        let dir = avaliar(u, a)?;
        if sinal(&esq) == Z && sinal(&dir) == Z {
            return Ok(estado("indeterminado", "identidade"));
        }
        if sinal(&esq) > Z || sinal(&dir) < Z {
            esq.incluir(a, s);
            dir.incluir(a, s);
            return Ok(estado("nenhum", "fora-da-faixa"));
        }
        let (mut lo, mut hi) = (l, u);
        while lo < hi {
            let m = lo + (hi - lo) / 2;
            if sinal(&avaliar(m, a)?) >= Z {
                hi = m
            } else {
                lo = m + 1
            }
        }
        let mut melhor = None;
        for j in [lo - 1, lo] {
            if j < l || j > u {
                continue;
            }
            let r = avaliar(j, a)?;
            r.incluir(a, s);
            let chave = (r.erro().abs(), j.abs() % 2);
            if r.aceita(c) && melhor.is_none_or(|x| chave < x) {
                melhor = Some(chave);
                g = Some(j)
            }
        }
    } else if k == NM && p.vinc && e.get("estimativa").is_none() && p.d[CA] == Z && c == "primeiro"
    {
        // Com horizonte fixo e sem adicional na retirada, adiar a transição
        // substitui um saque por um aporte sem alterar os fluxos seguintes.
        let (mut lo, mut hi) = (l, u + 1);
        while lo < hi {
            let m = lo + (hi - lo) / 2;
            if avaliar(m, a)?.aceita(c) {
                hi = m
            } else {
                lo = m + 1
            }
        }
        if lo <= u {
            g = Some(lo)
        } else {
            avaliar(u, a)?.incluir(a, s)
        }
    } else if mes(k) {
        let mut opcoes = Vec::new();
        let mut abaixo: Option<Amostra> = None;
        let mut acima: Option<Amostra> = None;
        let crescente = k == NA && p.d[MF] == Z;
        let reverso = c == "ultimo" && !crescente;
        for j in l..=u {
            let n = if reverso { u - (j - l) } else { j };
            let r = avaliar(n, a)?;
            let parar = crescente && !r.ok();
            if r.aceita(c) {
                opcoes.push(n);
                if c == "primeiro" || reverso {
                    break;
                }
            }
            if r.erro() < Z {
                if abaixo.as_ref().is_none_or(|t| r.erro() > t.erro()) {
                    abaixo = Some(r)
                }
            } else if acima.as_ref().is_none_or(|t| r.erro() < t.erro()) {
                acima = Some(r)
            }
            if parar {
                break;
            }
        }
        if c == "igual" && opcoes.len() > 1 {
            let mut v = estado(
                if opcoes.len() as i64 == u - l + 1 {
                    "indeterminado"
                } else {
                    "multiplo"
                },
                "prazos",
            );
            v["candidatos"] = json!(opcoes);
            return Ok(v);
        }
        if opcoes.is_empty() {
            for r in [abaixo, acima].iter().flatten() {
                r.incluir(a, s)
            }
        }
        g = if c == "ultimo" {
            opcoes.last()
        } else {
            opcoes.first()
        }
        .copied()
    } else {
        let cresce = k == MI || k == PM;
        let inicio = avaliar(l, a)?;
        let fim = avaliar(u, a)?;
        if c == "igual" && inicio.aceita(c) && fim.aceita(c) {
            return Ok(
                json!({"estado":"indeterminado","codigo":"intervalo","candidatos":[l as f64/s as f64,u as f64/s as f64]}),
            );
        }
        let extremo = if c == "ultimo" { &fim } else { &inicio };
        if c != "igual" && extremo.aceita(c) {
            g = Some(extremo.g)
        } else {
            let (mut lo, mut hi) = (l, u + 1);
            // O palpite afim só reduz os limites após confirmar a mudança
            // de sinal na grade. Uma aproximação ruim mantém a busca inteira.
            let inclinacao = (fim.erro() - inicio.erro()) / dec(u - l);
            if inclinacao.is_finite() && inclinacao != Z {
                let meio_centavo = U / dec(200);
                let distancia = if k == MF {
                    inicio.m - par_decimal(inicio.s, 100) - meio_centavo
                } else {
                    (par_decimal(inicio.m, 100) - meio_centavo).max(Z) - inicio.s
                };
                if let Ok(n) = (distancia / inclinacao).floor().to_i64() {
                    if (l..=u).contains(&n) {
                        let inferior = l.max(n - 1);
                        let superior = u.min(n + 2);
                        let cruzou = |r: Amostra| {
                            (r.ok() && par_decimal(r.s, 100) >= par_decimal(r.m, 100)) == cresce
                        };
                        if !cruzou(avaliar(inferior, a)?) {
                            lo = inferior + 1
                        }
                        if cruzou(avaliar(superior, a)?) {
                            hi = superior
                        }
                    }
                }
            }
            while lo < hi {
                let m = lo + (hi - lo) / 2;
                let r = avaliar(m, a)?;
                let viavel = r.ok() && par_decimal(r.s, 100) >= par_decimal(r.m, 100);
                if viavel == cresce {
                    hi = m
                } else {
                    lo = m + 1
                }
            }
            let j = if cresce { lo } else { lo - 1 };
            for n in [lo - 1, lo] {
                if n >= l && n <= u {
                    avaliar(n, a)?.incluir(a, s)
                }
            }
            if j >= l && j <= u && avaliar(j, a)?.aceita(c) {
                g = Some(j);
                let viz = j + if cresce { 1 } else { -1 };
                if c == "igual" && viz >= l && viz <= u && avaliar(viz, a)?.aceita(c) {
                    return Ok(
                        json!({"estado":"multiplo","codigo":"grade","candidatos":[j as f64/s as f64,viz as f64/s as f64]}),
                    );
                }
            }
        }
    }
    let Some(g) = g else {
        return Ok(estado(
            "nenhum",
            if !a.pontos.is_empty() && a.pontos.iter().all(|v| v["viavel"] == false) {
                "deficit"
            } else {
                "grade"
            },
        ));
    };
    let viz = g + if c == "ultimo" { 1 } else { -1 };
    if viz >= l && viz <= u {
        avaliar(viz, a)?.incluir(a, s)
    }
    let r = x.avaliar(g, e["serie"] == true, a)?;
    exigir(r.aceita(c) && r.b.abs() <= dec(40000000000000), "precisao")?;
    r.incluir(a, s);
    let mut v = json!({"estado":"unico","codigo":"verificado","valor":g as f64/s as f64,"final":r.b.to_f64(),"residuo":r.erro().to_f64()});
    if e["serie"] == true {
        v["serie"] = V::Array(r.serie)
    }
    let nm = if k == NM { g } else { p.n(NM) };
    let na = if let Some(t) = r.vida {
        let n = inteiro(&t["na"]).ok_or("longevidade")?;
        v["sobrevida"] = t;
        n
    } else if p.vinc {
        p.h - nm
    } else if k == NA {
        g
    } else {
        p.n(NA)
    };
    if e.get("idade").is_some() || e["calcularIdade"] == "atual" {
        let atual = if e["calcularIdade"] == "atual" {
            p.h - nm - na
        } else {
            x.idade
        };
        v["idades"] = json!({"atual":atual,"aposentadoria":atual+nm,"final":atual+nm+na});
    }
    Ok(v)
}
