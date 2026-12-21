import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  base: '/',
  // Source CVs live in public/. Only reviewed assets in static/ can be published.
  publicDir: 'static',
})
