import AsyncStorage from '@react-native-async-storage/async-storage';
import { supabase } from './supabase';

function tourKey(tourId: string, userId?: string | null) {
  return userId ? `tour_${tourId}_done_${userId}` : `tour_${tourId}_done`;
}

/** Syncs a list of tourIds to the profiles.tours_seen column in Supabase.
 * Passe par le RPC add_tours_seen (lecture+écriture atomique côté serveur) —
 * un lire-puis-écrire fait ici, côté client, perdait l'ajout d'un tutoriel si
 * deux appels arrivaient à quelques millisecondes d'intervalle. */
async function syncToursToSupabase(tourIds: string[], userId: string): Promise<void> {
  try {
    await supabase.rpc('add_tours_seen', { p_tour_ids: tourIds });
  } catch { /* sync optionnelle */ }
}

export async function hasSeenTour(tourId: string, userId?: string | null): Promise<boolean> {
  try {
    const local = await AsyncStorage.getItem(tourKey(tourId, userId));
    if (local === 'true') return true;
    // Fallback Supabase : persiste après réinstall
    if (userId) {
      const { data } = await supabase.from('profiles').select('tours_seen').eq('id', userId).single();
      const seen = (data?.tours_seen ?? []) as string[];
      if (seen.includes(tourId)) {
        await AsyncStorage.setItem(tourKey(tourId, userId), 'true').catch(() => {});
        return true;
      }
    }
    return false;
  } catch { return false; }
}

export async function markTourSeen(tourId: string, userId?: string | null): Promise<void> {
  try { await AsyncStorage.setItem(tourKey(tourId, userId), 'true'); } catch { /* optionnel */ }
  if (userId) syncToursToSupabase([tourId], userId);
}

const WORLD_SLUGS = ['beer', 'whisky', 'rum'] as const;
const WORLD_TOUR_PREFIXES = ['drink_list', 'collection', 'add_drink', 'statistics', 'quests'] as const;

/** Marque tous les didacticiels d'un monde comme vus (utilisé quand l'utilisateur appuie sur "Passer") */
export async function markAllWorldToursSeen(worldSlug: string, userId?: string | null): Promise<void> {
  const tourIds = WORLD_TOUR_PREFIXES.map(prefix => `${prefix}_${worldSlug}`);
  await Promise.all(
    tourIds.map(id => AsyncStorage.setItem(tourKey(id, userId), 'true').catch(() => {}))
  );
  if (userId) syncToursToSupabase(tourIds, userId);
}

/** Vérifie si le tutoriel d'un écran a déjà été vu dans un autre monde que celui en cours */
export async function hasSeenTourInAnyWorld(
  prefix: string,
  userId?: string | null,
  exceptSlug?: string
): Promise<boolean> {
  const results = await Promise.all(
    WORLD_SLUGS
      .filter(slug => slug !== exceptSlug)
      .map(slug => hasSeenTour(`${prefix}_${slug}`, userId))
  );
  return results.some(Boolean);
}

/** Permet de rejouer l'intégralité du didacticiel (choix du monde + tour du monde) pour les tests */
let forceTour = false;

export function setForceTour(value: boolean): void {
  forceTour = value;
}

export function isForceTour(): boolean {
  return forceTour;
}

// Test du tutoriel "bienvenue dans le système d'XP" (bouton dev sur WorldSelectionScreen) : en
// conditions réelles il ne se déclenche que si l'utilisateur n'a JAMAIS collecté qu'une seule
// boisson (voir AddDrinkScreen), donc injouable sur un compte qui a déjà une collection —
// ce drapeau, consommé une seule fois, contourne cette vérification pour le prochain ajout.
let forceXpIntro = false;

export function setForceXpIntro(value: boolean): void {
  forceXpIntro = value;
}

/** Lit ET consomme le drapeau (usage unique, comme prévu pour un test) */
export function consumeForceXpIntro(): boolean {
  const value = forceXpIntro;
  forceXpIntro = false;
  return value;
}
