import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';

import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { FormField } from '@/components/ui/form-field';
import { Input } from '@/components/ui/input';
import { useAuth } from '@/features/auth/AuthContext';
import { ApiError } from '@/services/api/errors';
import { applyApiErrors } from '@/services/api/formErrors';
import { notifySessionEnded } from '@/services/api/tokenStore';

import { changePassword } from '../api/profile';
import { passwordSchema, type PasswordValues } from '../schemas';

export function PasswordForm({ email }: { email: string }) {
  const { login } = useAuth();
  const [formError, setFormError] = useState<string | null>(null);
  const [changed, setChanged] = useState(false);
  const {
    register,
    handleSubmit,
    setError,
    reset,
    formState: { errors, isSubmitting, isDirty },
  } = useForm<PasswordValues>({
    resolver: zodResolver(passwordSchema),
    defaultValues: { currentPassword: '', newPassword: '', repeatPassword: '' },
  });

  const onSubmit = handleSubmit(async (values) => {
    setFormError(null);
    setChanged(false);
    const { currentPassword, newPassword } = values;
    try {
      await changePassword({ currentPassword, newPassword });
    } catch (error) {
      // The API reports a wrong current password as a 400 without field errors.
      if (error instanceof ApiError && error.status === 400 && !error.problem.errors) {
        setError('currentPassword', { message: error.message });
        return;
      }
      setFormError(applyApiErrors(error, values, setError));
      return;
    }

    // The change ended every session. Start a new one here, so only other devices have to log in.
    try {
      await login({ email, password: newPassword });
    } catch {
      notifySessionEnded(); // the password did change: let the user log in with it
      return;
    }
    reset();
    setChanged(true);
  });

  return (
    <Card>
      <CardHeader>
        <CardTitle>Change password</CardTitle>
        <CardDescription>Your other devices will have to log in again.</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={onSubmit} noValidate aria-label="Change password" className="grid gap-4">
          {formError && <Alert>{formError}</Alert>}
          {/* Tells password managers which login to update. */}
          <input type="text" name="username" autoComplete="username" value={email} readOnly hidden />
          <FormField label="Current password" error={errors.currentPassword?.message}>
            <Input type="password" autoComplete="current-password" {...register('currentPassword')} />
          </FormField>
          <FormField label="New password" error={errors.newPassword?.message} hint="At least 8 characters.">
            <Input type="password" autoComplete="new-password" {...register('newPassword')} />
          </FormField>
          <FormField label="Repeat new password" error={errors.repeatPassword?.message}>
            <Input type="password" autoComplete="new-password" {...register('repeatPassword')} />
          </FormField>
          <div className="mt-2 flex items-center gap-3">
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? 'Changing…' : 'Change password'}
            </Button>
            <p role="status" className="text-muted-foreground text-sm">
              {changed && !isDirty && 'Password changed.'}
            </p>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
