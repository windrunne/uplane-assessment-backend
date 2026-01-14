export interface ImageRecord {
  id: string;
  originalName: string;
  processedUrl: string;
  createdAt: Date;
  status: 'processing' | 'completed' | 'failed';
  error?: string;
}

export interface ProcessingResult {
  success: boolean;
  imageId?: string;
  url?: string;
  error?: string;
}

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

