import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
// @ts-ignore helper compartido de las demos
import { demoAliases } from '../_shared/vite-demo.mjs'

// Copia demo: "firebase/*" apunta al Firebase simulado (ver ../_shared/mock-firebase)
export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: { alias: demoAliases(__dirname) },
  server: { fs: { allow: ['..'] } },
})
