import type { components } from './schema';

/** Shorthand for the API's DTOs: Schema<'AccountResponse'>. */
export type Schema<Name extends keyof components['schemas']> = components['schemas'][Name];

export type AuthResponse = Schema<'AuthResponse'>;
export type UserResponse = Schema<'UserResponse'>;
export type AccountResponse = Schema<'AccountResponse'>;
export type CategoryResponse = Schema<'CategoryResponse'>;
export type TransactionResponse = Schema<'TransactionResponse'>;
export type TransferResponse = Schema<'TransferResponse'>;
export type BudgetResponse = Schema<'BudgetResponse'>;
