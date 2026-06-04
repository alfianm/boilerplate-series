import type { ErrorRequestHandler } from 'express';
import { Prisma } from '@prisma/client';
import { JsonWebTokenError, TokenExpiredError } from 'jsonwebtoken';
import { ZodError } from 'zod';
import { AppError, sendError } from '../utils/response';
import { logger } from '../utils/logger';
import { isProduction } from '../config/env';
import type { FieldError } from '../types/common.types';

const formatZodErrors = (error: ZodError): FieldError[] =>
  error.issues.map((issue) => ({
    field: issue.path.join('.') || '_',
    message: issue.message,
  }));

export const errorMiddleware: ErrorRequestHandler = (err, req, res, _next) => {
  if (err instanceof AppError) {
    if (err.statusCode >= 500) {
      logger.error(`[${req.method}] ${req.originalUrl} → ${err.message}`);
    }
    return sendError(res, {
      statusCode: err.statusCode,
      message: err.message,
      errors: err.errors,
    });
  }

  if (err instanceof ZodError) {
    return sendError(res, {
      statusCode: 400,
      message: 'Validation error',
      errors: formatZodErrors(err),
    });
  }

  if (err instanceof TokenExpiredError) {
    return sendError(res, { statusCode: 401, message: 'Token sudah expired' });
  }
  if (err instanceof JsonWebTokenError) {
    return sendError(res, { statusCode: 401, message: 'Token tidak valid' });
  }

  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    if (err.code === 'P2002') {
      return sendError(res, { statusCode: 409, message: 'Data sudah ada' });
    }
    if (err.code === 'P2025') {
      return sendError(res, { statusCode: 404, message: 'Data tidak ditemukan' });
    }
  }

  logger.error(`Unhandled error on [${req.method}] ${req.originalUrl}`, {
    message: (err as Error)?.message,
    stack: (err as Error)?.stack,
  });

  return sendError(res, {
    statusCode: 500,
    message: isProduction
      ? 'Terjadi kesalahan pada server'
      : ((err as Error)?.message ?? 'Internal Server Error'),
  });
};
