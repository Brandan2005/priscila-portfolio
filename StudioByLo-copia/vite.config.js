import { defineConfig } from 'vite';
import { demoAliases } from '../_shared/vite-demo.mjs';

// Copia demo: "firebase/*" apunta al Firebase simulado (ver ../_shared/mock-firebase)
export default defineConfig({
  resolve: { alias: demoAliases(__dirname) },
  server: { fs: { allow: ['..'] } },
});
