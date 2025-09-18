export type BrandingTheme = {
  primaryColor: string // couleur du bouton principal
  secondaryColor: string // bouton secondaire (ex: Google)
  backgroundColor: string // fond général
  innerBackgroundColor?: string
  textColor: string // texte principal
  inputBackgroundColor?: string // fond des inputs
  inputBorderColor?: string // bordures des inputs
  inputPlaceholderColor?: string // placeholder color
  inputTextColor?: string // texte tapé
  cardBackgroundColor?: string // conteneur AuthForm
  cardBorderColor?: string
  buttonTextColor?: string
  googleButtonColor?: string // couleur du bouton Google
  buttonRadius?: number
  gradient?: readonly [string, string, ...string[]] // Properly typed for LinearGradient
  errors?: {
    login?: FieldErrorConfig
  }
  fonts?: {
    heading?: string
    body?: string
    mono?: string
  }
}

export type FieldErrorConfig = {
  errorColor?: string
  errorTextSize?: number;     // px
  errorIconSize?: number;
  errorIconColor?: string
  errorIconName?: string
}

export type Branding = {
  appName: string;
  logo: any;
  welcomeText: string;
  theme: {
    light: BrandingTheme;
    dark: BrandingTheme;
  };
};

export const defaultBranding: Branding = {
  appName: 'Trackify',
  logo: require('../../assets/images/logo.png'),
  welcomeText: 'Bienvenue sur Trackify 🎯',
  theme: {
    light: {
      primaryColor: '#4285F4',
      secondaryColor: '#5C6BC0',
      backgroundColor: '#4F46E5',
      textColor: '#FFFFFF',
      inputBackgroundColor: 'rgba(255,255,255,0.1)',
      inputBorderColor: 'rgba(255,255,255,0.2)',
      inputPlaceholderColor: 'rgba(255,255,255,0.7)',
      inputTextColor: '#FFFFFF',
      cardBackgroundColor: 'rgba(15, 20, 50, 0.9)',
      cardBorderColor: 'rgba(255,255,255,0.1)',
      buttonTextColor: '#FFFFFF',
      googleButtonColor: '#b24f09ff',
      buttonRadius: 12,
      gradient: ['#9333EA', '#1E40AF'] as const, // Type assertion for readonly tuple
      errors: {
        login: {
          errorColor: '#EF4444',
          errorTextSize: 12,
          errorIconSize: 12,
          errorIconColor: '#EF4444',
          errorIconName: 'alert-circle-outline',
        },
      },
      fonts: {
        heading: 'Brand-Heading',
        body: 'Brand-Body',
      },
    },
    dark: {
      primaryColor: '#4285F4',
      secondaryColor: '#5C6BC0',
      backgroundColor: '#000000',
      textColor: '#FFFFFF',
      inputBackgroundColor: 'rgba(255,255,255,0.1)',
      inputBorderColor: 'rgba(255,255,255,0.2)',
      inputPlaceholderColor: 'rgba(255,255,255,0.6)',
      inputTextColor: '#FFFFFF',
      cardBackgroundColor: '#1A1A1A',
      cardBorderColor: 'rgba(255,255,255,0.1)',
      buttonTextColor: '#FFFFFF',
      googleButtonColor: '#DB4437',
      buttonRadius: 12,
      gradient: ['#111827', '#1F2937'] as const, // Type assertion for readonly tuple
      errors: {
        login: {
          errorColor: '#EF4444',
          errorTextSize: 12,
          errorIconSize: 14,
          errorIconColor: '#EF4444',
          errorIconName: 'alert-circle-outline',
        },
      },
      fonts: {
        heading: 'Brand-Heading',
        body: 'Brand-Body',
      },
    }
  }
};