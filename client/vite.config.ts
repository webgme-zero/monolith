import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const r = (...s: readonly string[]): string => path.resolve(__dirname, ...s);

/**
 * Mirrors legacy RequireJS aliases from upstream `main.js`.
 * After `src/assets/bower_components` is synced from upstream webgme, those paths resolve.
 */
export default defineConfig(({ mode }) => ({
  resolve: {
    alias: [
      { find: /^common\//, replacement: `${r('src/engine/common')}/` },
      { find: /^blob\//, replacement: `${r('src/engine/common/blob')}/` },
      { find: /^client\//, replacement: `${r('src/engine/client')}/` },
      // RequireJS-era paths used `plugin/{Name}/{Name}/...` under `plugin/coreplugins/{Name}/...`
      { find: /^plugin\/([^/]+)\/\1\//, replacement: `${r('src/engine/plugin/coreplugins')}/$1/` },
      { find: /^plugin\//, replacement: `${r('src/engine/plugin')}/` },
      { find: /^executor\//, replacement: `${r('src/engine/common/executor')}/` },
      { find: /^assets\//, replacement: `${r('src/assets')}/` },
      { find: /^js\//, replacement: `${r('src/js')}/` },
      { find: /^layout\//, replacement: `${r('src/js/Layouts')}/` },
      { find: /^panel\//, replacement: `${r('src/js/Panels')}/` },
      { find: /^bower_components\//, replacement: `${r('src/assets/bower_components')}/` },
      { find: 'eve', replacement: r('src/lib/raphael/eve') },
      { find: /^raphaeljs$/, replacement: r('src/lib/raphael/raphael.amd.ts') },
      { find: 'AutoRouterActionApplier', replacement: r('src/lib/autorouter/action-applier.ts') },
      { find: /^lib\//, replacement: `${r('src/lib')}/` },
      { find: 'urlparse', replacement: r('src/lib/purl/purl.min.ts') },
      // Browser build (bundled stubs for fs/path); default `lib/ejs.js` pulls real Node builtins.
      { find: /^ejs$/, replacement: path.resolve(__dirname, '../node_modules/ejs/ejs.min.js') },
      { find: /^chance$/, replacement: path.resolve(__dirname, '../node_modules/chance/dist/chance.min.js') },
      { find: 'jquery-spectrum', replacement: path.resolve(__dirname, '../node_modules/spectrum-colorpicker/spectrum.js') },
      { find: /^blockies$/, replacement: r('src/lib/blockies/blockies.ts') },
    ]
  },
  define: {
    WebGMEGlobal: 'globalThis.WebGMEGlobal',
    DEBUG: JSON.stringify(mode === 'development')
  },
  optimizeDeps: {
    include: ['socket.io-client', 'agentkeepalive', 'q']
  },
  build: {
    sourcemap: true,
    rollupOptions: {
      input: r('index.html')
    },
    chunkSizeWarningLimit: 4096
  },
  server: {
    port: 5173,
    proxy: {
      '^/socket\\.io/.*': {
        target: 'http://127.0.0.1:8888',
        ws: true
      },
      '/api': 'http://127.0.0.1:8888',
      '/rest': 'http://127.0.0.1:8888',
      '/docs': 'http://127.0.0.1:8888',
      '/gmeConfig.json': 'http://127.0.0.1:8888',
      '/package.json': 'http://127.0.0.1:8888'
    }
  }
}));
