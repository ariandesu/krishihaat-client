'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm, useWatch } from 'react-hook-form';
import { toast } from 'sonner';
import { z } from 'zod';
import { AvatarBadge } from '@/components/shared/avatar-badge';
import { Field } from '@/components/shared/field';
import { PhotoField } from '@/components/shared/photo-field';
import { StatusBadge } from '@/components/shared/status-badge';
import { api } from '@/lib/api';
import { useAccount } from '@/lib/auth-client';
import { ROLE_LABEL } from '@/lib/config';
import { DISTRICTS } from '@/lib/constants';
import { ApiError, errorMessage } from '@/lib/errors';
import { phoneSchema } from '@/lib/schemas';
import type { User } from '@/lib/types';

// The API checks all of this again. These rules only give faster answers.
const profileSchema = z.object({
  name: z.string().trim().min(2, 'Enter your name').max(80, 'That name is too long'),
  image: z
    .string()
    .refine((value) => value === '' || (URL.canParse(value) && new URL(value).protocol === 'https:'), 'Enter a valid https image URL'),
  phone: phoneSchema,
  district: z.enum(DISTRICTS, 'Choose a district'),
  address: z.string().trim().max(300, 'Address must be 300 characters or less'),
  farmName: z.string().trim().max(80, 'That name is too long'),
});

type ProfileValues = z.infer<typeof profileSchema>;

/** The account form. Only the fields that really changed go to the API. */
export function ProfileForm({ user, onSaved }: { user: User; onSaved: () => void }) {
  const { refresh } = useAccount();
  const {
    register,
    handleSubmit,
    setValue,
    control,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<ProfileValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: user.name,
      image: user.image ?? '',
      phone: user.phone ?? '',
      district: user.district ?? ('' as never),
      address: user.address ?? '',
      farmName: user.farmName ?? '',
    },
  });

  const isOperator = user.role === 'operator';
  const photo = useWatch({ control, name: 'image' });
  const name = useWatch({ control, name: 'name' });

  const save = handleSubmit(async (values) => {
    const patch: Partial<Record<keyof ProfileValues, string>> = {};
    if (values.name !== user.name) patch.name = values.name;
    if (values.image !== (user.image ?? '')) patch.image = values.image;
    if (values.phone !== (user.phone ?? '')) patch.phone = values.phone;
    if (values.district !== (user.district ?? '')) patch.district = values.district;
    if (values.address !== (user.address ?? '')) patch.address = values.address;
    if (isOperator && values.farmName !== (user.farmName ?? '')) patch.farmName = values.farmName;

    if (Object.keys(patch).length === 0) {
      toast('No changes to save');
      return;
    }

    try {
      await api<User>('/users/me', { method: 'PATCH', body: patch });
      toast.success('Your profile has been updated');
      onSaved();
      await refresh();
    } catch (error) {
      if (error instanceof ApiError) {
        for (const [field, message] of Object.entries(error.fields)) {
          if (field === 'name' || field === 'image' || field === 'phone' || field === 'district' || field === 'address' || field === 'farmName') {
            setError(field, { message });
          }
        }
      }
      toast.error(errorMessage(error));
    }
  });

  return (
    <div className="kh-row kh-split items-start">
      <form className="kh-panel kh-pad kh-col kh-g24 kh-grow" onSubmit={save} noValidate>
        <div className="kh-two">
          <Field label="Full name" error={errors.name?.message}>
            {(props) => <input {...props} {...register('name')} />}
          </Field>
          {isOperator && (
            <Field label="Farm name" error={errors.farmName?.message}>
              {(props) => <input {...props} {...register('farmName')} />}
            </Field>
          )}
          <Field label="Phone" error={errors.phone?.message}>
            {(props) => <input {...props} type="tel" {...register('phone')} />}
          </Field>
          <Field label="District" error={errors.district?.message}>
            {(props) => (
              <select {...props} {...register('district')}>
                <option value="">Choose a district</option>
                {DISTRICTS.map((district) => <option key={district}>{district}</option>)}
              </select>
            )}
          </Field>
          <Field label={isOperator ? 'Farm address' : 'Delivery address'} error={errors.address?.message}>
            {(props) => <input {...props} {...register('address')} />}
          </Field>
          <Field label="Email">
            {(props) => <input {...props} type="email" value={user.email} readOnly />}
          </Field>
          <Field label="Role">
            {(props) => <input {...props} value={ROLE_LABEL[user.role]} readOnly />}
          </Field>
        </div>
        <button type="submit" className="kh-btn self-start" disabled={isSubmitting}>{isSubmitting ? 'Saving…' : 'Save changes'}</button>
      </form>
      <aside className="kh-panel kh-pad kh-col kh-g16 w-[280px] flex-none items-center text-center">
        <AvatarBadge name={name || user.name} image={photo} large />
        <PhotoField label="Photo" value={photo} onChange={(url) => setValue('image', url)} error={errors.image?.message} />
        {isOperator && <StatusBadge status={user.isVerified ? 'verified' : 'waiting'} />}
      </aside>
    </div>
  );
}