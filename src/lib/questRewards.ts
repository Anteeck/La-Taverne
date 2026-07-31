import AsyncStorage from '@react-native-async-storage/async-storage';
import { supabase } from './supabase';
import { Quest, QUESTS, getMonthlyQuests, currentMonthKey } from './quests';

const COLLECT_XP = 50;
const WEEKLY_XP = 30;

export function xpCol(worldSlug: string): 'xp_beer' | 'xp_whisky' | 'xp_rum' {
  if (worldSlug === 'whisky') return 'xp_whisky';
  if (worldSlug === 'rum') return 'xp_rum';
  return 'xp_beer';
}

export function weeklyKey(worldSlug: string): string {
  if (worldSlug === 'whisky') return 'weekly_whisky_quests_v2';
  if (worldSlug === 'rum') return 'weekly_rum_quests_v2';
  return 'weekly_beer_quests_v4';
}

export type DrinkDetail = { country: string | null; type: string | null };

export interface QuestBaseline {
  total: number;
  byCountry: Record<string, number>;
  byType: Record<string, number>;
  uniqueCountries: number;
}

export async function ensureMonthlyQuestBaseline(
  userId: string,
  worldSlug: string,
  drinks: DrinkDetail[],
): Promise<QuestBaseline> {
  const key = `quest_baseline_${worldSlug}_${userId}_${currentMonthKey()}`;
  const stored = await AsyncStorage.getItem(key);
  if (stored) return JSON.parse(stored) as QuestBaseline;

  const baseline: QuestBaseline = {
    total: drinks.length,
    byCountry: {},
    byType: {},
    uniqueCountries: new Set(drinks.map(d => d.country).filter(Boolean)).size,
  };
  drinks.forEach(d => {
    if (d.country) baseline.byCountry[d.country] = (baseline.byCountry[d.country] ?? 0) + 1;
    if (d.type)    baseline.byType[d.type]        = (baseline.byType[d.type]        ?? 0) + 1;
  });
  await AsyncStorage.setItem(key, JSON.stringify(baseline));
  return baseline;
}

export function countForQuest(quest: Quest, drinks: DrinkDetail[]): number {
  switch (quest.countMode) {
    case 'unique_countries':
      return new Set(drinks.map(d => d.country).filter(Boolean)).size;
    case 'country':
      return drinks.filter(d => d.country === quest.filterValue).length;
    case 'type':
      return drinks.filter(d => d.type === quest.filterValue).length;
    default:
      return drinks.length;
  }
}

export function countForQuestDelta(quest: Quest, drinks: DrinkDetail[], baseline: QuestBaseline | null): number {
  if (!baseline) return countForQuest(quest, drinks);
  switch (quest.countMode) {
    case 'unique_countries': {
      const cur = new Set(drinks.map(d => d.country).filter(Boolean)).size;
      return Math.max(0, cur - baseline.uniqueCountries);
    }
    case 'country': {
      const cur = drinks.filter(d => d.country === quest.filterValue).length;
      return Math.max(0, cur - (baseline.byCountry[quest.filterValue] ?? 0));
    }
    case 'type': {
      const cur = drinks.filter(d => d.type === quest.filterValue).length;
      return Math.max(0, cur - (baseline.byType[quest.filterValue] ?? 0));
    }
    default:
      return Math.max(0, drinks.length - baseline.total);
  }
}

async function fetchDrinkDetails(userId: string, worldId: string): Promise<DrinkDetail[]> {
  const { data } = await supabase
    .from('user_ratings')
    .select('drinks!inner(world_id, country, type)')
    .eq('user_id', userId)
    .eq('drinks.world_id', worldId);
  return (data ?? []).map((r: any) => ({ country: r.drinks?.country ?? null, type: r.drinks?.type ?? null }));
}

function currentWeekNum(): number {
  const now = new Date();
  return Math.floor((now.getTime() - new Date(now.getFullYear(), 0, 1).getTime()) / (7 * 24 * 60 * 60 * 1000));
}

async function generateWeeklyDrinks(worldSlug: string, weekNum: number): Promise<{ id: string }[]> {
  const { data: worldData } = await supabase.from('worlds').select('id').eq('slug', worldSlug).single();
  if (!worldData?.id) return [];
  const { data: allDrinks } = await supabase.from('drinks').select('id').eq('world_id', worldData.id).order('id').limit(300);
  const all = allDrinks ?? [];
  const start = all.length > 0 ? (weekNum * 3) % all.length : 0;
  const drinks: { id: string }[] = [];
  const seen = new Set<string>();
  for (let i = 0; i < all.length && drinks.length < 3; i++) {
    const d = all[(start + i) % all.length];
    if (d && !seen.has(d.id)) { seen.add(d.id); drinks.push({ id: d.id }); }
  }
  return drinks;
}

