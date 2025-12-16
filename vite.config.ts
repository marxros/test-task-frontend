import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const apiTarget = (env.VITE_API_TARGET_URL ?? 'http://localhost:3000').replace(/\/$/, '')

  return {
    plugins: [react()],
    server: {
      proxy: {
        '/tasks': apiTarget,
        '/graphql': apiTarget,
      },
    },
  }
})
