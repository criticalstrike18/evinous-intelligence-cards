import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const ampereTarget = env.VITE_AMPERE_TARGET_URL || 'https://preview-api.example.com';

  return {
    plugins: [
      react(),
      tailwindcss()
    ],
    server: {
      port: 5173,
      host: true,
      proxy: {
        '/api/v1': {
          target: ampereTarget,
          changeOrigin: true,
          secure: true,
        }
      }
    }
  };
});
