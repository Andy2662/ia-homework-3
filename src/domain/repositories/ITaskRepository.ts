/**
 * Domain Repository Interface
 * Defines the contract — infrastructure must implement this.
 */

import type { Task, CreateTaskInput, UpdateTaskInput, TaskStatus } from '../entities/Task';

export interface ITaskRepository {
  findAll(status?: TaskStatus): Promise<Task[]>;
  findById(id: string): Promise<Task | null>;
  create(input: CreateTaskInput): Promise<Task>;
  update(id: string, input: UpdateTaskInput): Promise<Task | null>;
  delete(id: string): Promise<boolean>;
}
