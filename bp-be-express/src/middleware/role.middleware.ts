import type { RequestHandler } from 'express';
import type { Role } from '@prisma/client';
import { AppError } from '../utils/response';

export const requireRole = (...allowed: Role[]): RequestHandler => {
  return (req, _res, next) => {
    if (!req.user) {
      return next(new AppError(401, 'Unauthorized'));
    }
    if (!allowed.includes(req.user.role)) {
      return next(new AppError(403, 'Forbidden: anda tidak memiliki akses'));
    }
    next();
  };
};
