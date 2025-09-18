import React, { useRef, useState } from 'react';
import { View, Text, StyleSheet, Pressable, Modal, Dimensions } from 'react-native';
import i18n from '@/src/i18n';
import { useTheme } from '@/src/theme/themeProvider';
import { applyYupLocale } from '../validation/yupLocale';

type LanguageSelectorProps = {
  showLabel?: boolean; // ignored (no label), kept for API compat
};

 const { t } = i18n;

const languages = [
  { label: '🇫🇷', value: 'fr', name: t('languageSelector.fr') },
  { label: '🇬🇧', value: 'en', name: t('languageSelector.en') },
];

const { width: SCREEN_W } = Dimensions.get('window');

export default function LanguageSelector({ showLabel = false }: LanguageSelectorProps) {
  const [selectedLang, setSelectedLang] = useState<string>(i18n.language || 'fr');
  const [open, setOpen] = useState(false);
  const [anchor, setAnchor] = useState({ x: 0, y: 0, w: 0, h: 0 });
  const triggerRef = useRef<View>(null);
  const { currentTheme } = useTheme();

  const selectedFlag = languages.find(l => l.value === selectedLang)?.label ?? '🌐';

  const openMenu = () => {
    // Measure trigger to place the menu just below it
    triggerRef.current?.measureInWindow((x, y, w, h) => {
      setAnchor({ x, y, w, h });
      setOpen(true);
    });
  };

  const onPick = (lang: string) => {
    setSelectedLang(lang);
    i18n.changeLanguage(lang).then(() => {
      applyYupLocale(i18n.t)
    });
    setOpen(false);
  };

  // Compute right-aligned dropdown under trigger with a small margin
  const MENU_W = 120;
  const margin = 20;
  const padding = 6;
  const right = Math.max(margin, SCREEN_W - (anchor.x + anchor.w));
  const top = anchor.y + anchor.h;

  return (
    <View style={styles.container}>
      <Pressable
        ref={triggerRef}
        onPress={openMenu}
        style={[
          styles.trigger,
          {
            backgroundColor: currentTheme.inputBackgroundColor ?? 'rgba(255,255,255,0.08)',
            borderColor: currentTheme.inputBorderColor ?? 'rgba(255,255,255,0.16)',
          },
        ]}
        android_ripple={{ borderless: true }}
      >
        <Text style={styles.triggerText}>{selectedFlag}</Text>
      </Pressable>

      <Modal transparent visible={open} onRequestClose={() => setOpen(false)}>
        {/* click-outside area */}
        <Pressable style={StyleSheet.absoluteFill} onPress={() => setOpen(false)} />

        {/* dropdown under trigger */}
        <View
          pointerEvents="box-none"
          style={[StyleSheet.absoluteFillObject, { justifyContent: 'flex-start' }]}
        >
          <View
            style={[
              styles.menu,
              {
                top,
                right,
                width: MENU_W,
                padding,
                backgroundColor: currentTheme.cardBackgroundColor || 'rgba(15,20,50,0.98)',
                borderColor: currentTheme.cardBorderColor || 'rgba(255,255,255,0.12)',
              },
            ]}
          >
            {languages.map((lang, idx) => (
              <Pressable
                key={lang.value}
                onPress={() => onPick(lang.value)}
                style={({ pressed }) => [
                  styles.item,
                  idx === 0 && styles.itemFirst,
                  idx === languages.length - 1 && styles.itemLast,
                  pressed && { opacity: 0.7 },
                ]}
              >
                <Text
                  style={styles.inlineRow}
                  numberOfLines={1}
                  ellipsizeMode="tail"
                >
                  <Text style={styles.itemFlag}>{lang.label}</Text>
                  {'\u00A0\u00A0'}
                  <Text style={styles.itemName}>{lang.name}</Text>
                </Text>
              </Pressable>

            ))}
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { alignItems: 'flex-end' },
  trigger: {
    minWidth: 52,
    height: 40,
    paddingHorizontal: 12,
    borderRadius: 9999,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  triggerText: { fontSize: 25, textAlign: 'center', color: '#fff' },

  menu: {
    position: 'absolute',
    borderRadius: 14,
    overflow: 'hidden',
    borderWidth: 1,

    // shadow
    elevation: 10,
    shadowColor: '#000',
    shadowOpacity: 0.25,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  itemFirst: { borderTopLeftRadius: 14, borderTopRightRadius: 14 },
  itemLast: { borderBottomLeftRadius: 14, borderBottomRightRadius: 14 },
  item: {
    height: 44,
    paddingHorizontal: 12,
    justifyContent: 'center',     // center the inner row vertically
  },
  itemRow: {
    flexDirection: 'row',         // <-- enforce horizontal
    alignItems: 'center',
    gap: 4,                  
  },
  itemFlag: {
    fontSize: 18,
    lineHeight: 22,
    width: 28,
    textAlign: 'center',
    includeFontPadding: false,
    textAlignVertical: 'center',
    flexShrink: 0,
  },
  itemName: {
    marginLeft: 8,
    fontSize: 16,
    color: 'rgba(255,255,255,0.95)',
    flexShrink: 1,                // avoid wrapping to a new line
  },
  inlineRow: {
    includeFontPadding: false,
    textAlignVertical: 'center',
  },
});
