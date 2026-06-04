import type { ReactNode } from 'react';

import { ProtectedShell } from '@/components/layouts/protected-shell';

export const dynamic = 'force-dynamic';

export default function ProtectedLayout({ children }: { children: ReactNode }) {
  return <ProtectedShell>{children}</ProtectedShell>;
}
