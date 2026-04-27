import { fileURLToPath, URL } from 'node:url';

import vue from '@vitejs/plugin-vue';
import { defineConfig } from 'vite';

const projectRoot = fileURLToPath(new URL('.', import.meta.url));
const packageRoot = fileURLToPath(new URL('../../', import.meta.url));

export default defineConfig({
  plugins: [vue()],
  resolve: {
    alias: {
      'jishuya-modal/vue3': fileURLToPath(new URL('../../src/vue3/index.ts', import.meta.url)),
    },
  },
  server: {
    fs: {
      allow: [projectRoot, packageRoot],
    },
  },
});
