import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { readJSON, STORAGE_KEYS, writeJSON } from '@/store/storage';

interface OnboardingContextValue {
  isLoading: boolean;
  hasSeenOnboarding: boolean;
  completeOnboarding: () => Promise<void>;
}

const OnboardingContext = createContext<OnboardingContextValue | undefined>(undefined);

export function OnboardingProvider({ children }: { children: React.ReactNode }) {
  const [hasSeenOnboarding, setHasSeenOnboarding] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const seen = await readJSON<boolean>(STORAGE_KEYS.onboardingDone);
      setHasSeenOnboarding(Boolean(seen));
      setIsLoading(false);
    })();
  }, []);

  const completeOnboarding = useCallback(async () => {
    await writeJSON(STORAGE_KEYS.onboardingDone, true);
    setHasSeenOnboarding(true);
  }, []);

  const value = useMemo<OnboardingContextValue>(
    () => ({ isLoading, hasSeenOnboarding, completeOnboarding }),
    [isLoading, hasSeenOnboarding, completeOnboarding],
  );

  return <OnboardingContext.Provider value={value}>{children}</OnboardingContext.Provider>;
}

export function useOnboarding(): OnboardingContextValue {
  const ctx = useContext(OnboardingContext);
  if (!ctx) throw new Error('useOnboarding must be used within OnboardingProvider');
  return ctx;
}
