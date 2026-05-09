import AsyncStorage from '@react-native-async-storage/async-storage';

export const STORAGE_KEYS = {
  users: '@taverne/users',
  session: '@taverne/session',
  onboardingDone: '@taverne/onboarding_done',
  userData: (userId: string) => `@taverne/user/${userId}`,
} as const;

export async function readJSON<T>(key: string): Promise<T | null> {
  try {
    const raw = await AsyncStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

export async function writeJSON<T>(key: string, value: T): Promise<void> {
  await AsyncStorage.setItem(key, JSON.stringify(value));
}

export async function remove(key: string): Promise<void> {
  await AsyncStorage.removeItem(key);
}
