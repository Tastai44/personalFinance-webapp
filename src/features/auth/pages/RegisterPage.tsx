import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link } from 'react-router';

import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { FormField } from '@/components/ui/form-field';
import { Input } from '@/components/ui/input';
import { ApiError, errorMessage } from '@/services/api/errors';

import { useAuth } from '../AuthContext';
import { registerSchema, type RegisterValues } from '../schemas';
import { AuthShell } from './AuthShell';

const COMMON_CURRENCIES = ['AUD', 'THB', 'USD', 'EUR', 'GBP', 'NZD', 'SGD', 'JPY'];

export function RegisterPage() {
  const { register: createAccount } = useAuth();
  const [formError, setFormError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: { displayName: '', email: '', password: '', baseCurrency: 'AUD' },
  });

  const onSubmit = handleSubmit(async (values) => {
    setFormError(null);
    try {
      await createAccount(values);
    } catch (error) {
      if (error instanceof ApiError && error.status === 409) {
        setError('email', { message: error.message });
        return;
      }
      const fields = error instanceof ApiError ? error.fieldErrors : {};
      const known = Object.entries(fields).filter(([field]) => field in values);
      known.forEach(([field, message]) => setError(field as keyof RegisterValues, { message }));
      if (known.length === 0) setFormError(errorMessage(error));
    }
  });

  return (
    <AuthShell
      title="Create your account"
      description="Track your accounts, spending and budgets in one place."
      footer={
        <>
          Already have an account?{' '}
          <Link to="/login" className="text-primary font-medium hover:underline">
            Log in
          </Link>
        </>
      }
    >
      <form onSubmit={onSubmit} noValidate className="grid gap-4">
        {formError && <Alert>{formError}</Alert>}
        <FormField label="Name" error={errors.displayName?.message}>
          <Input autoComplete="name" autoFocus {...register('displayName')} />
        </FormField>
        <FormField label="Email" error={errors.email?.message}>
          <Input type="email" autoComplete="email" {...register('email')} />
        </FormField>
        <FormField label="Password" error={errors.password?.message} hint="At least 8 characters.">
          <Input type="password" autoComplete="new-password" {...register('password')} />
        </FormField>
        <FormField
          label="Main currency"
          error={errors.baseCurrency?.message}
          hint="Three-letter code, for example AUD or THB."
        >
          <Input
            list="currency-options"
            maxLength={3}
            className="uppercase"
            autoComplete="off"
            {...register('baseCurrency')}
          />
        </FormField>
        <datalist id="currency-options">
          {COMMON_CURRENCIES.map((code) => (
            <option key={code} value={code} />
          ))}
        </datalist>
        <Button type="submit" disabled={isSubmitting} className="mt-2">
          {isSubmitting ? 'Creating account…' : 'Create account'}
        </Button>
      </form>
    </AuthShell>
  );
}
