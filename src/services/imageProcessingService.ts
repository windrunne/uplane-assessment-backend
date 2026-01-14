import sharp from 'sharp';
import fs from 'fs';
import { config } from '../config';

class ImageProcessingService {
  async removeBackground(imageBuffer: Buffer): Promise<Buffer> {
    const formData = new FormData();
    formData.append('size', 'auto');
    formData.append('format', 'png');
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

  async flipHorizontal(imageBuffer: Buffer): Promise<Buffer> {
    return sharp(imageBuffer, { failOn: 'none' })
      .ensureAlpha()
      .flop()
      .png({ 
        compressionLevel: 9,
        palette: false,
      })
      .toBuffer();
  }

  async processImage(imagePath: string): Promise<Buffer> {
    const imageBuffer = fs.readFileSync(imagePath);

    console.log('Removing background...');
    const bgRemovedBuffer = await this.removeBackground(imageBuffer);
    
    const metadata = await sharp(bgRemovedBuffer).metadata();
    console.log('Remove.bg output:', {
      format: metadata.format,
      channels: metadata.channels,
      hasAlpha: metadata.hasAlpha,
      width: metadata.width,
      height: metadata.height,
    });

    console.log('Flipping image horizontally...');
    const flippedBuffer = await this.flipHorizontal(bgRemovedBuffer);
    
    const finalMetadata = await sharp(flippedBuffer).metadata();
    console.log('Final output:', {
      format: finalMetadata.format,
      channels: finalMetadata.channels,
      hasAlpha: finalMetadata.hasAlpha,
    });

    return flippedBuffer;
  }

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

