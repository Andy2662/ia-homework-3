import path from 'path';
import express from 'express';
import type { PrismaClient } from '@prisma/client';
import { createTaskRouter } from './presentation/routes/task.routes';
import { errorHandler } from './presentation/middleware/errorHandler';

export function createApp(prisma?: PrismaClient): express.Application {
  const app = express();

  app.use(express.json());

  // Serve dashboard
  app.use(express.static(path.join(__dirname, '../public')));

  // Health check
  app.get('/health', (_req, res) => {
    res.json({ success: true, data: { status: 'ok', timestamp: new Date().toISOString() } });
  });

  // Routes
  app.use('/tasks', createTaskRouter(prisma));

  // Global error handler (must be last)
  app.use(errorHandler);

  return app;
}

export default createApp();
