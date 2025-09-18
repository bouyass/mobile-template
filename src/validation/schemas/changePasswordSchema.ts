import * as yup from 'yup'

export const changePasswordSchema = yup.object({
  currentPassword: yup.string().trim().required("changePassword.errors.currentRequired"),
  newPassword: yup
    .string()
    .trim()
    .required("registerPage.errors.password.required")
    .min(8, "registerPage.errors.password.minLength")
    .max(64, "registerPage.errors.password.maxLength")
    .notOneOf([yup.ref("currentPassword")], "changePassword.errors.mustDiffer"),
  confirmNew: yup
    .string()
    .oneOf([yup.ref("newPassword")], "registerPage.errors.passwords.mustMatch")
    .required("registerPage.errors.confirmPassword.required"),
});