import type { RequestHandler } from 'express';
import { ZodError, type ZodSchema } from 'zod';
import { AppError } from '../utils/response';
import type { FieldError } from '../types/common.types';

interface ValidateOptions {
  body?: ZodSchema;
  query?: ZodSchema;
  params?: ZodSchema;
}

const formatZodIssues = (error: ZodError, prefix?: string): FieldError[] =>
  error.issues.map((issue) => ({
    field: [prefix, ...issue.path.map(String)].filter(Boolean).join('.') || '_',
    message: issue.message,
  }));

const isZodSchema = (value: unknown): value is ZodSchema =>
  typeof value === 'object' && value !== null && 'parse' in value && 'safeParse' in value;

const overrideRequestProperty = <T>(
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  req: any,
  key: 'query' | 'params' | 'body',
  value: T,
) => {
  // Express 5: req.query/params bisa berupa getter, jadi pakai defineProperty.
  Object.defineProperty(req, key, {
    value,
    writable: true,
    configurable: true,
    enumerable: true,
  });
};

export const validate = (schema: ZodSchema | ValidateOptions): RequestHandler => {
  return (req, _res, next) => {
    try {
      const errors: FieldError[] = [];

      if (isZodSchema(schema)) {
        const result = schema.safeParse(req.body);
        if (!result.success) {
          errors.push(...formatZodIssues(result.error, 'body'));
        } else {
          overrideRequestProperty(req, 'body', result.data);
        }
      } else {
        const opts = schema;

        if (opts.body) {
          const result = opts.body.safeParse(req.body);
          if (!result.success) errors.push(...formatZodIssues(result.error, 'body'));
          else overrideRequestProperty(req, 'body', result.data);
        }
        if (opts.query) {
          const result = opts.query.safeParse(req.query);
          if (!result.success) errors.push(...formatZodIssues(result.error, 'query'));
          else overrideRequestProperty(req, 'query', result.data);
        }
        if (opts.params) {
          const result = opts.params.safeParse(req.params);
          if (!result.success) errors.push(...formatZodIssues(result.error, 'params'));
          else overrideRequestProperty(req, 'params', result.data);
        }
      }

      if (errors.length > 0) {
        throw new AppError(400, 'Validation error', errors);
      }

      next();
    } catch (error) {
      if (error instanceof ZodError) {
        next(new AppError(400, 'Validation error', formatZodIssues(error)));
        return;
      }
      next(error);
    }
  };
};
