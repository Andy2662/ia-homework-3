/**
 * Unit tests for TaskUseCases
 * The repository is mocked — no DB required.
 */

import { TaskUseCases, TaskNotFoundError } from '../application/use-cases/TaskUseCases';
import type { ITaskRepository } from '../domain/repositories/ITaskRepository';
import type { Task } from '../domain/entities/Task';

const mockTask: Task = {
  id: 'test-id-1',
  title: 'Write unit tests',
  description: 'Cover all use cases',
  status: 'pending',
  createdAt: new Date('2025-01-01'),
  updatedAt: new Date('2025-01-01'),
};

function makeMockRepo(overrides: Partial<ITaskRepository> = {}): ITaskRepository {
  return {
    findAll: jest.fn().mockResolvedValue([mockTask]),
    findById: jest.fn().mockResolvedValue(mockTask),
    create: jest.fn().mockResolvedValue(mockTask),
    update: jest.fn().mockResolvedValue(mockTask),
    delete: jest.fn().mockResolvedValue(true),
    ...overrides,
  };
}

describe('TaskUseCases', () => {
  describe('getAllTasks', () => {
    it('returns all tasks', async () => {
      const repo = makeMockRepo();
      const useCases = new TaskUseCases(repo);
      const tasks = await useCases.getAllTasks();
      expect(tasks).toHaveLength(1);
      expect(tasks[0].title).toBe('Write unit tests');
    });

    it('filters tasks by status', async () => {
      const repo = makeMockRepo();
      const useCases = new TaskUseCases(repo);
      await useCases.getAllTasks('pending');
      expect(repo.findAll).toHaveBeenCalledWith('pending');
    });
  });

  describe('getTaskById', () => {
    it('returns task when found', async () => {
      const repo = makeMockRepo();
      const useCases = new TaskUseCases(repo);
      const task = await useCases.getTaskById('test-id-1');
      expect(task.id).toBe('test-id-1');
    });

    it('throws TaskNotFoundError when task does not exist', async () => {
      const repo = makeMockRepo({ findById: jest.fn().mockResolvedValue(null) });
      const useCases = new TaskUseCases(repo);
      await expect(useCases.getTaskById('missing-id')).rejects.toThrow(TaskNotFoundError);
    });
  });

  describe('createTask', () => {
    it('creates and returns a new task', async () => {
      const repo = makeMockRepo();
      const useCases = new TaskUseCases(repo);
      const task = await useCases.createTask({ title: 'New task' });
      expect(repo.create).toHaveBeenCalledWith({ title: 'New task' });
      expect(task.id).toBe('test-id-1');
    });
  });

  describe('updateTask', () => {
    it('updates and returns the task', async () => {
      const repo = makeMockRepo();
      const useCases = new TaskUseCases(repo);
      const task = await useCases.updateTask('test-id-1', { status: 'completed' });
      expect(task.id).toBe('test-id-1');
    });

    it('throws TaskNotFoundError when task does not exist', async () => {
      const repo = makeMockRepo({ update: jest.fn().mockResolvedValue(null) });
      const useCases = new TaskUseCases(repo);
      await expect(useCases.updateTask('missing-id', { status: 'completed' })).rejects.toThrow(TaskNotFoundError);
    });
  });

  describe('deleteTask', () => {
    it('deletes the task successfully', async () => {
      const repo = makeMockRepo();
      const useCases = new TaskUseCases(repo);
      await expect(useCases.deleteTask('test-id-1')).resolves.toBeUndefined();
    });

    it('throws TaskNotFoundError when task does not exist', async () => {
      const repo = makeMockRepo({ delete: jest.fn().mockResolvedValue(false) });
      const useCases = new TaskUseCases(repo);
      await expect(useCases.deleteTask('missing-id')).rejects.toThrow(TaskNotFoundError);
    });
  });
});
