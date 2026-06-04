import rateLimit from 'express-rate-limit';
import { logger } from '../utils/logger';
import { sendError } from '../utils/response';

export const rateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 100,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  handler: (req, res) => {
    logger.warn(`Rate limit exceeded for ${req.ip} on ${req.method} ${req.originalUrl}`);
    sendError(res, {
      statusCode: 429,
      message: 'Terlalu banyak request, coba lagi nanti',
    });
  },
});

export const authRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  handler: (req, res) => {
    logger.warn(`Auth rate limit exceeded for ${req.ip} on ${req.originalUrl}`);
    sendError(res, {
      statusCode: 429,
      message: 'Terlalu banyak percobaan login, coba lagi nanti',
    });
  },
});
