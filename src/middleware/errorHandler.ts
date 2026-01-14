import { Request, Response, NextFunction } from 'express';
import { ApiResponse } from '../types';

export const errorHandler = (
  err: Error,
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  console.error('Error:', err.message);

  if (err.message === 'Invalid file type') {
    res.status(400).json({
      success: false,
      error: 'Invalid file type. Please upload JPEG, PNG, or WebP images.',
    } as ApiResponse);
    return;
  }

  if (err.message.includes('File too large')) {
    res.status(400).json({
      success: false,
      error: 'File too large. Maximum size is 12MB.',
    } as ApiResponse);
    return;
  }

  res.status(500).json({
    success: false,
    error: 'An unexpected error occurred',
  } as ApiResponse);
};

