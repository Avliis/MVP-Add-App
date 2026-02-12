import express from 'express';
import cors from 'cors';
import { initModels } from './models';
import adsRouter from './routes/ads';
import { UPLOADS_PATH } from './config/upload';

const app = express();
const port = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

app.use('/api/uploads', express.static(UPLOADS_PATH));
app.use('/api/ads', adsRouter);

app.get('/health', (_req, res) => {
  res.json({ status: 'ok' });
});

async function start(): Promise<void> {
  await initModels();
  app.listen(port, () => {
    console.log(`Ads API listening on port ${port}`);
  });
}

start().catch((err) => {
  console.error('Failed to start:', err);
  process.exit(1);
});
