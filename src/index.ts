import express from 'express';
import cors from 'cors';
import path from 'path';
import { config } from './config';
import imageRoutes from './routes/imageRoutes';
import { errorHandler } from './middleware/errorHandler';

const app = express();

// Middleware
app.use(cors({
  origin: config.corsOrigins,
  credentials: true,
}));
app.use(express.json());

// API Routes
app.use('/api/images', imageRoutes);

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Serve static frontend files in production
if (config.isProduction) {
  const frontendPath = path.join(__dirname, '../../frontend/dist');
  app.use(express.static(frontendPath));
  
  // Handle SPA routing - serve index.html for all non-API routes
  app.get('*', (req, res) => {
    if (!req.path.startsWith('/api')) {
      res.sendFile(path.join(frontendPath, 'index.html'));
    }
  });
}

// Error handling
app.use(errorHandler);

// Start server
const host = config.host;
const port = Number(config.port);

app.listen(port, host, () => {
  console.log(`🚀 Server running on http://${host === '0.0.0.0' ? 'localhost' : host}:${port}`);
  console.log(`📁 Upload directory: ${config.uploadDir}`);
  console.log(`📁 Processed directory: ${config.processedDir}`);
  console.log(`🌍 Environment: ${config.isProduction ? 'production' : 'development'}`);
});
