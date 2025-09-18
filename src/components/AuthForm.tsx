// components/AuthForm.tsx
import React, { useEffect, useState } from 'react';
import i18n from '@/src/i18n';
import { useTheme } from '@/src/theme/themeProvider';
import { useAppForm } from '@/src/validation/form';
import { loginSchema } from '@/src/validation/schemas/authSchema';
import { FormProvider, Controller, set } from 'react-hook-form';
import { notify } from '@/src/validation/ui/notifier';
import { StyleSheet, View } from 'react-native';
import {
  VStack, HStack, Text, Box, Button, ButtonText, Input, InputField,
} from '@gluestack-ui/themed';
import { Ionicons } from '@expo/vector-icons';
import { ActivityIndicator } from 'react-native';
import { applyYupLocale } from '../validation/yupLocale';
import { useAuthService } from '@/src/services/authService';
import { Link, useRouter } from 'expo-router';
import { GoogleSignin, isSuccessResponse, isErrorWithCode, statusCodes } from "@react-native-google-signin/google-signin"; 
import { useAuth } from '../auth/authContext';
import { saveRefreshToken } from '../auth/auth.storage';
import { setAccessToken } from '../auth/auth.client';


export default function AuthForm() {
  const { currentTheme } = useTheme();
  const form = useAppForm(loginSchema);
  const { t } = i18n;
  const { login, loginWithGoogle } = useAuthService();
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();
  const { setState } = useAuth();



const onFormSubmit = form.handleSubmit(
  async (values) => {
    if (!values.email || !values.password) return;

    setIsLoading(true);
    try {
      const data = await login(values.email, values.password);

      if(data === undefined) {
        notify({ type: 'error', title: t('loginPage.errors.errorTitle'), message: t('loginPage.errors.unknownErrorMessage'), duration: 2600, position: 'top' });
        return
      }
      setState({ 
        user: data?.data?.user ?? null,
        accessToken: data?.data?.accessToken ?? null,
        sessionId: data?.data?.sessionId ?? null,
        isBootstrapping: false,
        loading: false,
        provider: 'Local'
      });
      setAccessToken(data?.data?.accessToken ?? '');
      saveRefreshToken(data?.data?.refreshToken ?? '');
      notify({ type: 'success', title: t('loginPage.successTitle'), message: t('loginPage.successMessage'), duration: 1600, position: 'top' });
      router.push('/home');

    } catch (err: any) {
      let msg = ''
      if(err?.message === '1001') {
        msg = t('loginPage.errors.invalidCredentialsErrorMessage');
      }

      if(err?.message === '1000') {
        msg = t('loginPage.errors.userdoesntexist');
      }

      notify({ type: 'error', title: t('loginPage.errors.errorTitle'), message: msg, duration: 2600, position: 'top' });
    } finally {
      setIsLoading(false);
    }
  },
  () => {
    notify({ type: 'error', title: t('loginPage.errors.errorTitle'), message: t('loginPage.errors.emptyFields'), duration: 1800, position: 'top' });
  }
);

  /**
   * Handles Google login
   * @returns {Promise<void>}
   */
  const onGoogleLoginPress = async () => {

    try {

      setIsLoading(true)

      await GoogleSignin.hasPlayServices()
      const response = await GoogleSignin.signIn()

      if(isSuccessResponse(response)) {
        const { idToken } = response.data
        
        if(idToken) {
          const res = await loginWithGoogle(idToken)
        }
      }

      setIsLoading(false)
  
    } catch (error){
      setIsLoading(false)

      if(isErrorWithCode(error)) {
        console.log('google login failed with ', error.cause)
      }
    }
  }

  useEffect(() => {
    const handler = () => {
      applyYupLocale(i18n.t.bind(i18n));
      Promise.resolve().then(() => form.trigger());
    };
    i18n.on('languageChanged', handler);
    return () => i18n.off('languageChanged', handler);
  }, [form]);

    useEffect(() => {
      GoogleSignin.configure({
        webClientId: process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID,
        profileImageSize: 150
      }) 
    })

  const emailErr = !!form.formState.errors.email;
  const passErr = !!form.formState.errors.password;

  return (
    <FormProvider {...form}>
      <VStack style={{ gap: 14 }}>
        {/* Email */}
        <Box>
          <HStack
            style={[
              styles.inputRow,
              emailErr && { borderColor: '#FCA5A5' },
            ]}
          >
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
                    placeholder={t('fields.email')}
                    keyboardType="email-address"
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
          <HStack
            style={[
              styles.inputRow,
              passErr && { borderColor: '#FCA5A5' },
            ]}
          >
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
                    placeholder={t('fields.password')}
                    secureTextEntry
                    placeholderTextColor="#9CA3AF"
                    style={styles.inputText}
                    returnKeyType="go"
                    onSubmitEditing={onFormSubmit}
                  />
                </Input>
              )}
            />
          </HStack>
        </Box>

        {/* CTA */}
        <Box style={{ marginTop: 4 }}>
          <Button
            disabled={isLoading}
            onPress={onFormSubmit}
            style={{
              backgroundColor: '#7C3AED',
              height: 50,
              borderRadius: 16,
              padding: 0,
              overflow: 'hidden',
            }}
          >

              {isLoading ? (
                <ActivityIndicator color="#ffffffff" />
              ) : (
                <ButtonText style={{ color: '#FFFFFF', fontSize: 16, fontWeight: '700' }}>
                  {t('loginPage.loginButton')}
                </ButtonText>
              )}

          </Button>
        </Box>

        {/* Divider “ou” */}
        <HStack style={{ alignItems: 'center', gap: 12, marginVertical: 8 }}>
          <View style={styles.hr} />
          <Text style={{ color: '#9CA3AF' }}>ou</Text>
          <View style={styles.hr} />
        </HStack>

        {/* Google button (white, subtle shadow) */}
        <Button
          variant="outline"
          style={{
            height: 48,
            borderRadius: 14,
            backgroundColor: '#FFFFFF',
            borderColor: '#E5E7EB',
            borderWidth: 1,
            paddingHorizontal: 14,
            shadowColor: '#000',
            shadowOpacity: 0.06,
            shadowRadius: 8,
            elevation: 2,
          }}
          onPress={onGoogleLoginPress}
        >
          <HStack style={{ alignItems: 'center', gap: 10 }}>
            <Ionicons name="logo-google" size={18} color="#EA4335" />
            <Text style={{ color: '#111827', fontSize: 16, fontWeight: '500' }}>
              {t('loginPage.googleSignInButton')}
            </Text>
          </HStack>
        </Button>
      </VStack>
      <HStack justifyContent="center" mt="$4">
  <Text style={{ color: '#77787aff', fontSize: 14 }}>
    {t('loginPage.noAccount') /* e.g. "Pas encore de compte ?" */}
  </Text>
  <Link href="/register" style={{ marginLeft: 4 }}>
    <Text
      style={{
        color: currentTheme.primaryColor,
        fontWeight: '600',
        textDecorationLine: 'underline',
        fontSize: 14,
      }}
    >
      {t('loginPage.registerLink') /* e.g. "S'inscrire" */}
    </Text>
  </Link>
</HStack>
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
  inputFlex: { flex: 1, backgroundColor: 'transparent', height: '100%', borderColor: 'transparent' },
  inputText: { color: '#111827', height: '100%', paddingVertical: 0 },
  hr: { flex: 1, height: 1, backgroundColor: '#E5E7EB' },
});
