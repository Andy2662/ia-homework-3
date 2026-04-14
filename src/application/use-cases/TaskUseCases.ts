/**
 * Application Layer — Use Cases
 * Orchestrates business logic using the domain repository interface.
 * No framework imports — fully testable in isolation.
 */

import type { ITaskRepository } from '../../domain/repositories/ITaskRepository';
import type { Task, CreateTaskInput, UpdateTaskInput, TaskStatus } from '../../domain/entities/Task';

export class TaskNotFoundError extends Error {
  constructor(id: string) {
    super(`Task with id "${id}" was not found.`);
    this.name = 'TaskNotFoundError';
  }
}

export class TaskUseCases {
  constructor(private readonly repository: ITaskRepository) {}

  async getAllTasks(status?: TaskStatus): Promise<Task[]> {
    return this.repository.findAll(status);
  }

  async getTaskById(id: string): Promise<Task> {
    const task = await this.repository.findById(id);
    if (!task) throw new TaskNotFoundError(id);
    return task;
  }

  async createTask(input: CreateTaskInput): Promise<Task> {
    return this.repository.create(input);
  }

  async updateTask(id: string, input: UpdateTaskInput): Promise<Task> {
    const task = await this.repository.update(id, input);
    if (!task) throw new TaskNotFoundError(id);
    return task;
  }

  async deleteTask(id: string): Promise<void> {
    const deleted = await this.repository.delete(id);
    if (!deleted) throw new TaskNotFoundError(id);
  }
}
