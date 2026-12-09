import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { demoAliases } from '../_shared/vite-demo.mjs';

export default defineConfig({
  plugins: [react()],
  resolve: { alias: demoAliases(__dirname) },
  server: { port: 3000, fs: { allow: ['..'] } },
});
