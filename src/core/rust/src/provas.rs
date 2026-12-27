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
    assert_eq!(casos.len(), 1485);
    for caso in casos {
        let r = executar(&caso);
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
    }
}
#[test]
fn controles() {
    for (taxa, esperado) in [
        ("0", "0.000000000000"),
        ("4095", "1.000000000000"),
        ("0.12", "0.009488792934"),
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
