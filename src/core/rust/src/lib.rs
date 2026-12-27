// Livra.me · JeanCarloEM.com · https://github.com/livra-me/core · MPL-2.0 · RCF.md FT-005
#![cfg_attr(not(any(test, target_arch = "wasm32")), no_std)]
extern crate alloc;
mod abi;
mod motor;
#[cfg(test)]
mod provas;
#[cfg(not(any(test, target_arch = "wasm32")))]
mod nativo;

// C3. O observador só cruza a ponte quando a série foi solicitada.
#[cfg(target_arch = "wasm32")]
#[link(wasm_import_module = "env")]
extern "C" {
    fn linha(saldo: f64, juros: f64, fluxo: f64);
}

/// N12. Compartilha o cálculo, sem estado global de observação entre chamadas.
#[inline]
fn evoluir(
    mut saldo: f64,
    mut pagamento: f64,
    meses: u32,
    taxa: f64,
    ajuste: f64,
    mut emitir: impl FnMut(f64, f64, f64),
) -> f64 {
    for t in 0..meses {
        if t > 0 && t % 12 == 0 {
            pagamento += pagamento * ajuste;
        }
        let juros = saldo * taxa;
        saldo = saldo + juros + pagamento;
        emitir(saldo, juros, pagamento);
    }
    saldo
}

/// Preserva a ABI do módulo já usado pelo adaptador JavaScript.
#[cfg(target_arch = "wasm32")]
#[no_mangle]
pub extern "C" fn fase(
    saldo: f64,
    pagamento: f64,
    meses: u32,
    taxa: f64,
    ajuste: f64,
    observar: u32,
) -> f64 {
    evoluir(
        saldo,
        pagamento,
        meses,
        taxa,
        ajuste,
        |saldo, juros, pagamento| {
            if observar != 0 {
                // O import do hospedeiro é síncrono e não recebe ponteiros.
                unsafe {
                    linha(saldo, juros, pagamento);
                }
            }
        },
    )
}

/// C ABI. O callback opcional vive apenas durante esta chamada.
#[cfg(not(target_arch = "wasm32"))]
#[no_mangle]
pub extern "C" fn fase(
    saldo: f64,
    pagamento: f64,
    meses: u32,
    taxa: f64,
    ajuste: f64,
    observar: Option<extern "C" fn(f64, f64, f64)>,
) -> f64 {
    evoluir(saldo, pagamento, meses, taxa, ajuste, |s, j, p| {
        if let Some(linha) = observar {
            linha(s, j, p);
        }
    })
}

// Símbolo exigido pelo linker MSVC para um módulo de ponto flutuante sem CRT.
#[cfg(all(not(test), target_os = "windows"))]
#[no_mangle]
pub static _fltused: i32 = 0;
