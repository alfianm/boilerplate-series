import { z } from 'zod';

export const roleIdParamsSchema = z.object({
  id: z.string().min(1, 'ID Role wajib diisi'),
});

export const createRoleSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Nama role minimal 2 karakter')
    .max(50, 'Nama role maksimal 50 karakter')
    .toUpperCase(),
  description: z.string().trim().max(255).optional(),
  permissions: z.array(z.string().min(1)).optional().default([]),
});

export const updateRoleSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, 'Nama role minimal 2 karakter')
      .max(50, 'Nama role maksimal 50 karakter')
      .toUpperCase()
      .optional(),
    description: z.string().trim().max(255).optional(),
    permissions: z.array(z.string().min(1)).optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'Minimal satu field harus diisi',
  });

export const assignUserRoleSchema = z.object({
  roleId: z.string().min(1, 'ID Role wajib diisi'),
});

export type RoleIdParams = z.infer<typeof roleIdParamsSchema>;
export type CreateRoleInput = z.infer<typeof createRoleSchema>;
export type UpdateRoleInput = z.infer<typeof updateRoleSchema>;
export type AssignUserRoleInput = z.infer<typeof assignUserRoleSchema>;
