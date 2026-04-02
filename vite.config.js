import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    host: true,
    port: 5173
  },
  // base: './' enables relative asset paths for GitHub Pages deployment
  // Uncomment the line below when deploying to GitHub Pages:
  // base: './',
})
