import { supabase } from './supabase';

export const WEEKLY_NEW_DRINK_LIMIT = 20;

function getWeekStart(now = new Date()): Date {
  const start = new Date(now);
  const dayOffset = (start.getDay() + 6) % 7; // Lundi = 0
  start.setDate(start.getDate() - dayOffset);
  start.setHours(7, 0, 0, 0);
  if (start.getTime() > now.getTime()) start.setDate(start.getDate() - 7);
  return start;
}

export async function isWeeklyLimitReached(userId: string, worldSlug: string): Promise<boolean> {
  const { data: world } = await supabase.from('worlds').select('id').eq('slug', worldSlug).single();
  if (!world) return false;

  const weekStart = getWeekStart();
  const { count } = await supabase
    .from('user_ratings')
    .select('id, drinks!inner(world_id)', { count: 'exact', head: true })
    .eq('user_id', userId)
    .eq('drinks.world_id', world.id)
    .gte('created_at', weekStart.toISOString());

  return (count ?? 0) >= WEEKLY_NEW_DRINK_LIMIT;
}
