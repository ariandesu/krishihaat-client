'use client';

import { Brain, LoaderCircle } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { api } from '@/lib/api';
import { mutate } from 'swr';
import { ApiError, errorMessage } from '@/lib/errors';
import { toast } from 'sonner';
import { DISTRICTS, type District } from '@/lib/constants';
import { Field } from '@/components/shared/field';
import { PhotoField } from '@/components/shared/photo-field';
import { LoadError } from '@/components/shared/states';
import { useApi } from '@/lib/use-api';
import type { Crop } from '@/lib/types';

const tomorrow = new Date();
tomorrow.setDate(tomorrow.getDate() + 1);
const minDate = tomorrow.toISOString().split('T')[0];

const districtEnum = z.enum(DISTRICTS, 'Choose a district');

export const batchSchema = z.object({
  cropId: z.string().min(1, 'Choose a crop'),
  title: z.string().trim().min(2, 'Enter a title').max(120, 'Title is too long'),
  description: z.string().trim().min(10, 'Write a description').max(500, 'Description is too long'),
  image: z.string().min(1, 'Add a photo'),
  district: districtEnum,
  harvestDate: z.string().min(1, 'Choose a harvest date').refine((value) => value >= minDate, 'Harvest date must be in the future'),
  totalKg: z.number().int('Total kg must be a whole number').min(1, 'At least 1 kg'),
  pricePerKg: z.number().min(1, 'Price must be at least ৳1'),
  minOrderKg: z.number().int('Minimum order must be a whole number').min(1, 'At least 1 kg'),
  deliveryCharge: z.number().min(0, 'Delivery charge cannot be negative'),
});

export type BatchFormData = z.infer<typeof batchSchema>;

const FIELD_NAMES = ['cropId', 'title', 'description', 'image', 'district', 'harvestDate', 'totalKg', 'pricePerKg', 'minOrderKg', 'deliveryCharge'] as const;

interface BatchFormProps {
  initialData?: Partial<BatchFormData> & { _id?: string };
  onSuccess?: () => void;
  isEditing?: boolean;
  soldKg?: number;
}

