import path from 'path';
import { defineConfig, type Connect, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

const BASE = '/Apartment-Duri/';

/**
 * Production writes one real HTML page per language (/el/, /sr/, /bg/, /ro/, /de/).
 * In local dev, rewrite those language paths to index.html so the SPA handles them seamlessly.
 */
const languageRoutes = (): Plugin => {
  const pattern = new RegExp(`^${BASE}(el|sr|bg|ro|de|sq)/?(\\?.*)?$`);
  const rewrite: Connect.NextHandleFunction = (req, _res, next) => {
    if (req.url && pattern.test(req.url)) req.url = `${BASE}index.html`;
    next();
  };
  return {
    name: 'language-routes',
    configureServer(server) {
      server.middlewares.use(rewrite);
    },
  };
};

export default defineConfig({
  base: BASE,
  server: {
    port: 3000,
    host: '0.0.0.0',
  },
  plugins: [react(), tailwindcss(), languageRoutes()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, '.'),
    },
  },
});
