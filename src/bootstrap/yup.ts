import i18n from '@/src/i18n';
import { applyYupLocale } from '@/src/validation/yupLocale';

export function setupYupLocale() {
  const t = i18n.t.bind(i18n);
  applyYupLocale(t);
  i18n.on('languageChanged', () => applyYupLocale(t));
}
