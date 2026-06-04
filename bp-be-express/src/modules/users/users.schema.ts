import { z } from 'zod';

export const userIdParamsSchema = z.object({
  id: z.string().min(1, 'ID wajib diisi'),
});

export const listUsersQuerySchema = z.object({
  page: z
    .string()
    .optional()
    .default('1')
    .transform((value) => Number.parseInt(value, 10))
    .refine((value) => Number.isFinite(value) && value >= 1, {
      message: 'page harus >= 1',
    }),
  limit: z
    .string()
    .optional()
    .default('10')
    .transform((value) => Number.parseInt(value, 10))
    .refine((value) => Number.isFinite(value) && value >= 1 && value <= 100, {
      message: 'limit harus antara 1-100',
    }),
  search: z.string().trim().optional(),
});

export const updateUserSchema = z
  .object({
    name: z.string().trim().min(1).max(100).optional(),
    email: z.string().trim().toLowerCase().email('Email tidak valid').optional(),
    password: z.string().min(8).max(128).optional(),
    role: z.string().trim().min(1).optional(),
    isVerified: z.boolean().optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'Minimal satu field harus diisi',
  });

export type UserIdParams = z.infer<typeof userIdParamsSchema>;
export type ListUsersQuery = z.infer<typeof listUsersQuerySchema>;
export type UpdateUserInput = z.infer<typeof updateUserSchema>;
