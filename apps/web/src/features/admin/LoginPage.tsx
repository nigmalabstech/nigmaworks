import { useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useQueryClient } from '@tanstack/react-query';
import { LogIn } from 'lucide-react';
import { adminUserSchema, loginInputSchema, type LoginInput } from '@nigmaworks/shared';
import { Logo } from '@/components/brand/Logo';
import { Button } from '@/components/ui/Button';
import { ApiError } from '@/lib/api';
import { adminRequest, errorMessage } from './api';
import { useNoIndex } from './AdminLayout';
import { adminKeys, useMe } from './hooks';
import { ErrorNote, Loading, TextField } from './ui';
import { ADMIN_TITLE } from './ui';
import { usePageTitle } from '@/hooks/usePageTitle';

export function LoginPage() {
  usePageTitle('Sign in', ADMIN_TITLE);
  useNoIndex();
  const navigate = useNavigate();
  const location = useLocation();
  const qc = useQueryClient();
  const { data: me, isPending } = useMe();
  const [error, setError] = useState<string | null>(null);
  const from = (location.state as { from?: string } | null)?.from ?? '/admin';

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginInput>({ resolver: zodResolver(loginInputSchema) });

  if (isPending) return <Loading label="Checking your session…" />;
  if (me) return <Navigate to={from} replace />;

  const onSubmit = async (data: LoginInput) => {
    setError(null);
    try {
      const admin = await adminRequest('POST', '/auth/login', {
        body: data,
        schema: adminUserSchema,
      });
      qc.setQueryData(adminKeys.me, admin);
      navigate(from, { replace: true });
    } catch (err) {
      setError(
        err instanceof ApiError && err.status === 401
          ? 'That email and password don’t match. Check them and try again.'
          : errorMessage(err),
      );
    }
  };

  return (
    <main className="flex min-h-dvh items-center justify-center bg-surface-tint/40 px-4 py-12">
      <div className="w-full max-w-sm rounded-3xl border border-border bg-surface p-8 shadow-sm">
        <Logo title="NigmaWorks" className="mx-auto h-12 w-auto" />
        <h1 className="mt-6 text-center text-2xl font-bold">Sign in to the admin</h1>
        <form noValidate onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-5">
          <TextField
            id="login-email"
            label="Email"
            type="email"
            autoComplete="username"
            error={errors.email?.message}
            {...register('email')}
          />
          <TextField
            id="login-password"
            label="Password"
            type="password"
            autoComplete="current-password"
            error={errors.password?.message}
            {...register('password')}
          />
          <ErrorNote message={error} />
          <Button type="submit" className="w-full" disabled={isSubmitting}>
            <LogIn aria-hidden="true" className="size-4" />
            {isSubmitting ? 'Signing in…' : 'Sign in'}
          </Button>
        </form>
        <p className="mt-6 text-center text-sm text-muted">
          Forgot your password? Reset it with <code>npm run admin:create</code> on the server.
        </p>
      </div>
    </main>
  );
}
