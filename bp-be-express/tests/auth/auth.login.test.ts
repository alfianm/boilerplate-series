import { describe, expect, it } from 'vitest';
import request from 'supertest';
import bcrypt from 'bcryptjs';
import { prismaMock } from '../mocks/prisma.mock';
import { createApp } from '../../src/app';

const app = createApp();

describe('POST /api/v1/auth/login', () => {
  it('mengembalikan 401 jika email tidak ditemukan', async () => {
    prismaMock.user.findUnique.mockResolvedValueOnce(null);

    const res = await request(app).post('/api/v1/auth/login').send({
      email: 'ghost@example.com',
      password: 'WhateverPass1',
    });

    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
    expect(res.body.message).toMatch(/email atau password salah/i);
  });

  it('mengembalikan 401 jika password salah', async () => {
    const hashed = await bcrypt.hash('Password123!', 12);
    prismaMock.user.findUnique.mockResolvedValueOnce({
      id: 'u1',
      email: 'jane@example.com',
      password: hashed,
      roleId: 'r1',
      role: {
        name: 'USER',
        permissions: [],
      },
      isVerified: true,
      refreshTokenHash: null,
      name: 'Jane',
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    const res = await request(app).post('/api/v1/auth/login').send({
      email: 'jane@example.com',
      password: 'PasswordSalah1',
    });

    expect(res.status).toBe(401);
    expect(res.body.message).toMatch(/email atau password salah/i);
  });

  it('mengembalikan 200 + accessToken + cookie refreshToken jika berhasil', async () => {
    const hashed = await bcrypt.hash('Password123!', 12);
    prismaMock.user.findUnique.mockResolvedValueOnce({
      id: 'u1',
      email: 'jane@example.com',
      password: hashed,
      roleId: 'r1',
      role: {
        name: 'USER',
        permissions: [],
      },
      isVerified: true,
      refreshTokenHash: null,
      name: 'Jane',
      createdAt: new Date(),
      updatedAt: new Date(),
    });
    prismaMock.user.update.mockResolvedValueOnce({});

    const res = await request(app).post('/api/v1/auth/login').send({
      email: 'jane@example.com',
      password: 'Password123!',
    });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.accessToken).toEqual(expect.any(String));
    expect(res.body.data.user.email).toBe('jane@example.com');
    expect(res.body.data.user.password).toBeUndefined();

    const cookies = res.headers['set-cookie'];
    const cookieHeader = Array.isArray(cookies) ? cookies.join(';') : (cookies ?? '');
    expect(cookieHeader).toMatch(/refreshToken=/);
    expect(cookieHeader).toMatch(/HttpOnly/i);
  });
});
