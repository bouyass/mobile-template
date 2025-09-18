import React, { useEffect, useState } from 'react';
import { StyleSheet, View, ActivityIndicator } from 'react-native';
import { Box, VStack, HStack, Text, Button, ButtonText, Input, InputField } from '@gluestack-ui/themed';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { FormProvider, Controller } from 'react-hook-form';
import { Link, useRouter } from 'expo-router';
import i18n from '@/src/i18n';
import { useTheme } from '@/src/theme/themeProvider';
import { applyYupLocale } from '@/src/validation/yupLocale';
import { notify } from '@/src/validation/ui/notifier';
import { useAppForm } from '@/src/validation/form';
import { registerSchema } from '@/src/validation/schemas/registerSchema'; 
import { useAuthService } from '@/src/services/authService';
import { LIMITS } from '@/src/constants/registrationValidationConstraints';
import { saveRefreshToken } from '../auth/auth.storage';
import { setAccessToken } from '../auth/auth.client';
import { useAuth } from '../auth/authContext';


export default function RegisterForm() {
  const { t } = i18n;
  const form = useAppForm(registerSchema);
  const { register: registerUser } = useAuthService();
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();
  const { setState } = useAuth();
  const inputRow = [styles.inputRow];

  const onSubmit = form.handleSubmit(
    async (values) => {
      setIsLoading(true);
      try {
        const data = await registerUser(values.email, values.username, values.password)

        await saveRefreshToken(data?.data?.refreshToken ?? '');
        setAccessToken(data?.data?.accessToken ?? '');
        setState({ 
          user: data?.data?.user ?? null,
          accessToken: data?.data?.accessToken ?? null,
          sessionId: data?.data?.sessionId ?? null,
          isBootstrapping: false,
          loading: false,
          provider: 'Local'
        });
        notify({
          type: 'success',
          title: t('registerPage.successTitle', 'Compte créé'),
          message: t('registerPage.successMessage', 'Bienvenue sur Trackify !'),
          duration: 2800, position: 'top',
        });
        router.push('/login');
      } catch (err: any) {
        const msg = err?.message === '1002'
          ? t('registerPage.errors.emailOrUsernameExists')
          : t('loginPage.errors.unknownErrorMessage');
        notify({ type: 'error', title: t('loginPage.errors.errorTitle'), message: msg, duration: 2600, position: 'top' });
      } finally {
        setIsLoading(false);
      }
    },
    (errors) => {
      const fieldsOrder = ['email', 'username', 'password', 'confirmPassword'] as const;

      for (const field of fieldsOrder) {
        const e: any = (errors as any)[field];
        if (!e) continue;
        
        const limits = (LIMITS as any)[field] ?? {};
        let msg: string = e.message;

        if (!msg) {
          const base = `registerPage.errors.${field}.`;

          switch (e.type) {
            case 'required':
              msg = t(base + 'required');
              break;
            case 'minLength':
              msg = t(base + 'minLength', { count: limits.minLength });
              break;
            case 'maxLength':
              msg = t(base + 'maxLength', { count: limits.maxLength });
              break;
            case 'min': // numeric fields if you add any
              msg = t(base + 'min', { count: limits.min });
              break;
            case 'max': // numeric fields if you add any
              msg = t(base + 'max', { count: limits.max });
              break;
            case 'pattern':
              msg = t(base + 'pattern');
              break;
            case 'oneOf':
              msg = t(base + 'mustMatch');
              break;
            case 'validate':
              msg = t(base + 'validate');
              break;
            default:
              msg = t(base + 'unknown');
              break;
          }
        } else if (msg === 'passwords.mustMatch') {
          msg = t('registerPage.errors.passwords.mustMatch');
        }

        notify({
          type: 'error',
          title: t('registerPage.errors.errorTitle', 'Erreur de saisie'),
          message: msg,
          duration: 3200,
          position: 'top',
        });

        break;
      }
    },
  );

  useEffect(() => {
    const handler = () => {
      applyYupLocale(i18n.t.bind(i18n));
      Promise.resolve().then(() => form.trigger());
    };
    i18n.on('languageChanged', handler);
    return () => i18n.off('languageChanged', handler);
  }, [form]);

  const emailErr = !!form.formState.errors.email;
  const userErr  = !!form.formState.errors.username;
  const passErr  = !!form.formState.errors.password;
  const confirmErr = !!form.formState.errors.confirmPassword;

  return (
    <FormProvider {...form}>
      <VStack style={{ gap: 14 }}>
        {/* Email */}
        <Box>
          <HStack style={[...inputRow, emailErr && styles.errBorder]}>
            <Ionicons name="at-outline" size={18} color="#9CA3AF" />
            <Controller
              control={form.control}
              name="email"
              render={({ field }) => (
                <Input style={styles.inputFlex}>
                  <InputField
                    value={field.value}
                    onChangeText={field.onChange}
                    onBlur={field.onBlur}
                    placeholder={t('registerPage.fieldPlaceholders.email')}
                    keyboardType="email-address"
                    autoCapitalize="none"
                    placeholderTextColor="#9CA3AF"
                    style={styles.inputText}
                    returnKeyType="next"
                    onSubmitEditing={() => form.setFocus('username')}
                  />
                </Input>
              )}
            />
          </HStack>
        </Box>

        {/* Username */}
        <Box>
          <HStack style={[...inputRow, userErr && styles.errBorder]}>
            <Ionicons name="person-outline" size={18} color="#9CA3AF" />
            <Controller
              control={form.control}
              name="username"
              render={({ field }) => (
                <Input style={styles.inputFlex}>
                  <InputField
                    value={field.value}
                    onChangeText={field.onChange}
                    onBlur={field.onBlur}
                    placeholder={t('registerPage.fieldPlaceholders.username')}
                    autoCapitalize="none"
                    placeholderTextColor="#9CA3AF"
                    style={styles.inputText}
                    returnKeyType="next"
                    onSubmitEditing={() => form.setFocus('password')}
                  />
                </Input>
              )}
            />
          </HStack>
        </Box>

        {/* Password */}
        <Box>
          <HStack style={[...inputRow, passErr && styles.errBorder]}>
            <Ionicons name="lock-closed-outline" size={18} color="#9CA3AF" />
            <Controller
              control={form.control}
              name="password"
              render={({ field }) => (
                <Input style={styles.inputFlex}>
                  <InputField
                    value={field.value}
                    onChangeText={field.onChange}
                    onBlur={field.onBlur}
                    placeholder={t('registerPage.fieldPlaceholders.password')}
                    secureTextEntry
                    placeholderTextColor="#9CA3AF"
                    style={styles.inputText}
                    returnKeyType="next"
                    onSubmitEditing={() => form.setFocus('confirmPassword')}
                  />
                </Input>
              )}
            />
          </HStack>
        </Box>

        {/* Confirm Password */}
        <Box>
          <HStack style={[...inputRow, confirmErr && styles.errBorder]}>
            <Ionicons name="shield-checkmark-outline" size={18} color="#9CA3AF" />
            <Controller
              control={form.control}
              name="confirmPassword"
              render={({ field }) => (
                <Input style={styles.inputFlex}>
                  <InputField
                    value={field.value}
                    onChangeText={field.onChange}
                    onBlur={field.onBlur}
                    placeholder={t('registerPage.fieldPlaceholders.confirmPassword')}
                    secureTextEntry
                    placeholderTextColor="#9CA3AF"
                    style={styles.inputText}
                    returnKeyType="go"
                    onSubmitEditing={onSubmit}
                  />
                </Input>
              )}
            />
          </HStack>
        </Box>

        <Button
          disabled={isLoading}
          onPress={onSubmit}
          style={{
            height: 50,
            borderRadius: 16,
            padding: 0,
            overflow: 'hidden',
            backgroundColor: '#7C3AED',
          }}
        >

            {isLoading ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <ButtonText style={{ color: '#FFFFFF', fontSize: 16, fontWeight: '700' }}>
                {t('registerPage.registerButton', 'Créer le compte')}
              </ButtonText>
            )}

        </Button>

        <HStack justifyContent="center" mt="$2">
          <Text style={{ color: '#6B7280', fontSize: 14 }}>
            {t('registerPage.alreadyHaveAccount', 'Vous avez déjà un compte ?')}
          </Text>
          <Link href="/login" style={{ marginLeft: 6 }}>
            <Text style={{ color: '#7C3AED', fontWeight: '600', textDecorationLine: 'underline', fontSize: 14 }}>
              {t('registerPage.loginLink', 'Se connecter')}
            </Text>
          </Link>
        </HStack>
      </VStack>
    </FormProvider>
  );
}

const styles = StyleSheet.create({
  inputRow: {
    height: 48,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    backgroundColor: '#F9FAFB',
    paddingHorizontal: 12,
    alignItems: 'center',
    gap: 10,
  },
  errBorder: { borderColor: '#FCA5A5' },
  inputFlex: { flex: 1, backgroundColor: 'transparent', height: '100%', borderColor: 'transparent' },
  inputText: { color: '#111827', height: '100%', paddingVertical: 0 },
});
