import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const ampereTarget = (env.VITE_AMPERE_TARGET_URL || '').trim();

  return {
    plugins: [
      react(),
      tailwindcss()
    ],
    server: {
      port: 5173,
      host: true,
      // Only proxy during local dev when VITE_AMPERE_TARGET_URL is configured.
      proxy: ampereTarget
        ? {
            '/api/v1': {
              target: ampereTarget,
              changeOrigin: true,
              secure: true,
            }
          }
        : undefined
    }
  };
});
