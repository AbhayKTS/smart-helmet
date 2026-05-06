import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/esp32-data': {
        target: 'http://172.16.92.126',
        changeOrigin: true,
        rewrite: () => '/data'
      }
    }
  },
  css: {
    postcss: {
      plugins: [] // Force empty plugins to ignore external configs
    }
  }
})
