// validation/errors.ts
import { FieldValues, UseFormReturn } from 'react-hook-form';

type ProblemDetails = { title?: string; detail?: string; errors?: Record<string, string[]> };

export function applyServerErrors<T extends FieldValues>(
  form: UseFormReturn<T>,
  pd: ProblemDetails
) {
  if (pd?.errors) {
    Object.entries(pd.errors).forEach(([field, msgs]) => {
      form.setError(field as any, { type: 'server', message: msgs[0] ?? 'Invalid' });
    });
  }
}
