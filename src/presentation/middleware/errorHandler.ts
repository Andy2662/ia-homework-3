import type { Request, Response, NextFunction } from 'express';
import { ZodError } from 'zod';
import { TaskNotFoundError } from '../../application/use-cases/TaskUseCases';

export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  if (err instanceof ZodError) {
    res.status(400).json({
      success: false,
      error: 'Validation failed',
      details: err.issues.map(e => ({ field: e.path.map(String).join('.'), message: e.message })),
    });
    return;
  }

  if (err instanceof TaskNotFoundError) {
    res.status(404).json({ success: false, error: err.message });
    return;
  }

  console.error('[Unhandled Error]', err);
  res.status(500).json({ success: false, error: 'Internal server error' });
}
