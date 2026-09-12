import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

export const SUPPORTED_COUNTRIES = ['France', 'Belgique'] as const;
export type CountryCode = typeof SUPPORTED_COUNTRIES[number];

interface CountryContextType {
  country: CountryCode | null;
  countryChosen: boolean;
  countryLoaded: boolean;
  chooseCountry: (code: CountryCode) => Promise<void>;
  resetCountry: () => Promise<void>;
}

const CountryContext = createContext<CountryContextType>({
  country: null,
  countryChosen: false,
  countryLoaded: false,
  chooseCountry: async () => {},
  resetCountry: async () => {},
});

export function CountryProvider({ children }: { children: React.ReactNode }) {
  const [country, setCountry] = useState<CountryCode | null>(null);
  const [countryChosen, setCountryChosen] = useState(false);
  const [countryLoaded, setCountryLoaded] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem('app_country').then((stored) => {
      if (stored && SUPPORTED_COUNTRIES.includes(stored as CountryCode)) {
        setCountry(stored as CountryCode);
        setCountryChosen(true);
      }
      setCountryLoaded(true);
    }).catch(() => setCountryLoaded(true));
  }, []);

  const chooseCountry = useCallback(async (code: CountryCode) => {
    setCountry(code);
    setCountryChosen(true);
    try { await AsyncStorage.setItem('app_country', code); } catch { /* optionnel */ }
  }, []);

  const resetCountry = useCallback(async () => {
    setCountry(null);
    setCountryChosen(false);
    try { await AsyncStorage.removeItem('app_country'); } catch { /* optionnel */ }
  }, []);

  // useMemo : audit performance du 07/09/2026 (même correctif qu'AuthContext/LanguageContext).
  const value = useMemo(
    () => ({ country, countryChosen, countryLoaded, chooseCountry, resetCountry }),
    [country, countryChosen, countryLoaded, chooseCountry, resetCountry],
  );

  return (
    <CountryContext.Provider value={value}>
      {children}
    </CountryContext.Provider>
  );
}

export const useCountry = () => useContext(CountryContext);
