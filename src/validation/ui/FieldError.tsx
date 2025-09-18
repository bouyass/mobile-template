// src/validation/ui/FieldError.tsx
import React from 'react';
import { useFormContext } from 'react-hook-form';
import { HStack, Text } from '@gluestack-ui/themed';
import { Ionicons } from '@expo/vector-icons';
import type { ComponentProps } from 'react';
import { useTheme } from '@/src/theme/themeProvider';
import { FieldErrorConfig } from '@/src/theme/branding';
// import i18n from '@/src/i18n'; // use if your messages are i18n keys

type IoniconsName = ComponentProps<typeof Ionicons>['name']

type Props = {
  /** Either use RHF field name... */
  name?: string;
  /** ...or pass a raw error message directly (non-RHF usage). */
  error?: string | null | undefined;

  placement?: 'below' | 'inline';
  showIcon?: boolean;
  className?: string;
  textClassName?: string;

  /** Per-instance visual overrides (component decides). */
  config?: FieldErrorConfig;
};

export default function FieldError({
  name,
  error,
  placement = 'below',
  showIcon = true,
  className,
  textClassName,
  config,
}: Props) {
  const rhf = useFormContext();
  const { currentTheme } = useTheme();


  let message: string | undefined;
  if (typeof error === 'string') {
    message = error;
  } else if (name && rhf) {

    const node = name.split('.').reduce<any>((a, k) => a?.[k], rhf.formState?.errors);
    const raw = node?.message;
    message = typeof raw === 'string' ? raw : raw ? String(raw) : undefined;
  }
  if (!message) return null;

  // 2) Resolve visuals: prop config > theme defaults
  const themedDefault = (currentTheme?.errors as any)?.default ?? {};
  const color = config?.errorColor ?? themedDefault.errorColor ?? '#ef4444';
  const textSize = config?.errorTextSize ?? themedDefault.errorTextSize ?? 12;
  const iconSize = config?.errorIconSize ?? themedDefault.errorIconSize ?? 14;
  const iconColor = config?.errorIconColor ?? themedDefault.errorIconColor ?? color;
  const iconName =
    (config?.errorIconName as IoniconsName) ??
    (themedDefault.errorIconName as IoniconsName) ??
    ('alert-circle-outline' as IoniconsName);

  // If your message is an i18n key, swap:
  // const msg = i18n.t(message);
  const msg = message;

  if (placement === 'inline') {
    return (
      <Text
        className={[ textClassName].filter(Boolean).join(' ')}
        style={{ color, fontSize: textSize, lineHeight: Math.round(textSize * 1.25) }}
      >
        {msg}
      </Text>
    );
  }

  return (
    <HStack className={[className].filter(Boolean).join(' ')} style={{ display: 'flex', flexDirection: 'row', alignItems: 'center' }} >
      {showIcon && (
        <Ionicons
          name={iconName}
          size={iconSize}
          color={iconColor as any}
          style={{ marginTop: 1 }}
        />
      )}
      <Text
        className={['ml-1', textClassName].filter(Boolean).join(' ')}
        style={{ color, fontSize: textSize, lineHeight: Math.round(textSize * 1.25) }}
      >
        {msg}
      </Text>
    </HStack>
  );
}
