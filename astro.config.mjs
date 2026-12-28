// @ts-check
import { defineConfig } from 'astro/config';

export default defineConfig({
  devToolbar: { enabled: false },
  vite: {
    server: {
      proxy: {
        '/api/contact': 'http://127.0.0.1:8787',
      },
    },
  },
});
