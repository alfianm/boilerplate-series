'use client';

import { CalendarDays, ShieldCheck, UserRound } from 'lucide-react';

import { PageHeader } from '@/components/layouts/page-header';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useAuth } from '@/hooks/use-auth';

function formatDate(value: string | undefined): string {
  if (!value) return '-';
  try {
    return new Intl.DateTimeFormat('id-ID', {
      dateStyle: 'long',
    }).format(new Date(value));
  } catch {
    return value;
  }
}

export default function DashboardPage() {
  const { user } = useAuth();

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col">
      <PageHeader
        title={`Selamat datang${user?.name ? `, ${user.name}` : ''}`}
        description="Ini adalah dashboard kamu. Tambah modul atau widget sesuai kebutuhan project."
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Email
            </CardTitle>
            <UserRound className="size-4 text-muted-foreground" aria-hidden="true" />
          </CardHeader>
          <CardContent>
            <p className="truncate text-base font-semibold">{user?.email ?? '-'}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Role
            </CardTitle>
            <ShieldCheck className="size-4 text-muted-foreground" aria-hidden="true" />
          </CardHeader>
          <CardContent>
            <p className="text-base font-semibold">{user?.role ?? '-'}</p>
            <p className="text-xs text-muted-foreground">
              {user?.isVerified ? 'Akun terverifikasi' : 'Akun belum terverifikasi'}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Bergabung
            </CardTitle>
            <CalendarDays className="size-4 text-muted-foreground" aria-hidden="true" />
          </CardHeader>
          <CardContent>
            <p className="text-base font-semibold">{formatDate(user?.createdAt)}</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
