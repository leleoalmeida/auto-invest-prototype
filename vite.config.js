import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
// The production build is served from GitHub Pages at /auto-invest-prototype/ (see .github/workflows/deploy.yml).
export default defineConfig(({ command }) => ({
  plugins: [react()],
  base: command === 'build' ? '/auto-invest-prototype/' : '/',
}))
