import type { RequestHandler } from 'express';
import { AppError, sendSuccess } from '../../utils/response';
import { deleteUser, getUserById, listUsers, updateUser } from './users.service';

const ensureSelfOrAdmin = (
  actor: { id: string; role: 'ADMIN' | 'USER' } | undefined,
  targetId: string,
) => {
  if (!actor) throw new AppError(401, 'Unauthorized');
  if (actor.role !== 'ADMIN' && actor.id !== targetId) {
    throw new AppError(403, 'Forbidden: anda tidak memiliki akses ke resource ini');
  }
};

const getIdParam = (params: Record<string, string | string[] | undefined>): string => {
  const raw = params.id;
  const value = Array.isArray(raw) ? raw[0] : raw;
  if (!value) throw new AppError(400, 'Parameter id wajib diisi');
  return value;
};

export const getAll: RequestHandler = async (req, res, next) => {
  try {
    const { users, meta } = await listUsers(req.query as never);
    sendSuccess(res, {
      statusCode: 200,
      message: 'Data user berhasil diambil',
      data: users,
      meta,
    });
  } catch (error) {
    next(error);
  }
};

export const getOne: RequestHandler = async (req, res, next) => {
  try {
    const id = getIdParam(req.params);
    ensureSelfOrAdmin(req.user, id);
    const user = await getUserById(id);
    sendSuccess(res, {
      statusCode: 200,
      message: 'Data user berhasil diambil',
      data: { user },
    });
  } catch (error) {
    next(error);
  }
};

export const update: RequestHandler = async (req, res, next) => {
  try {
    const id = getIdParam(req.params);
    ensureSelfOrAdmin(req.user, id);
    const user = await updateUser(id, req.body, req.user!.role);
    sendSuccess(res, {
      statusCode: 200,
      message: 'User berhasil diperbarui',
      data: { user },
    });
  } catch (error) {
    next(error);
  }
};

export const remove: RequestHandler = async (req, res, next) => {
  try {
    const id = getIdParam(req.params);
    await deleteUser(id);
    res.status(204).end();
  } catch (error) {
    next(error);
  }
};
