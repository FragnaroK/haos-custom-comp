import { defineConfig } from 'vite';
import { resolve } from 'node:path';

export default defineConfig({
  build: {
    lib: {
      entry: resolve(__dirname, 'src/code.ts'),
      name: 'adaptive-loading',
      fileName: () => 'code.js',
      formats: ['es'],
    },
    minify: 'terser',
    sourcemap: false,
    outDir: 'dist',
  },
});
