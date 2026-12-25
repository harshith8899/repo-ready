import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    // The browser calls /api on this server, and Vite passes it to Express.
    proxy: { '/api': 'http://localhost:5000' },
  },
});
