'use client';

import { useEffect, useRef, type ReactNode } from 'react';

import { authService } from '@/services/auth.service';
import { useAuthStore } from '@/store/auth.store';

export function AuthProvider({ children }: { children: ReactNode }) {
  const setAccessToken = useAuthStore((state) => state.setAccessToken);
  const setUser = useAuthStore((state) => state.setUser);
  const setHydrated = useAuthStore((state) => state.setHydrated);
  const reset = useAuthStore((state) => state.reset);
  const initialized = useRef(false);

  useEffect(() => {
    if (initialized.current) return;
    initialized.current = true;

    let cancelled = false;

    const bootstrap = async () => {
      try {
        const refreshRes = await authService.refresh();
        if (cancelled) return;
        if (refreshRes.success && refreshRes.data?.accessToken) {
          setAccessToken(refreshRes.data.accessToken);
          const meRes = await authService.getMe();
          if (cancelled) return;
          if (meRes.success) setUser(meRes.data.user);
        } else {
          reset();
        }
      } catch {
        if (!cancelled) reset();
      } finally {
        if (!cancelled) setHydrated(true);
      }
    };

    void bootstrap();

    return () => {
      cancelled = true;
    };
  }, [reset, setAccessToken, setHydrated, setUser]);

  return <>{children}</>;
}
