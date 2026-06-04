import type { RequestHandler } from 'express';
import { sendError } from '../utils/response';

export const notFoundMiddleware: RequestHandler = (req, res) => {
  sendError(res, {
    statusCode: 404,
    message: `Route ${req.method} ${req.originalUrl} tidak ditemukan`,
  });
};
