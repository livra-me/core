// Livra.me | Código próprio proprietário | RCF.md | FT-005
import { defineConfig } from 'vitest/config'
export default defineConfig({test: {include: ['tests/**/*.test.ts', 'benchmarks/motores.ts']}})
