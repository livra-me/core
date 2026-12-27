// Livra.me · JeanCarloEM.com · https://github.com/livra-me/core · MPL-2.0 · FT-025 N12–15

//! Provas diretas do domínio. O Python apenas materializa casos já congelados.
use super::motor::executar;
use serde_json::{json, Value};
use std::process::Command;

#[test]
fn gabarito_independente() {
    let python = std::env::var("PYTHON").unwrap_or_else(|_| {
        if cfg!(windows) {
            "python".into()
        } else {
            "python3".into()
        }
    });
    let saida = Command::new(python)
        .args(["-B", "../../../tests/gabarito.py"])
        .output()
        .unwrap();
    assert!(saida.status.success());
    let casos: Vec<Value> = serde_json::from_slice(&saida.stdout).unwrap();
    assert_eq!(casos.len(), 1607);
    let mut observados = json!({});
    for caso in casos {
        // O motor recebe apenas o pedido. Nenhum resultado esperado atravessa a ABI.
        let mut pedido = json!({"operacao":caso["operacao"],"entrada":caso["entrada"]});
        if let Some(sinal) = caso.get("cancelado") {
            pedido["cancelado"] = sinal.clone();
        }
        let r = executar(&pedido);
        if let Some(linhas) = caso["linhas"].as_array() {
            assert_eq!(r["serie"].as_array().unwrap().len(), linhas.len());
            for (i, linha) in linhas.iter().enumerate() {
                if caso["id"] == "anual-serie" {
                    assert_eq!(r["serie"][i]["ganhoReal"].as_f64(), Some(0.0));
                }
                for (k, v) in linha.as_object().unwrap() {
                    assert_eq!(&r["serie"][i][k], v, "{} {i} {k}", caso["id"])
                }
            }
        }
        if caso["id"] == "vinculado-1440" {
            assert!(r["avaliacoes"].as_u64().unwrap() <= 13)
        }
        if caso["id"].as_str().unwrap().starts_with("inversa-") {
            let pontos = r["pontos"].as_array().unwrap();
            match caso["entrada"]["alvo"].as_str().unwrap() {
                "ir" => {
                    assert_eq!(pontos.len(), 1);
                    assert_eq!(pontos[0]["valor"].as_f64(), Some(0.));
                }
                "pi" | "ca" => {
                    assert_eq!(pontos.len(), 2);
                    assert_eq!(pontos[0]["valor"].as_f64(), Some(-1e-12));
                    assert_eq!(pontos[1]["valor"].as_f64(), Some(0.));
                }
                _ => {}
            }
        }
        for (k, v) in caso["esperado"].as_object().unwrap() {
            if v.is_number() {
                assert_eq!(r[k].as_f64(), v.as_f64(), "{} {k}", caso["id"])
            } else {
                assert_eq!(&r[k], v, "{} {k}", caso["id"])
            }
        }
        if r["estado"] != "unico" {
            assert!(r.get("valor").is_none())
        }
        observados[caso["id"].as_str().unwrap()] = r;
    }
    if let Some(path) = std::env::var_os("LIVRA_PROVA_RUST") {
        std::fs::write(path, serde_json::to_vec(&observados).unwrap()).unwrap();
    }
}
#[test]
fn auxiliares_a1_a2() {
    fn igual(a: &Value, b: &Value) -> bool {
        match (a, b) {
            (Value::Number(x), Value::Number(y)) => x.as_f64() == y.as_f64(),
            (Value::Array(x), Value::Array(y)) => {
                x.len() == y.len() && x.iter().zip(y).all(|(u, v)| igual(u, v))
            }
            (Value::Object(x), Value::Object(y)) => {
                x.len() == y.len() && x.iter().all(|(k, v)| y.get(k).is_some_and(|t| igual(v, t)))
            }
            _ => a == b,
        }
    }
    let python = std::env::var("PYTHON").unwrap_or_else(|_| {
        if cfg!(windows) {
            "python".into()
        } else {
            "python3".into()
        }
    });
    let saida = Command::new(python)
        .args(["-B", "../../../tests/auxiliares.py"])
        .output()
        .unwrap();
    assert!(saida.status.success());
    let casos: Vec<Value> = serde_json::from_slice(&saida.stdout).unwrap();
    assert_eq!(casos.len(), 82);
    let mut observados = json!({});
    for c in casos {
        let r = executar(&json!({"operacao":c["operacao"],"entrada":c["entrada"]}));
        assert!(igual(&r, &c["esperado"]), "{} {}", c["id"], r);
        observados[c["id"].as_str().unwrap()] = r;
    }
    if let Some(mut path) = std::env::var_os("LIVRA_PROVA_RUST") {
        path.push(".aux");
        std::fs::write(path, serde_json::to_vec(&observados).unwrap()).unwrap();
    }
}

