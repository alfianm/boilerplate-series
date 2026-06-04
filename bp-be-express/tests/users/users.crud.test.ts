import { describe, expect, it } from 'vitest';
import request from 'supertest';
import { prismaMock } from '../mocks/prisma.mock';
import { createApp } from '../../src/app';
import { signAccessToken } from '../../src/utils/jwt';

const app = createApp();

const adminToken = signAccessToken({ sub: 'admin-1', email: 'admin@example.com', role: 'ADMIN' });
const userToken = signAccessToken({ sub: 'user-1', email: 'user@example.com', role: 'USER' });

describe('Users CRUD', () => {
  it('GET /users tanpa token → 401', async () => {
    const res = await request(app).get('/api/v1/users');
    expect(res.status).toBe(401);
  });

  it('GET /users dengan role USER → 403', async () => {
    const res = await request(app)
      .get('/api/v1/users')
      .set('Authorization', `Bearer ${userToken}`);
    expect(res.status).toBe(403);
  });

  it('GET /users dengan role ADMIN → 200 + meta pagination', async () => {
    prismaMock.user.count.mockResolvedValueOnce(2);
    prismaMock.user.findMany.mockResolvedValueOnce([
      {
        id: 'u1',
        name: 'Jane',
        email: 'jane@example.com',
        roleId: 'r1',
        role: {
          name: 'USER',
          permissions: [],
        },
        isVerified: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        id: 'u2',
        name: 'John',
        email: 'john@example.com',
        roleId: 'r1',
        role: {
          name: 'USER',
          permissions: [],
        },
        isVerified: false,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    ]);

    const res = await request(app)
      .get('/api/v1/users')
      .set('Authorization', `Bearer ${adminToken}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(Array.isArray(res.body.data)).toBe(true);
    expect(res.body.meta).toMatchObject({ page: 1, limit: 10, total: 2, totalPages: 1 });
  });

  it('GET /users/:id sebagai diri sendiri → 200', async () => {
    prismaMock.user.findUnique.mockResolvedValueOnce({
      id: 'user-1',
      name: 'Self',
      email: 'user@example.com',
      roleId: 'r1',
      role: {
        name: 'USER',
        permissions: [],
      },
      isVerified: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    const res = await request(app)
      .get('/api/v1/users/user-1')
      .set('Authorization', `Bearer ${userToken}`);

    expect(res.status).toBe(200);
    expect(res.body.data.user.id).toBe('user-1');
  });

  it('GET /users/:id user lain (bukan ADMIN) → 403', async () => {
    const res = await request(app)
      .get('/api/v1/users/someone-else')
      .set('Authorization', `Bearer ${userToken}`);
    expect(res.status).toBe(403);
  });

  it('DELETE /users/:id sebagai USER → 403', async () => {
    const res = await request(app)
      .delete('/api/v1/users/user-1')
      .set('Authorization', `Bearer ${userToken}`);
    expect(res.status).toBe(403);
  });

  it('DELETE /users/:id sebagai ADMIN → 204', async () => {
    prismaMock.user.findUnique.mockResolvedValueOnce({ id: 'u1' });
    prismaMock.user.delete.mockResolvedValueOnce({});

    const res = await request(app)
      .delete('/api/v1/users/u1')
      .set('Authorization', `Bearer ${adminToken}`);
    expect(res.status).toBe(204);
  });
});
