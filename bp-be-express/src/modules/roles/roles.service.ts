import { prisma } from '../../config/database';
import { AppError } from '../../utils/response';
import type { CreateRoleInput, UpdateRoleInput } from './roles.schema';

export const listRoles = async () => {
  const roles = await prisma.role.findMany({
    include: {
      permissions: {
        include: {
          permission: true,
        },
      },
    },
    orderBy: { name: 'asc' },
  });

  return roles.map((role) => ({
    id: role.id,
    name: role.name,
    description: role.description,
    permissions: role.permissions.map((rp) => rp.permission.name),
    createdAt: role.createdAt,
    updatedAt: role.updatedAt,
  }));
};

export const listPermissions = async () => {
  return prisma.permission.findMany({
    orderBy: { name: 'asc' },
  });
};

export const createRole = async (input: CreateRoleInput) => {
  const existing = await prisma.role.findUnique({ where: { name: input.name } });
  if (existing) {
    throw new AppError(409, `Role dengan nama '${input.name}' sudah terdaftar`);
  }

  // Validasi apakah semua permission yang diinput valid
  if (input.permissions && input.permissions.length > 0) {
    const validPerms = await prisma.permission.findMany({
      where: { name: { in: input.permissions } },
    });
    if (validPerms.length !== input.permissions.length) {
      throw new AppError(400, 'Satu atau lebih permission tidak valid atau tidak ditemukan');
    }
  }

  const role = await prisma.role.create({
    data: {
      name: input.name,
      description: input.description,
    },
  });

  // Hubungkan permission
  if (input.permissions && input.permissions.length > 0) {
    const perms = await prisma.permission.findMany({
      where: { name: { in: input.permissions } },
    });
    await prisma.rolePermission.createMany({
      data: perms.map((p) => ({
        roleId: role.id,
        permissionId: p.id,
      })),
    });
  }

  const updatedRole = await prisma.role.findUnique({
    where: { id: role.id },
    include: {
      permissions: {
        include: {
          permission: true,
        },
      },
    },
  });

  return {
    id: updatedRole!.id,
    name: updatedRole!.name,
    description: updatedRole!.description,
    permissions: updatedRole!.permissions.map((rp) => rp.permission.name),
    createdAt: updatedRole!.createdAt,
    updatedAt: updatedRole!.updatedAt,
  };
};

export const updateRole = async (id: string, input: UpdateRoleInput) => {
  const existing = await prisma.role.findUnique({ where: { id } });
  if (!existing) {
    throw new AppError(404, 'Role tidak ditemukan');
  }

  // Proteksi sistem role default
  if ((existing.name === 'ADMIN' || existing.name === 'USER') && input.name && input.name !== existing.name) {
    throw new AppError(400, 'Tidak dapat mengubah nama sistem role default (ADMIN / USER)');
  }

  if (input.name && input.name !== existing.name) {
    const nameTaken = await prisma.role.findUnique({ where: { name: input.name } });
    if (nameTaken) {
      throw new AppError(409, `Role dengan nama '${input.name}' sudah digunakan`);
    }
  }

  // Validasi permissions
  if (input.permissions) {
    const validPerms = await prisma.permission.findMany({
      where: { name: { in: input.permissions } },
    });
    if (validPerms.length !== input.permissions.length) {
      throw new AppError(400, 'Satu atau lebih permission tidak valid atau tidak ditemukan');
    }
  }

  await prisma.role.update({
    where: { id },
    data: {
      name: input.name,
      description: input.description,
    },
  });

  // Update permissions jika dikirimkan
  if (input.permissions !== undefined) {
    // Hapus relasi lama
    await prisma.rolePermission.deleteMany({ where: { roleId: id } });

    // Tambah relasi baru
    if (input.permissions.length > 0) {
      const perms = await prisma.permission.findMany({
        where: { name: { in: input.permissions } },
      });
      await prisma.rolePermission.createMany({
        data: perms.map((p) => ({
          roleId: id,
          permissionId: p.id,
        })),
      });
    }
  }

  const updatedRole = await prisma.role.findUnique({
    where: { id },
    include: {
      permissions: {
        include: {
          permission: true,
        },
      },
    },
  });

  return {
    id: updatedRole!.id,
    name: updatedRole!.name,
    description: updatedRole!.description,
    permissions: updatedRole!.permissions.map((rp) => rp.permission.name),
    createdAt: updatedRole!.createdAt,
    updatedAt: updatedRole!.updatedAt,
  };
};

export const deleteRole = async (id: string) => {
  const existing = await prisma.role.findUnique({ where: { id } });
  if (!existing) {
    throw new AppError(404, 'Role tidak ditemukan');
  }

  if (existing.name === 'ADMIN' || existing.name === 'USER') {
    throw new AppError(400, 'Tidak dapat menghapus sistem role default (ADMIN / USER)');
  }

  // Check jika role masih digunakan oleh user lain
  const usersWithRole = await prisma.user.findFirst({ where: { roleId: id } });
  if (usersWithRole) {
    throw new AppError(400, 'Tidak dapat menghapus role yang sedang digunakan oleh satu atau lebih user');
  }

  await prisma.role.delete({ where: { id } });
};

export const assignUserRole = async (userId: string, roleId: string) => {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) {
    throw new AppError(404, 'User tidak ditemukan');
  }

  const role = await prisma.role.findUnique({ where: { id: roleId } });
  if (!role) {
    throw new AppError(404, 'Role tidak ditemukan');
  }

  const updatedUser = await prisma.user.update({
    where: { id: userId },
    data: { roleId },
    include: {
      role: true,
    },
  });

  return {
    id: updatedUser.id,
    name: updatedUser.name,
    email: updatedUser.email,
    role: updatedUser.role.name,
    isVerified: updatedUser.isVerified,
    createdAt: updatedUser.createdAt,
    updatedAt: updatedUser.updatedAt,
  };
};
