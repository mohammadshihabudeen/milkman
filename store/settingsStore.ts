'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Language } from '@/lib/types';

interface SettingsState {
  language: Language;
  defaultSellingRate: number;
  defaultBuyingRate: number;
  setLanguage: (lang: Language) => void;
  setDefaultSellingRate: (rate: number) => void;
  setDefaultBuyingRate: (rate: number) => void;
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      language: 'ta' as Language,
      defaultSellingRate: 40,
      defaultBuyingRate: 40,

      setLanguage: (lang: Language) => set({ language: lang }),
      setDefaultSellingRate: (rate: number) => set({ defaultSellingRate: rate }),
      setDefaultBuyingRate: (rate: number) => set({ defaultBuyingRate: rate }),
    }),
    {
      name: 'milkman-settings',
    }
  )
);
