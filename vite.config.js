import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

const prefix = (process.env.BASE_PATH || '').replace(/^\/+|\/+$/g, '')
if (prefix && !/^[a-zA-Z0-9_-]+$/.test(prefix)) throw new Error('Expected a GitHub Pages repository name')
export default defineConfig({
  base: prefix ? `/${prefix}/` : '/',
  plugins: [react()],
  build: { assetsInlineLimit: 0 },
})
