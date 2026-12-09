import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
// @ts-ignore helper compartido de las demos
import { demoAliases } from '../_shared/vite-demo.mjs'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: { alias: demoAliases(__dirname) },
  server: { port: 5173, fs: { allow: ['..'] } },
  build: {
    chunkSizeWarningLimit: 700,
    rollupOptions: {
      output: {
        // Separa librerías pesadas para que la primera carga sea rápida
        manualChunks: {
          react: ['react', 'react-dom', 'react-router-dom'],
          charts: ['recharts'],
          motion: ['motion'],
        },
      },
    },
  },
})
