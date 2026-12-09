import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import sitemap from '@astrojs/sitemap';
import { demoAliases } from '../_shared/vite-demo.mjs';
import { fileURLToPath } from 'node:url';
const root = fileURLToPath(new URL('.', import.meta.url));

// Cambiar "site" por el dominio definitivo antes de publicar (se usa en el sitemap y las URLs canónicas).
export default defineConfig({
  site: 'https://priscila-demo-mundogas.web.app', // copia demo del portfolio
  integrations: [react(), sitemap({ filter: (page) => !page.includes('/admin') })],
  build: { format: 'directory' },
  vite: { resolve: { alias: demoAliases(root) }, server: { fs: { allow: ['..'] } } },
  prefetch: { prefetchAll: false, defaultStrategy: 'hover' },
});
