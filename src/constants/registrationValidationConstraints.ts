export const LIMITS = {
  username: { minLength: 3, maxLength: 30 },
  password: { minLength: 8 },
  confirmPassword: {}
} as const;