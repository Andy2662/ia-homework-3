# TaskMaster Pro

SaaS MVP for corporate task management. Built with Node.js, Express, Prisma, and SQLite following Clean Architecture principles. Generated with Cursor AI.

---

## Cursor AI Prompts Used

This project was scaffolded using **Cursor Composer (Ctrl+I)** and **Cursor Chat (Ctrl+L)**. Below are the exact prompts used at each step.

### Step 1 — Project rules (`.cursorrules`)
> *Cmd+L → Chat*
```
Generate rules for this project: use Clean Architecture, strong typing,
and professional documentation standards. Stack is Node.js, Express,
TypeScript strict mode, Prisma ORM, SQLite, Zod validation, and Jest.
```

### Step 2 — Data model
> *Cmd+I → Composer*
```
Create a data model in SQLite using Prisma ORM for a task app with fields:
id, title, description, status (pending/completed), and creation date.
Use cuid() for the id. Add a prisma.config.ts for Prisma 7 compatibility.
```

### Step 3 — CRUD endpoints + business logic
> *Cmd+I → Composer*
```
Generate the full API endpoints to manage tasks using Clean Architecture:
- domain/entities, domain/repositories (interface)
- application/use-cases (TaskUseCases class)
- infrastructure/repositories (Prisma implementation)
- presentation/routes (Express 5 routes)
Include Zod validation on all inputs, a global error handler middleware,
and a function to filter tasks by status via query param ?status=pending|completed.
Return { success: true, data } on success and { success: false, error } on failure.
```

### Step 4 — Test suites
> *Cmd+I → Composer*
```
Write Jest test suites for this project:
1. Unit tests for TaskUseCases with a mocked repository (test all CRUD + errors)
2. Integration tests for the HTTP endpoints using supertest and a real
   temporary SQLite database. Test happy paths and error paths for every route.
```

### Step 5 — Dashboard UI
> *Cmd+I → Composer*
```
Add a simple HTML dashboard served by Express from a /public folder.
Use vanilla JS with fetch() to test all CRUD endpoints visually.
Include a create form, task list with status filter buttons, toggle
complete/reopen per task, delete button, and a live API log panel.
Dark theme, no external dependencies.
```

---

## Tech Stack

| Tool | Purpose |
|---|---|
| Node.js + Express 5 | HTTP server |
| TypeScript (strict) | Type safety |
| Prisma 7 + better-sqlite3 | ORM + SQLite adapter |
| Zod 4 | Request validation |
| Jest + supertest | Unit & integration testing |

---

## How to Run

### Prerequisites
- Node.js 18+
- npm

### 1. Install dependencies
```bash
npm install
```

### 2. Set up the database
```bash
npm run db:migrate    # Creates prisma/taskmaster.db and applies schema
npm run db:generate   # Generates Prisma client types
```

### 3. Start the server
```bash
npm run dev
```

Server starts at **http://localhost:4000**

### 4. Open the dashboard
Navigate to **http://localhost:4000** in your browser to use the visual dashboard and test all endpoints.

---

## Running Tests

```bash
npm test
```

- **28 tests** across 2 suites
- Unit tests use a mocked repository (no DB required)
- Integration tests spin up a temporary SQLite file and tear it down after

---

## Architecture

```
src/
  domain/                            ← Pure business rules, zero dependencies
    entities/Task.ts                 ← Task type + TaskStatus enum
    repositories/ITaskRepository.ts  ← Repository interface (contract)
  application/
    use-cases/TaskUseCases.ts        ← Business logic + TaskNotFoundError
  infrastructure/
    database/prisma-client.ts        ← Prisma singleton with SQLite adapter
    repositories/PrismaTaskRepository.ts  ← Implements ITaskRepository
  presentation/
    routes/task.routes.ts            ← Express routes + Zod validation
    middleware/errorHandler.ts       ← Global error handler
  __tests__/
    task.use-cases.test.ts           ← Unit tests (mocked repo)
    task.routes.test.ts              ← Integration tests (real DB + supertest)
    helpers/test-db.ts               ← Temp SQLite test helper
public/
  index.html                         ← Dashboard UI
```

## Data Model

| Field | Type | Notes |
|---|---|---|
| `id` | String | Auto-generated CUID |
| `title` | String | Required, max 200 chars |
| `description` | String? | Optional, max 1000 chars |
| `status` | `pending` \| `completed` | Defaults to `pending` |
| `createdAt` | DateTime | Set on creation |
| `updatedAt` | DateTime | Auto-updated on every change |

---

## API Reference

Base URL: `http://localhost:4000`

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/health` | Health check |
| `GET` | `/tasks` | List all tasks |
| `GET` | `/tasks?status=pending` | Filter by status |
| `GET` | `/tasks/:id` | Get task by ID |
| `POST` | `/tasks` | Create task |
| `PUT` | `/tasks/:id` | Update task |
| `DELETE` | `/tasks/:id` | Delete task |

### Examples

**Create:**
```json
POST /tasks
{ "title": "Deploy to production", "description": "Optional" }
```

**Update status:**
```json
PUT /tasks/:id
{ "status": "completed" }
```

**Success:**
```json
{ "success": true, "data": { ... } }
```

**Error:**
```json
{ "success": false, "error": "Task with id \"x\" was not found." }
```

**Validation error:**
```json
{
  "success": false,
  "error": "Validation failed",
  "details": [{ "field": "title", "message": "Title is required" }]
}
```
