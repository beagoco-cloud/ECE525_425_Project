import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  base: '/ECE525_425_Project/',
  plugins: [react()],
  // ...keep the rest as it is
})