import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEY = 'sound_enabled';

interface AudioContextValue {
  soundEnabled: boolean;
  setSoundEnabled: (val: boolean) => void;
}

const AudioContext = createContext<AudioContextValue>({
  soundEnabled: true,
  setSoundEnabled: () => {},
});

export function AudioProvider({ children }: { children: React.ReactNode }) {
  const [soundEnabled, setSoundEnabledState] = useState(true);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY).then((val) => {
      if (val !== null) setSoundEnabledState(val === 'true');
    }).catch(() => {});
  }, []);

  const setSoundEnabled = useCallback((val: boolean) => {
    setSoundEnabledState(val);
    AsyncStorage.setItem(STORAGE_KEY, String(val)).catch(() => {});
  }, []);

  // useMemo : audit performance du 07/09/2026 (même correctif qu'AuthContext/LanguageContext).
  const value = useMemo(() => ({ soundEnabled, setSoundEnabled }), [soundEnabled, setSoundEnabled]);

  return (
    <AudioContext.Provider value={value}>
      {children}
    </AudioContext.Provider>
  );
}

export function useAudio() {
  return useContext(AudioContext);
}
