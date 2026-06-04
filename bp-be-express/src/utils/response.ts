import type { Response } from 'express';
import type { FieldError, PaginationMeta } from '../types/common.types';

interface SuccessOptions<T> {
  statusCode?: number;
  message: string;
  data?: T;
  meta?: PaginationMeta;
}

interface ErrorOptions {
  statusCode?: number;
  message: string;
  errors?: FieldError[];
}

export const sendSuccess = <T>(res: Response, options: SuccessOptions<T>): Response => {
  const { statusCode = 200, message, data, meta } = options;
  const body: Record<string, unknown> = {
    success: true,
    message,
    data: data ?? null,
  };
  if (meta) {
    body.meta = meta;
  }
  return res.status(statusCode).json(body);
};

export const sendError = (res: Response, options: ErrorOptions): Response => {
  const { statusCode = 500, message, errors } = options;
  const body: Record<string, unknown> = {
    success: false,
    message,
  };
  if (errors && errors.length > 0) {
    body.errors = errors;
  }
  return res.status(statusCode).json(body);
};

export class AppError extends Error {
  public readonly statusCode: number;
  public readonly errors?: FieldError[];

  constructor(statusCode: number, message: string, errors?: FieldError[]) {
    super(message);
    this.name = 'AppError';
    this.statusCode = statusCode;
    this.errors = errors;
    Object.setPrototypeOf(this, AppError.prototype);
  }
}
