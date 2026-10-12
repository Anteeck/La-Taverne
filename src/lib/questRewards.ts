import AsyncStorage from '@react-native-async-storage/async-storage';
import { supabase } from './supabase';
import { Quest, getMonthlyQuests, currentMonthKey } from './quests';
import { normalizeCountry, countryIncludes } from './countries';
import { chunk } from './chunk';

// Exporté : réutilisé par le texte du didacticiel "bienvenue dans le système d'XP"
// (DrinkListScreen) pour ne jamais afficher un chiffre différent de celui réellement crédité.
export const COLLECT_XP = 50;
const WEEKLY_XP = 30;

export function weeklyKey(worldSlug: string): string {
  if (worldSlug === 'whisky') return 'weekly_whisky_quests_v2';
  if (worldSlug === 'rum') return 'weekly_rum_quests_v2';
  return 'weekly_beer_quests_v4';
}

export type DrinkDetail = { country: string | null; type: string | null; styleCategory: string | null };

// Ne stocke QUE l'identité des boissons déjà possédées avant le mois (ce qui doit rester figé
// toute la durée du mois) — jamais leur pays/style, qui doivent au contraire toujours être
// relus en direct depuis le catalogue. Avant, la répartition par pays/style était pré-calculée
// une fois et figée dans ce baseline : une correction catalogue (pays/style) faite APRÈS coup
// sur une boisson déjà possédée désynchronisait alors la comparaison "avant vs maintenant" —
// le total courant utilisait la nouvelle catégorie, le point de départ gardait l'ancienne,
// pouvant créditer à tort une quête pays/style sans qu'aucune boisson n'ait été ajoutée. Trouvé
// et corrigé le 08/09/2026 (signalé par l'utilisateur, qui avait remarqué une brasserie
// visiblement obsolète sur une carte de quête hebdomadaire — bug voisin déjà corrigé pour
// l'affichage, celui-ci touchait le calcul de progression des quêtes mensuelles).
export interface QuestBaseline {
  drinkIds: string[];
}

export async function ensureMonthlyQuestBaseline(
  userId: string,
  worldSlug: string,
  worldId: string,
): Promise<QuestBaseline> {
  // v3 (drinkIds) plutôt que v2 (compteurs pré-agrégés) : une clé différente évite qu'un
  // ancien baseline v2 encore en cache soit lu comme si c'était la nouvelle forme.
  const key = `quest_baseline_v3_${worldSlug}_${userId}_${currentMonthKey()}`;

  // 1. AsyncStorage (fast path)
  const stored = await AsyncStorage.getItem(key);
  if (stored) {
    try {
      const parsed = JSON.parse(stored);
      if (Array.isArray(parsed?.drinkIds)) return parsed as QuestBaseline;
    } catch { /* forme invalide, on retombe sur le calcul ci-dessous */ }
  }

  // 2. Supabase (sync cross-device) — même garde de forme que ci-dessus : une ligne encore
  // au format v2 (aucun drinkIds) ne doit jamais être prise pour argent comptant.
  try {
    const { data: remote } = await supabase
      .from('quest_baselines')
      .select('baseline')
      .eq('user_id', userId)
      .eq('world_slug', worldSlug)
      .eq('month_key', currentMonthKey())
      .maybeSingle();
    if (remote?.baseline && Array.isArray((remote.baseline as any).drinkIds)) {
      const baseline = remote.baseline as QuestBaseline;
      await AsyncStorage.setItem(key, JSON.stringify(baseline));
      return baseline;
    }
  } catch { /* continue to compute */ }

  // 3. Compute from user_ratings — juste la liste des ids, plus besoin de joindre
  // country/type/style_category ici puisqu'ils ne sont plus figés dans le baseline.
  const [yearStr, monthStr] = currentMonthKey().split('-');
  const monthStart = new Date(parseInt(yearStr), parseInt(monthStr) - 1, 1).toISOString();
  const { data } = await supabase
    .from('user_ratings')
    .select('drink_id, drinks!inner(world_id)')
    .eq('user_id', userId)
    .eq('drinks.world_id', worldId)
    .lt('created_at', monthStart);

  const drinkIds = [...new Set((data ?? []).map((r: any) => r.drink_id).filter(Boolean))] as string[];
  const baseline: QuestBaseline = { drinkIds };

  // 4. Persist to AsyncStorage + Supabase
  await AsyncStorage.setItem(key, JSON.stringify(baseline));
  supabase.from('quest_baselines').upsert(
    { user_id: userId, world_slug: worldSlug, month_key: currentMonthKey(), baseline },
    { onConflict: 'user_id,world_slug,month_key' }
  ).then(() => {});

  return baseline;
}

