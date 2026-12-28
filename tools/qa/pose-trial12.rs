// Standalone PERF-04 experiment. No imports or consumer installation.
#![no_std]
#[panic_handler]
fn panic(_: &core::panic::PanicInfo) -> ! { core::arch::wasm32::unreachable() }

const CAP: usize = 30000;
static mut BUFFERS: [[f32; CAP]; 3] = [[0.; CAP]; 3];

#[no_mangle]
pub extern "C" fn start() -> *mut f32 {
    core::ptr::addr_of_mut!(BUFFERS).cast()
}

#[no_mangle]
pub extern "C" fn blend(count: usize, amount: f64) -> bool {
    if count > CAP || !(0.0..=1.0).contains(&amount) { return false; }
    // Three disjoint segments in private linear memory. No callbacks during use.
    unsafe {
        let a = start();
        let b = a.add(CAP);
        let out = b.add(CAP);
        let mut i = 0;
        #[cfg(target_feature = "simd128")]
        {
            use core::arch::wasm32::*;
            let left = f64x2_splat(1.0 - amount);
            let right = f64x2_splat(amount);
            while i + 2 <= count {
                let x = f64x2_promote_low_f32x4(v128_load64_zero(a.add(i).cast()));
                let y = f64x2_promote_low_f32x4(v128_load64_zero(b.add(i).cast()));
                let v = f64x2_add(f64x2_mul(x,left),f64x2_mul(y,right));
                v128_store64_lane::<0>(f32x4_demote_f64x2_zero(v),out.add(i).cast());
                i += 2;
            }
        }
        while i < count {
            *out.add(i) = (*a.add(i) as f64 * (1.0 - amount) + *b.add(i) as f64 * amount) as f32;
            i += 1;
        }
    }
    true
}
