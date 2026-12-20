import 'dotenv/config';
import { createApp } from './app.js';
import { createStorageService } from './services/storage.js';

const PORT = Number(process.env.PORT) || 5000;

async function start() {
  const storage = createStorageService();
  const { mode } = await storage.init({ mongoUri: process.env.MONGODB_URI });
  const app = createApp({ storage });

  app.listen(PORT, () => {
    console.log(`Career AI API listening on http://localhost:${PORT} (storage: ${mode})`);
  });
}

start().catch((err) => {
  console.error('Failed to start Career AI backend:', err);
  process.exit(1);
});
