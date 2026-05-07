import path from 'node:path';
import { fileURLToPath } from 'node:url';

import viteBase from './vite.config';

import type { ConfigEnv, UserConfig } from 'vite';
import { defineConfig, mergeConfig } from 'vitest/config';

const root = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig((configEnv: ConfigEnv) => {
  const vc = typeof viteBase === 'function' ? viteBase(configEnv) : viteBase;

  const extra: UserConfig = {
    root,
    test: {
      fileParallelism: false,
      globals: true,
      globalSetup: ['./test/global-setup.mjs'],
      setupFiles: ['./test/setup.ts'],
      include: ['test/**/*.spec.ts'],
      testTimeout: 120_000,
      hookTimeout: 120_000,
      browser: {
        enabled: true,
        headless: true,
        provider: 'playwright',
        instances: [{ browser: 'chromium' }]
      }
    }
  };

  return mergeConfig(vc, extra);
});
