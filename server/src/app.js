import express from 'express';
import { errorHandler, notFound } from './middleware/errorHandler.js';
import { scanRoutes } from './routes/scanRoutes.js';

export function createApp() {
  const app = express();

  app.use(express.json({ limit: '10kb' }));
  app.get('/api/health', (req, res) => res.json({ status: 'ok' }));
  app.use('/api/scans', scanRoutes);

  app.use(notFound);
  app.use(errorHandler);
  return app;
}
