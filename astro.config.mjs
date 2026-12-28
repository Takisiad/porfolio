// @ts-check
import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://t-engineer-portfolio.pages.dev',
  devToolbar: { enabled: false },
  vite: {
    server: {
      proxy: {
        '/api/contact': 'http://127.0.0.1:8787',
      },
    },
  },
});
