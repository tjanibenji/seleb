import { Request, Response, NextFunction } from 'express';
import { logError } from '../utils/logger.js';
import { error } from '../utils/apiResponse.js';

// Simple error object
export function createError(message: string, statusCode: number = 500) {
  const err = new Error(message) as any;
  err.statusCode = statusCode;
  return err;
}

// 404 Not Found middleware
export function notFound(req: Request, res: Response, next: NextFunction) {
  const err = createError(`Route ${req.originalUrl} not found`, 404);
  next(err);
}

// Global error handler
export function errorHandler(
  err: any,
  req: Request,
  res: Response,
  next: NextFunction
) {
  // Get status code and message
  const statusCode = err.statusCode || 500;
  const message = err.message || 'Internal server error';
  
  // Log the error
  logError('Middleware', message, {
    path: req.path,
    method: req.method,
    statusCode,
    stack: process.env.NODE_ENV === 'development' ? err.stack : undefined
  });
  
  // Send error response
  res.status(statusCode).json(error(message, err.stack));
}