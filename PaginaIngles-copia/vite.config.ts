import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'
import path from 'path'
// @ts-ignore helper compartido de las demos
import { demoAliases } from '../_shared/vite-demo.mjs'

// Política de contenido: solo se cargan archivos propios y se habla con estos servicios.
const CSP = [
  "default-src 'self'",
  "script-src 'self' 'wasm-unsafe-eval' blob: https://apis.google.com",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self'",
  "media-src 'self' blob: https://api.dictionaryapi.dev",
  "worker-src 'self' blob:",
  "connect-src 'self' data: blob: https://api.dictionaryapi.dev https://api.mymemory.translated.net https://huggingface.co https://*.huggingface.co https://*.hf.co https://raw.githubusercontent.com",
  "object-src 'none'",
  "base-uri 'none'",
  "form-action 'self'",
].join('; ')

export default defineConfig(({ command, mode }) => ({
  plugins: [
    react(),
    {
      name: 'csp',
      transformIndexHtml: (html: string) =>
        command === 'build' ? html.replace('<head>', `<head>\n    <meta http-equiv="Content-Security-Policy" content="${CSP}" />`) : html,
    },
    VitePWA({
      disable: true, // copia demo: sin service worker para que siempre se vea la última versión
      registerType: 'autoUpdate',
      includeAssets: ['favicon.svg'],
      manifest: {
        name: 'PMB English',
        short_name: 'PMB English',
        description: 'Practice Makes Better: aprendé inglés con tus libros o con tu propia ruta.',
        lang: 'es-AR',
        theme_color: '#1d3b36',
        background_color: '#f7f2e8',
        display: 'standalone',
        start_url: '/',
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
        ],
      },
      workbox: {
        maximumFileSizeToCacheInBytes: 3 * 1024 * 1024,
        globPatterns: ['**/*.{js,css,html,svg,woff2}'],
        globIgnores: ['assets/lib-*', 'tesseract/**'],
        navigateFallback: '/index.html',
      },
    }),
  ],
  resolve: { alias: [{ find: '@', replacement: path.resolve(__dirname, './src') }, ...demoAliases(__dirname)] },
  server: { port: 3000, fs: { allow: ['..'] } },
  build: { outDir: 'dist', sourcemap: false, chunkSizeWarningLimit: 1500 },
  test: { environment: 'node', include: ['src/**/*.test.ts'] },
}))
