import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { TRANSLATIONS, type Language } from '../constants/translations';

interface LangState {
  language: Language;
  setLanguage: (lang: Language) => Promise<void>;
  rehydrateLang: () => Promise<void>;
  t: (key: keyof typeof TRANSLATIONS['EN']) => string;
}

export const useLangStore = create<LangState>((set, get) => ({
  language: 'EN',

  setLanguage: async (lang) => {
    set({ language: lang });
    await AsyncStorage.setItem('@mediq_lang', lang);
  },

  rehydrateLang: async () => {
    try {
      const raw = await AsyncStorage.getItem('@mediq_lang');
      if (raw && (raw === 'EN' || raw === 'SI' || raw === 'TA')) {
        set({ language: raw });
      }
    } catch {}
  },

  t: (key) => {
    const { language } = get();
    return TRANSLATIONS[language][key] || TRANSLATIONS['EN'][key] || String(key);
  },
}));
