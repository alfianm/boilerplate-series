import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { authToken } from '@/lib/auth-token';
import { useAuthStore } from '@/store/auth.store';
import type { User } from '@/types/auth.types';

const sampleUser: User = {
  id: 'user-1',
  name: 'Jane',
  email: 'jane@example.com',
  role: 'USER',
  isVerified: true,
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-01T00:00:00.000Z',
};

beforeEach(() => {
  useAuthStore.getState().reset();
});

afterEach(() => {
  authToken.clear();
});

describe('useAuthStore', () => {
  it('default state tidak terautentikasi', () => {
    const state = useAuthStore.getState();
    expect(state.user).toBeNull();
    expect(state.accessToken).toBeNull();
    expect(state.isAuthenticated).toBe(false);
  });

  it('set access token mengubah authenticated dan auth-token holder', () => {
    useAuthStore.getState().setAccessToken('token-x');
    expect(useAuthStore.getState().accessToken).toBe('token-x');
    expect(useAuthStore.getState().isAuthenticated).toBe(true);
    expect(authToken.get()).toBe('token-x');
  });

  it('reset menghapus user, token, dan auth-token holder', () => {
    const store = useAuthStore.getState();
    store.setAccessToken('token-x');
    store.setUser(sampleUser);
    store.reset();
    const after = useAuthStore.getState();
    expect(after.user).toBeNull();
    expect(after.accessToken).toBeNull();
    expect(after.isAuthenticated).toBe(false);
    expect(authToken.get()).toBeNull();
  });
});
