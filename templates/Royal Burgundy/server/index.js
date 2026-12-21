import express from 'express';
import path from 'node:path';
import fs from 'node:fs';
import { createApiRouter } from './api.js';

const PORT = Number(process.env.PORT || 3000);
const DIST = path.resolve('dist');
const PUBLIC = path.resolve('public');

const app = express();
app.use('/api/backend', createApiRouter());

if (fs.existsSync(DIST)) {
  app.use(express.static(DIST));
}
app.use(express.static(PUBLIC));

app.get('*', (_req, res) => {
  const target = fs.existsSync(path.join(DIST, 'index.html'))
    ? path.join(DIST, 'index.html')
    : path.resolve('index.html');
  res.sendFile(target);
});

app.listen(PORT, () => {
  console.log(`Royal Burgundy website running at http://localhost:${PORT}`);
});
