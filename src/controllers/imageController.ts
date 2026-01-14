import { Request, Response } from 'express';
import path from 'path';
import fs from 'fs';
import { storageService } from '../services/storageService';
import { imageProcessingService } from '../services/imageProcessingService';
import { ApiResponse, ImageRecord } from '../types';

class ImageController {
  /**
   * Upload and process an image
   */
  async uploadAndProcess(req: Request, res: Response): Promise<void> {
    try {
      const file = req.file;

      if (!file) {
        res.status(400).json({
          success: false,
          error: 'No image file provided',
        } as ApiResponse);
        return;
      }

      // Validate image
      const validation = imageProcessingService.validateImage(file);
      if (!validation.valid) {
        // Clean up uploaded file
        if (fs.existsSync(file.path)) {
          fs.unlinkSync(file.path);
        }
        res.status(400).json({
          success: false,
          error: validation.error,
        } as ApiResponse);
        return;
      }

      const imageId = storageService.generateImageId();
      const baseUrl = `${req.protocol}://${req.get('host')}`;

      // Create initial record
      const record: ImageRecord = {
        id: imageId,
        originalName: file.originalname,
        processedUrl: `${baseUrl}/api/images/${imageId}`,
        createdAt: new Date(),
        status: 'processing',
      };
      storageService.saveImageRecord(record);

      // Process image asynchronously
      try {
        const processedBuffer = await imageProcessingService.processImage(file.path);
        storageService.saveProcessedImage(imageId, processedBuffer);

        // Update record status
        record.status = 'completed';
        storageService.saveImageRecord(record);

        // Clean up original upload
        if (fs.existsSync(file.path)) {
          fs.unlinkSync(file.path);
        }

        res.status(201).json({
          success: true,
          data: record,
          message: 'Image processed successfully',
        } as ApiResponse<ImageRecord>);
      } catch (processingError) {
        // Update record with error
        record.status = 'failed';
        record.error = processingError instanceof Error ? processingError.message : 'Processing failed';
        storageService.saveImageRecord(record);

        // Clean up original upload
        if (fs.existsSync(file.path)) {
          fs.unlinkSync(file.path);
        }

        res.status(500).json({
          success: false,
          error: record.error,
        } as ApiResponse);
      }
    } catch (error) {
      console.error('Upload error:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to upload image',
      } as ApiResponse);
    }
  }

  /**
   * Get processed image by ID
   */
  async getImage(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const record = storageService.getImageRecord(id);

      if (!record) {
        res.status(404).json({
          success: false,
          error: 'Image not found',
        } as ApiResponse);
        return;
      }

      if (record.status === 'processing') {
        res.status(202).json({
          success: true,
          data: record,
          message: 'Image is still processing',
        } as ApiResponse<ImageRecord>);
        return;
      }

      if (record.status === 'failed') {
        res.status(500).json({
          success: false,
          error: record.error || 'Processing failed',
        } as ApiResponse);
        return;
      }

      const imageBuffer = storageService.getProcessedImageBuffer(id);
      if (!imageBuffer) {
        res.status(404).json({
          success: false,
          error: 'Processed image file not found',
        } as ApiResponse);
        return;
      }

      res.set('Content-Type', 'image/png');
      res.set('Content-Disposition', `inline; filename="${id}.png"`);
      res.send(imageBuffer);
    } catch (error) {
      console.error('Get image error:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to retrieve image',
      } as ApiResponse);
    }
  }

  /**
   * Get image metadata by ID
   */
  async getImageInfo(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const record = storageService.getImageRecord(id);

      if (!record) {
        res.status(404).json({
          success: false,
          error: 'Image not found',
        } as ApiResponse);
        return;
      }

      res.json({
        success: true,
        data: record,
      } as ApiResponse<ImageRecord>);
    } catch (error) {
      console.error('Get image info error:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to retrieve image info',
      } as ApiResponse);
    }
  }

  /**
   * List all images
   */
  async listImages(req: Request, res: Response): Promise<void> {
    try {
      const records = storageService.getAllImageRecords();
      res.json({
        success: true,
        data: records,
      } as ApiResponse<ImageRecord[]>);
    } catch (error) {
      console.error('List images error:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to list images',
      } as ApiResponse);
    }
  }

  /**
   * Delete an image
   */
  async deleteImage(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const deleted = storageService.deleteImageRecord(id);

      if (!deleted) {
        res.status(404).json({
          success: false,
          error: 'Image not found',
        } as ApiResponse);
        return;
      }

      res.json({
        success: true,
        message: 'Image deleted successfully',
      } as ApiResponse);
    } catch (error) {
      console.error('Delete image error:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to delete image',
      } as ApiResponse);
    }
  }
}

export const imageController = new ImageController();