// Relit EN DIRECT le pays/type/style_category actuels des boissons du baseline (dont
// l'identité, elle, reste figée par ensureMonthlyQuestBaseline ci-dessus) — c'est ce qui
// garantit que countForQuestDelta compare toujours deux comptages basés sur les mêmes
// catégories à jour, plutôt qu'un total courant à jour contre un point de départ obsolète.
export async function getMonthlyQuestBaselineDrinks(
  userId: string,
  worldSlug: string,
  worldId: string,
): Promise<DrinkDetail[]> {
  const baseline = await ensureMonthlyQuestBaseline(userId, worldSlug, worldId);
  if (baseline.drinkIds.length === 0) return [];
  // Découpé en lots de 150 : un gros collectionneur peut dépasser la limite d'URL d'un
  // .in() avec tous ses ids d'un coup (la requête échoue alors entièrement en 400) — ici ça
  // ferait retomber le baseline à "aucune boisson connue", et donc countForQuestDelta à un
  // delta = total courant au lieu du vrai delta, recréditant l'XP à chaque vérification.
  // Bug de la même famille trouvé le 09/09/2026 (CollectionScreen, 723 boissons).
  const chunks = chunk(baseline.drinkIds, 150);
  const rows: any[] = [];
  await Promise.all(chunks.map(async (idsChunk) => {
    const { data } = await supabase.from('drinks').select('country,type,style_category').in('id', idsChunk);
    if (data) rows.push(...data);
  }));
  return rows.map((d: any) => ({ country: d.country ?? null, type: d.type ?? null, styleCategory: d.style_category ?? null }));
}

export function countForQuest(quest: Quest, drinks: DrinkDetail[]): number {
  switch (quest.countMode) {
    case 'unique_countries':
      return new Set(drinks.map(d => normalizeCountry(d.country)).filter(Boolean)).size;
    case 'country': {
      const normFilter = normalizeCountry(quest.filterValue);
      return drinks.filter(d => normalizeCountry(d.country) === normFilter).length;
    }
    case 'type':
      // Compare à style_category (liste fermée, ex. "Agricole" pour le rhum), pas au type
      // précis en texte libre généré par l'IA — un match exact contre du texte libre échoue
      // presque toujours (ex. "Agricole" ne matche jamais "Rhum agricole blanc AOC Martinique").
      return drinks.filter(d => d.styleCategory === quest.filterValue).length;
    default:
      return drinks.length;
  }
}

// baselineDrinks : détails ACTUELS (pays/type/style relus en direct, voir
// getMonthlyQuestBaselineDrinks) des boissons qui faisaient partie du point de départ du mois —
// jamais des compteurs pré-agrégés figés. En réutilisant countForQuest sur les deux listes
// (courante et baseline), les deux comptages sont garantis basés sur exactement les mêmes
// catégories à jour, quelle que soit une correction catalogue survenue entretemps.
export function countForQuestDelta(quest: Quest, drinks: DrinkDetail[], baselineDrinks: DrinkDetail[] | null): number {
  const cur = countForQuest(quest, drinks);
  if (!baselineDrinks) return cur;
  return Math.max(0, cur - countForQuest(quest, baselineDrinks));
}

async function fetchDrinkDetails(userId: string, worldId: string): Promise<DrinkDetail[]> {
  const { data } = await supabase
    .from('user_ratings')
    .select('drink_id, drinks!inner(world_id, country, type, style_category)')
    .eq('user_id', userId)
    .eq('drinks.world_id', worldId);
  const seen = new Set<string>();
  return (data ?? []).filter((r: any) => {
    if (!r.drink_id || seen.has(r.drink_id)) return false;
    seen.add(r.drink_id);
    return true;
  }).map((r: any) => ({ country: r.drinks?.country ?? null, type: r.drinks?.type ?? null, styleCategory: r.drinks?.style_category ?? null }));
}

export function currentWeekNum(): number {
  const now = new Date();
  // Shift by -7h so Monday 07:00 acts as the start of the week
  const shifted = new Date(now.getTime() - 7 * 60 * 60 * 1000);
  const day = shifted.getDay(); // 0=Sun, 1=Mon, ...
  const daysFromMonday = day === 0 ? 6 : day - 1;
  const monday = new Date(shifted);
  monday.setDate(shifted.getDate() - daysFromMonday);
  monday.setHours(0, 0, 0, 0);
  return Math.floor(monday.getTime() / (7 * 24 * 60 * 60 * 1000));
}

type WeeklyDrink = { id: string; name: string; brand: string | null; brewery: string | null; country: string | null };

