// validation/schemas/auth.ts
import * as yup from 'yup';

export const loginSchema = yup.object({
  email: yup.string().trim().required().email(),
  password: yup.string().required().min(8),
});
export type LoginDto = yup.InferType<typeof loginSchema>;
