import { describe, expect, it } from 'vitest';
import request from 'supertest';
import bcrypt from 'bcryptjs';
import { prismaMock } from '../mocks/prisma.mock';
import { createApp } from '../../src/app';
import { signRefreshToken } from '../../src/utils/jwt';

const app = createApp();

describe('POST /api/v1/auth/refresh', () => {
  it('mengembalikan 401 jika tidak ada cookie refreshToken', async () => {
    const res = await request(app).post('/api/v1/auth/refresh').send();
    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
  });

  it('mengembalikan 401 jika refreshToken tidak match dengan hash di DB', async () => {
    const refreshToken = signRefreshToken({ sub: 'u1', email: 'jane@example.com', role: 'USER' });
    prismaMock.user.findUnique.mockResolvedValueOnce({
      id: 'u1',
      email: 'jane@example.com',
      roleId: 'r1',
      role: {
        name: 'USER',
        permissions: [],
      },
      refreshTokenHash: await bcrypt.hash('TOKEN-LAMA-BEDA', 12),
      password: 'x',
      name: 'Jane',
      isVerified: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    const res = await request(app)
      .post('/api/v1/auth/refresh')
      .set('Cookie', [`refreshToken=${refreshToken}`])
      .send();

    expect(res.status).toBe(401);
  });

  it('mengembalikan accessToken baru jika refreshToken valid dan match', async () => {
    const refreshToken = signRefreshToken({ sub: 'u1', email: 'jane@example.com', role: 'USER' });
    const refreshHash = await bcrypt.hash(refreshToken, 12);

    prismaMock.user.findUnique.mockResolvedValueOnce({
      id: 'u1',
      email: 'jane@example.com',
      roleId: 'r1',
      role: {
        name: 'USER',
        permissions: [],
      },
      refreshTokenHash: refreshHash,
      password: 'x',
      name: 'Jane',
      isVerified: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    const res = await request(app)
      .post('/api/v1/auth/refresh')
      .set('Cookie', [`refreshToken=${refreshToken}`])
      .send();

    expect(res.status).toBe(200);
    expect(res.body.data.accessToken).toEqual(expect.any(String));
  });
});
