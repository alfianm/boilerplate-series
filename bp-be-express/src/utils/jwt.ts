import jwt, { type JwtPayload as JwtBasePayload, type SignOptions } from 'jsonwebtoken';
import { env } from '../config/env';
import type { JwtPayload } from '../types/common.types';

const ACCESS_OPTIONS: SignOptions = {
  expiresIn: env.JWT_ACCESS_EXPIRES_IN as SignOptions['expiresIn'],
};

const REFRESH_OPTIONS: SignOptions = {
  expiresIn: env.JWT_REFRESH_EXPIRES_IN as SignOptions['expiresIn'],
};

export const signAccessToken = (payload: JwtPayload): string => {
  return jwt.sign(payload, env.JWT_ACCESS_SECRET, ACCESS_OPTIONS);
};

export const signRefreshToken = (payload: JwtPayload): string => {
  return jwt.sign(payload, env.JWT_REFRESH_SECRET, REFRESH_OPTIONS);
};

export const verifyAccessToken = (token: string): JwtPayload & JwtBasePayload => {
  return jwt.verify(token, env.JWT_ACCESS_SECRET) as JwtPayload & JwtBasePayload;
};

export const verifyRefreshToken = (token: string): JwtPayload & JwtBasePayload => {
  return jwt.verify(token, env.JWT_REFRESH_SECRET) as JwtPayload & JwtBasePayload;
};
