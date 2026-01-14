import { Router } from 'express';
import multer from 'multer';
import path from 'path';
import { config } from '../config';
import { imageController } from '../controllers/imageController';

const router = Router();

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, config.uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  },
});

const upload = multer({
  storage,
  limits: {
    fileSize: config.maxFileSize,
  },
  fileFilter: (req, file, cb) => {
    if (config.allowedMimeTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type'));
    }
  },
});

// Routes
router.post('/upload', upload.single('image'), (req, res) => {
  imageController.uploadAndProcess(req, res);
});

router.get('/', (req, res) => {
  imageController.listImages(req, res);
});

router.get('/:id', (req, res) => {
  imageController.getImage(req, res);
});

router.get('/:id/info', (req, res) => {
  imageController.getImageInfo(req, res);
});

router.delete('/:id', (req, res) => {
  imageController.deleteImage(req, res);
});

export default router;

