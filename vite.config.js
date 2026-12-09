import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

const releasesProxy = {
  '/releases': {
    target: 'https://downloads.oblikovati.org',
    changeOrigin: true,
  },
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: { proxy: releasesProxy },
  preview: { proxy: releasesProxy },
})
