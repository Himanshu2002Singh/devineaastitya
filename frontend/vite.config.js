import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

// In development the API runs on :4100 (backend/); /api and /uploads are forwarded to it so cookies stay same-origin.
const API = 'https://api.divineeasstitva.com';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: { port: 5173, proxy: { '/api': API, '/uploads': API } },
});
