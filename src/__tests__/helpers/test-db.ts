/**
 * Test database helper.
 * Creates a temporary SQLite file per test suite, applies the schema,
 * and returns a PrismaClient wired to it.  Call teardown() when done.
 */

import fs from 'fs';
import os from 'os';
import path from 'path';
import Database from 'better-sqlite3';
import { PrismaClient } from '@prisma/client';
import { PrismaBetterSqlite3 } from '@prisma/adapter-better-sqlite3';

const SCHEMA_SQL = `
  CREATE TABLE IF NOT EXISTS "Task" (
    "id"          TEXT     NOT NULL PRIMARY KEY,
    "title"       TEXT     NOT NULL,
    "description" TEXT,
    "status"      TEXT     NOT NULL DEFAULT 'pending',
    "createdAt"   DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt"   DATETIME NOT NULL
  );
`;

export interface TestDb {
  prisma: PrismaClient;
  teardown: () => Promise<void>;
}

export async function createTestDb(): Promise<TestDb> {
  const dbPath = path.join(os.tmpdir(), `taskmaster_test_${Date.now()}.db`);

  // Seed schema into the file before connecting via Prisma
  const sqlite = new Database(dbPath);
  sqlite.exec(SCHEMA_SQL);
  sqlite.close();

  const adapter = new PrismaBetterSqlite3({ url: dbPath });
  const prisma = new PrismaClient({ adapter });

  return {
    prisma,
    teardown: async () => {
      await prisma.$disconnect();
      if (fs.existsSync(dbPath)) fs.unlinkSync(dbPath);
    },
  };
}