// Tirage complètement aléatoire des 3 boissons de la semaine (mélange, pas une formule sur
// weekNum) — demandé le 13/09/2026 : l'ancien tirage déterministe (weekNum % pool.length)
// donnait exactement les mêmes boissons à deux utilisateurs ayant le même panel de boissons
// restant à découvrir. Le filtrage "déjà collectées" reste inchangé (retombe sur tout le
// catalogue si moins de 3 boissons restent à découvrir). Le résultat est persisté dès le
// premier calcul (weekly_quest_picks, voir getWeeklyQuestDrinks/getWeeklyXpAmount plus bas),
// donc l'affichage et le calcul d'XP restent cohérents entre eux — et entre appareils — toute
// la semaine malgré ce tirage non déterministe. Logique partagée par generateWeeklyDrinks
// (calcul d'XP) et getWeeklyQuestDrinks (affichage).
function pickWeeklyDrinks(all: WeeklyDrink[], collectedIds: Set<string>): WeeklyDrink[] {
  const uncollected = all.filter(d => !collectedIds.has(d.id));
  const pool = [...(uncollected.length >= 3 ? uncollected : all)];
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, 3);
}

async function generateWeeklyDrinks(worldSlug: string, weekNum: number, userId?: string): Promise<WeeklyDrink[]> {
  const { data: worldData } = await supabase.from('worlds').select('id').eq('slug', worldSlug).single();
  if (!worldData?.id) return [];
  // Pas de .limit() : un plafond fixe (ex. 300) excluait silencieusement la fin du catalogue
  // des tirages hebdo dès qu'un monde dépassait ce seuil (723 bières aujourd'hui, 58% jamais
  // tirables) — colonnes étroites, le coût reste négligeable même pour un gros catalogue.
  const { data: allDrinks } = await supabase.from('drinks').select('id,name,brand,brewery,country').eq('world_id', worldData.id).order('id');
  const all = allDrinks ?? [];

  let collectedIds = new Set<string>();
  if (userId) {
    const { data: ratings } = await supabase
      .from('user_ratings').select('drink_id, drinks!inner(world_id)')
      .eq('user_id', userId).eq('drinks.world_id', worldData.id);
    collectedIds = new Set((ratings ?? []).map((r: any) => r.drink_id).filter(Boolean));
  }
  return pickWeeklyDrinks(all, collectedIds);
}

// Source unique pour l'AFFICHAGE des quêtes hebdomadaires (utilisée par
// QuestsScreen et DrinkListScreen — avant, chacun avait sa propre copie de ce
// calcul, avec des résultats parfois différents). Cache local (AsyncStorage)
// -> partagé (Supabase weekly_quest_picks, pour rester identique entre
// appareils) -> nouveau tirage si aucun des deux n'existe encore cette semaine.
// Relit nom/brasserie/pays EN DIRECT depuis le catalogue pour les boissons déjà tirées —
// le tirage (QUELLES boissons) doit rester figé toute la semaine, mais leurs infos affichées
// ne doivent pas rester bloquées sur un instantané pris au moment du tirage : une correction
// de brasserie faite dans le catalogue après coup (audit qualité catalogue) restait sinon
// invisible sur la carte de quête jusqu'au tirage de la semaine suivante. Si une boisson a
// été supprimée du catalogue entretemps (cas limite), on retombe sur les infos figées plutôt
// que de la faire disparaître de la quête. Trouvé le 08/09/2026 (signalé par l'utilisateur).
async function refreshWeeklyDrinksInfo(drinks: WeeklyDrink[]): Promise<WeeklyDrink[]> {
  if (drinks.length === 0) return drinks;
  try {
    const { data: fresh } = await supabase.from('drinks').select('id,name,brand,brewery,country').in('id', drinks.map(d => d.id));
    if (!fresh) return drinks;
    const byId = new Map(fresh.map(d => [d.id, d]));
    return drinks.map(d => byId.get(d.id) ?? d);
  } catch { return drinks; }
}

export async function getWeeklyQuestDrinks(
  worldSlug: string,
  worldId: string,
  userId: string | undefined,
  collectedIds: Set<string>,
): Promise<WeeklyDrink[]> {
  const weekNum = currentWeekNum();
  const key = weeklyKey(worldSlug);

  try {
    const stored = await AsyncStorage.getItem(key);
    if (stored) {
      const parsed = JSON.parse(stored);
      if (parsed.weekNum === weekNum && parsed.drinks?.length > 0) return refreshWeeklyDrinksInfo(parsed.drinks);
    }
  } catch { /* continue */ }

  if (userId) {
    try {
      const { data: remote } = await supabase
        .from('weekly_quest_picks')
        .select('picks')
        .eq('user_id', userId)
        .eq('world_slug', worldSlug)
        .eq('week_num', weekNum)
        .maybeSingle();
      if (remote?.picks) {
        const drinks = remote.picks as WeeklyDrink[];
        await AsyncStorage.setItem(key, JSON.stringify({ weekNum, drinks })).catch(() => {});
        return refreshWeeklyDrinksInfo(drinks);
      }
    } catch { /* continue */ }
  }

  // Pas de .limit() : voir le commentaire équivalent dans generateWeeklyDrinks() plus haut.
  const { data: allDrinks } = await supabase.from('drinks').select('id,name,brand,brewery,country').eq('world_id', worldId).order('id');
  const drinks = pickWeeklyDrinks(allDrinks ?? [], collectedIds);
  await AsyncStorage.setItem(key, JSON.stringify({ weekNum, drinks })).catch(() => {});
  if (userId) {
    supabase.from('weekly_quest_picks').upsert(
      { user_id: userId, world_slug: worldSlug, week_num: weekNum, picks: drinks },
      { onConflict: 'user_id,world_slug,week_num' }
    ).then(() => {});
  }
  return drinks;
}

