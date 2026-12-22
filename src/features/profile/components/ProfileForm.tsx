import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';

import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { CurrencyInput } from '@/components/ui/currency-input';
import { FormField } from '@/components/ui/form-field';
import { Input } from '@/components/ui/input';
import { useAuth } from '@/features/auth/AuthContext';
import { applyApiErrors } from '@/services/api/formErrors';
import type { UserResponse } from '@/services/api/types';

import { updateProfile } from '../api/profile';
import { profileSchema, type ProfileValues } from '../schemas';

export function ProfileForm({ user }: { user: UserResponse }) {
  const { setUser } = useAuth();
  const [formError, setFormError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const {
    register,
    handleSubmit,
    setError,
    reset,
    formState: { errors, isSubmitting, isDirty },
  } = useForm<ProfileValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: { displayName: user.displayName, baseCurrency: user.baseCurrency },
  });

  const onSubmit = handleSubmit(async (values) => {
    setFormError(null);
    setSaved(false);
    try {
      const updated = await updateProfile(values);
      setUser(updated);
      reset({ displayName: updated.displayName, baseCurrency: updated.baseCurrency });
      setSaved(true);
    } catch (error) {
      setFormError(applyApiErrors(error, values, setError));
    }
  });

  return (
    <Card>
      <CardHeader>
        <CardTitle>Your details</CardTitle>
        <CardDescription className="break-words">You log in as {user.email}.</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={onSubmit} noValidate aria-label="Your details" className="grid gap-4">
          {formError && <Alert>{formError}</Alert>}
          <FormField label="Name" error={errors.displayName?.message}>
            <Input autoComplete="name" {...register('displayName')} />
          </FormField>
          <FormField
            label="Main currency"
            error={errors.baseCurrency?.message}
            hint="Suggested for new accounts. Existing accounts keep their currency."
          >
            <CurrencyInput {...register('baseCurrency')} />
          </FormField>
          <div className="mt-2 flex items-center gap-3">
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? 'Saving…' : 'Save'}
            </Button>
            <p role="status" className="text-muted-foreground text-sm">
              {saved && !isDirty && 'Saved.'}
            </p>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
