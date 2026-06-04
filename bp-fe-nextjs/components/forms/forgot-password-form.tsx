'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { z } from 'zod';

import { Button } from '@/components/ui/button';
import { FormError } from '@/components/ui/form-error';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { extractErrorMessage } from '@/lib/api-client';
import { authService } from '@/services/auth.service';

const forgotSchema = z.object({
  email: z.string().min(1, 'Email wajib diisi').email('Email tidak valid'),
});

type ForgotValues = z.infer<typeof forgotSchema>;

export function ForgotPasswordForm() {
  const form = useForm<ForgotValues>({
    resolver: zodResolver(forgotSchema),
    defaultValues: { email: '' },
  });

  const onSubmit = async (values: ForgotValues) => {
    try {
      const res = await authService.forgotPassword(values);
      toast.success(res.message ?? 'Link reset password sudah dikirim ke email kamu.');
      form.reset();
    } catch (error) {
      toast.error(extractErrorMessage(error, 'Gagal mengirim link reset password'));
    }
  };

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col gap-4" noValidate>
      <div className="flex flex-col gap-2">
        <Label htmlFor="email">Email</Label>
        <Input
          id="email"
          type="email"
          autoComplete="email"
          placeholder="kamu@contoh.com"
          {...form.register('email')}
          aria-invalid={!!form.formState.errors.email}
        />
        <FormError message={form.formState.errors.email?.message} />
      </div>

      <Button type="submit" loading={form.formState.isSubmitting}>
        Kirim link reset
      </Button>

      <p className="text-center text-sm text-muted-foreground">
        Ingat password kamu?{' '}
        <Link href="/login" className="font-medium text-foreground hover:underline">
          Masuk
        </Link>
      </p>
    </form>
  );
}
