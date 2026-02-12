import rateLimit from 'express-rate-limit';
import { logWarn } from '../utils/logger.js';

// Helper to format time duration
function formatDuration(ms: number): string {
  const minutes = Math.floor(ms / (60 * 1000));
  const hours = Math.floor(ms / (60 * 60 * 1000));
  
  if (hours > 0) {
    return `${hours} hour${hours !== 1 ? 's' : ''}`;
  }
  if (minutes > 0) {
    return `${minutes} minute${minutes !== 1 ? 's' : ''}`;
  }
  return 'a few moments';
}

// General API rate limiter
export const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  limit: 100, // ← Changed from 'max' to 'limit'
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res, next, options) => {
    const retryAfter = formatDuration(options.windowMs);
    logWarn('RateLimit', 'General API rate limit exceeded', {
      ip: req.ip,
      path: req.path,
      method: req.method,
      windowMs: options.windowMs,
      limit: options.limit // ← Changed from 'max' to 'limit'
    });
    
    res.status(429).json({
      success: false,
      message: `Too many requests. Please try again in ${retryAfter}.`,
      error: 'RATE_LIMIT_EXCEEDED',
      retryAfter: retryAfter,
      limit: options.limit, // ← Changed from 'max' to 'limit'
      window: '15 minutes'
    });
  }
});

// Strict limiter for auth endpoints
export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  limit: 5, // ← Changed from 'max' to 'limit'
  standardHeaders: true,
  legacyHeaders: false,
  skipSuccessfulRequests: true, // Don't count successful requests
  handler: (req, res, next, options) => {
    const retryAfter = formatDuration(options.windowMs);
    logWarn('RateLimit', 'Auth rate limit exceeded', {
      ip: req.ip,
      path: req.path,
      method: req.method,
      windowMs: options.windowMs,
      limit: options.limit // ← Changed from 'max' to 'limit'
    });
    
    res.status(429).json({
      success: false,
      message: `Too many authentication attempts. Please try again in ${retryAfter}.`,
      error: 'AUTH_RATE_LIMIT_EXCEEDED',
      retryAfter: retryAfter,
      limit: options.limit, // ← Changed from 'max' to 'limit'
      window: '15 minutes'
    });
  }
});

// Email-specific limiter (prevent spam)
export const emailLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  limit: 3, // ← Changed from 'max' to 'limit'
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res, next, options) => {
    const retryAfter = formatDuration(options.windowMs);
    logWarn('RateLimit', 'Email rate limit exceeded', {
      ip: req.ip,
      path: req.path,
      method: req.method,
      windowMs: options.windowMs,
      limit: options.limit // ← Changed from 'max' to 'limit'
    });
    
    res.status(429).json({
      success: false,
      message: `Too many email requests. Please try again in ${retryAfter}.`,
      error: 'EMAIL_RATE_LIMIT_EXCEEDED',
      retryAfter: retryAfter,
      limit: options.limit, // ← Changed from 'max' to 'limit'
      window: '1 hour'
    });
  }
});