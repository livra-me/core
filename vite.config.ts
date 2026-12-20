// Livra.me | Código próprio proprietário | RCF.md | FT-005
import { defineConfig } from 'vite'
export default defineConfig({
  root: 'src/web',
  base: '/',
  publicDir: 'public',
  worker: { format: 'es' },
  build: { rollupOptions:{output:{banner:'/*! Livra.me · JeanCarloEM.com · github.com/livra-me/core · Proprietário · RCF.md FT-005 */'}}, outDir: '../../dist/web', emptyOutDir: true, assetsInlineLimit: 0 },
  server: { host: '127.0.0.1', fs: { allow: ['..', '../../config', '../../node_modules'] } }
})
