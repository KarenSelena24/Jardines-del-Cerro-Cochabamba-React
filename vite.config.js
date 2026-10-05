import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { env } from 'node:process'

// https://vite.dev/config/
export default defineConfig({
  base: env.VITE_BASE_PATH || '/',
  plugins: [react()],
})
