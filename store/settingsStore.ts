'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Language } from '@/lib/types';

interface SettingsState {
  language: Language;
  defaultMilkRate: number;
  setLanguage: (lang: Language) => void;
  setDefaultMilkRate: (rate: number) => void;
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      language: 'ta' as Language,
      defaultMilkRate: 40,

      setLanguage: (lang: Language) => set({ language: lang }),
      setDefaultMilkRate: (rate: number) => set({ defaultMilkRate: rate }),
    }),
    {
      name: 'milkman-settings',
    }
  )
);
