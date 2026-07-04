import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.svg'],
      manifest: {
        name: 'KISU',
        short_name: 'KISU',
        description: '100% Offline AI Assistant',
        theme_color: '#000000',
        background_color: '#000000',
        display: 'standalone',
        icons: [
          {
            src: 'icon-192.png',
            sizes: '192x192',
            type: 'image/png',
          },
          {
            src: 'icon-512.png',
            sizes: '512x512',
            type: 'image/png',
          },
        ],
      },
      workbox: {
        // Model weights and the ONNX runtime WASM binary are large
        // (hundreds of KB to tens of MB) and are cached at runtime via
        // the browser Cache API by Transformers.js itself — they should
        // NOT go through Workbox's precache (which is for the small,
        // fixed app shell only).
        globIgnores: ['**/*.wasm', '**/*.onnx', '**/*.onnx_data'],
        maximumFileSizeToCacheInBytes: 5 * 1024 * 1024,
        runtimeCaching: [
          {
            urlPattern: /\.(wasm|onnx|onnx_data)$/,
            handler: 'CacheFirst',
            options: {
              cacheName: 'kisu-ai-runtime',
              expiration: {
                maxEntries: 30,
                maxAgeSeconds: 60 * 60 * 24 * 365, // 1 year — these files are versioned by URL
              },
              cacheableResponse: {
                statuses: [0, 200],
              },
            },
          },
        ],
      },
    }),
  ],
  server: {
    headers: {
      // 'credentialless' (not 'require-corp') lets us get cross-origin
      // isolation — needed for multi-threaded WASM, much faster — while
      // still allowing the browser to fetch model files from the
      // Hugging Face CDN without requiring CORP headers on their end.
      'Cross-Origin-Opener-Policy': 'same-origin',
      'Cross-Origin-Embedder-Policy': 'credentialless',
    },
  },
})
