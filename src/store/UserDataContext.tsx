import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import type { Comment, Rating, UnlockedBadge } from '@/types';
import { readJSON, STORAGE_KEYS, writeJSON } from '@/store/storage';
import { BADGES } from '@/data/badges';
import { useAuth } from '@/store/AuthContext';

interface UserData {
  ratings: Rating[];
  comments: Comment[];
  unlockedBadges: UnlockedBadge[];
}

const EMPTY: UserData = { ratings: [], comments: [], unlockedBadges: [] };

interface UserDataContextValue extends UserData {
  isLoading: boolean;
  newlyUnlocked: UnlockedBadge | null;
  acknowledgeBadge: () => void;
  setRating: (drinkId: string, value: number) => Promise<void>;
  removeRating: (drinkId: string) => Promise<void>;
  setComment: (drinkId: string, text: string) => Promise<void>;
  removeComment: (drinkId: string) => Promise<void>;
  getRating: (drinkId: string) => Rating | undefined;
  getComment: (drinkId: string) => Comment | undefined;
}

const UserDataContext = createContext<UserDataContextValue | undefined>(undefined);

function evaluateBadges(
  state: { ratings: Rating[]; comments: Comment[] },
  current: UnlockedBadge[],
): { unlocked: UnlockedBadge[]; newest: UnlockedBadge | null } {
  const owned = new Set(current.map((b) => b.badgeId));
  let newest: UnlockedBadge | null = null;
  const newlyEarned: UnlockedBadge[] = [];
  for (const badge of BADGES) {
    if (owned.has(badge.id)) continue;
    if (badge.evaluate(state)) {
      const entry = { badgeId: badge.id, unlockedAt: Date.now() };
      newlyEarned.push(entry);
      newest = entry;
    }
  }
  return { unlocked: [...current, ...newlyEarned], newest };
}

export function UserDataProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const [data, setData] = useState<UserData>(EMPTY);
  const [isLoading, setIsLoading] = useState(true);
  const [newlyUnlocked, setNewlyUnlocked] = useState<UnlockedBadge | null>(null);

  useEffect(() => {
    (async () => {
      if (!user) {
        setData(EMPTY);
        setIsLoading(false);
        return;
      }
      setIsLoading(true);
      const stored = await readJSON<UserData>(STORAGE_KEYS.userData(user.id));
      setData(stored ?? EMPTY);
      setIsLoading(false);
    })();
  }, [user]);

  const persist = useCallback(
    async (next: UserData) => {
      if (!user) return;
      await writeJSON(STORAGE_KEYS.userData(user.id), next);
    },
    [user],
  );

  const applyChange = useCallback(
    async (mutator: (prev: UserData) => UserData) => {
      const intermediate = mutator(data);
      const { unlocked, newest } = evaluateBadges(
        { ratings: intermediate.ratings, comments: intermediate.comments },
        intermediate.unlockedBadges,
      );
      const next: UserData = { ...intermediate, unlockedBadges: unlocked };
      setData(next);
      if (newest) setNewlyUnlocked(newest);
      await persist(next);
    },
    [data, persist],
  );

  const setRating = useCallback(
    async (drinkId: string, value: number) => {
      const clamped = Math.max(0, Math.min(5, Math.round(value)));
      await applyChange((prev) => {
        const filtered = prev.ratings.filter((r) => r.drinkId !== drinkId);
        return {
          ...prev,
          ratings: [...filtered, { drinkId, value: clamped, updatedAt: Date.now() }],
        };
      });
    },
    [applyChange],
  );

  const removeRating = useCallback(
    async (drinkId: string) => {
      await applyChange((prev) => ({
        ...prev,
        ratings: prev.ratings.filter((r) => r.drinkId !== drinkId),
      }));
    },
    [applyChange],
  );

  const setComment = useCallback(
    async (drinkId: string, text: string) => {
      const trimmed = text.trim();
      if (!trimmed) {
        await applyChange((prev) => ({
          ...prev,
          comments: prev.comments.filter((c) => c.drinkId !== drinkId),
        }));
        return;
      }
      await applyChange((prev) => {
        const filtered = prev.comments.filter((c) => c.drinkId !== drinkId);
        return {
          ...prev,
          comments: [...filtered, { drinkId, text: trimmed, updatedAt: Date.now() }],
        };
      });
    },
    [applyChange],
  );

  const removeComment = useCallback(
    async (drinkId: string) => {
      await applyChange((prev) => ({
        ...prev,
        comments: prev.comments.filter((c) => c.drinkId !== drinkId),
      }));
    },
    [applyChange],
  );

  const getRating = useCallback(
    (drinkId: string) => data.ratings.find((r) => r.drinkId === drinkId),
    [data.ratings],
  );

  const getComment = useCallback(
    (drinkId: string) => data.comments.find((c) => c.drinkId === drinkId),
    [data.comments],
  );

  const acknowledgeBadge = useCallback(() => setNewlyUnlocked(null), []);

  const value = useMemo<UserDataContextValue>(
    () => ({
      ...data,
      isLoading,
      newlyUnlocked,
      acknowledgeBadge,
      setRating,
      removeRating,
      setComment,
      removeComment,
      getRating,
      getComment,
    }),
    [
      data,
      isLoading,
      newlyUnlocked,
      acknowledgeBadge,
      setRating,
      removeRating,
      setComment,
      removeComment,
      getRating,
      getComment,
    ],
  );

  return <UserDataContext.Provider value={value}>{children}</UserDataContext.Provider>;
}

export function useUserData(): UserDataContextValue {
  const ctx = useContext(UserDataContext);
  if (!ctx) throw new Error('useUserData must be used within UserDataProvider');
  return ctx;
}
