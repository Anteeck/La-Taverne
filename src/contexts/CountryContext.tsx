import React, { createContext, useContext, useEffect, useState } from 'react';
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
    });
  }, []);

  const chooseCountry = async (code: CountryCode) => {
    setCountry(code);
    setCountryChosen(true);
    await AsyncStorage.setItem('app_country', code);
  };

  const resetCountry = async () => {
    setCountry(null);
    setCountryChosen(false);
    await AsyncStorage.removeItem('app_country');
  };

  return (
    <CountryContext.Provider value={{ country, countryChosen, countryLoaded, chooseCountry, resetCountry }}>
      {children}
    </CountryContext.Provider>
  );
}

export const useCountry = () => useContext(CountryContext);
