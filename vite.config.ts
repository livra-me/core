// Livra.me | Código próprio proprietário | RCF.md | FT-005
import { defineConfig } from 'vite'
import {acessoWeb} from './src/integracoes/politica'
import {validarCatalogo,produtos} from './src/integracoes/rentabilidade'
validarCatalogo(produtos)
export default defineConfig({
  define:{'import.meta.env.LIVRA_CONTA':JSON.stringify(acessoWeb.conta)},
  root: 'src/web',
  base: '/',
  publicDir: 'public',
  worker: { format: 'es' },
  build: { rollupOptions:{output:{banner:'/*! Livra.me · JeanCarloEM.com · github.com/livra-me/core · Proprietário · RCF.md FT-005 */'}}, outDir: '../../dist/web', emptyOutDir: true, assetsInlineLimit: 0 },
  server: { host: '127.0.0.1', fs: { allow: ['..', '../../config', '../../node_modules'] } }
})
