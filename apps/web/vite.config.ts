/// <reference types="vitest/config" />
import { fileURLToPath, URL } from 'node:url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { imagetools } from 'vite-imagetools';
import type { Plugin } from 'vite';

/**
 * `vite preview` behaves like production (infra/Caddyfile): "/" gets the prerendered home page,
 * other page routes get the empty app.html shell.
 */
function previewLikeProduction(): Plugin {
  return {
    name: 'preview-like-production',
    configurePreviewServer(server) {
      server.middlewares.use((req, _res, next) => {
        const path = req.url?.split('?')[0] ?? '/';
        const isPage = req.headers.accept?.includes('text/html') && !path.includes('.');
        if (isPage && path !== '/' && !/^\/(api|uploads)\//.test(path)) req.url = '/app.html';
        next();
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), imagetools(), previewLikeProduction()],
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  server: {
    port: 5173,
    proxy: {
      '/api': 'http://localhost:3000',
      '/uploads': 'http://localhost:3000',
    },
  },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./src/test/setup.ts'],
    css: false,
  },
});
