// Livra.me · JeanCarloEM.com · https://github.com/livra-me/core · MPL-2.0 · FT-025 N12–15

//! ABI por pedido. O consumidor copia a resposta e libera o identificador opaco.
use alloc::{
    alloc::{alloc, Layout},
    boxed::Box,
    vec::Vec,
};
use core::{ptr, slice};
use serde_json::{json, Value as V};
const MAX: usize = 4 * 1024 * 1024;

pub struct Resposta(Vec<u8>);

// Somente para os dois identificadores não vazios da ABI. Usar o alocador
// global e o mesmo layout de Box<T> permite liberar por Box::from_raw.
fn identificador<T>(valor: T) -> Option<Box<T>> {
    let layout = Layout::new::<T>();
    if layout.size() == 0 {
        return None;
    }
    unsafe {
        let p = alloc(layout).cast::<T>();
        if p.is_null() {
            return None;
        }
        p.write(valor);
        Some(Box::from_raw(p))
    }
}

/// Entrada UTF-8 não terminada em zero, emprestada até o retorno.
/// Segurança: ponteiro legível para n bytes durante a chamada, ou nulo.
#[no_mangle]
pub unsafe extern "C" fn livra_executar(p: *const u8, n: usize) -> *mut Resposta {
    livra_executar_controlado(p, n, ptr::null())
}
use core::sync::atomic::{AtomicBool, Ordering};

/// Um controle por operação. Só o cliente decide quando encerrar sua vida.
#[no_mangle]
pub extern "C" fn livra_controle_novo() -> *mut AtomicBool {
    identificador(AtomicBool::new(false)).map_or(ptr::null_mut(), Box::into_raw)
}
/// Pode ser chamado por outra thread enquanto o identificador estiver vivo.
#[no_mangle]
pub unsafe extern "C" fn livra_cancelar(ctrl: *const AtomicBool) {
    if let Some(s) = ctrl.as_ref() {
        s.store(true, Ordering::Relaxed)
    }
}
/// O cliente espera o término da operação e das notificações antes de liberar.
#[no_mangle]
pub unsafe extern "C" fn livra_controle_liberar(ctrl: *mut AtomicBool) {
    if !ctrl.is_null() {
        drop(Box::from_raw(ctrl))
    }
}
/// Mesmos requisitos de livra_executar. Controle opcional emprestado até o retorno.
#[no_mangle]
pub unsafe extern "C" fn livra_executar_controlado(
    p: *const u8,
    n: usize,
    ctrl: *const AtomicBool,
) -> *mut Resposta {
    if p.is_null() || n == 0 || n > MAX {
        return ptr::null_mut();
    }
    let Some(mut resposta) = identificador(Resposta(Vec::new())) else {
        return ptr::null_mut();
    };
    // Para entradas grandes, recusar antes do parser se nem um buffer do
    // tamanho da mensagem cabe. Liberar sem copiar o pedido. Esta sondagem
    // não garante que alocações posteriores de serde_json terão sucesso.
    #[cfg(not(target_arch = "wasm32"))]
    if n >= 65536 && Vec::<u8>::new().try_reserve_exact(n).is_err() {
        return ptr::null_mut();
    }
    let entrada = slice::from_raw_parts(p, n);
    let r = match serde_json::from_slice::<V>(entrada) {
        Ok(v) if ctrl.is_null() => crate::motor::executar(&v),
        Ok(v) => crate::motor::controlado(&v, ctrl.as_ref()),
        Err(_) => json!({"estado":"invalido","codigo":"json"}),
    };
    match serde_json::to_vec(&r) {
        Ok(bytes) => {
            resposta.0 = bytes;
            Box::into_raw(resposta)
        }
        Err(_) => ptr::null_mut(),
    }
}
/// Ponteiro somente leitura, válido até liberar a resposta.
#[no_mangle]
pub unsafe extern "C" fn livra_dados(r: *const Resposta) -> *const u8 {
    r.as_ref().map_or(ptr::null(), |r| r.0.as_ptr())
}
/// Comprimento em bytes, sem terminador.
#[no_mangle]
pub unsafe extern "C" fn livra_tamanho(r: *const Resposta) -> usize {
    r.as_ref().map_or(0, |r| r.0.len())
}
/// Liberar uma única vez, usando a mesma biblioteca que produziu o resultado.
#[no_mangle]
pub unsafe extern "C" fn livra_liberar(r: *mut Resposta) {
    if !r.is_null() {
        drop(Box::from_raw(r))
    }
}
/// Reserva memória na instância WASM para o pedido.
#[cfg(target_arch = "wasm32")]
#[no_mangle]
pub extern "C" fn livra_reservar(n: usize) -> *mut u8 {
    if n == 0 || n > MAX {
        return ptr::null_mut();
    }
    // n é positivo e limitado por MAX. A liberação usa o mesmo layout.
    unsafe { alloc::alloc::alloc_zeroed(Layout::array::<u8>(n).unwrap()) }
}
/// Devolve exatamente os n bytes reservados na instância.
#[cfg(target_arch = "wasm32")]
#[no_mangle]
pub unsafe extern "C" fn livra_devolver(p: *mut u8, n: usize) {
    if !p.is_null() {
        drop(Box::from_raw(ptr::slice_from_raw_parts_mut(p, n)))
    }
}
