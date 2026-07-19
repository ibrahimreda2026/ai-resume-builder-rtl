import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import {defineConfig} from 'vite';

export default defineConfig(() => {
  return {
    plugins: [
      react(),
      tailwindcss(),
      {
        name: 'vercel-dev-api',
        configureServer(server) {
          server.middlewares.use(async (req, res, next) => {
            if (req.url && req.url.startsWith('/api/')) {
              const url = new URL(req.url, 'http://localhost');
              const pathname = url.pathname;
              
              let handlerPath = '';
              if (pathname === '/api/ai/summary') {
                handlerPath = './api/ai/summary.ts';
              } else if (pathname === '/api/ai/improve') {
                handlerPath = './api/ai/improve.ts';
              } else if (pathname === '/api/ai/translate') {
                handlerPath = './api/ai/translate.ts';
              }

              if (handlerPath) {
                try {
                  const body = await new Promise<any>((resolve) => {
                    let data = "";
                    req.on("data", (chunk) => { data += chunk; });
                    req.on("end", () => {
                      try {
                        resolve(data ? JSON.parse(data) : {});
                      } catch {
                        resolve({});
                      }
                    });
                  });

                  const module = await server.ssrLoadModule(handlerPath);
                  const handler = module.default;

                  const mockReq: any = req;
                  mockReq.body = body;
                  mockReq.query = Object.fromEntries(url.searchParams.entries());

                  const mockRes: any = res;
                  mockRes.status = (code: number) => {
                    res.statusCode = code;
                    return mockRes;
                  };
                  mockRes.json = (data: any) => {
                    res.setHeader('Content-Type', 'application/json');
                    res.end(JSON.stringify(data));
                    return mockRes;
                  };
                  mockRes.send = (data: any) => {
                    res.end(data);
                    return mockRes;
                  };

                  await handler(mockReq, mockRes);
                  return;
                } catch (err: any) {
                  console.error('Error in local API simulation:', err);
                  res.statusCode = 500;
                  res.setHeader('Content-Type', 'application/json');
                  res.end(JSON.stringify({ error: err.message || 'Internal Server Error' }));
                  return;
                }
              }
            }
            next();
          });
        }
      }
    ],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      port: 3000,
      host: '0.0.0.0',
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
