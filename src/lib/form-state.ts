/**
 * Shared `useActionState` shapes.
 *
 * These live outside the "use server" modules on purpose: a "use server" file
 * may only export async functions, so constants and types have to sit here.
 */

export type FormState = { error: string | null };

export const emptyFormState: FormState = { error: null };

export type CheckoutState = FormState;

export const emptyCheckoutState: CheckoutState = { error: null };
