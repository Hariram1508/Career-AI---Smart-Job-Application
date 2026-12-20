import cors from 'cors';
import express from 'express';
import { createAiRouter } from './routes/ai.js';
import { createApplicationsRouter } from './routes/applications.js';
import { createAuthRouter } from './routes/auth.js';
import { getAiEngineStatus } from './services/aiService.js';

export function createApp({ storage }) {
  const app = express();

  const rawCors = (process.env.CORS_ORIGIN || '').trim();
  const corsOrigin = rawCors
    ? rawCors.split(',').map((origin) => origin.trim()).filter(Boolean)
    : true;
  app.use(cors({ origin: corsOrigin }));
  app.use(express.json({ limit: '2mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({
      ok: true,
      service: 'career-ai-backend',
      storageMode: storage.getMode(),
      ai: getAiEngineStatus(),
    });
  });

  app.use('/api/auth', createAuthRouter(storage));
  app.use('/api/applications', createApplicationsRouter(storage));
  app.use('/api/ai', createAiRouter(storage));

  app.use((err, _req, res, _next) => {
    const status = err.status || 500;
    res.status(status).json({
      error: err.message || 'Internal server error',
    });
  });

  return app;
}
