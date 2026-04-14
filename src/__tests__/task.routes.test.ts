/**
 * Integration tests — HTTP endpoints via supertest.
 * Uses a real SQLite DB (temp file) and real Prisma client.
 * No mocking — validates the full request/response/DB cycle.
 */

import request from 'supertest';
import { createApp } from '../app';
import { createTestDb, type TestDb } from './helpers/test-db';

let testDb: TestDb;
let app: ReturnType<typeof createApp>;

beforeAll(async () => {
  testDb = await createTestDb();
  app = createApp(testDb.prisma);
});

afterAll(async () => {
  await testDb.teardown();
});

// Clear tasks between tests for isolation
beforeEach(async () => {
  await testDb.prisma.task.deleteMany();
});

// ---------------------------------------------------------------------------
// GET /health
// ---------------------------------------------------------------------------
describe('GET /health', () => {
  it('returns 200 with status ok', async () => {
    const res = await request(app).get('/health');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.status).toBe('ok');
  });
});

// ---------------------------------------------------------------------------
// POST /tasks
// ---------------------------------------------------------------------------
describe('POST /tasks', () => {
  it('creates a task and returns 201', async () => {
    const res = await request(app)
      .post('/tasks')
      .send({ title: 'Write integration tests', description: 'Using supertest' });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.title).toBe('Write integration tests');
    expect(res.body.data.status).toBe('pending');
    expect(res.body.data.id).toBeDefined();
  });

  it('creates a task without description', async () => {
    const res = await request(app).post('/tasks').send({ title: 'Minimal task' });
    expect(res.status).toBe(201);
    expect(res.body.data.description).toBeNull();
  });

  it('returns 400 when title is missing', async () => {
    const res = await request(app).post('/tasks').send({ description: 'No title' });
    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.error).toBe('Validation failed');
  });

  it('returns 400 when title is empty string', async () => {
    const res = await request(app).post('/tasks').send({ title: '' });
    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
  });
});

// ---------------------------------------------------------------------------
// GET /tasks
// ---------------------------------------------------------------------------
describe('GET /tasks', () => {
  it('returns empty array when no tasks exist', async () => {
    const res = await request(app).get('/tasks');
    expect(res.status).toBe(200);
    expect(res.body.data).toEqual([]);
    expect(res.body.count).toBe(0);
  });

  it('returns all tasks', async () => {
    await request(app).post('/tasks').send({ title: 'Task A' });
    await request(app).post('/tasks').send({ title: 'Task B' });

    const res = await request(app).get('/tasks');
    expect(res.status).toBe(200);
    expect(res.body.count).toBe(2);
  });

  it('filters tasks by status=pending', async () => {
    await request(app).post('/tasks').send({ title: 'Pending task' });
    const created = await request(app).post('/tasks').send({ title: 'Will complete' });
    await request(app)
      .put(`/tasks/${created.body.data.id}`)
      .send({ status: 'completed' });

    const res = await request(app).get('/tasks?status=pending');
    expect(res.status).toBe(200);
    expect(res.body.count).toBe(1);
    expect(res.body.data[0].title).toBe('Pending task');
  });

  it('filters tasks by status=completed', async () => {
    const created = await request(app).post('/tasks').send({ title: 'Done task' });
    await request(app)
      .put(`/tasks/${created.body.data.id}`)
      .send({ status: 'completed' });

    const res = await request(app).get('/tasks?status=completed');
    expect(res.status).toBe(200);
    expect(res.body.count).toBe(1);
  });

  it('returns 400 for invalid status value', async () => {
    const res = await request(app).get('/tasks?status=invalid');
    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
  });
});

// ---------------------------------------------------------------------------
// GET /tasks/:id
// ---------------------------------------------------------------------------
describe('GET /tasks/:id', () => {
  it('returns a task by id', async () => {
    const created = await request(app).post('/tasks').send({ title: 'Find me' });
    const id = created.body.data.id;

    const res = await request(app).get(`/tasks/${id}`);
    expect(res.status).toBe(200);
    expect(res.body.data.id).toBe(id);
    expect(res.body.data.title).toBe('Find me');
  });

  it('returns 404 for non-existent id', async () => {
    const res = await request(app).get('/tasks/does-not-exist');
    expect(res.status).toBe(404);
    expect(res.body.success).toBe(false);
  });
});

// ---------------------------------------------------------------------------
// PUT /tasks/:id
// ---------------------------------------------------------------------------
describe('PUT /tasks/:id', () => {
  it('updates the title', async () => {
    const created = await request(app).post('/tasks').send({ title: 'Old title' });
    const id = created.body.data.id;

    const res = await request(app).put(`/tasks/${id}`).send({ title: 'New title' });
    expect(res.status).toBe(200);
    expect(res.body.data.title).toBe('New title');
  });

  it('marks a task as completed', async () => {
    const created = await request(app).post('/tasks').send({ title: 'To complete' });
    const id = created.body.data.id;

    const res = await request(app).put(`/tasks/${id}`).send({ status: 'completed' });
    expect(res.status).toBe(200);
    expect(res.body.data.status).toBe('completed');
  });

  it('returns 404 when updating a non-existent task', async () => {
    const res = await request(app).put('/tasks/ghost-id').send({ title: 'Ghost' });
    expect(res.status).toBe(404);
  });

  it('returns 400 when body is empty', async () => {
    const created = await request(app).post('/tasks').send({ title: 'Some task' });
    const res = await request(app).put(`/tasks/${created.body.data.id}`).send({});
    expect(res.status).toBe(400);
  });

  it('returns 400 for invalid status value', async () => {
    const created = await request(app).post('/tasks').send({ title: 'Some task' });
    const res = await request(app)
      .put(`/tasks/${created.body.data.id}`)
      .send({ status: 'in-progress' });
    expect(res.status).toBe(400);
  });
});

// ---------------------------------------------------------------------------
// DELETE /tasks/:id
// ---------------------------------------------------------------------------
describe('DELETE /tasks/:id', () => {
  it('deletes an existing task', async () => {
    const created = await request(app).post('/tasks').send({ title: 'Delete me' });
    const id = created.body.data.id;

    const res = await request(app).delete(`/tasks/${id}`);
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);

    const check = await request(app).get(`/tasks/${id}`);
    expect(check.status).toBe(404);
  });

  it('returns 404 when deleting a non-existent task', async () => {
    const res = await request(app).delete('/tasks/phantom-id');
    expect(res.status).toBe(404);
  });
});
