// Livra.me · JeanCarloEM.com · https://github.com/livra-me/core · Proprietário · RCF.md FT-005
import { spawnSync } from 'node:child_process'
import { mkdirSync, existsSync } from 'node:fs'

// Compilação isolada, sem dependências Cargo ou toolchain nativo de ligação.
const portable = '.ia.rules/cache/rust/rustc-1.90.0-x86_64-pc-windows-msvc/rustc/bin/rustc.exe'
const rustc = process.env.RUSTC || (existsSync(portable) ? portable : 'rustc')
mkdirSync('dist/core', { recursive:true })
const run = spawnSync(rustc, ['--edition=2021', '--crate-type=cdylib',
  '--target=wasm32-unknown-unknown', '-Copt-level=3', '-Cpanic=abort',
  '-Cstrip=symbols', 'src/core/rust/src/lib.rs', '-o', 'dist/core/motor.wasm'], {stdio:'inherit'})
if (run.error) throw run.error
process.exitCode = run.status ?? 1
