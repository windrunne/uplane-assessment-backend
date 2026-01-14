import fs from 'fs';
import path from 'path';
import { v4 as uuidv4 } from 'uuid';
import { config } from '../config';
import { ImageRecord } from '../types';

// In-memory store for image records (in production, use a database)
const imageRecords: Map<string, ImageRecord> = new Map();

class StorageService {
  constructor() {
    this.ensureDirectoriesExist();
  }

  private ensureDirectoriesExist(): void {
    [config.uploadDir, config.processedDir].forEach((dir) => {
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }
    });
  }

  generateImageId(): string {
    return uuidv4();
  }

  getUploadPath(imageId: string, extension: string): string {
    return path.join(config.uploadDir, `${imageId}${extension}`);
  }

  getProcessedPath(imageId: string): string {
    return path.join(config.processedDir, `${imageId}.png`);
  }

  saveImageRecord(record: ImageRecord): void {
    imageRecords.set(record.id, record);
  }

  getImageRecord(imageId: string): ImageRecord | undefined {
    return imageRecords.get(imageId);
  }

  getAllImageRecords(): ImageRecord[] {
    return Array.from(imageRecords.values()).sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }

  deleteImageRecord(imageId: string): boolean {
    const record = imageRecords.get(imageId);
    if (!record) return false;

    // Delete processed file
    const processedPath = this.getProcessedPath(imageId);
    if (fs.existsSync(processedPath)) {
      fs.unlinkSync(processedPath);
    }

    // Delete from records
    imageRecords.delete(imageId);
    return true;
  }

  getProcessedImageBuffer(imageId: string): Buffer | null {
    const processedPath = this.getProcessedPath(imageId);
    if (fs.existsSync(processedPath)) {
      return fs.readFileSync(processedPath);
    }
    return null;
  }

  saveProcessedImage(imageId: string, buffer: Buffer): string {
    const processedPath = this.getProcessedPath(imageId);
    fs.writeFileSync(processedPath, buffer);
    return processedPath;
  }
}

export const storageService = new StorageService();

