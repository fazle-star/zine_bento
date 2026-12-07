import 'dotenv/config';
import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { createServer as createViteServer } from 'vite';
import { apiRouter } from './server/routes/api.ts';

const PORT = 3000;

async function startServer() {
  const app = express();

  app.use(express.json({ limit: '2mb' }));
  app.use(express.text({ type: 'text/plain', limit: '64kb' }));

  app.use('/api', apiRouter);

  app.use('/fonts', (req, res) => {
    const safeName = path.basename(req.path);
    const fontPath = path.resolve(process.cwd(), 'public', 'fonts', safeName);
    if (fs.existsSync(fontPath) && fs.statSync(fontPath).isFile()) {
      res.sendFile(fontPath);
      return;
    }
    res.status(404).end();
  });

  const isProduction = process.env.NODE_ENV === 'production';

  if (!isProduction) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  // Fallback check if dist exists in preview
  if (isProduction && !fs.existsSync(path.resolve(process.cwd(), 'dist'))) {
    console.warn('dist directory not found in production mode.');
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`ZineBento server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
