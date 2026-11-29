import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

// GitHub Pages serves the site below /radiator-fan-generator/. All asset URLs
// (JS, CSS, worker, WASM) must therefore be relative to this base. Never use
// root-relative paths such as "/foo.wasm" in application code.
export default defineConfig({
  base: '/radiator-fan-generator/',
  plugins: [react()],
  worker: { format: 'es' },
  build: { target: 'es2022', sourcemap: true },
  test: {
    environment: 'node',
    include: ['tests/**/*.test.ts'],
    testTimeout: 60_000,
  },
});
