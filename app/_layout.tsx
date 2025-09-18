// app/_layout.tsx
import '@/global.css';
import '@/src/bootstrap';
import { Slot, usePathname, useRouter } from 'expo-router';
import { ThemeProvider } from '@/src/theme/themeProvider';
import { useFonts } from 'expo-font';
import Toast from 'react-native-toast-message';
import { AuthProvider, useAuth } from '@/src/auth/authContext';
import { useEffect } from 'react';
import * as WebBrowser from 'expo-web-browser';
import { GoogleSignin } from '@react-native-google-signin/google-signin';
import { useNotifications } from '@/src/notifications/useNotification';

WebBrowser.maybeCompleteAuthSession();

export default function RootLayout() {

  useEffect(() => {
    GoogleSignin.configure({
      webClientId: "867112739086-78d8vi71bkl7r4av8molgk7hl66mmpcn.apps.googleusercontent.com",
      profileImageSize: 150
    });
  }, []);


  const [loaded] = useFonts({
    'Brand-Heading': require('@/assets/fonts/Poppins/Poppins-SemiBold.ttf'),
    'Brand-HeadingBold': require('@/assets/fonts/Poppins/Poppins-Bold.ttf'),
    'Brand-Body': require('@/assets/fonts/Inter/static/Inter_24pt-Regular.ttf'),
    'Brand-BodyMedium': require('@/assets/fonts/Inter/static/Inter_28pt-Medium.ttf'),
  });

  if (!loaded) return null; 

  return (
    <ThemeProvider>
      <AuthProvider>
        <AuthGate>
          <Slot />
        </AuthGate>
        <Toast />
      </AuthProvider>
    </ThemeProvider>
  );
}

function AuthGate({ children }: { children: React.ReactNode }) {
  const { accessToken, loading, user } = useAuth();
  const pathname = usePathname();
  const router = useRouter();

  useNotifications(user?.id);

  useEffect(() => {

    if (!loading && accessToken) {
      const publicRoutes = ['/login', '/register', '/'];
      if (publicRoutes.includes(pathname)) {
        router.replace('/home');
      }
    }
  }, [accessToken, pathname]);

  return <>{children}</>;
}