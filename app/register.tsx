import React, { use } from 'react';
import { StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Box, VStack, Text } from '@gluestack-ui/themed';
import { useTheme } from '@/src/theme/themeProvider';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import LanguageSelector from '@/src/components/LanguageSelector';
import RegisterForm from '@/src/components/RegisterForm';
import i18n from '@/src/i18n';
import { useTranslation } from 'react-i18next';

export default function RegisterScreen() {
  const { currentTheme } = useTheme();
  const insets = useSafeAreaInsets();
  const { t } = useTranslation();

  return (
    <LinearGradient
      colors={currentTheme.gradient ?? ['#A78BFA', '#7C3AED']}
      start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
      style={styles.bg}
    >
      <Box style={[styles.lang, { top: insets.top + 8 }]}>
        <LanguageSelector />
      </Box>

      <VStack className="flex-1 px-5" style={{ justifyContent: 'center' }}>
        <Box
          style={{
            alignSelf: 'center',
            width: '92%',
            maxWidth: 420,
            borderRadius: 24,
            paddingVertical: 28,
            paddingHorizontal: 20,
            backgroundColor: '#FFFFFF',
            shadowColor: '#000',
            shadowOpacity: 0.12,
            shadowRadius: 16,
            elevation: 8,
          }}
        >
          <Box
            style={{
              width: 48, height: 48, borderRadius: 12, alignSelf: 'center',
              backgroundColor: '#7C3AED',
              alignItems: 'center', justifyContent: 'center',
              marginBottom: 12,
            }}
          >
            <Text style={{ color: 'white', fontWeight: '700' }}>T</Text>
          </Box>

          <Text
            style={{ fontSize: 24, fontWeight: '800', textAlign: 'center', color: '#111827' }}
          >
            { t('registerPage.pageTitle') }
          </Text>
          <Text
            style={{ marginTop: 6, textAlign: 'center', color: '#6B7280' }}
          >
            { t('registerPage.welcomeMessage') }
          </Text>

          <Box style={{ marginTop: 20 }}>
            <RegisterForm />
          </Box>
        </Box>
      </VStack>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  bg: { flex: 1 },
  lang: { position: 'absolute', right: 16, zIndex: 100 },
});
