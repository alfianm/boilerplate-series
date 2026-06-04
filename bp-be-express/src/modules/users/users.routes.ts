import { Router } from 'express';
import { authMiddleware } from '../../middleware/auth.middleware';
import { requireRole } from '../../middleware/role.middleware';
import { validate } from '../../middleware/validate.middleware';
import { getAll, getOne, remove, update } from './users.controller';
import {
  listUsersQuerySchema,
  updateUserSchema,
  userIdParamsSchema,
} from './users.schema';

const router = Router();

router.use(authMiddleware);

/**
 * @openapi
 * /users:
 *   get:
 *     tags: [Users]
 *     summary: List semua user (ADMIN only)
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema: { type: integer, default: 1 }
 *       - in: query
 *         name: limit
 *         schema: { type: integer, default: 10 }
 *       - in: query
 *         name: search
 *         schema: { type: string }
 *     responses:
 *       200: { description: List user dengan pagination }
 *       403: { description: Forbidden }
 */
router.get('/', requireRole('ADMIN'), validate({ query: listUsersQuerySchema }), getAll);

/**
 * @openapi
 * /users/{id}:
 *   get:
 *     tags: [Users]
 *     summary: Get user by ID (ADMIN atau diri sendiri)
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200: { description: Data user }
 *       403: { description: Forbidden }
 *       404: { description: User tidak ditemukan }
 */
router.get('/:id', validate({ params: userIdParamsSchema }), getOne);

/**
 * @openapi
 * /users/{id}:
 *   patch:
 *     tags: [Users]
 *     summary: Update user (ADMIN atau diri sendiri)
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name: { type: string }
 *               email: { type: string, format: email }
 *               password: { type: string, format: password }
 *               role: { type: string, enum: [ADMIN, USER] }
 *               isVerified: { type: boolean }
 *     responses:
 *       200: { description: User diperbarui }
 *       403: { description: Forbidden }
 *       404: { description: User tidak ditemukan }
 */
router.patch(
  '/:id',
  validate({ params: userIdParamsSchema, body: updateUserSchema }),
  update,
);

/**
 * @openapi
 * /users/{id}:
 *   delete:
 *     tags: [Users]
 *     summary: Hapus user (ADMIN only)
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       204: { description: User dihapus }
 *       403: { description: Forbidden }
 *       404: { description: User tidak ditemukan }
 */
router.delete('/:id', requireRole('ADMIN'), validate({ params: userIdParamsSchema }), remove);

export default router;
