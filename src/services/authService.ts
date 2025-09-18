import { useAuth } from '@/src/auth/authContext';
import { saveRefreshToken, clearRefreshToken } from '@/src/auth/auth.storage';
import { api, setAccessToken } from '@/src/auth/auth.client';
import { LoginResponse, RegisterResponse } from '@/src/types/globaltypes/authTypes';
import { ErrorResponse } from '../types/globaltypes/error.types';
import { GoogleSignin } from '@react-native-google-signin/google-signin';
import { Alert } from 'react-native';
import * as SecureStore from "expo-secure-store";
import { router } from 'expo-router';


export function useAuthService() {

  const { setState, user } = useAuth();

  const login = async (identifier: string, password: string) => {
    try {
      return await api.post<LoginResponse>('/auth/login', { identifier, password })
    }
    catch (err: any) {
      if(err) throw new Error(err ?? '');
    }
  }

  const register = async (email: string, username: string, password: string) => {
    try {
      return await api.post<RegisterResponse>('/auth/register', {
        email,
        username,
        password,
      });    
    } catch (err: any) {
      if(err) throw new Error(err ?? '');
    }
  };

  const loginWithGoogle = async (IdToken: string) => {

    const { data } = await api.post('/auth/google', { IdToken });
    await saveRefreshToken(data.refreshToken  ?? '');
    setAccessToken(data.accessToken ?? '');

    setState({
      user: data.user ?? null,
      accessToken: data.accessToken ?? null,
      sessionId: data.sessionId ?? null,
      isBootstrapping: false,
      loading: false,
      provider: 'Google'
    });
    return data;
  }

  const updatePassword = async (currentPassword: string, newPassword: string) => {
    try {
      await api.post('/auth/reset-password', {
        currentPassword,
        newPassword,
      });

    } catch (err: any) {
      const error: ErrorResponse = err.response?.data;
      if(error) throw new Error(error.code?.toString() ?? '');
    }
  };

  async function deleteAccount() {

    if(user?.provider !== 'google') {
      try {
        await api.delete('/auth/delete-account', {data: { hardDelete: true }});
        Alert.alert('Account Deleted', 'Your account has been deleted successfully.');
      } catch (error) {
        Alert.alert('Error', 'Unable to delete account. Please try again.');
        throw new Error('Unable to delete account. Please try again')
      }
    }
    else {
      try {
        let idToken = null;
        try {
          const userInfo = await GoogleSignin.signInSilently();
          idToken = userInfo.data?.idToken;
          } catch (err) {
            console.log('Silent sign-in failed, will prompt user:', err);
          }

          if (!idToken) {
            await GoogleSignin.signOut(); 
            const userInfo = await GoogleSignin.signIn();
            idToken = userInfo?.data?.idToken;
          }

          if (!idToken) {
            throw new Error('Google authentication failed — no token received');
          }

          await api.delete('/auth/delete-account', {
            data: { googleIdToken: idToken, hardDelete: true }
          });

          Alert.alert('Account Deleted', 'Your account has been deleted successfully.');


          await GoogleSignin.signOut();

      } catch (err) {
        Alert.alert('Error', 'Unable to delete account. Please try again.');
        throw new Error('Unable to delete account. Please try again')
      }
    }
  }

  const logout = async (refreshToken: string) => {

    try {
      if(user?.provider !== 'google') {
        await api.post('/auth/logout', { refreshToken });
      }
      else {
        await GoogleSignin.signOut();
      }

      await clearRefreshToken();
        setState({
          accessToken: '',
          isBootstrapping: false,
          loading: false,
          sessionId: null,
          user: null,
          provider: 'None'
        });
        setAccessToken('');
        router.replace('/login');
    }
    catch (err: any) {
      console.log(err);
      throw new Error('Unable to logout. Please try again.');
    }

  };

  return { register, login, logout, updatePassword, loginWithGoogle, deleteAccount };
}
