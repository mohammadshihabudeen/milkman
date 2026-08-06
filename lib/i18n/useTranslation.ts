'use client';

import { translations } from './translations';
import type { TranslationKey } from './translations';
import { useSettingsStore } from '@/store/settingsStore';

export function useTranslation() {
  const language = useSettingsStore((s) => s.language);
  const dict = translations[language];

  function t(key: TranslationKey): string {
    return dict[key] ?? key;
  }

  return { t, language };
}
