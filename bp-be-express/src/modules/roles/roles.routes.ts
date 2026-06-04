import express from 'express';
import { authMiddleware } from '../../middleware/auth.middleware';
import { requirePermission } from '../../middleware/permission.middleware';
import { validate } from '../../middleware/validate.middleware';
import { userIdParamsSchema } from '../users/users.schema';
import * as rolesController from './roles.controller';
import {
  assignUserRoleSchema,
  createRoleSchema,
  roleIdParamsSchema,
  updateRoleSchema,
} from './roles.schema';

const router = express.Router();

// Semua endpoint roles membutuhkan authentication
router.use(authMiddleware);

// Semua endpoint roles membutuhkan permission 'roles:manage' (di-bypass untuk ADMIN)
router.use(requirePermission('roles:manage'));

// GET /api/v1/roles - List all roles
router.get('/', rolesController.getRoles);

// GET /api/v1/roles/permissions - List all permissions
router.get('/permissions', rolesController.getPermissions);

// POST /api/v1/roles - Create role
router.post('/', validate({ body: createRoleSchema }), rolesController.createRole);

// PATCH /api/v1/roles/:id - Update role
router.patch(
  '/:id',
  validate({ params: roleIdParamsSchema, body: updateRoleSchema }),
  rolesController.updateRole,
);

// DELETE /api/v1/roles/:id - Delete role
router.delete('/:id', validate({ params: roleIdParamsSchema }), rolesController.deleteRole);

// PATCH /api/v1/roles/users/:id - Assign role to user (id is userId)
router.patch(
  '/users/:id',
  validate({ params: userIdParamsSchema, body: assignUserRoleSchema }),
  rolesController.assignUserRole,
);

export default router;
