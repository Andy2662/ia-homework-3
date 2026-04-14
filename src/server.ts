import { createApp } from './app';
const app = createApp();

const PORT = process.env.PORT ?? 4000;

app.listen(PORT, () => {
  console.log(`TaskMaster Pro API running on http://localhost:${PORT}`);
  console.log(`Health check: http://localhost:${PORT}/health`);
  console.log(`Tasks API:    http://localhost:${PORT}/tasks`);
});