// Ne fait que VÉRIFIER si drinkId donne droit au bonus hebdo cette semaine — ne marque plus
// le bonus comme consommé ici (voir award_weekly_bonus_xp, appelée séparément par
// checkAndAwardQuests une fois l'éligibilité confirmée). Avant, cette fonction faisait les
// deux d'un coup : si l'écriture d'XP qui suit échouait ensuite côté appelant, le bonus
// restait marqué "déjà donné" pour toujours sans que l'XP n'ait jamais été créditée.
async function getWeeklyXpAmount(worldSlug: string, drinkId: string, userId: string): Promise<number> {
  const listKey = weeklyKey(worldSlug);
  const weekNum = currentWeekNum();

  let data: { weekNum: number; drinks: { id: string; name: string; brand: string | null; country: string | null }[] } | null = null;
  const stored = await AsyncStorage.getItem(listKey);
  if (stored) {
    try {
      const parsed = JSON.parse(stored);
      if (parsed.weekNum === weekNum) data = parsed;
    } catch { await AsyncStorage.removeItem(listKey); }
  }
  if (!data) {
    // Try Supabase before falling back to old deterministic algorithm
    try {
      const { data: remote } = await supabase
        .from('weekly_quest_picks')
        .select('picks')
        .eq('user_id', userId)
        .eq('world_slug', worldSlug)
        .eq('week_num', weekNum)
        .maybeSingle();
      if (remote?.picks) {
        const drinks = (remote.picks as { id: string; name: string; brand: string | null; country: string | null }[]);
        data = { weekNum, drinks };
        await AsyncStorage.setItem(listKey, JSON.stringify(data));
      }
    } catch { /* continue */ }
  }
  if (!data) {
    const drinks = await generateWeeklyDrinks(worldSlug, weekNum, userId);
    data = { weekNum, drinks };
    await AsyncStorage.setItem(listKey, JSON.stringify(data));
    // Persiste aussi dans weekly_quest_picks (pas seulement en local) : maintenant que le
    // tirage est aléatoire (plus déterministe sur weekNum), un premier calcul fait ici sans
    // synchro partagée pouvait diverger de celui vu sur un autre appareil, ou du prochain
    // tirage recalculé après une réinstallation. Même mécanisme que getWeeklyQuestDrinks
    // ci-dessus. Signalé le 13/09/2026.
    supabase.from('weekly_quest_picks').upsert(
      { user_id: userId, world_slug: worldSlug, week_num: weekNum, picks: drinks },
      { onConflict: 'user_id,world_slug,week_num' }
    ).then(() => {});
  }

  const drinks = data.drinks ?? [];
  if (!drinks.some(d => d.id === drinkId)) return 0;

  const rewarded = await loadWeeklyRewardedIds(userId, worldSlug, weekNum);
  if (rewarded.includes(drinkId)) return 0;

  return WEEKLY_XP;
}

// weekly_rewarded_<world>_<user> ne vivait qu'en AsyncStorage — comme pour les
// quêtes mensuelles, ça se réinitialisait après réinstallation ou sur un autre
// appareil, recréditant ou oubliant de retirer les 30 XP hebdo bonus. Synchronisé
// maintenant sur la colonne rewarded_ids de weekly_quest_picks (même table que
// le tirage de la semaine).
async function loadWeeklyRewardedIds(userId: string, worldSlug: string, weekNum: number): Promise<string[]> {
  const key = `weekly_rewarded_${worldSlug}_${userId}`;
  const stored = await AsyncStorage.getItem(key);
  if (stored) {
    try {
      const parsed = JSON.parse(stored);
      if (parsed.weekNum === weekNum) return parsed.ids ?? [];
    } catch { await AsyncStorage.removeItem(key); }
  }
  try {
    const { data: remote } = await supabase
      .from('weekly_quest_picks')
      .select('rewarded_ids')
      .eq('user_id', userId)
      .eq('world_slug', worldSlug)
      .eq('week_num', weekNum)
      .maybeSingle();
    if (remote?.rewarded_ids) {
      const ids = remote.rewarded_ids as string[];
      await AsyncStorage.setItem(key, JSON.stringify({ weekNum, ids })).catch(() => {});
      return ids;
    }
  } catch { /* continue avec liste vide */ }
  return [];
}

