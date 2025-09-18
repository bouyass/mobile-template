import React, { useRef, useEffect } from 'react';
import { StyleSheet, Image, Dimensions, Animated, Easing, View, ActivityIndicator } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Box, VStack, Text, Button, ButtonText } from '@gluestack-ui/themed';
import { Link, Redirect } from 'expo-router';
import { useTheme } from '@/src/theme/themeProvider';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { useAuth } from '@/src/auth/authContext';

const { width } = Dimensions.get('window');

export default function WelcomeScreen() {
  const { currentTheme, branding } = useTheme();
  const insets = useSafeAreaInsets();
  const { t } = useTranslation();
  const { loading, accessToken } = useAuth();

  // Floating animation for logo
  const floatAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(floatAnim, { toValue: -8, duration: 500, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
        Animated.timing(floatAnim, { toValue: 0, duration: 1000, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
      ])
    ).start();
  }, []);

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  if (accessToken) return <Redirect href="/home" />;

  return (
    <LinearGradient
      colors={currentTheme.gradient ?? ['#6D28D9', '#2563EB']}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={styles.bg}
    >
      <VStack className="flex-1 px-6" style={{ paddingTop: insets.top + 40, paddingBottom: insets.bottom + 40, justifyContent: 'space-between' }}>
        
        {/* Animated logo + tagline */}
        <VStack className="items-center" style={{ gap: 20 }}>
          <Animated.View style={{ transform: [{ translateY: floatAnim }] }}>
            <Box
              style={{
                width: 110,
                height: 110,
                borderRadius: 999,
                overflow: 'hidden',
                shadowColor: currentTheme.primaryColor,
                shadowOpacity: 0.6,
                shadowRadius: 12,
                elevation: 8,
              }}
            >
              <LinearGradient
                colors={[currentTheme.primaryColor, currentTheme.secondaryColor]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}
              >
                <Image
                  source={branding.logo}
                  style={{ width: 70, height: 70, resizeMode: 'contain' }}
                />
              </LinearGradient>
            </Box>
          </Animated.View>

          <Text
            style={{
              fontSize: 30,
              fontWeight: '800',
              color: 'white',
              textAlign: 'center',
              fontFamily: currentTheme.fonts?.heading,
            }}
          >
            {branding.appName || 'Trackify'}
          </Text>

          <Text
            style={{
              fontSize: 16,
              color: 'rgba(255,255,255,0.8)',
              textAlign: 'center',
              maxWidth: width * 0.8,
              lineHeight: 22,
            }}
          >
            { t('welcomePage.message') }
          </Text>
        </VStack>

        <VStack style={{ gap: 14 }}>
          <Link href="/login" asChild>
            <Button
              style={{
                height: 55,
                borderRadius: 18,
                overflow: 'hidden',
              }}
            >
              <ButtonText style={{  fontSize: 16, fontWeight: '700', backgroundColor: 'transparent' }}>
                   { t('welcomePage.login') }
                </ButtonText>
            </Button>
          </Link>

          <Link href="/register" asChild>
            <Button
              variant="outline"
              style={{
                height: 55,
                borderRadius: 18,
                borderColor: 'rgba(255,255,255,0.4)',
                backgroundColor: 'transparent',
              }}
            >
              <ButtonText style={{ color: '#fff', fontSize: 16, fontWeight: '600' }}>
                 { t('welcomePage.register') }
              </ButtonText>
            </Button>
          </Link>
        </VStack>
      </VStack>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  bg: { flex: 1, width: '100%', height: '100%' },
});
