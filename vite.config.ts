import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig(({ mode }) => {
  const { VITE_SITE_URL } = loadEnv(mode, process.cwd())
  const sitePath = VITE_SITE_URL ? new URL(VITE_SITE_URL).pathname.replace(/\/+$/, '') : ''
  return {
    base: `${sitePath}/`,
    build: { assetsDir: 'bundles' },
    plugins: [react(), tailwindcss()],
  }
})
