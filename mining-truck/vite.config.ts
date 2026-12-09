import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  base: '/ECE525_425_Project/',
  plugins: [react()],
  server: { proxy: { '/api': 'http://localhost:3001' } },
})