// Cache local uniquement (pas d'écriture Supabase ici : rewarded_ids est désormais protégé
// côté serveur, voir award_weekly_bonus_xp/clear_weekly_bonus_reward) — évite qu'un check
// répété dans la même session relise une valeur locale périmée avant la prochaine synchro.
function cacheWeeklyRewardedIds(userId: string, worldSlug: string, weekNum: number, ids: string[]): void {
  const key = `weekly_rewarded_${worldSlug}_${userId}`;
  AsyncStorage.setItem(key, JSON.stringify({ weekNum, ids })).catch(() => {});
}

function awardedMonthlyQuestsKey(userId: string, worldSlug: string): string {
  return `awarded_monthly_quests_${worldSlug}_${userId}_${currentMonthKey()}`;
}

// Les IDs de quêtes mensuelles déjà récompensées sont synchronisés sur Supabase
// (comme le baseline) : sans ça, une réinstallation de l'app remet AsyncStorage à
// zéro et re-crédite l'XP de quêtes déjà validées ce mois-ci.
async function loadAwardedMonthlyQuestIds(userId: string, worldSlug: string): Promise<number[]> {
  const key = awardedMonthlyQuestsKey(userId, worldSlug);

  const stored = await AsyncStorage.getItem(key);
  if (stored) { try { return JSON.parse(stored) as number[]; } catch { await AsyncStorage.removeItem(key); } }

  try {
    const { data: remote } = await supabase
      .from('monthly_quest_awards')
      .select('awarded_ids')
      .eq('user_id', userId)
      .eq('world_slug', worldSlug)
      .eq('month_key', currentMonthKey())
      .maybeSingle();
    if (remote?.awarded_ids) {
      const ids = remote.awarded_ids as number[];
      await AsyncStorage.setItem(key, JSON.stringify(ids));
      return ids;
    }
  } catch { /* continue avec liste vide */ }

  return [];
}

// Cache local uniquement (pas d'écriture Supabase ici : awarded_ids est désormais protégé
// côté serveur, voir award_monthly_quest_xp/revoke_monthly_quest_xp) — évite qu'un check
// répété dans la même session relise une valeur locale périmée avant la prochaine synchro.
function cacheAwardedMonthlyQuestIds(userId: string, worldSlug: string, ids: number[]): void {
  const key = awardedMonthlyQuestsKey(userId, worldSlug);
  AsyncStorage.setItem(key, JSON.stringify(ids)).catch(() => {});
}

// Empêche deux appels concurrents (ex. double-tap) de lire le même état "avant écriture"
// et de créditer l'XP d'une même quête deux fois.
const inFlightMonthlyQuestChecks = new Set<string>();

export async function revokeMonthlyQuestXPIfNeeded(
  userId: string,
  worldSlug: string,
): Promise<void> {
  const awardedIds = await loadAwardedMonthlyQuestIds(userId, worldSlug);
  if (awardedIds.length === 0) return;

  const { data: worldData } = await supabase.from('worlds').select('id').eq('slug', worldSlug).single();
  if (!worldData?.id) return;

  const [drinks, baselineDrinks] = await Promise.all([
    fetchDrinkDetails(userId, worldData.id),
    getMonthlyQuestBaselineDrinks(userId, worldSlug, worldData.id),
  ]);
  const now = new Date();
  const worldQuests = getMonthlyQuests(worldSlug as any, now.getFullYear(), now.getMonth() + 1, userId)
    .filter(q => awardedIds.includes(q.id));
  // Comparer au DELTA (par rapport à la baseline du mois), pas au total brut : l'attribution
  // (checkAndAwardMonthlyQuests) se base sur le delta, donc si l'utilisateur avait déjà, avant
  // ce mois-ci, assez de boissons pour dépasser le trigger à lui seul, un total brut resterait
  // toujours >= trigger même après avoir retiré la boisson qui a réellement déclenché la
  // récompense ce mois-ci — la quête ne serait alors jamais révoquée.
  const questsToRevoke = worldQuests.filter(q => countForQuestDelta(q, drinks, baselineDrinks) < q.trigger);
  if (questsToRevoke.length === 0) return;

  // revoke_monthly_quest_xp (RPC atomique) relit elle-même l'état "acquises" ACTUEL en base
  // avant de décider quoi que ce soit — plus de fenêtre où un tableau "nouvel état" calculé
  // côté client pourrait être rejoué pour retirer/recréditer l'XP d'une quête arbitrairement
  // (c'était la faille : awarded_ids était librement réinscriptible directement par le client).
  const monthKey = currentMonthKey();
  const stillAwardedIds = [...awardedIds];
  for (const quest of questsToRevoke) {
    const { data: revoked, error } = await supabase.rpc('revoke_monthly_quest_xp', {
      p_user_id: userId, p_world_slug: worldSlug, p_month_key: monthKey, p_quest_id: quest.id, p_xp: quest.xp,
    });
    if (error) continue;
    if (revoked) {
      const idx = stillAwardedIds.indexOf(quest.id);
      if (idx !== -1) stillAwardedIds.splice(idx, 1);
      logXP(userId, worldSlug, -quest.xp, 'revoke_monthly');
    }
  }
  cacheAwardedMonthlyQuestIds(userId, worldSlug, stillAwardedIds);
}

