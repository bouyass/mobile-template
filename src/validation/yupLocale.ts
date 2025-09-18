// src/validation/yupLocale.ts
import * as yup from 'yup';

export function applyYupLocale(t: (k: string, p?: any) => string) {
  yup.setLocale({
    mixed: {
      required: ({ path }) =>
        t('errors.requiredField', { field: t(`fields.${path}`) }),
    },
    string: {
      min: ({ min, path }) =>
        t('errors.string.min', { min, field: t(`fields.${path}`) }),
      email: ({ path }) =>
        t('errors.email.invalid', { field: t(`fields.${path}`) }),
      max: ({ max, path }) =>
        t('errors.string.max', { max, field: t(`fields.${path}`) }),
      url: ({ path }) =>
        t('errors.url.invalid', { field: t(`fields.${path}`) }),
    },
    number: {
      min: ({ min, path }) =>
        t('errors.number.min', { min, field: t(`fields.${path}`) }),
      max: ({ max, path }) =>
        t('errors.number.max', { max, field: t(`fields.${path}`) }),
      integer: ({ path }) =>
        t('errors.number.integer', { field: t(`fields.${path}`) }),
    },
  });
}
