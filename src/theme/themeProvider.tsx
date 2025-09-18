// src/theme/ThemeProvider.tsx
import React, { createContext, useContext, useMemo, useState } from 'react';
import type { Branding, BrandingTheme } from './branding';
import { defaultBranding } from './branding';

import { GluestackUIProvider } from '@gluestack-ui/themed';
import { config as gsBaseConfig } from '@gluestack-ui/config';

type ThemeMode = 'light' | 'dark';

interface ThemeContextType {
  branding: Branding;
  currentTheme: BrandingTheme;
  themeMode: ThemeMode;
  toggleTheme: () => void;
}

// Adapter: BrandingTheme ➜ Gluestack tokens
const brandingToGluestackConfig = (t: BrandingTheme) => {
  const baseTokens = (gsBaseConfig as any).tokens ?? {};
  return {
    ...gsBaseConfig,
    tokens: {
      ...baseTokens,
      colors: {
        ...(baseTokens.colors ?? {}),
        brandPrimary: t.primaryColor,
        brandSecondary: t.secondaryColor,
        brandBg: t.backgroundColor,
        brandText: t.textColor,
        brandCardBg: t.cardBackgroundColor ?? t.backgroundColor,
        brandCardBorder: t.cardBorderColor ?? 'transparent',
        brandInputBg: t.inputBackgroundColor ?? 'transparent',
        brandInputBorder: t.inputBorderColor ?? 'transparent',
        brandPlaceholder: t.inputPlaceholderColor ?? '#9CA3AF',
        brandInputText: t.inputTextColor ?? t.textColor,
        brandGoogle: t.googleButtonColor ?? '#DB4437',
      },
      radii: {
        ...(baseTokens.radii ?? {}),
        brandButton: t.buttonRadius ?? 12,
        brandCard: t.buttonRadius ?? 12,
      },
      fonts: {
        ...(baseTokens.fonts ?? {}),
        heading: t.fonts?.heading ?? 'System',
        body:    t.fonts?.body    ?? 'System',
        mono:    t.fonts?.mono    ?? 'monospace',
      },
    },
  } as typeof gsBaseConfig;
};

const ThemeContext = createContext<ThemeContextType | null>(null);

export const ThemeProvider = ({ children }: { children: React.ReactNode }) => {
  const [branding] = useState<Branding>(defaultBranding);
  const [themeMode, setThemeMode] = useState<ThemeMode>('light');

  const currentTheme = branding.theme[themeMode];
  const gsConfig = useMemo(() => brandingToGluestackConfig(currentTheme), [currentTheme]);

  const toggleTheme = () => setThemeMode(p => (p === 'light' ? 'dark' : 'light'));

  return (
    <ThemeContext.Provider value={{ branding, currentTheme, themeMode, toggleTheme }}>
      <GluestackUIProvider config={gsConfig} colorMode={themeMode}>
        {children}
      </GluestackUIProvider>
    </ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used within ThemeProvider');
  return ctx;
};

export const useBranding = () => useTheme().branding;
