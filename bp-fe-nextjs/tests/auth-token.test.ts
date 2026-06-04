import { afterEach, describe, expect, it, vi } from 'vitest';

import { authToken } from '@/lib/auth-token';

afterEach(() => {
  authToken.clear();
});

describe('authToken', () => {
  it('mengembalikan null secara default', () => {
    expect(authToken.get()).toBeNull();
  });

  it('menyimpan dan menghapus token', () => {
    authToken.set('abc');
    expect(authToken.get()).toBe('abc');
    authToken.clear();
    expect(authToken.get()).toBeNull();
  });

  it('memberi tahu listener saat token berubah', () => {
    const listener = vi.fn();
    const unsubscribe = authToken.subscribe(listener);
    authToken.set('token-1');
    authToken.clear();
    expect(listener).toHaveBeenCalledTimes(2);
    expect(listener).toHaveBeenNthCalledWith(1, 'token-1');
    expect(listener).toHaveBeenNthCalledWith(2, null);
    unsubscribe();
  });
});
