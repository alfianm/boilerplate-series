import { describe, expect, it, vi } from 'vitest';
import request from 'supertest';
import { prismaMock } from '../mocks/prisma.mock';
import { createApp } from '../../src/app';

const app = createApp();

describe('POST /api/v1/auth/register', () => {
  it('mengembalikan 400 jika body tidak valid', async () => {
    const res = await request(app).post('/api/v1/auth/register').send({
      name: '',
      email: 'bukan-email',
      password: '123',
    });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(Array.isArray(res.body.errors)).toBe(true);
    expect(res.body.errors.length).toBeGreaterThan(0);
  });

  it('mengembalikan 409 jika email sudah terdaftar', async () => {
    prismaMock.user.findUnique.mockResolvedValueOnce({
      id: 'u1',
      email: 'jane@example.com',
    });

    const res = await request(app).post('/api/v1/auth/register').send({
      name: 'Jane',
      email: 'jane@example.com',
      password: 'Password123!',
    });

    expect(res.status).toBe(409);
    expect(res.body.success).toBe(false);
    expect(res.body.message).toMatch(/sudah terdaftar/i);
  });

  it('mengembalikan 201 dan user (tanpa password) jika berhasil', async () => {
    prismaMock.user.findUnique.mockResolvedValueOnce(null);
    prismaMock.role.findUnique.mockResolvedValueOnce({
      id: 'r1',
      name: 'USER',
      description: 'Pengguna biasa',
      createdAt: new Date(),
      updatedAt: new Date(),
    });
    prismaMock.user.create.mockResolvedValueOnce({
      id: 'u1',
      name: 'Jane',
      email: 'jane@example.com',
      password: 'HASHED',
      roleId: 'r1',
      role: {
        name: 'USER',
        permissions: [],
      },
      isVerified: false,
      refreshTokenHash: null,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    const res = await request(app).post('/api/v1/auth/register').send({
      name: 'Jane',
      email: 'jane@example.com',
      password: 'Password123!',
    });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.user.email).toBe('jane@example.com');
    expect(res.body.data.user.password).toBeUndefined();
    expect(res.body.data.user.refreshTokenHash).toBeUndefined();
    expect(prismaMock.user.create).toHaveBeenCalledOnce();
  });
});

vi.hoisted(() => {});
