import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import path from 'node:path';

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      '@': path.resolve(import.meta.dirname, './src'),
      '@components': path.resolve(import.meta.dirname, './src/components'),
      '@hooks': path.resolve(import.meta.dirname, './src/hooks'),
      '@services': path.resolve(import.meta.dirname, './src/services'),
      '@engines': path.resolve(import.meta.dirname, './src/engines'),
      '@state': path.resolve(import.meta.dirname, './src/state'),
      '@utils': path.resolve(import.meta.dirname, './src/utils'),
      '@types': path.resolve(import.meta.dirname, './src/types'),
      '@config': path.resolve(import.meta.dirname, './src/config'),
    },
  },
  server: {
    port: 5173,
    host: true,
  },
  optimizeDeps: {
    // MediaPipe ships large WASM bundles; pre-bundle for faster dev startup.
    include: ['@mediapipe/tasks-vision'],
  },
});