export async function checkAndRevokeBadges(userId: string, worldSlug: string): Promise<void> {
  const { data: worldData } = await supabase.from('worlds').select('id').eq('slug', worldSlug).single();
  if (!worldData?.id) return;

  const [
    { data: worldRatings },
    { data: allWorldsData },
    { data: badges },
    { data: earnedBadges },
    { data: userProfile },
  ] = await Promise.all([
    supabase.from('user_ratings').select('drink_id, drinks!inner(world_id, style_category, country)')
      .eq('user_id', userId).eq('drinks.world_id', worldData.id),
    supabase.from('user_ratings').select('drink_id, drinks(world_id)').eq('user_id', userId),
    supabase.from('badges').select('*'),
    supabase.from('user_badges').select('badge_id').eq('user_id', userId),
    supabase.from('profiles').select('country').eq('id', userId).single(),
  ]);

  const earnedIds = new Set(earnedBadges?.map((b: any) => b.badge_id) ?? []);
  const rc = new Set((worldRatings ?? []).map((r: any) => r.drink_id).filter(Boolean)).size;
  const uniqueWorlds = new Set((allWorldsData ?? []).map((r: any) => r.drinks?.world_id).filter(Boolean)).size;
  // style_category (pas type) : type est du texte libre quasi unique par produit (voir
  // le commentaire de l'edge function ai-drink-search), style_category est la vraie liste
  // fermée utilisée pour le comptage "styles uniques" côté quêtes — audit du 10/09/2026.
  const uniqueStyles = new Set((worldRatings ?? []).map((r: any) => r.drinks?.style_category).filter(Boolean)).size;
  const uniqueCountries = new Set((worldRatings ?? []).map((r: any) => normalizeCountry(r.drinks?.country)).filter(Boolean)).size;

  // .includes() (pas .endsWith()) pour matcher aussi les badges pays comme "badge11_beer_belge"
  // (audit du 10/09/2026 : .endsWith('_beer') excluait ces badges en "_belge", les rendant
  // injouables), même convention que QuestsScreen.tsx/BadgesScreen.tsx.
  const worldBadges = ((badges ?? []) as any[]).filter((b: any) => b.icon.includes(`_${worldSlug}`));

  const toRevoke: string[] = [];
  for (const badge of worldBadges) {
    if (!earnedIds.has(badge.id)) continue;
    if (badge.trigger_type === 'birthday') continue;
    let stillEarned = true;
    switch (badge.trigger_type) {
      case 'ratings_given':    stillEarned = rc >= badge.trigger_value; break;
      case 'worlds_explored':  stillEarned = uniqueWorlds >= badge.trigger_value; break;
      case 'unique_styles':    stillEarned = uniqueStyles >= badge.trigger_value; break;
      case 'unique_countries': stillEarned = uniqueCountries >= badge.trigger_value; break;
      case 'home_country': {
        const filterCountry: string | null = (badge as any).filter_country ?? null;
        const userCountry: string | null = (userProfile as any)?.country ?? null;
        const restrictToOwnCountry: boolean = (badge as any).restrict_to_own_country !== false;
        // Un badge lié à un pays précis (ex. Belgique) n'est réservé qu'aux utilisateurs
        // de ce pays — révoque un badge débloqué avant cette règle par un autre utilisateur.
        // Sauf si restrict_to_own_country=false (ex. whisky Écosse, rhum Martinique) : ces
        // badges "collecte X boissons de tel pays" sont ouverts à tout le monde, contrairement
        // aux badges "fierté nationale" (Patriote, Fierté Belge...) — décision du 12/09/2026.
        if (restrictToOwnCountry && filterCountry && normalizeCountry(filterCountry) !== normalizeCountry(userCountry)) { stillEarned = false; break; }
        const targetCountry = filterCountry ?? userCountry;
        if (!normalizeCountry(targetCountry)) { stillEarned = false; break; }
        const homeDrinks = new Set(
          (worldRatings ?? [])
            .filter((r: any) => r.drink_id && countryIncludes(r.drinks?.country, targetCountry))
            .map((r: any) => r.drink_id)
        );
        stillEarned = homeDrinks.size >= badge.trigger_value;
        break;
      }
      case 'all_worlds_ratings': {
        const wCounts = new Map<string, Set<string>>();
        (allWorldsData ?? []).forEach((r: any) => {
          const wid = r.drinks?.world_id;
          if (wid && r.drink_id) {
            if (!wCounts.has(wid)) wCounts.set(wid, new Set());
            wCounts.get(wid)!.add(r.drink_id);
          }
        });
        stillEarned = wCounts.size >= 3 && [...wCounts.values()].every((s) => s.size >= badge.trigger_value);
        break;
      }
    }
    if (!stillEarned) toRevoke.push(badge.id);
  }

  if (toRevoke.length > 0) {
    // .error jamais vérifiée jusqu'ici : un DELETE refusé (RLS, réseau) passait pour un succès
    // silencieux — le badge restait affiché comme obtenu alors qu'il ne l'est plus vraiment.
    // Les appelants traitent déjà cette fonction en best-effort (try/catch non bloquant), donc
    // on se contente de faire remonter l'échec plutôt que de le masquer. Audit résilience
    // réseau du 07/09/2026.
    const { error } = await supabase.from('user_badges').delete().eq('user_id', userId).in('badge_id', toRevoke);
    if (error) throw error;
  }
}

