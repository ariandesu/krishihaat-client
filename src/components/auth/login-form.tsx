'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { Field } from '@/components/shared/field';
import { clearToken } from '@/lib/api';
import { authClient } from '@/lib/auth-client';
import { loginSchema } from '@/lib/schemas';

export function LoginForm({ next }: { next: string }) {
  const router = useRouter();
  const { register, handleSubmit, setError, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });

  const submit = handleSubmit(async (values) => {
    const { error } = await authClient.signIn.email(values);
    if (error) {
      const message = error.status === 401 ? 'That email and password do not match. Try again.'
        : error.status === 429 ? 'Too many attempts. Please wait a minute and try again.'
        : 'You could not be logged in. Please try again.';
      setError('password', { message });
      toast.error(message);
      return;
    }
    clearToken();
    toast.success('You are logged in');
    router.replace(next);
    router.refresh();
  });

  return (
    <form className="kh-col kh-g24" onSubmit={submit} noValidate>
      <Field label="Email" error={errors.email?.message}>{(props) => <input {...props} type="email" autoComplete="email" {...register('email')} />}</Field>
      <Field label="Password" error={errors.password?.message}>{(props) => <input {...props} type="password" autoComplete="current-password" {...register('password')} />}</Field>
      <button className="kh-btn kh-xl kh-full" disabled={isSubmitting}>{isSubmitting ? 'Logging in…' : 'Log in'}</button>
    </form>
  );
}
