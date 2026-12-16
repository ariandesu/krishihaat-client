'use client';

import { Plus, Edit, Trash2, Package } from 'lucide-react';
import { useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'sonner';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { EmptyState, LoadError, TableSkeleton } from '@/components/shared/states';
import { PhotoField } from '@/components/shared/photo-field';
import { Field } from '@/components/shared/field';
import { ConfirmDialog } from '@/components/shared/confirm-dialog';
import { Thumb } from '@/components/shared/farm-image';
import { useApi } from '@/lib/use-api';
import { api } from '@/lib/api';
import { ApiError, errorMessage } from '@/lib/errors';
import { CROP_CATEGORIES, type CropCategory } from '@/lib/constants';
import type { Crop } from '@/lib/types';

const cropSchema = z.object({
  name: z.string().trim().min(1, 'Enter a crop name').max(80, 'That name is too long'),
  category: z.enum(CROP_CATEGORIES, 'Choose a category'),
  image: z
    .string()
    .trim()
    .min(1, 'Upload or link a photo')
    .refine((value) => /^\/photos\/[\w-]+\.jpg$/.test(value) || (URL.canParse(value) && new URL(value).protocol === 'https:'), 'Add an https link or a site photo'),
  season: z.string().trim().min(1, 'Enter the season').max(60, 'That season is too long'),
  description: z.string().trim().min(1, 'Enter a description').max(500, 'That description is too long'),
  isActive: z.boolean(),
});

type CropForm = z.infer<typeof cropSchema>;

function initialForm(crop?: Crop): CropForm {
  return {
    name: crop?.name ?? '',
    category: (crop?.category as CropCategory) ?? CROP_CATEGORIES[0],
    image: crop?.image ?? '',
    season: crop?.season ?? '',
    description: crop?.description ?? '',
    isActive: crop?.isActive ?? true,
  };
}

/** Dialog for adding or editing a crop. */
function CropDialog({
  open,
  onOpenChange,
  crop,
  onSubmit,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  crop?: Crop;
  onSubmit: (data: CropForm) => Promise<void>;
}) {
  const isEditing = Boolean(crop);
  const form = useForm<CropForm>({
    resolver: zodResolver(cropSchema),
    defaultValues: initialForm(crop),
  });

  const image = useWatch({ control: form.control, name: 'image' });
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (data: CropForm) => {
    setBusy(true);
    try {
      await onSubmit(data);
      onOpenChange(false);
      form.reset(initialForm());
      toast.success(isEditing ? 'Crop updated' : 'Crop added');
    } catch (error) {
      if (error instanceof ApiError) {
        for (const [field, message] of Object.entries(error.fields)) form.setError(field as keyof CropForm, { type: 'server', message });
      }
      toast.error(errorMessage(error));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="kh-dlg kh-col kh-g16 max-w-140! p-7! ring-0!">
        <DialogHeader>
          <DialogTitle className="kh-h3">{isEditing ? 'Edit crop' : 'Add a crop'}</DialogTitle>
        </DialogHeader>
        <form onSubmit={form.handleSubmit(handleSubmit)} className="kh-col kh-g16">
          <Field label="Crop name" error={form.formState.errors.name?.message}>
            {({ id, className, 'aria-invalid': ariaInvalid, 'aria-describedby': ariaDescribedby }) => (
              <input
                {...form.register('name')}
                id={id}
                className={className}
                aria-invalid={ariaInvalid}
                aria-describedby={ariaDescribedby}
                placeholder="e.g. Himsagar Mango"
                disabled={busy}
              />
            )}
          </Field>
          <div className="kh-two">
            <Field label="Category" error={form.formState.errors.category?.message}>
              {({ id, className, 'aria-invalid': ariaInvalid, 'aria-describedby': ariaDescribedby }) => (
                <select
                  {...form.register('category')}
                  id={id}
                  className={className}
                  aria-invalid={ariaInvalid}
                  aria-describedby={ariaDescribedby}
                  disabled={busy}
                >
                  {CROP_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              )}
            </Field>
            <Field label="Season" error={form.formState.errors.season?.message}>
              {({ id, className, 'aria-invalid': ariaInvalid, 'aria-describedby': ariaDescribedby }) => (
                <input
                  {...form.register('season')}
                  id={id}
                  className={className}
                  aria-invalid={ariaInvalid}
                  aria-describedby={ariaDescribedby}
                  placeholder="e.g. May to July"
                  disabled={busy}
                />
              )}
            </Field>
          </div>
          <PhotoField
            label="Photo"
            value={image}
            onChange={(url) => form.setValue('image', url, { shouldValidate: true })}
            error={form.formState.errors.image?.message}
          />
          <Field label="Description" error={form.formState.errors.description?.message}>
            {({ id, className, 'aria-invalid': ariaInvalid, 'aria-describedby': ariaDescribedby }) => (
              <textarea
                {...form.register('description')}
                id={id}
                className={className}
                aria-invalid={ariaInvalid}
                aria-describedby={ariaDescribedby}
                rows={4}
                placeholder="Describe this crop"
                disabled={busy}
              />
            )}
          </Field>
          <label className="kh-row kh-g8 cursor-pointer self-start">
            <input type="checkbox" className="size-5 accent-(--leaf-700)" {...form.register('isActive')} disabled={busy} />
            Active, so farms can list it
          </label>
          <DialogFooter className="kh-row kh-wrapx mt-2 justify-end">
            <button type="button" className="kh-btn kh-out" onClick={() => onOpenChange(false)} disabled={busy}>
              Close
            </button>
            <button type="submit" className="kh-btn" disabled={busy}>
              {busy ? 'Please wait…' : isEditing ? 'Save changes' : 'Add crop'}
            </button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

/** The crops page: table with add/edit in a dialog, activate/deactivate, delete with confirm. */
export default function AdminCropsPage() {
  const crops = useApi<Crop[]>('/crops?all=true');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingCrop, setEditingCrop] = useState<Crop | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deletingCrop, setDeletingCrop] = useState<Crop | null>(null);

  const handleAdd = () => {
    setEditingCrop(null);
    setDialogOpen(true);
  };

  const handleEdit = (crop: Crop) => {
    setEditingCrop(crop);
    setDialogOpen(true);
  };

  const handleToggleActive = async (crop: Crop) => {
    try {
      await api<Crop>(`/crops/${crop._id}`, {
        method: 'PATCH',
        body: { isActive: !crop.isActive },
      });
      toast.success(crop.isActive ? 'Crop deactivated' : 'Crop activated');
      void crops.mutate();
    } catch (error) {
      toast.error(errorMessage(error));
    }
  };

  const handleDelete = async () => {
    if (!deletingCrop) return;
    await api(`/crops/${deletingCrop._id}`, { method: 'DELETE' });
    toast.success('Crop deleted');
    void crops.mutate();
  };

  const handleSubmit = async (data: CropForm) => {
    if (editingCrop) {
      await api<Crop>(`/crops/${editingCrop._id}`, {
        method: 'PATCH',
        body: data,
      });
    } else {
      await api<Crop>('/crops', {
        method: 'POST',
        body: data,
      });
    }
    await crops.mutate();
  };

  return (
    <>
      <div className="kh-row kh-between kh-wrapx">
        <h1 className="kh-h1">Crops</h1>
        <button type="button" className="kh-btn" onClick={handleAdd}>
          <Plus className="kh-i" aria-hidden="true" />
          Add crop
        </button>
      </div>

      {crops.isLoading ? (
        <TableSkeleton rows={6} />
      ) : crops.error ? (
        <LoadError error={crops.error} onRetry={() => crops.mutate()} />
      ) : crops.data && crops.data.length > 0 ? (
        <div className="kh-tw">
          <table className="kh-t kh-stack">
            <thead>
              <tr>
                <th scope="col" style={{ width: '30%' }}>Crop</th>
                <th scope="col" style={{ width: '22%' }}>Category</th>
                <th scope="col" style={{ width: '18%' }}>Season</th>
                <th scope="col" style={{ width: '12%' }}>Status</th>
                <th scope="col" style={{ width: '18%' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {crops.data.map((crop) => (
                <tr key={crop._id}>
                  <th scope="row">
                    <span className="kh-pc">
                      <Thumb src={crop.image} alt="" />
                      <span>
                        <span className="kh-b">{crop.name}</span>
                      </span>
                    </span>
                  </th>
                  <td data-l="Category">{crop.category}</td>
                  <td data-l="Season">{crop.season}</td>
                  <td data-l="Status">
                    <span className={`kh-bdg ${crop.isActive ? 'kh-ok' : ''}`}>
                      {crop.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td data-l="Actions">
                    <div className="kh-row kh-g8">
                      <button
                        type="button"
                        onClick={() => handleToggleActive(crop)}
                        className="kh-btn kh-out kh-s"
                      >
                        {crop.isActive ? 'Deactivate' : 'Activate'}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleEdit(crop)}
                        className="kh-ib"
                        aria-label={`Edit ${crop.name}`}
                      >
                        <Edit className="kh-i" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setDeletingCrop(crop);
                          setDeleteDialogOpen(true);
                        }}
                        className="kh-ib"
                        aria-label={`Delete ${crop.name}`}
                      >
                        <Trash2 className="kh-i" aria-hidden="true" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <EmptyState icon={Package} title="No crops yet" text="Add your first crop to get started." />
      )}

      {/* Opened fresh each time, so it always starts with the chosen crop. */}
      {dialogOpen && (
        <CropDialog
          open={dialogOpen}
          onOpenChange={setDialogOpen}
          crop={editingCrop ?? undefined}
          onSubmit={handleSubmit}
        />
      )}

      <ConfirmDialog
        open={deleteDialogOpen}
        onOpenChange={setDeleteDialogOpen}
        title={`Delete ${deletingCrop?.name ?? 'this crop'}?`}
        text="Deleting removes it for good."
        confirmLabel="Delete crop"
        keepLabel="Keep crop"
        onConfirm={handleDelete}
      />
    </>
  );
}