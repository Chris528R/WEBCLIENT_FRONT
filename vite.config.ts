import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  // Lee también las variables sin prefijo VITE_ (BACKEND_URL no llega al navegador).
  const env = loadEnv(mode, process.cwd(), '')

  return {
    plugins: [react()],
    server: {
      // En desarrollo, las peticiones a /api las reenvía Vite al backend.
      // Así el navegador nunca habla directo con Spring y no hay problemas de CORS.
      proxy: {
        '/api': {
          target: env.BACKEND_URL || 'http://localhost:8080',
          changeOrigin: true,
        },
      },
    },
  }
})
