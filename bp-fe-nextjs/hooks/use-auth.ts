'use client';

import { useRouter } from 'next/navigation';
import { useCallback } from 'react';
import { toast } from 'sonner';

import { extractErrorMessage } from '@/lib/api-client';
import { authService } from '@/services/auth.service';
import { useAuthStore } from '@/store/auth.store';
import type { LoginPayload, RegisterPayload } from '@/types/auth.types';

export function useAuth() {
  const router = useRouter();

  const user = useAuthStore((state) => state.user);
  const accessToken = useAuthStore((state) => state.accessToken);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const isLoading = useAuthStore((state) => state.isLoading);
  const isHydrated = useAuthStore((state) => state.isHydrated);

  const setAccessToken = useAuthStore((state) => state.setAccessToken);
  const setUser = useAuthStore((state) => state.setUser);
  const setLoading = useAuthStore((state) => state.setLoading);
  const reset = useAuthStore((state) => state.reset);

  const login = useCallback(
    async (payload: LoginPayload) => {
      setLoading(true);
      try {
        const res = await authService.login(payload);
        if (!res.success) throw new Error(res.message);
        setAccessToken(res.data.accessToken);
        setUser(res.data.user);
        toast.success(res.message ?? 'Login berhasil');
        return res.data.user;
      } catch (error) {
        toast.error(extractErrorMessage(error, 'Login gagal'));
        throw error;
      } finally {
        setLoading(false);
      }
    },
    [setAccessToken, setLoading, setUser],
  );

  const register = useCallback(
    async (payload: RegisterPayload) => {
      setLoading(true);
      try {
        const res = await authService.register(payload);
        if (!res.success) throw new Error(res.message);
        toast.success(res.message ?? 'Registrasi berhasil. Silakan login.');
        return res.data.user;
      } catch (error) {
        toast.error(extractErrorMessage(error, 'Registrasi gagal'));
        throw error;
      } finally {
        setLoading(false);
      }
    },
    [setLoading],
  );

  const logout = useCallback(async () => {
    setLoading(true);
    try {
      await authService.logout();
    } catch {
      // Tetap reset state lokal walau request gagal
    } finally {
      reset();
      setLoading(false);
      router.replace('/login');
    }
  }, [reset, router, setLoading]);

  const hasPermission = useCallback(
    (permission: string) => {
      if (user?.role === 'ADMIN') return true;
      return user?.permissions?.includes(permission) ?? false;
    },
    [user],
  );

  const isAdmin = useCallback(() => {
    return user?.role === 'ADMIN';
  }, [user]);

  return {
    user,
    accessToken,
    isAuthenticated,
    isLoading,
    isHydrated,
    login,
    register,
    logout,
    hasPermission,
    isAdmin,
  };
}
