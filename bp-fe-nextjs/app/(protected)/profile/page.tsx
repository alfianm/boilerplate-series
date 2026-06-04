'use client';

import { Loader2 } from 'lucide-react';

import { ProfileForm } from '@/components/forms/profile-form';
import { PageHeader } from '@/components/layouts/page-header';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { useAuth } from '@/hooks/use-auth';

export default function ProfilePage() {
  const { user } = useAuth();

  if (!user) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center">
        <Loader2 className="size-5 animate-spin text-muted-foreground" aria-hidden="true" />
      </div>
    );
  }

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col">
      <PageHeader
        title="Profile"
        description="Kelola informasi akun kamu."
      />

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Informasi akun</CardTitle>
          <CardDescription>Update nama dan email kamu.</CardDescription>
        </CardHeader>
        <CardContent>
          <ProfileForm user={user} />
        </CardContent>
      </Card>
    </div>
  );
}
