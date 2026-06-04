import type { CookieOptions, RequestHandler } from 'express';
import { env, isProduction } from '../../config/env';
import { sendSuccess } from '../../utils/response';
import {
  getCurrentUser,
  loginUser,
  logoutUser,
  refreshAccessToken,
  registerUser,
  requestPasswordReset,
  resetPassword,
} from './auth.service';

const REFRESH_COOKIE_NAME = 'refreshToken';

const parseDurationToMs = (input: string): number => {
  const trimmed = input.trim();
  const match = /^(\d+)\s*([smhdw])?$/i.exec(trimmed);
  if (!match) {
    const asNumber = Number(trimmed);
    return Number.isFinite(asNumber) ? asNumber : 7 * 24 * 60 * 60 * 1000;
  }
  const value = Number.parseInt(match[1] ?? '0', 10);
  const unit = (match[2] ?? 's').toLowerCase();
  const multipliers: Record<string, number> = {
    s: 1000,
    m: 60 * 1000,
    h: 60 * 60 * 1000,
    d: 24 * 60 * 60 * 1000,
    w: 7 * 24 * 60 * 60 * 1000,
  };
  return value * (multipliers[unit] ?? 1000);
};

const buildRefreshCookieOptions = (): CookieOptions => ({
  httpOnly: true,
  secure: env.COOKIE_SECURE || isProduction,
  sameSite: env.COOKIE_SAME_SITE,
  path: '/',
  maxAge: parseDurationToMs(env.JWT_REFRESH_EXPIRES_IN),
});

export const register: RequestHandler = async (req, res, next) => {
  try {
    const user = await registerUser(req.body);
    sendSuccess(res, {
      statusCode: 201,
      message: 'Registrasi berhasil',
      data: { user },
    });
  } catch (error) {
    next(error);
  }
};

export const login: RequestHandler = async (req, res, next) => {
  try {
    const { accessToken, refreshToken, user } = await loginUser(req.body);
    res.cookie(REFRESH_COOKIE_NAME, refreshToken, buildRefreshCookieOptions());
    sendSuccess(res, {
      statusCode: 200,
      message: 'Login berhasil',
      data: { accessToken, user },
    });
  } catch (error) {
    next(error);
  }
};

export const refresh: RequestHandler = async (req, res, next) => {
  try {
    const refreshToken = req.cookies?.[REFRESH_COOKIE_NAME] as string | undefined;
    const { accessToken } = await refreshAccessToken(refreshToken ?? '');
    sendSuccess(res, {
      statusCode: 200,
      message: 'Token diperbarui',
      data: { accessToken },
    });
  } catch (error) {
    next(error);
  }
};

export const logout: RequestHandler = async (req, res, next) => {
  try {
    await logoutUser(req.user?.id);
    res.clearCookie(REFRESH_COOKIE_NAME, { path: '/' });
    res.status(204).end();
  } catch (error) {
    next(error);
  }
};

export const me: RequestHandler = async (req, res, next) => {
  try {
    const user = await getCurrentUser(req.user!.id);
    sendSuccess(res, {
      statusCode: 200,
      message: 'Data user berhasil diambil',
      data: { user },
    });
  } catch (error) {
    next(error);
  }
};

export const forgotPassword: RequestHandler = async (req, res, next) => {
  try {
    await requestPasswordReset(req.body.email);
    sendSuccess(res, {
      statusCode: 200,
      message: 'Jika email terdaftar, instruksi reset password akan dikirim',
      data: {},
    });
  } catch (error) {
    next(error);
  }
};

export const resetPasswordHandler: RequestHandler = async (req, res, next) => {
  try {
    await resetPassword(req.body.token, req.body.password);
    sendSuccess(res, {
      statusCode: 200,
      message: 'Password berhasil di-reset',
      data: {},
    });
  } catch (error) {
    next(error);
  }
};