// Séparées en deux (au lieu d'un removeWeeklyReward qui lisait ET écrivait d'un
// coup) pour permettre à l'appelant de ne consommer le bonus qu'APRÈS avoir
// confirmé que la suppression de la boisson a bien réussi — sinon un échec
// réseau sur l'étape suivante consommerait le bonus pour rien.
export async function wasWeeklyRewarded(worldSlug: string, drinkId: string, userId: string): Promise<boolean> {
  // Cherche dans TOUTES les semaines (pas seulement currentWeekNum()) : le bonus peut avoir été
  // gagné une semaine passée, puis la boisson supprimée bien plus tard une fois la semaine
  // actuelle différente — loadWeeklyRewardedIds(..., currentWeekNum()) ne regardait alors que
  // la mauvaise semaine (vide), et le retrait recréditait 50 XP au lieu de 50+30. Signalé le
  // 12/09/2026.
  const { data } = await supabase
    .from('weekly_quest_picks')
    .select('rewarded_ids')
    .eq('user_id', userId)
    .eq('world_slug', worldSlug);
  return (data ?? []).some((row: any) => Array.isArray(row.rewarded_ids) && row.rewarded_ids.includes(drinkId));
}

export async function clearWeeklyReward(worldSlug: string, drinkId: string, userId: string): Promise<void> {
  const weekNum = currentWeekNum();
  const ids = await loadWeeklyRewardedIds(userId, worldSlug, weekNum);
  if (!ids.includes(drinkId)) return;
  // clear_weekly_bonus_reward (RPC) : rewarded_ids n'est plus modifiable directement par le
  // client depuis le fix de sécurité du 05/09/2026 (voir award_weekly_bonus_xp).
  await supabase.rpc('clear_weekly_bonus_reward', { p_user_id: userId, p_world_slug: worldSlug, p_week_num: weekNum, p_drink_id: drinkId });
  cacheWeeklyRewardedIds(userId, worldSlug, weekNum, ids.filter(id => id !== drinkId));
}

export function logXP(userId: string, worldSlug: string, xpDelta: number, reason: string): void {
  supabase.from('xp_logs').insert({ user_id: userId, world_slug: worldSlug, xp_delta: xpDelta, reason }).then(
    () => {},
    (err) => { if (__DEV__) console.warn('logXP error:', err); }
  );
}

