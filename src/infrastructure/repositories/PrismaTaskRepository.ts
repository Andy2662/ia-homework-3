/**
 * Infrastructure Layer — Prisma implementation of ITaskRepository
 */

import type { PrismaClient } from '@prisma/client';
import type { ITaskRepository } from '../../domain/repositories/ITaskRepository';
import type { Task, CreateTaskInput, UpdateTaskInput, TaskStatus } from '../../domain/entities/Task';
import defaultPrisma from '../database/prisma-client';

export class PrismaTaskRepository implements ITaskRepository {
  constructor(private readonly prisma: PrismaClient = defaultPrisma) {}

  async findAll(status?: TaskStatus): Promise<Task[]> {
    const rows = await this.prisma.task.findMany({
      where: status ? { status } : undefined,
      orderBy: { createdAt: 'desc' },
    });
    return rows.map(this.toEntity);
  }

  async findById(id: string): Promise<Task | null> {
    const row = await this.prisma.task.findUnique({ where: { id } });
    return row ? this.toEntity(row) : null;
  }

  async create(input: CreateTaskInput): Promise<Task> {
    const row = await this.prisma.task.create({
      data: {
        title: input.title,
        description: input.description ?? null,
      },
    });
    return this.toEntity(row);
  }

  async update(id: string, input: UpdateTaskInput): Promise<Task | null> {
    try {
      const row = await this.prisma.task.update({
        where: { id },
        data: {
          ...(input.title !== undefined && { title: input.title }),
          ...(input.description !== undefined && { description: input.description }),
          ...(input.status !== undefined && { status: input.status }),
        },
      });
      return this.toEntity(row);
    } catch {
      return null;
    }
  }

  async delete(id: string): Promise<boolean> {
    try {
      await this.prisma.task.delete({ where: { id } });
      return true;
    } catch {
      return false;
    }
  }

  private toEntity(row: {
    id: string;
    title: string;
    description: string | null;
    status: string;
    createdAt: Date;
    updatedAt: Date;
  }): Task {
    return {
      id: row.id,
      title: row.title,
      description: row.description,
      status: row.status as TaskStatus,
      createdAt: row.createdAt,
      updatedAt: row.updatedAt,
    };
  }
}
