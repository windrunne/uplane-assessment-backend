import path from 'path';

const isProduction = process.env.NODE_ENV === 'production';

export const config = {
  port: process.env.PORT || 3002,
  host: process.env.HOST || '0.0.0.0',
  isProduction,
  removeBgApiKey: process.env.REMOVEBG_API_KEY || 'Qm44wxauE3hgDiFaDN3y9Vr9',
  uploadDir: path.join(process.cwd(), process.env.UPLOAD_DIR || 'uploads'),
  processedDir: path.join(process.cwd(), process.env.PROCESSED_DIR || 'processed'),
  maxFileSize: 12 * 1024 * 1024, // 12MB as per remove.bg limit
  allowedMimeTypes: ['image/jpeg', 'image/png', 'image/webp'],
  corsOrigins: isProduction 
    ? (process.env.CORS_ORIGINS?.split(',') || ['*'])
    : ['http://localhost:5173', 'http://127.0.0.1:5173'],
};