async function getWeeklyXp(worldSlug: string, drinkId: string): Promise<number> {
  const key = weeklyKey(worldSlug);
  const weekNum = currentWeekNum();

  let data: { weekNum: number; drinks: { id: string }[]; rewarded?: string[] } | null = null;

  const stored = await AsyncStorage.getItem(key);
  if (stored) {
    const parsed = JSON.parse(stored);
    if (parsed.weekNum === weekNum) data = parsed;
  }

  if (!data) {
    const drinks = await generateWeeklyDrinks(worldSlug, weekNum);
    data = { weekNum, drinks };
    await AsyncStorage.setItem(key, JSON.stringify(data));
  }

  const drinks = data.drinks ?? [];
  const rewarded: string[] = data.rewarded ?? [];

  if (!drinks.some(d => d.id === drinkId)) return 0;
  if (rewarded.includes(drinkId)) return 0;

  await AsyncStorage.setItem(key, JSON.stringify({ ...data, rewarded: [...rewarded, drinkId] }));
  return WEEKLY_XP;
}

export async function revokeMonthlyQuestXPIfNeeded(
  userId: string,
  worldSlug: string,
): Promise<void> {
  const storageKey = `awarded_monthly_quests_${worldSlug}_${userId}_${currentMonthKey()}`;
  const stored = await AsyncStorage.getItem(storageKey);
  if (!stored) return;
  const awardedIds: number[] = JSON.parse(stored);
  if (awardedIds.length === 0) return;

  const { data: worldData } = await supabase.from('worlds').select('id').eq('slug', worldSlug).single();
  if (!worldData?.id) return;

  const drinks = await fetchDrinkDetails(userId, worldData.id);
  const now = new Date();
  const worldQuests = getMonthlyQuests(worldSlug as any, now.getFullYear(), now.getMonth() + 1)
    .filter(q => awardedIds.includes(q.id));
  const questsToRevoke = worldQuests.filter(q => countForQuest(q, drinks) < q.trigger);
  if (questsToRevoke.length === 0) return;

  const totalXpToRemove = questsToRevoke.reduce((sum, q) => sum + q.xp, 0);
  const newAwardedIds = awardedIds.filter((id: number) => !questsToRevoke.some(q => q.id === id));
  await AsyncStorage.setItem(storageKey, JSON.stringify(newAwardedIds));

  const col = xpCol(worldSlug);
  const { data: profile } = await supabase.from('profiles').select(col).eq('id', userId).single();
  if (profile) {
    await supabase.from('profiles')
      .update({ [col]: Math.max(0, ((profile as any)[col] ?? 0) - totalXpToRemove) })
      .eq('id', userId);
  }
}

export async function removeWeeklyReward(worldSlug: string, drinkId: string): Promise<boolean> {
  const key = weeklyKey(worldSlug);
  const stored = await AsyncStorage.getItem(key);
  if (!stored) return false;
  const data = JSON.parse(stored);
  const rewarded: string[] = data.rewarded ?? [];
  if (!rewarded.includes(drinkId)) return false;
  await AsyncStorage.setItem(key, JSON.stringify({ ...data, rewarded: rewarded.filter(id => id !== drinkId) }));
  return true;
}

export async function checkAndAwardMonthlyQuests(
  userId: string,
  worldSlug: string,
): Promise<void> {
  const storageKey = `awarded_monthly_quests_${worldSlug}_${userId}_${currentMonthKey()}`;
  const stored = await AsyncStorage.getItem(storageKey);
  const awardedIds: number[] = stored ? JSON.parse(stored) : [];

  const now = new Date();
  const worldQuests = getMonthlyQuests(worldSlug as any, now.getFullYear(), now.getMonth() + 1);
  const unawardedQuests = worldQuests.filter(q => !awardedIds.includes(q.id));
  if (unawardedQuests.length === 0) return;

  const { data: worldData } = await supabase.from('worlds').select('id').eq('slug', worldSlug).single();
  if (!worldData?.id) return;

  const drinks = await fetchDrinkDetails(userId, worldData.id);

  let totalXp = 0;
  const newAwardedIds = [...awardedIds];

  for (const quest of unawardedQuests) {
    if (countForQuest(quest, drinks) >= quest.trigger) {
      totalXp += quest.xp;
      newAwardedIds.push(quest.id);
    }
  }

  if (totalXp > 0) {
    const col = xpCol(worldSlug);
    await AsyncStorage.setItem(storageKey, JSON.stringify(newAwardedIds));
    const { data: profile } = await supabase.from('profiles').select(col).eq('id', userId).single();
    if (profile) {
      await supabase.from('profiles').update({ [col]: ((profile as any)[col] ?? 0) + totalXp }).eq('id', userId);
    }
  }
}

export async function checkAndAwardQuests(
  userId: string,
  worldSlug: string,
  drinkId?: string,
  isNewCollection = false,
): Promise<void> {
  const col = xpCol(worldSlug);
  const { data: profile } = await supabase
    .from('profiles').select(col).eq('id', userId).single();
  if (!profile) return;

  let xpGained = isNewCollection ? COLLECT_XP : 0;

  if (drinkId && isNewCollection) {
    xpGained += await getWeeklyXp(worldSlug, drinkId);
  }

  if (xpGained > 0) {
    await supabase.from('profiles')
      .update({ [col]: ((profile as any)[col] ?? 0) + xpGained })
      .eq('id', userId);
  }
}
