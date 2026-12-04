import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Base './' => works both on GitHub Pages (/tuntuns3d/) and localhost.
export default defineConfig({
  plugins: [react()],
  base: './',
  build: {
    outDir: 'dist',
    assetsDir: 'assets',
    chunkSizeWarningLimit: 1600,
  },
});
