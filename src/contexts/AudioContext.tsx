import React, { createContext, useContext, useEffect, useState } from 'react';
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
    });
  }, []);

  function setSoundEnabled(val: boolean) {
    setSoundEnabledState(val);
    AsyncStorage.setItem(STORAGE_KEY, String(val));
  }

  return (
    <AudioContext.Provider value={{ soundEnabled, setSoundEnabled }}>
      {children}
    </AudioContext.Provider>
  );
}

export function useAudio() {
  return useContext(AudioContext);
}
