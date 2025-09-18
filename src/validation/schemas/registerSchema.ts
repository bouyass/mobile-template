import * as yup from 'yup';

export const registerSchema = yup.object({
  email: yup.string().trim().required().email(),
  username: yup.string().trim().required().min(3).max(30),
  password: yup.string().required().min(8),
  confirmPassword: yup
    .string()
    .oneOf([yup.ref('password')], 'passwords.mustMatch')
    .required(),
});
