import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { demoAliases } from '../_shared/vite-demo.mjs'

// Copia demo: "firebase/*" apunta al Firebase simulado (ver ../_shared/mock-firebase)
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: [{ find: '@', replacement: '/src' }, ...demoAliases(__dirname)],
  },
  server: { fs: { allow: ['..'] } },
})
