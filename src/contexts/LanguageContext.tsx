import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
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
    }).catch(() => setLangLoaded(true));
  }, []);

  const chooseLang = useCallback(async (code: string) => {
    const valid: Lang = ACTIVE_LANG_CODES.includes(code) ? (code as Lang) : 'fr';
    setLang(valid);
    setLangChosen(true);
    try { await AsyncStorage.setItem('app_lang', valid); } catch { /* optionnel */ }
  }, []);

  const resetLang = useCallback(async () => {
    // lang doit aussi être remis à 'fr' ici, comme resetCountry() le fait pour country
    // (CountryContext.tsx) : sans ça, l'écran de choix de langue réapparaissait bien après un
    // "Reset complet" (routing basé sur langChosen uniquement), mais dans l'ancienne langue
    // choisie au lieu du français par défaut attendu d'une réinitialisation complète.
    setLang('fr');
    setLangChosen(false);
    try { await AsyncStorage.removeItem('app_lang'); } catch { /* optionnel */ }
  }, []);

  const t = useCallback((key: string): string =>
    translations[lang]?.[key] ?? translations['fr']?.[key] ?? key, [lang]);

  // useMemo : sans lui, cet objet (dont `t`, appelée pour quasi tout libellé de l'app) était
  // recréé à chaque render du Provider, ce qui re-render en cascade les 21 écrans consommant
  // useLang() dès qu'un parent au-dessus dans l'arbre re-render pour une tout autre raison.
  // Audit performance du 07/09/2026.
  const value = useMemo(
    () => ({ lang, langChosen, langLoaded, t, chooseLang, resetLang }),
    [lang, langChosen, langLoaded, t, chooseLang, resetLang],
  );

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
}

export const useLang = () => useContext(LanguageContext);
