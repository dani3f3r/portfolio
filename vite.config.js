import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// GitHub Pages sirve la carpeta docs/ de main en /portfolio/
export default defineConfig({
  base: '/portfolio/',
  build: { outDir: 'docs', emptyOutDir: true },
  plugins: [react()],
})
