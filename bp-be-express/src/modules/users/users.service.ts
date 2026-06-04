import { Prisma, type User } from '@prisma/client';
import { prisma } from '../../config/database';
import { AppError } from '../../utils/response';
import { hashPassword } from '../../utils/hash';
import type { PaginationMeta } from '../../types/common.types';
import type { ListUsersQuery, UpdateUserInput } from './users.schema';

export interface SafeUser {
  id: string;
  name: string | null;
  email: string;
  role: string;
  isVerified: boolean;
  createdAt: Date;
  updatedAt: Date;
}

interface UserWithRole extends User {
  role: {
    name: string;
  };
}

const toSafeUser = (user: UserWithRole): SafeUser => {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role.name,
    isVerified: user.isVerified,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  };
};

export interface ListUsersResult {
  users: SafeUser[];
  meta: PaginationMeta;
}

export const listUsers = async (query: ListUsersQuery): Promise<ListUsersResult> => {
  const { page, limit, search } = query;
  const skip = (page - 1) * limit;

  const where: Prisma.UserWhereInput = search
    ? {
        OR: [
          { name: { contains: search, mode: 'insensitive' } },
          { email: { contains: search, mode: 'insensitive' } },
        ],
      }
    : {};

  const [total, users] = await prisma.$transaction([
    prisma.user.count({ where }),
    prisma.user.findMany({
      where,
      skip,
      take: limit,
      orderBy: { createdAt: 'desc' },
      include: {
        role: true,
      },
    }),
  ]);

  return {
    users: users.map((u) => toSafeUser(u as any)),
    meta: {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
  };
};

export const getUserById = async (id: string): Promise<SafeUser> => {
  const user = await prisma.user.findUnique({
    where: { id },
    include: {
      role: true,
    },
  });
  if (!user) {
    throw new AppError(404, 'User tidak ditemukan');
  }
  return toSafeUser(user as any);
};

export const updateUser = async (
  id: string,
  input: UpdateUserInput,
  actorRole: string,
): Promise<SafeUser> => {
  const existing = await prisma.user.findUnique({ where: { id }, include: { role: true } });
  if (!existing) {
    throw new AppError(404, 'User tidak ditemukan');
  }

  const data: Prisma.UserUpdateInput = {};
  if (input.name !== undefined) data.name = input.name;
  if (input.email !== undefined && input.email !== existing.email) {
    const emailTaken = await prisma.user.findUnique({ where: { email: input.email } });
    if (emailTaken) {
      throw new AppError(409, 'Email sudah digunakan');
    }
    data.email = input.email;
  }
  if (input.password !== undefined) {
    data.password = await hashPassword(input.password);
  }

  if (actorRole === 'ADMIN') {
    if (input.role !== undefined) {
      const targetRole = await prisma.role.findUnique({ where: { name: input.role } });
      if (!targetRole) {
        throw new AppError(404, `Role '${input.role}' tidak ditemukan`);
      }
      data.role = { connect: { id: targetRole.id } };
    }
    if (input.isVerified !== undefined) data.isVerified = input.isVerified;
  } else if (input.role !== undefined || input.isVerified !== undefined) {
    throw new AppError(403, 'Hanya ADMIN yang dapat mengubah role atau status verifikasi');
  }

  const updated = await prisma.user.update({
    where: { id },
    data,
    include: {
      role: true,
    },
  });

  return toSafeUser(updated as any);
};

export const deleteUser = async (id: string): Promise<void> => {
  const existing = await prisma.user.findUnique({ where: { id } });
  if (!existing) {
    throw new AppError(404, 'User tidak ditemukan');
  }
  await prisma.user.delete({ where: { id } });
};
