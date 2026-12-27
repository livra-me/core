// Livra.me · JeanCarloEM.com · https://github.com/livra-me/core · MPL-2.0 · FT-025 N12–15

//! Usa o alocador C da plataforma. Cada chamada possui seus buffers.
use core::alloc::{GlobalAlloc, Layout};
struct Sistema;
extern "C" {
    fn malloc(n: usize) -> *mut u8;
    fn free(p: *mut u8);
    fn abort() -> !;
}
#[global_allocator]
static MEM: Sistema = Sistema;
// O prefixo guarda o endereço original inclusive para alinhamentos maiores que malloc.
unsafe impl GlobalAlloc for Sistema {
    unsafe fn alloc(&self, layout: Layout) -> *mut u8 {
        let a = layout.align().max(core::mem::align_of::<usize>());
        let Some(n) = layout
            .size()
            .checked_add(a - 1 + core::mem::size_of::<usize>())
        else {
            return core::ptr::null_mut();
        };
        let base = malloc(n);
        if base.is_null() {
            return base;
        }
        let start = base.add(core::mem::size_of::<usize>());
        let p = start.add(start.align_offset(a));
        p.cast::<*mut u8>().sub(1).write(base);
        p
    }
    unsafe fn dealloc(&self, p: *mut u8, _: Layout) {
        free(p.cast::<*mut u8>().sub(1).read())
    }
}
#[panic_handler]
fn falha(_: &core::panic::PanicInfo) -> ! {
    unsafe { abort() }
}

// As bibliotecas core e alloc pré-compiladas ainda referenciam a personalidade
// de exceções. Esta ABI aborta em panic e não permite desenrolar pela fronteira.
#[cfg(not(target_os = "windows"))]
#[no_mangle]
pub extern "C" fn rust_eh_personality() -> ! {
    unsafe { abort() }
}
#[cfg(not(target_os = "windows"))]
#[no_mangle]
pub extern "C" fn _Unwind_Resume() -> ! {
    unsafe { abort() }
}
#[cfg(target_arch = "arm")]
#[no_mangle]
pub extern "C" fn __aeabi_unwind_cpp_pr0() -> ! {
    unsafe { abort() }
}
#[cfg(target_arch = "arm")]
#[no_mangle]
pub extern "C" fn __aeabi_unwind_cpp_pr1() -> ! {
    unsafe { abort() }
}
