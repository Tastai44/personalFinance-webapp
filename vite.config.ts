import { ServerResponse } from 'node:http';
import { fileURLToPath, URL } from 'node:url';

import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { loadEnv, type ProxyOptions } from 'vite';
import { defineConfig } from 'vitest/config';

// In development the browser talks only to the Vite dev server, which forwards /api to the API.
// Browser and API then look like one site, so the refresh token cookie (SameSite=Strict, Path=/api/auth)
// works exactly as it will in production. API_PROXY_TARGET has no VITE_ prefix on purpose: it is read
// here, in Node, and never bundled into client code.
const DEFAULT_PROXY_TARGET = 'https://localhost:7180';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const proxyTarget = env.API_PROXY_TARGET || DEFAULT_PROXY_TARGET;
  const proxyOptions: ProxyOptions = {
    target: proxyTarget,
    changeOrigin: true,
    // The API's development certificate is self-signed.
    secure: false,
    // When the API is down, answer 502 problem+json instead of Vite's empty 500,
    // so the app can say "cannot reach the server" rather than show a generic error.
    configure: (proxy) => {
      proxy.on('error', (_error, _request, response) => {
        if (!(response instanceof ServerResponse) || response.headersSent) return;
        response.writeHead(502, { 'Content-Type': 'application/problem+json' });
        response.end(
          JSON.stringify({
            title: 'Bad Gateway',
            status: 502,
            detail: `The API at ${proxyTarget} is not reachable. Is it running?`,
          }),
        );
      });
    },
  };
  const proxy = { '/api': proxyOptions, '/health': proxyOptions };

  return {
    plugins: [react(), tailwindcss()],
    resolve: {
      alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
    },
    server: { port: 5173, strictPort: true, proxy },
    preview: { port: 4173, strictPort: true, proxy },
    build: { sourcemap: true },
    test: {
      environment: 'jsdom',
      setupFiles: ['./src/test/setup.ts'],
      include: ['src/**/*.test.{ts,tsx}'],
      css: false,
      restoreMocks: true,
    },
  };
});
