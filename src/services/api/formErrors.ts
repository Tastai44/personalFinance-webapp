import type { FieldValues, Path, UseFormSetError } from 'react-hook-form';

import { ApiError, errorMessage } from './errors';

/**
 * Puts the API's validation messages next to the matching inputs.
 * Returns a message for the top of the form when none of them belongs to an input, otherwise null.
 */
export function applyApiErrors<T extends FieldValues>(
  error: unknown,
  values: T,
  setError: UseFormSetError<T>,
): string | null {
  const fields = error instanceof ApiError ? error.fieldErrors : {};
  const known = Object.entries(fields).filter(([field]) => field in values);
  known.forEach(([field, message]) => setError(field as Path<T>, { message }));
  return known.length > 0 ? null : errorMessage(error);
}
