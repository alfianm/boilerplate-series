import type { RequestHandler } from 'express';
import { AppError } from '../utils/response';

export const requirePermission = (...requiredPermissions: string[]): RequestHandler => {
  return (req, _res, next) => {
    if (!req.user) {
      return next(new AppError(401, 'Unauthorized: silakan login terlebih dahulu'));
    }

    // Bypass check jika user adalah ADMIN
    if (req.user.role === 'ADMIN') {
      return next();
    }

    const userPermissions = req.user.permissions || [];
    const hasAll = requiredPermissions.every((perm) => userPermissions.includes(perm));

    if (!hasAll) {
      return next(new AppError(403, 'Forbidden: anda tidak memiliki izin akses yang diperlukan'));
    }

    next();
  };
};
