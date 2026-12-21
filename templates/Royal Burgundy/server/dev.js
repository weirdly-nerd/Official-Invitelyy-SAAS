import express from 'express';
import { createServer as createViteServer } from 'vite';
import { createApiRouter } from './api.js';

const PORT = Number(process.env.PORT || 3000);

async function start() {
  const app = express();
  app.use('/api/backend', createApiRouter());

  const vite = await createViteServer({
    server: { middlewareMode: true },
    appType: 'spa'
  });
  app.use(vite.middlewares);

  app.listen(PORT, () => {
    console.log(`Royal Burgundy dev server running at http://localhost:${PORT}`);
  });
}

start();