export function BatchForm({ initialData, onSuccess, isEditing = false, soldKg = 0 }: BatchFormProps) {
  const [aiLoading, setAiLoading] = useState(false);
  const cropsApi = useApi<Crop[]>('/crops?all=false');
  const crops = useMemo(
    () => (cropsApi.data ?? []).filter((crop) => crop.isActive).map((crop) => ({ _id: crop._id, name: crop.name })),
    [cropsApi.data],
  );
  const cropsLoading = cropsApi.isLoading;

  const schema = useMemo(
    () =>
      batchSchema.superRefine((data, ctx) => {
        if (isEditing && data.totalKg < soldKg) {
          ctx.addIssue({ code: 'custom', path: ['totalKg'], message: 'Total kg cannot be less than the kg already sold' });
        }
      }),
    [isEditing, soldKg],
  );

  const {
    register,
    handleSubmit,
    setValue,
    setError,
    control,
    formState: { errors, isSubmitting },
  } = useForm<BatchFormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      cropId: initialData?.cropId ?? '',
      title: initialData?.title ?? '',
      description: initialData?.description ?? '',
      image: initialData?.image ?? '',
      district: (initialData?.district as District) ?? undefined,
      harvestDate: initialData?.harvestDate ?? '',
      totalKg: initialData?.totalKg ?? 1,
      pricePerKg: initialData?.pricePerKg ?? 1,
      minOrderKg: initialData?.minOrderKg ?? 1,
      deliveryCharge: initialData?.deliveryCharge ?? 0,
    },
    mode: 'onChange',
  });

  const cropId = useWatch({ control, name: 'cropId' });
  const district = useWatch({ control, name: 'district' });
  const title = useWatch({ control, name: 'title' });
  const image = useWatch({ control, name: 'image' });

  const writeWithAi = async () => {
    if (!cropId || !district) return;
    setAiLoading(true);
    try {
      const { description } = await api<{ description: string }>('/ai/batch-description', {
        method: 'POST',
        body: { crop: crops.find((c) => c._id === cropId)?.name ?? '', district, keywords: title },
      });
      setValue('description', description, { shouldValidate: true });
      toast.success('Description written');
    } catch (error) {
      toast.error(errorMessage(error));
    } finally {
      setAiLoading(false);
    }
  };

  const onSubmit = async (data: BatchFormData) => {
    try {
      const endpoint = isEditing && initialData?._id ? `/batches/${initialData._id}` : '/batches';
      const method = isEditing ? 'PATCH' : 'POST';
      // Send harvest date in Bangladesh timezone (UTC+6)
      const body = { ...data, harvestDate: `${data.harvestDate}T00:00:00+06:00` };
      await api(endpoint, { method, body });
      await mutate('/operator/batches');
      await mutate('/operator/stats');
      toast.success(isEditing ? 'Batch updated' : 'Batch published');
      onSuccess?.();
    } catch (error) {
      if (error instanceof ApiError) {
        for (const [field, message] of Object.entries(error.fields)) {
          if ((FIELD_NAMES as readonly string[]).includes(field)) setError(field as keyof BatchFormData, { type: 'server', message });
        }
      }
      toast.error(errorMessage(error));
    }
  };

  const minTotalKg = isEditing && soldKg > 0 ? soldKg : 1;

  return (
    <form className="kh-panel kh-pad kh-col kh-g24 kh-grow" onSubmit={handleSubmit(onSubmit)} noValidate>
      {cropsApi.error && <LoadError error={cropsApi.error} onRetry={() => void cropsApi.mutate()} />}

      <Field label="Crop" error={errors.cropId?.message}>
        {({ id, ...props }) => (
          <select {...props} {...register('cropId')} id={id} disabled={cropsLoading}>
            <option value="">Choose a crop</option>
            {crops.map((crop) => (
              <option key={crop._id} value={crop._id}>
                {crop.name}
              </option>
            ))}
          </select>
        )}
      </Field>

      <Field label="Title" error={errors.title?.message}>
        {({ id, ...props }) => <input {...props} {...register('title')} id={id} />}
      </Field>

      <div className="kh-f">
        <div className="kh-row kh-between">
          <label htmlFor="desc">Description</label>
          <button type="button" className="kh-btn kh-out kh-s" onClick={writeWithAi} disabled={aiLoading || !cropId || !district}>
            {aiLoading ? <LoaderCircle className="kh-i animate-spin" aria-hidden="true" /> : <Brain className="kh-i" aria-hidden="true" />}
            Write with AI
          </button>
        </div>
        <textarea
          {...register('description')}
          id="desc"
          className={`kh-in${errors.description ? ' kh-err' : ''}`}
          aria-invalid={Boolean(errors.description)}
          aria-describedby={errors.description ? 'desc-error' : undefined}
          rows={4}
        />
        {errors.description && <span id="desc-error" className="kh-errt">{errors.description.message}</span>}
      </div>

      <PhotoField label="Photo" value={image} onChange={(url) => setValue('image', url, { shouldValidate: true })} error={errors.image?.message} />

      <Field label="District" error={errors.district?.message}>
        {({ id, ...props }) => (
          <select {...props} {...register('district')} id={id}>
            <option value="">Choose a district</option>
            {DISTRICTS.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>
        )}
      </Field>

      <Field label="Harvest date" error={errors.harvestDate?.message}>
        {({ id, ...props }) => <input {...props} {...register('harvestDate')} id={id} type="date" min={minDate} />}
      </Field>

      <div className="kh-two">
        <Field label="Total kg" error={errors.totalKg?.message}>
          {({ id, ...props }) => <input {...props} {...register('totalKg', { valueAsNumber: true })} id={id} type="number" inputMode="numeric" min={minTotalKg} />}
        </Field>
        <Field label="Price per kg (৳)" error={errors.pricePerKg?.message}>
          {({ id, ...props }) => <input {...props} {...register('pricePerKg', { valueAsNumber: true })} id={id} type="number" inputMode="numeric" min={1} />}
        </Field>
        <Field label="Minimum order (kg)" error={errors.minOrderKg?.message}>
          {({ id, ...props }) => <input {...props} {...register('minOrderKg', { valueAsNumber: true })} id={id} type="number" inputMode="numeric" min={1} />}
        </Field>
        <Field label="Delivery charge (৳)" error={errors.deliveryCharge?.message}>
          {({ id, ...props }) => <input {...props} {...register('deliveryCharge', { valueAsNumber: true })} id={id} type="number" inputMode="numeric" min={0} />}
        </Field>
      </div>

      <button type="submit" className="kh-btn" disabled={isSubmitting} style={{ alignSelf: 'flex-start' }}>
        {isSubmitting ? 'Please wait…' : isEditing ? 'Save changes' : 'Publish batch'}
      </button>
    </form>
  );
}
