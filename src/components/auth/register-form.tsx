'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'next/navigation';
import { useForm, useWatch } from 'react-hook-form';
import { toast } from 'sonner';
import { Field } from '@/components/shared/field';
import { clearToken } from '@/lib/api';
import { authClient } from '@/lib/auth-client';
import { DISTRICTS } from '@/lib/constants';
import { registerSchema } from '@/lib/schemas';

const ACCOUNT_TYPES = [
  { value: 'user', label: 'User (Buyer)', text: 'Order harvests for home' },
  { value: 'operator', label: 'Operator (Farmer group)', text: 'Sell as a farmer group' },
] as const;

export function RegisterForm({ next, startAsOperator }: { next: string; startAsOperator: boolean }) {
  const router = useRouter();
  const { register, handleSubmit, setError, control, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(registerSchema),
    defaultValues: { accountType: startAsOperator ? 'operator' : 'user', farmName: '', name: '', email: '', phone: '', district: '' as never, password: '' },
  });
  const accountType = useWatch({ control, name: 'accountType' });
  const isOperator = accountType === 'operator';

  const submit = handleSubmit(async ({ farmName, ...values }) => {
    // The extra profile fields are declared on the API, so the client library does not know their types.
    const body = { ...values, ...(values.accountType === 'operator' && { farmName }) } as Parameters<typeof authClient.signUp.email>[0];
    const { error } = await authClient.signUp.email(body);
    if (error) {
      if (error.code?.startsWith('USER_ALREADY_EXISTS')) {
        const message = 'That email already has an account. Log in instead.';
        setError('email', { message });
        toast.error(message);
      }
      else if (error.code === 'INVALID_REGISTRATION' && error.message) toast.error(error.message);
      else toast.error('Your account could not be created. Please try again.');
      return;
    }
    clearToken();
    toast.success('Your account is ready');
    router.replace(next);
    router.refresh();
  });

  return (
    <form className="kh-col kh-g24" onSubmit={submit} noValidate>
      <fieldset className="kh-col kh-g8">
        <legend className="kh-lab pb-2">Account type</legend>
        <div className="kh-two gap-3!">
          {ACCOUNT_TYPES.map(({ value, label, text }) => (
            <label key={value} className={`kh-pick ${accountType === value ? 'kh-on' : ''}`}>
              <input type="radio" value={value} {...register('accountType')} />
              <span><span className="kh-b">{label}</span><br /><span className="kh-sm kh-mut">{text}</span></span>
            </label>
          ))}
        </div>
      </fieldset>
      {isOperator && (
        <Field label="Farm or group name" error={errors.farmName?.message} hint="An admin verifies new farms before they can list a batch.">
          {(props) => <input {...props} autoComplete="organization" {...register('farmName')} />}
        </Field>
      )}
      <div className="kh-two">
        <Field label="Full name" error={errors.name?.message}>{(props) => <input {...props} autoComplete="name" {...register('name')} />}</Field>
        <Field label="Email" error={errors.email?.message}>{(props) => <input {...props} type="email" autoComplete="email" {...register('email')} />}</Field>
        <Field label="Phone" error={errors.phone?.message}>{(props) => <input {...props} type="tel" autoComplete="tel" placeholder="01712345678" {...register('phone')} />}</Field>
        <Field label="District" error={errors.district?.message}>
          {(props) => <select {...props} {...register('district')}><option value="">Choose a district</option>{DISTRICTS.map((district) => <option key={district}>{district}</option>)}</select>}
        </Field>
      </div>
      <Field label="Password" error={errors.password?.message} hint="At least 6 characters, with an uppercase and a lowercase letter.">
        {(props) => <input {...props} type="password" autoComplete="new-password" {...register('password')} />}
      </Field>
      <button className="kh-btn kh-xl kh-full" disabled={isSubmitting}>{isSubmitting ? 'Creating your account…' : 'Create account'}</button>
    </form>
  );
}
