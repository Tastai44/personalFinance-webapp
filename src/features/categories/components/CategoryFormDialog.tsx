import { zodResolver } from '@hookform/resolvers/zod';
import { Tag } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';

import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Dialog } from '@/components/ui/dialog';
import { FormField } from '@/components/ui/form-field';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { applyApiErrors } from '@/services/api/formErrors';
import type { CategoryResponse } from '@/services/api/types';

import { useCreateCategory, useUpdateCategory } from '../api/categories';
import { categoryIcons, DEFAULT_COLOR, DEFAULT_ICON } from '../categoryIcons';
import { categorySchema, type CategoryValues } from '../schemas';

type CategoryFormDialogProps = {
  /** The category to edit; leave out to add a new one. */
  category?: CategoryResponse;
  onClose: () => void;
};

export function CategoryFormDialog({ category, onClose }: CategoryFormDialogProps) {
  const create = useCreateCategory();
  const update = useUpdateCategory();
  const [formError, setFormError] = useState<string | null>(null);
  const currentIcon = category?.icon || DEFAULT_ICON;
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<CategoryValues>({
    resolver: zodResolver(categorySchema),
    defaultValues: {
      name: category?.name ?? '',
      type: category?.type ?? 'Expense',
      color: category?.color ?? DEFAULT_COLOR,
      icon: currentIcon,
    },
  });

  const onSubmit = handleSubmit(async (values) => {
    setFormError(null);
    try {
      if (category) {
        const { name, color, icon } = values;
        await update.mutateAsync({ id: category.id, body: { name, color, icon } });
      } else {
        await create.mutateAsync(values);
      }
      onClose();
    } catch (error) {
      setFormError(applyApiErrors(error, values, setError));
    }
  });

  // An icon this app does not know stays selectable, so editing the name does not lose it.
  const icons = Object.entries(categoryIcons);
  if (!(currentIcon in categoryIcons)) icons.unshift([currentIcon, { label: currentIcon, icon: Tag }]);

  return (
    <Dialog
      title={category ? 'Edit category' : 'Add category'}
      description={category && `${category.type} category. The type is fixed once a category exists.`}
      onClose={() => !isSubmitting && onClose()}
    >
      <form onSubmit={onSubmit} noValidate className="grid gap-4">
        {formError && <Alert>{formError}</Alert>}
        <FormField label="Name" error={errors.name?.message}>
          <Input autoComplete="off" {...register('name')} />
        </FormField>
        {!category && (
          <FormField label="Type" error={errors.type?.message} hint="This cannot be changed later.">
            <Select {...register('type')}>
              <option value="Expense">Expense</option>
              <option value="Income">Income</option>
            </Select>
          </FormField>
        )}
        <FormField label="Colour" error={errors.color?.message}>
          <Input type="color" className="w-20 cursor-pointer p-1" {...register('color')} />
        </FormField>
        <fieldset>
          <legend className="mb-2 text-sm leading-none font-medium">Icon</legend>
          <div className="grid grid-cols-7 gap-1">
            {icons.map(([value, { label, icon: Icon }]) => (
              <label key={value} title={label} className="relative">
                <input
                  type="radio"
                  value={value}
                  aria-label={label}
                  className="peer sr-only"
                  {...register('icon')}
                />
                <span className="hover:bg-muted peer-checked:border-primary peer-checked:bg-accent peer-focus-visible:ring-ring grid h-10 cursor-pointer place-items-center rounded-md border border-transparent peer-focus-visible:ring-2">
                  <Icon className="size-4" aria-hidden />
                </span>
              </label>
            ))}
          </div>
          {errors.icon && <p className="text-destructive mt-2 text-sm">{errors.icon.message}</p>}
        </fieldset>
        <div className="mt-2 flex justify-end gap-2">
          <Button type="button" variant="outline" disabled={isSubmitting} onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? 'Saving…' : 'Save'}
          </Button>
        </div>
      </form>
    </Dialog>
  );
}
