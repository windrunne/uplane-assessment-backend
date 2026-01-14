import express from 'express';
import cors from 'cors';
import path from 'path';
import { config } from './config';
import imageRoutes from './routes/imageRoutes';
import { errorHandler } from './middleware/errorHandler';

const app = express();

app.use(cors({
  origin: config.corsOrigins,
  credentials: true,
}));
app.use(express.json());

app.use('/api/images', imageRoutes);

app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

if (config.isProduction) {
  const frontendPath = path.join(__dirname, '../../frontend/dist');
  app.use(express.static(frontendPath));
  
  app.get('*', (req, res) => {
    if (!req.path.startsWith('/api')) {
      res.sendFile(path.join(frontendPath, 'index.html'));
    }
  });
}

app.use(errorHandler);

const host = config.host;
const port = Number(config.port);

app.listen(port, host, () => {
  console.log(`Server running on http://${host === '0.0.0.0' ? 'localhost' : host}:${port}`);
});
