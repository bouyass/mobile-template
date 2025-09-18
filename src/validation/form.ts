// validation/form.ts
import { useMemo } from 'react';
import { useForm, UseFormProps } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import type { AnyObjectSchema, InferType } from 'yup';

type Mode = 'onChange' | 'onBlur' | 'onSubmit' | 'onTouched' | 'all';

export function useAppForm<S extends AnyObjectSchema>(
  schema: S,
  opts?: Omit<UseFormProps<InferType<S>>, 'resolver'>
) {
  const resolver = useMemo(
    () => yupResolver(schema, { abortEarly: false, stripUnknown: true }),
    [schema]
  );

  return useForm<InferType<S>>({
    resolver,
    mode: (opts?.mode as Mode) ?? 'onBlur',
    criteriaMode: 'firstError',
    shouldUseNativeValidation: false,
    ...opts,
  });
}
