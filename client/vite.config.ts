import { fileURLToPath, URL } from 'node:url'

import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import vueDevTools from 'vite-plugin-vue-devtools'

// https://vite.dev/config/
export default defineConfig({
  plugins: [vue(), vueDevTools()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  server: {
    // In development, Vite proxies all /api requests to the Express backend (:3000)
    // The browser only talks to :5173, so no CORS setup needed
    proxy: {
      '/api': 'http://localhost:3000',
    },
  },
})