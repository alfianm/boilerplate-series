import type { RequestHandler } from 'express';
import { AppError } from '../utils/response';
import { verifyAccessToken } from '../utils/jwt';

export const authMiddleware: RequestHandler = (req, _res, next) => {
  const header = req.headers.authorization;

  if (!header || !header.startsWith('Bearer ')) {
    return next(new AppError(401, 'Unauthorized: token tidak ditemukan'));
  }

  const token = header.slice('Bearer '.length).trim();
  if (!token) {
    return next(new AppError(401, 'Unauthorized: token tidak ditemukan'));
  }

  try {
    const payload = verifyAccessToken(token);
    req.user = {
      id: payload.sub,
      email: payload.email,
      role: payload.role,
      permissions: payload.permissions || [],
    };
    next();
  } catch {
    next(new AppError(401, 'Unauthorized: token tidak valid atau expired'));
  }
};
