// src/auth/AuthContext.tsx
import React, { createContext, useContext, useEffect, useState } from 'react';
import { AuthContextValue, AuthState } from '@/src/types/globaltypes/authTypes';
import { clearRefreshToken, getRefreshToken, saveRefreshToken } from './auth.storage';
import { api, setAccessToken } from './auth.client';

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<AuthState>({
    user: null,
    accessToken: null,
    sessionId: null,
    isBootstrapping: true,
    loading: true,
    provider: 'None'
  });

  useEffect(() => {
    (async () => {
      try {
        const refreshToken = await getRefreshToken();
        if (!refreshToken) {
          setState({ ... state, isBootstrapping: false, loading: false });
          return;
        }
        const res = await api.post('/auth/refresh', { refreshToken });

        if (res.status === 200) {
          const data = res.data;
          setAccessToken(data.accessToken);
          await saveRefreshToken(data.refreshToken);
          setState({ 
            user: data.user,
            accessToken: data.accessToken, 
           sessionId: data.sessionId,
           isBootstrapping: false,
           loading: false,
           provider: data.provider ?? 'None' });
        } else {
          await clearRefreshToken();
          setState({ ... state, isBootstrapping: false, loading: false });
        }
      } catch (err) {
        await clearRefreshToken();
        setState({ ... state, isBootstrapping: false, loading: false });
        //redirect to login page

      }
    })();
  }, []);

  return (
    <AuthContext.Provider value={{ ...state, setState }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
};