'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { z } from 'zod';

import { Button } from '@/components/ui/button';
import { FormError } from '@/components/ui/form-error';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { extractErrorMessage } from '@/lib/api-client';
import { usersService } from '@/services/users.service';
import { useAuthStore } from '@/store/auth.store';
import type { User } from '@/types/auth.types';

const profileSchema = z.object({
  name: z.string().min(2, 'Nama minimal 2 karakter').max(80, 'Nama terlalu panjang'),
  email: z.string().min(1, 'Email wajib diisi').email('Email tidak valid'),
});

type ProfileValues = z.infer<typeof profileSchema>;

interface ProfileFormProps {
  user: User;
}

export function ProfileForm({ user }: ProfileFormProps) {
  const setUser = useAuthStore((state) => state.setUser);

  const form = useForm<ProfileValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: user.name ?? '',
      email: user.email,
    },
  });

  useEffect(() => {
    form.reset({ name: user.name ?? '', email: user.email });
  }, [form, user]);

  const onSubmit = async (values: ProfileValues) => {
    try {
      const res = await usersService.updateUser(user.id, values);
      if (!res.success) throw new Error(res.message);
      setUser(res.data.user);
      toast.success(res.message ?? 'Profil berhasil diperbarui');
    } catch (error) {
      toast.error(extractErrorMessage(error, 'Gagal memperbarui profil'));
    }
  };

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col gap-4" noValidate>
      <div className="flex flex-col gap-2">
        <Label htmlFor="name">Nama</Label>
        <Input
          id="name"
          autoComplete="name"
          {...form.register('name')}
          aria-invalid={!!form.formState.errors.name}
        />
        <FormError message={form.formState.errors.name?.message} />
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="email">Email</Label>
        <Input
          id="email"
          type="email"
          autoComplete="email"
          {...form.register('email')}
          aria-invalid={!!form.formState.errors.email}
        />
        <FormError message={form.formState.errors.email?.message} />
      </div>

      <div className="flex justify-end">
        <Button
          type="submit"
          loading={form.formState.isSubmitting}
          disabled={!form.formState.isDirty}
        >
          Simpan perubahan
        </Button>
      </div>
    </form>
  );
}
