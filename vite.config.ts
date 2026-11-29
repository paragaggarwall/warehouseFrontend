import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'

const LOCAL_API = 'http://127.0.0.1:8000'

export default defineConfig(({ command, mode }) => {
  // The empty prefix loads every name. Real environment variables beat .env files.
  const env = loadEnv(mode, process.cwd(), '')
  const configured = env.VITE_API_BASE_URL || env.REACT_APP_API_BASE_URL || env.API_BASE_URL

  // A production build without an API address would silently point at localhost.
  if (command === 'build' && !configured) {
    throw new Error('Set API_BASE_URL (or VITE_API_BASE_URL) before building.')
  }

  return {
    plugins: [react(), tailwindcss()],
    // The chart library takes the single bundle past Vite's default 500 kB notice.
    build: { chunkSizeWarningLimit: 900 },
    define: {
      __API_BASE_URL__: JSON.stringify((configured || LOCAL_API).replace(/\/+$/, '')),
    },
    server: {
      host: env.HOST || '127.0.0.1',
      port: Number(env.PORT) || 5173,
      // Fail instead of moving to another port that the API and tests do not expect.
      strictPort: true,
    },
  }
})
