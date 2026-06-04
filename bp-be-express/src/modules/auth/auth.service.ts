import type { User } from '@prisma/client';
import { prisma } from '../../config/database';
import { AppError } from '../../utils/response';
import { comparePassword, compareToken, hashPassword, hashToken } from '../../utils/hash';
import { signAccessToken, signRefreshToken, verifyRefreshToken } from '../../utils/jwt';
import type { LoginInput, RegisterInput } from './auth.schema';

export interface SafeUser {
  id: string;
  name: string | null;
  email: string;
  role: string;
  isVerified: boolean;
  createdAt: Date;
  updatedAt: Date;
  permissions?: string[];
}

interface UserWithRoleAndPermissions extends User {
  role: {
    name: string;
    permissions: {
      permission: {
        name: string;
      };
    }[];
  };
}

const USER_INCLUDE = {
  role: {
    include: {
      permissions: {
        include: {
          permission: true,
        },
      },
    },
  },
};

const toSafeUser = (user: UserWithRoleAndPermissions): SafeUser => {
  const permissions = user.role.permissions.map((rp) => rp.permission.name);
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role.name,
    isVerified: user.isVerified,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
    permissions,
  };
};

const buildJwtPayload = (user: UserWithRoleAndPermissions) => {
  const permissions = user.role.permissions.map((rp) => rp.permission.name);
  return {
    sub: user.id,
    email: user.email,
    role: user.role.name,
    permissions,
  };
};

export const registerUser = async (input: RegisterInput): Promise<SafeUser> => {
  const existing = await prisma.user.findUnique({ where: { email: input.email } });
  if (existing) {
    throw new AppError(409, 'Email sudah terdaftar');
  }

  const defaultRole = await prisma.role.findUnique({ where: { name: 'USER' } });
  if (!defaultRole) {
    throw new AppError(500, 'Role default tidak ditemukan');
  }

  const hashed = await hashPassword(input.password);
  const created = await prisma.user.create({
    data: {
      name: input.name,
      email: input.email,
      password: hashed,
      roleId: defaultRole.id,
    },
    include: USER_INCLUDE,
  });

  return toSafeUser(created as any);
};

export interface LoginResult {
  accessToken: string;
  refreshToken: string;
  user: SafeUser;
}

export const loginUser = async (input: LoginInput): Promise<LoginResult> => {
  const user = await prisma.user.findUnique({
    where: { email: input.email },
    include: USER_INCLUDE,
  });
  if (!user) {
    throw new AppError(401, 'Email atau password salah');
  }

  const isValid = await comparePassword(input.password, user.password);
  if (!isValid) {
    throw new AppError(401, 'Email atau password salah');
  }

  const payload = buildJwtPayload(user as any);
  const accessToken = signAccessToken(payload);
  const refreshToken = signRefreshToken(payload);
  const refreshTokenHash = await hashToken(refreshToken);

  await prisma.user.update({
    where: { id: user.id },
    data: { refreshTokenHash },
  });

  return { accessToken, refreshToken, user: toSafeUser(user as any) };
};

export const refreshAccessToken = async (
  refreshToken: string,
): Promise<{ accessToken: string }> => {
  if (!refreshToken) {
    throw new AppError(401, 'Refresh token tidak ditemukan');
  }

  let payload: { sub: string };
  try {
    payload = verifyRefreshToken(refreshToken);
  } catch {
    throw new AppError(401, 'Refresh token tidak valid atau expired');
  }

  const user = await prisma.user.findUnique({
    where: { id: payload.sub },
    include: USER_INCLUDE,
  });
  if (!user || !user.refreshTokenHash) {
    throw new AppError(401, 'Refresh token tidak valid');
  }

  const matches = await compareToken(refreshToken, user.refreshTokenHash);
  if (!matches) {
    throw new AppError(401, 'Refresh token tidak valid');
  }

  const accessToken = signAccessToken(buildJwtPayload(user as any));
  return { accessToken };
};

export const logoutUser = async (userId?: string): Promise<void> => {
  if (!userId) return;
  await prisma.user
    .update({
      where: { id: userId },
      data: { refreshTokenHash: null },
    })
    .catch(() => {
      // Best effort, jangan gagalkan logout kalau user sudah hilang
    });
};

export const getCurrentUser = async (userId: string): Promise<SafeUser> => {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: USER_INCLUDE,
  });
  if (!user) {
    throw new AppError(404, 'User tidak ditemukan');
  }
  return toSafeUser(user as any);
};

// Stub: implementasi pengiriman email tergantung infra masing-masing project.
export const requestPasswordReset = async (_email: string): Promise<void> => {
  // Untuk mencegah email enumeration, response selalu sukses meskipun email tidak ada.
  return;
};

export const resetPassword = async (_token: string, _newPassword: string): Promise<void> => {
  // Stub: implementasi token reset (signed JWT short-lived) dapat ditambahkan sesuai kebutuhan.
  throw new AppError(501, 'Reset password belum diimplementasikan');
};
