import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import type { AuthCredentials, SignupPayload, User } from '@/types';
import { readJSON, remove, STORAGE_KEYS, writeJSON } from '@/store/storage';

// Local prototype auth: replace with a real backend (Supabase, Firebase, custom API)
// before production. Passwords are stored locally for V1 only.
interface StoredUserRecord {
  user: User;
  password: string;
}

interface AuthContextValue {
  user: User | null;
  isLoading: boolean;
  signup: (payload: SignupPayload) => Promise<void>;
  login: (credentials: AuthCredentials) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const sessionUserId = await readJSON<string>(STORAGE_KEYS.session);
      if (sessionUserId) {
        const records = (await readJSON<StoredUserRecord[]>(STORAGE_KEYS.users)) ?? [];
        const record = records.find((r) => r.user.id === sessionUserId);
        if (record) setUser(record.user);
      }
      setIsLoading(false);
    })();
  }, []);

  const signup = useCallback(async ({ pseudo, email, password }: SignupPayload) => {
    const records = (await readJSON<StoredUserRecord[]>(STORAGE_KEYS.users)) ?? [];
    const normalizedEmail = email.trim().toLowerCase();
    if (records.some((r) => r.user.email === normalizedEmail)) {
      throw new Error('Un compte existe déjà avec cet email.');
    }
    const newUser: User = {
      id: `u_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
      pseudo: pseudo.trim(),
      email: normalizedEmail,
      createdAt: Date.now(),
    };
    const next = [...records, { user: newUser, password }];
    await writeJSON(STORAGE_KEYS.users, next);
    await writeJSON(STORAGE_KEYS.session, newUser.id);
    setUser(newUser);
  }, []);

  const login = useCallback(async ({ email, password }: AuthCredentials) => {
    const records = (await readJSON<StoredUserRecord[]>(STORAGE_KEYS.users)) ?? [];
    const normalizedEmail = email.trim().toLowerCase();
    const record = records.find(
      (r) => r.user.email === normalizedEmail && r.password === password,
    );
    if (!record) {
      throw new Error('Email ou mot de passe incorrect.');
    }
    await writeJSON(STORAGE_KEYS.session, record.user.id);
    setUser(record.user);
  }, []);

  const logout = useCallback(async () => {
    await remove(STORAGE_KEYS.session);
    setUser(null);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({ user, isLoading, signup, login, logout }),
    [user, isLoading, signup, login, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
