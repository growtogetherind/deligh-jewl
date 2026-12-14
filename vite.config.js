import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from "path"
import { fileURLToPath, pathToFileURL } from 'url'
import fs from 'fs'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

// Local Serverless Function and Assets Dev Proxy Plugin
const vercelDevPlugin = () => ({
  name: 'vercel-dev-plugin',
  configureServer(server) {
    server.middlewares.use(async (req, res, next) => {
      // Handle /api/* requests
      if (req.url && req.url.startsWith('/api/')) {
        const urlObj = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
        const pathname = urlObj.pathname;
        const apiFilePath = path.resolve(__dirname, `.${pathname}.js`);

        if (!fs.existsSync(apiFilePath)) {
          res.statusCode = 404;
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify({ error: `API endpoint ${pathname} not found` }));
          return;
        }

        try {
          let body = '';
          if (req.method !== 'GET' && req.method !== 'HEAD') {
            body = await new Promise((resolve, reject) => {
              let data = '';
              req.on('data', chunk => { data += chunk; });
              req.on('end', () => resolve(data));
              req.on('error', err => reject(err));
            });
          }

          let parsedBody = {};
          if (body && req.headers['content-type']?.includes('application/json')) {
            try {
              parsedBody = JSON.parse(body);
            } catch {
              // Ignore invalid body JSON
            }
          }

          const reqWrapper = Object.create(req);
          reqWrapper.query = Object.fromEntries(urlObj.searchParams);
          reqWrapper.body = parsedBody;

          const resWrapper = Object.create(res);
          resWrapper.status = function(statusCode) {
            res.statusCode = statusCode;
            return this;
          };
          resWrapper.setHeader = function(name, val) {
            res.setHeader(name, val);
            return this;
          };
          resWrapper.json = function(data) {
            if (!res.headersSent) {
              res.setHeader('Content-Type', 'application/json');
            }
            res.end(JSON.stringify(data));
            return this;
          };
          resWrapper.send = function(data) {
            res.end(data);
            return this;
          };

          const fileUrl = pathToFileURL(apiFilePath).href;
          const handlerModule = await import(`${fileUrl}?t=${Date.now()}`);
          const handler = handlerModule.default;

          if (typeof handler === 'function') {
            await handler(reqWrapper, resWrapper);
          } else {
            res.statusCode = 500;
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ error: `Default export of ${pathname}.js is not a function` }));
          }
        } catch (err) {
          console.error(`Error executing local API ${pathname}:`, err);
          res.statusCode = 500;
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify({ error: err.message || 'Internal server error.' }));
        }
        return;
      }

      next();
    });
  }
});

export default defineConfig({
  plugins: [react(), vercelDevPlugin()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  optimizeDeps: {
    include: [
      'react', 'react-dom', 'react-router-dom',
      'framer-motion',
      'firebase/app', 'firebase/auth', 'firebase/firestore',
      'lucide-react',
      'react-hot-toast',
    ],
  },
  server: {
    port: 3000,
    hmr: { overlay: true },
  },
  build: {
    minify: 'esbuild',
    target: 'esnext',
    cssCodeSplit: true,
    sourcemap: false,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('firebase/auth')) return 'firebase-auth';
          if (id.includes('firebase/firestore')) return 'firebase-firestore';
          if (id.includes('firebase/app')) return 'firebase-core';
          if (id.includes('framer-motion')) return 'framer-motion';
          if (id.includes('react-dom') || id.includes('react-router-dom') || id.includes('/react/')) return 'react-vendor';
          if (id.includes('lucide-react')) return 'lucide';
          if (id.includes('react-hot-toast')) return 'ui-vendor';
        }
      }
    },
    chunkSizeWarningLimit: 700
  }
})
