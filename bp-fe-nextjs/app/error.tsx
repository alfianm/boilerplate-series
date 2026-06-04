'use client';

import { useEffect } from 'react';

import { Button } from '@/components/ui/button';

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="flex min-h-svh flex-col items-center justify-center gap-4 px-4 text-center">
      <h1 className="text-3xl font-semibold tracking-tight">Terjadi kesalahan</h1>
      <p className="max-w-md text-sm text-muted-foreground">
        {error.message || 'Sesuatu tidak berjalan sebagaimana mestinya.'}
      </p>
      <Button onClick={() => reset()}>Coba lagi</Button>
    </div>
  );
}