// Renvoie le total d'XP réellement crédité par cet appel — avant ce correctif, cette fonction
// ne renvoyait rien (Promise<void>) alors qu'elle crédite bien l'XP en base : une quête
// mensuelle terminée en même temps qu'un ajout restait invisible dans l'animation "+XP" de
// CollectionScreen (son XP était bien créditée sur le solde réel, juste absente de
// l'animation). Repéré et corrigé le 07/10/2026.
export async function checkAndAwardMonthlyQuests(
  userId: string,
  worldSlug: string,
): Promise<number> {
  const lockKey = `${worldSlug}_${userId}`;
  if (inFlightMonthlyQuestChecks.has(lockKey)) return 0;
  inFlightMonthlyQuestChecks.add(lockKey);
  try {
    const awardedIds = await loadAwardedMonthlyQuestIds(userId, worldSlug);

    const now = new Date();
    const worldQuests = getMonthlyQuests(worldSlug as any, now.getFullYear(), now.getMonth() + 1, userId);
    const unawardedQuests = worldQuests.filter(q => !awardedIds.includes(q.id));
    if (unawardedQuests.length === 0) return 0;

    const { data: worldData } = await supabase.from('worlds').select('id').eq('slug', worldSlug).single();
    if (!worldData?.id) return 0;

    const [drinks, baselineDrinks] = await Promise.all([
      fetchDrinkDetails(userId, worldData.id),
      getMonthlyQuestBaselineDrinks(userId, worldSlug, worldData.id),
    ]);

    const questsToAward = unawardedQuests.filter(q => countForQuestDelta(q, drinks, baselineDrinks) >= q.trigger);
    if (questsToAward.length === 0) return 0;

    // award_monthly_quest_xp (RPC atomique) revérifie elle-même, dans sa propre transaction,
    // que ce quest_id n'est pas déjà dans awarded_ids avant de créditer quoi que ce soit —
    // c'est ce qui empêche un rejeu (awarded_ids remis à zéro directement par le client puis
    // laissé au flux normal de l'app de recréditer une quête déjà obtenue ce mois-ci).
    const monthKey = currentMonthKey();
    const newAwardedIds = [...awardedIds];
    let totalCredited = 0;
    for (const quest of questsToAward) {
      const { data: credited, error } = await supabase.rpc('award_monthly_quest_xp', {
        p_user_id: userId, p_world_slug: worldSlug, p_month_key: monthKey, p_quest_id: quest.id, p_xp: quest.xp,
      });
      if (error) continue;
      if (credited) {
        newAwardedIds.push(quest.id);
        totalCredited += quest.xp;
        logXP(userId, worldSlug, quest.xp, 'monthly_quest');
      }
    }
    cacheAwardedMonthlyQuestIds(userId, worldSlug, newAwardedIds);
    return totalCredited;
  } finally {
    inFlightMonthlyQuestChecks.delete(lockKey);
  }
}

// getWeeklyXpAmount() lit "déjà récompensé ?" (pré-vérification côté client, juste pour éviter
// un appel RPC inutile) — la vraie garantie anti-double-crédit vient maintenant de
// award_weekly_bonus_xp elle-même, qui relit rewarded_ids dans sa propre transaction juste
// avant de créditer. inFlightQuestChecks reste en plus comme verrou local (double-tap sur
// "Ajouter" dans la même session) pour éviter des appels RPC concurrents inutiles.
const inFlightQuestChecks = new Set<string>();

// Renvoie le total d'XP réellement crédité par cet appel (collecte + bonus hebdo) — sert à
// l'animation "+XP" affichée sur CollectionScreen après un ajout. 0 dans tous les cas où rien
// n'a été crédité (déjà collectée, RPC refusée, déjà récompensée cette semaine...).
export async function checkAndAwardQuests(
  userId: string,
  worldSlug: string,
  drinkId?: string,
  isNewCollection = false,
): Promise<number> {
  const lockKey = `${worldSlug}_${userId}_${drinkId ?? ''}`;
  if (inFlightQuestChecks.has(lockKey)) return 0;
  inFlightQuestChecks.add(lockKey);
  let totalXp = 0;
  try {
    // Séparés en 2 appels (au lieu d'un increment_xp combiné) : le bonus hebdo passe par
    // award_weekly_bonus_xp, seule habilitée à modifier rewarded_ids depuis le fix de sécurité
    // du 05/09/2026 (empêche de recréditer le bonus d'une boisson déjà primée cette semaine
    // en réinitialisant rewarded_ids directement via Supabase).
    const collectXp = isNewCollection ? COLLECT_XP : 0;
    if (collectXp > 0) {
      const { error } = await supabase.rpc('increment_xp', { p_user_id: userId, p_world_slug: worldSlug, p_delta: collectXp });
      if (error) return totalXp;
      logXP(userId, worldSlug, collectXp, 'collect');
      totalXp += collectXp;
    }

    if (drinkId && isNewCollection) {
      const weeklyXp = await getWeeklyXpAmount(worldSlug, drinkId, userId);
      if (weeklyXp > 0) {
        const weekNum = currentWeekNum();
        const { data: credited, error } = await supabase.rpc('award_weekly_bonus_xp', {
          p_user_id: userId, p_world_slug: worldSlug, p_week_num: weekNum, p_drink_id: drinkId, p_xp: weeklyXp,
        });
        if (!error && credited) {
          logXP(userId, worldSlug, weeklyXp, 'weekly');
          totalXp += weeklyXp;
          const rewarded = await loadWeeklyRewardedIds(userId, worldSlug, weekNum);
          cacheWeeklyRewardedIds(userId, worldSlug, weekNum, [...new Set([...rewarded, drinkId])]);
        }
      }
    }
    return totalXp;
  } finally {
    inFlightQuestChecks.delete(lockKey);
  }
}
