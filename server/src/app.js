import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import express from 'express';
import { errorHandler, notFound } from './middleware/errorHandler.js';
import { scanRoutes } from './routes/scanRoutes.js';

const clientFolder = fileURLToPath(new URL('../../client/dist', import.meta.url));

export function createApp() {
  const app = express();

  app.use(express.json({ limit: '10kb' }));
  app.get('/api/health', (req, res) => res.json({ status: 'ok' }));
  app.use('/api/scans', scanRoutes);

  app.use('/api', notFound);

  // Online, Express also serves the built React app. During development the
  // build may not exist, because Vite serves the pages instead.
  if (existsSync(clientFolder)) {
    app.use(express.static(clientFolder));
    // React Router handles page addresses such as /history.
    app.get('/{*path}', (req, res) => {
      res.sendFile('index.html', { root: clientFolder });
    });
  }

  app.use(notFound);
  app.use(errorHandler);
  return app;
}
