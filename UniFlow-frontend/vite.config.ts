import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    proxy: {
      '^/assistant/search$': {
        target: 'http://100.72.111.38:8103',
        changeOrigin: true,
        rewrite: () => '/api/v1/assistant/search',
        headers: { Authorization: 'Bearer demo-a' },
        proxyTimeout: 30000,
        configure: (proxy) => {
          proxy.on('proxyReq', (request) => request.removeHeader('cookie'));
        },
      },
      '/api/bot/v1': 'http://localhost:3002',
      '/api': 'http://localhost:3001',
    },
  },
});
