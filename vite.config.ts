import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
// @ts-expect-error ESM 无类型声明，直接复用后端处理器
import { handleApi } from './server/api.mjs';

function apiMiddleware(req: any, res: any, next: () => void) {
  if (req.url && String(req.url).startsWith('/api/')) {
    Promise.resolve(handleApi(req, res)).catch((err: unknown) => {
      if (!res.headersSent) res.statusCode = 500;
      res.end('API error');
      console.error('[api]', err);
    });
  } else {
    next();
  }
}

function apiPlugin() {
  return {
    name: 'trae-xmas-api',
    configureServer(server: any) {
      server.middlewares.use(apiMiddleware);
    },
    configurePreviewServer(server: any) {
      server.middlewares.use(apiMiddleware);
    },
  };
}

export default defineConfig({
  plugins: [react(), apiPlugin()],
  server: { host: '127.0.0.1', port: 5173 },
  preview: { host: '127.0.0.1', port: 5178 },
  build: {
    target: 'es2022',
    chunkSizeWarningLimit: 900,
    rollupOptions: {
      output: {
        // 把变化少的第三方库拆成独立长缓存 chunk：three 体积最大但很少变，React 独立于业务代码
        manualChunks(id: string) {
          if (!id.includes('node_modules')) return undefined;
          if (id.includes('node_modules/three')) return 'three';
          if (
            id.includes('node_modules/react') ||
            id.includes('node_modules/scheduler')
          ) {
            return 'react';
          }
          return undefined;
        },
      },
    },
  },
});