import sharp from 'sharp';
import fs from 'fs';
import { config } from '../config';

class ImageProcessingService {
  /**
   * Remove background from image using remove.bg API
   */
  async removeBackground(imageBuffer: Buffer): Promise<Buffer> {
    const formData = new FormData();
    formData.append('size', 'auto');
    formData.append('image_file', new Blob([imageBuffer]), 'image.png');

    const response = await fetch('https://api.remove.bg/v1.0/removebg', {
      method: 'POST',
      headers: {
        'X-Api-Key': config.removeBgApiKey,
      },
      body: formData,
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Remove.bg API error: ${response.status} - ${errorText}`);
    }

    const arrayBuffer = await response.arrayBuffer();
    return Buffer.from(arrayBuffer);
  }

  /**
   * Horizontally flip an image
   */
  async flipHorizontal(imageBuffer: Buffer): Promise<Buffer> {
    return sharp(imageBuffer).flop().toBuffer();
  }

  /**
   * Process image: remove background and flip horizontally
   */
  async processImage(imagePath: string): Promise<Buffer> {
    // Read the original image
    const imageBuffer = fs.readFileSync(imagePath);

    // Step 1: Remove background
    console.log('Removing background...');
    const bgRemovedBuffer = await this.removeBackground(imageBuffer);

    // Step 2: Flip horizontally
    console.log('Flipping image horizontally...');
    const flippedBuffer = await this.flipHorizontal(bgRemovedBuffer);

    return flippedBuffer;
  }

  /**
   * Validate image file
   */
  validateImage(file: Express.Multer.File): { valid: boolean; error?: string } {
    if (!config.allowedMimeTypes.includes(file.mimetype)) {
      return {
        valid: false,
        error: `Invalid file type. Allowed types: ${config.allowedMimeTypes.join(', ')}`,
      };
    }

    if (file.size > config.maxFileSize) {
      return {
        valid: false,
        error: `File too large. Maximum size: ${config.maxFileSize / (1024 * 1024)}MB`,
      };
    }

    return { valid: true };
  }
}

export const imageProcessingService = new ImageProcessingService();

