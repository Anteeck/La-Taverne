import React, { createContext, useContext, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import translations, { Lang } from '../translations';
import { ACTIVE_LANG_CODES } from '../config/languages';

interface LanguageContextType {
  lang: Lang;
  langChosen: boolean;
  langLoaded: boolean;
  t: (key: string) => string;
  chooseLang: (code: string) => Promise<void>;
  resetLang: () => Promise<void>;
}

const LanguageContext = createContext<LanguageContextType>({
  lang: 'fr',
  langChosen: false,
  langLoaded: false,
  t: (k) => k,
  chooseLang: async () => {},
  resetLang: async () => {},
});

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLang] = useState<Lang>('fr');
  const [langChosen, setLangChosen] = useState(false);
  const [langLoaded, setLangLoaded] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem('app_lang').then((stored) => {
      if (stored) {
        const valid: Lang = ACTIVE_LANG_CODES.includes(stored) ? (stored as Lang) : 'fr';
        setLang(valid);
        setLangChosen(true);
      }
      setLangLoaded(true);
    });
  }, []);

  const chooseLang = async (code: string) => {
    const valid: Lang = ACTIVE_LANG_CODES.includes(code) ? (code as Lang) : 'fr';
    setLang(valid);
    setLangChosen(true);
    await AsyncStorage.setItem('app_lang', valid);
  };

  const resetLang = async () => {
    setLangChosen(false);
    AsyncStorage.removeItem('app_lang');
  };

  const t = (key: string): string =>
    translations[lang]?.[key] ?? translations['fr']?.[key] ?? key;

  return (
    <LanguageContext.Provider value={{ lang, langChosen, langLoaded, t, chooseLang, resetLang }}>
      {children}
    </LanguageContext.Provider>
  );
}

export const useLang = () => useContext(LanguageContext);
