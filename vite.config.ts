import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  // Do NOT set global Cache-Control: no-store — Chromium needs normal caching for 206 MP3 range streaming!
});
