import type { Metadata } from 'next';

import { ForgotPasswordForm } from '@/components/forms/forgot-password-form';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';

export const metadata: Metadata = { title: 'Lupa password' };

export default function ForgotPasswordPage() {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-xl">Lupa password</CardTitle>
        <CardDescription>
          Masukkan email kamu, kami akan kirim link untuk reset password.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <ForgotPasswordForm />
      </CardContent>
    </Card>
  );
}
