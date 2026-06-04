import type { RequestHandler } from 'express';
import { sendSuccess } from '../../utils/response';
import * as rolesService from './roles.service';

export const getRoles: RequestHandler = async (_req, res, next) => {
  try {
    const roles = await rolesService.listRoles();
    sendSuccess(res, {
      statusCode: 200,
      message: 'Daftar role berhasil diambil',
      data: roles,
    });
  } catch (error) {
    next(error);
  }
};

export const getPermissions: RequestHandler = async (_req, res, next) => {
  try {
    const permissions = await rolesService.listPermissions();
    sendSuccess(res, {
      statusCode: 200,
      message: 'Daftar permission berhasil diambil',
      data: permissions,
    });
  } catch (error) {
    next(error);
  }
};

export const createRole: RequestHandler = async (req, res, next) => {
  try {
    const role = await rolesService.createRole(req.body);
    sendSuccess(res, {
      statusCode: 201,
      message: 'Role baru berhasil dibuat',
      data: role,
    });
  } catch (error) {
    next(error);
  }
};

export const updateRole: RequestHandler = async (req, res, next) => {
  try {
    const { id } = req.params;
    const role = await rolesService.updateRole(id, req.body);
    sendSuccess(res, {
      statusCode: 200,
      message: 'Role berhasil diperbarui',
      data: role,
    });
  } catch (error) {
    next(error);
  }
};

export const deleteRole: RequestHandler = async (req, res, next) => {
  try {
    const { id } = req.params;
    await rolesService.deleteRole(id);
    sendSuccess(res, {
      statusCode: 200,
      message: 'Role berhasil dihapus',
      data: null,
    });
  } catch (error) {
    next(error);
  }
};

export const assignUserRole: RequestHandler = async (req, res, next) => {
  try {
    const { id } = req.params; // userId
    const { roleId } = req.body;
    const user = await rolesService.assignUserRole(id, roleId);
    sendSuccess(res, {
      statusCode: 200,
      message: 'Role user berhasil diperbarui',
      data: user,
    });
  } catch (error) {
    next(error);
  }
};