#[test]
fn controles() {
    for (taxa, esperado) in [
        ("0", "0.000000000000"),
        ("4095", "1.000000000000"),
        ("0.12", "0.009488792935"),
    ] {
        assert_eq!(
            executar(&json!({"operacao":"mensal","entrada":taxa})),
            esperado
        )
    }
    assert_eq!(
        executar(&json!({"operacao":"resolver","cancelado":true}))["estado"],
        "cancelado"
    );
    assert_eq!(
        executar(&json!({"operacao":"projetar","cancelado":true}))["estado"],
        "cancelado"
    );
    let v = executar(
        &json!({"operacao":"projetar","entrada":{"versao":2,"perfil":"2.2","base":"futura","data":"2026-01","relacao":"patrimonio","criterio":"primeiro","aporte":"fixo","inflacaoMensal":"0","dados":{"mi":"0","pm":"1","mf":"1440","i":"0","cm":"0"}}}),
    );
    assert_eq!(v["valor"], 1440.0);
    assert!(v["passos"].as_u64().unwrap() < 4400);
}
#[test]
fn concorrencia_e_isolamento() {
    let trabalhos: Vec<_> = (0..8)
        .map(|i| {
            std::thread::spawn(move || {
                for _ in 0..100 {
                    let r =
                        executar(&json!({"operacao":"duracao","entrada":{"atual":i,"final":1440}}));
                    assert_eq!(r, 1440 - i);
                }
            })
        })
        .collect();
    for h in trabalhos {
        h.join().unwrap()
    }
}

#[test]
fn contrato_historico() {
    let p = json!({"mi":1,"i":2,"cm":3,"pm":4,"nm":5,"ca":6,"na":7,"pa":8,"mf":9,"idade":10,"x0":11,"corrigir":0});
    for (nome, esperado) in [
        ("fv", json!([1, 2, 3, 4, 5])),
        ("pm", json!([1, 2, 3, 5, 6, 7, 8, 9])),
        ("na", json!([1, 2, 3, 4, 5, 6, 8])),
        ("pa", json!([1, 2, 3, 6, 7, 4, 5])),
        ("xai", json!([1, 9, 7, 2, 6, 8])),
        ("nmx", json!([1, 9, 2, 3, 4, 0, 9])),
        ("nmflex", json!([10, 11, 2, 3, 4, 6, 8, 7, true, 0])),
    ] {
        assert_eq!(
            executar(&json!({"operacao":"argumentos","entrada":{"nome":nome,"parametros":p}})),
            esperado
        );
    }
    let r = executar(
        &json!({"operacao":"executarCompatibilidade","entrada":{"nome":"fv",
        "parametros":{"mi":100,"i":0.01,"cm":0,"pm":10,"nm":1},"sugestao":{"i":0.02}}}),
    );
    for (j, f) in [(0, 111.), (1, 112.)] {
        assert_eq!(r[j]["xm"][1].as_f64(), Some(f));
        assert_eq!(r[j]["am"][1].as_f64(), Some(110.));
    }
}
#[test]
fn cancelamento_e_abi() {
    use crate::abi::*;
    let bytes = br#"{"operacao":"projetar","entrada":{}}"#;
    unsafe {
        let ctrl = livra_controle_novo();
        livra_cancelar(ctrl);
        let r = livra_executar_controlado(bytes.as_ptr(), bytes.len(), ctrl);
        assert!(!r.is_null());
        let v: Value = serde_json::from_slice(core::slice::from_raw_parts(
            livra_dados(r),
            livra_tamanho(r),
        ))
        .unwrap();
        assert_eq!(v["estado"], "cancelado");
        livra_liberar(r);
        livra_controle_liberar(ctrl);
        assert!(livra_executar(core::ptr::null(), 1).is_null());
        assert!(livra_executar(bytes.as_ptr(), 4194305).is_null());
        assert!(livra_dados(core::ptr::null()).is_null());
        assert_eq!(livra_tamanho(core::ptr::null()), 0);
        livra_liberar(core::ptr::null_mut());
    }
}
#[test]
fn bytes_adversos_semente_1947() {
    use crate::abi::*;
    let mut estado = 1947u32;
    let mut buf = [0u8; 256];
    for n in 1..=4096 {
        for b in &mut buf {
            estado = estado.wrapping_mul(1664525).wrapping_add(1013904223);
            *b = (estado >> 24) as u8
        }
        buf[n % 256] = 0xff;
        unsafe {
            let r = livra_executar(buf.as_ptr(), n % 256 + 1);
            assert!(!r.is_null());
            let v: Value = serde_json::from_slice(core::slice::from_raw_parts(
                livra_dados(r),
                livra_tamanho(r),
            ))
            .unwrap();
            assert_eq!(v["codigo"], "json");
            livra_liberar(r)
        }
    }
}

// O processo do teste deve iniciar sem uma chamada anterior ao domínio.
#[test]
fn primeira_chamada_concorrente() {
    use std::sync::{Arc, Barrier};
    let barreira = Arc::new(Barrier::new(8));
    let threads: Vec<_> = (0..8)
        .map(|_| {
            let inicio = barreira.clone();
            std::thread::spawn(move || {
                inicio.wait();
                for _ in 0..32 {
                    for pedido in [
                        b"{".as_slice(),
                        br#"{"operacao":"duracao","entrada":{"atual":120,"final":480}}"#,
                    ] {
                        unsafe {
                            use crate::abi::*;
                            let r = livra_executar(pedido.as_ptr(), pedido.len());
                            assert!(!r.is_null());
                            let bytes =
                                core::slice::from_raw_parts(livra_dados(r), livra_tamanho(r));
                            let v: Value = serde_json::from_slice(bytes).unwrap();
                            livra_liberar(r);
                            if pedido.len() == 1 {
                                assert_eq!(v["codigo"], "json")
                            } else {
                                assert_eq!(v, 360)
                            }
                        }
                    }
                }
            })
        })
        .collect();
    for t in threads {
        t.join().unwrap()
    }
}
