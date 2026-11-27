import { defineConfig } from 'vite';
import { fileURLToPath } from 'node:url';

const page = (path) => fileURLToPath(new URL(path, import.meta.url));

export default defineConfig({
  base: './',
  build: {
    rollupOptions: {
      // Todas as páginas HTML precisam estar aqui para entrarem no "npm run build"
      input: {
        main: page('./index.html'),
        login: page('./src/pages/login.html'),
        register: page('./src/pages/register.html'),
      },
    },
  },
});
