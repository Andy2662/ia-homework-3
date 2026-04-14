import { Router } from 'express';
import { z } from 'zod';
import type { Request, Response, NextFunction } from 'express';
import type { PrismaClient } from '@prisma/client';
import { TaskUseCases } from '../../application/use-cases/TaskUseCases';
import { PrismaTaskRepository } from '../../infrastructure/repositories/PrismaTaskRepository';
import prismaDefault from '../../infrastructure/database/prisma-client';

export function createTaskRouter(prisma: PrismaClient = prismaDefault): Router {
const router = Router();
const useCases = new TaskUseCases(new PrismaTaskRepository(prisma));

// --- Zod Schemas ---

const StatusSchema = z.enum(['pending', 'completed']);

const CreateTaskSchema = z.object({
  title: z.string().min(1, 'Title is required').max(200),
  description: z.string().max(1000).optional(),
});

const UpdateTaskSchema = z.object({
  title: z.string().min(1).max(200).optional(),
  description: z.string().max(1000).optional(),
  status: StatusSchema.optional(),
}).refine(data => Object.keys(data).length > 0, { message: 'At least one field required' });

// --- Routes ---

/**
 * GET /tasks
 * List all tasks, optionally filtered by ?status=pending|completed
 */
router.get('/', async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const rawStatus = Array.isArray(req.query.status) ? req.query.status[0] : req.query.status;
    const status = rawStatus ? StatusSchema.parse(rawStatus) : undefined;
    const tasks = await useCases.getAllTasks(status);
    res.json({ success: true, data: tasks, count: tasks.length });
  } catch (err) {
    next(err);
  }
});

/**
 * GET /tasks/:id
 * Get a single task by ID
 */
router.get('/:id', async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
    const task = await useCases.getTaskById(id);
    res.json({ success: true, data: task });
  } catch (err) {
    next(err);
  }
});

/**
 * POST /tasks
 * Create a new task
 */
router.post('/', async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const input = CreateTaskSchema.parse(req.body);
    const task = await useCases.createTask(input);
    res.status(201).json({ success: true, data: task });
  } catch (err) {
    next(err);
  }
});

/**
 * PUT /tasks/:id
 * Update an existing task
 */
router.put('/:id', async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
    const input = UpdateTaskSchema.parse(req.body);
    const task = await useCases.updateTask(id, input);
    res.json({ success: true, data: task });
  } catch (err) {
    next(err);
  }
});

/**
 * DELETE /tasks/:id
 * Delete a task
 */
router.delete('/:id', async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
    await useCases.deleteTask(id);
    res.json({ success: true, data: null, message: 'Task deleted successfully' });
  } catch (err) {
    next(err);
  }
});

  return router;
}

export default createTaskRouter();
