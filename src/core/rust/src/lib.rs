// Livra.me · JeanCarloEM.com · https://github.com/livra-me/core · Proprietário · RCF.md FT-005
// C3. O observador só cruza a ponte quando a série foi solicitada.
#[link(wasm_import_module = "env")]
extern "C" {
    fn linha(saldo: f64, juros: f64, fluxo: f64);
}

#[no_mangle]
pub extern "C" fn fase(mut saldo: f64, mut pagamento: f64, meses: u32,
                       taxa: f64, ajuste: f64, observar: u32) -> f64 {
    for t in 0..meses {
        if t > 0 && t % 12 == 0 {
            pagamento += pagamento * ajuste;
        }
        let juros = saldo * taxa;
        saldo = saldo + juros + pagamento;
        if observar != 0 {
            // A instância tem um único observador síncrono durante a chamada.
            unsafe { linha(saldo, juros, pagamento); }
        }
    }
    saldo
}
