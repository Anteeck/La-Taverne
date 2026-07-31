import AsyncStorage from '@react-native-async-storage/async-storage';

function tourKey(tourId: string, userId?: string | null) {
  return userId ? `tour_${tourId}_done_${userId}` : `tour_${tourId}_done`;
}

export async function hasSeenTour(tourId: string, userId?: string | null): Promise<boolean> {
  return (await AsyncStorage.getItem(tourKey(tourId, userId))) === 'true';
}

export async function markTourSeen(tourId: string, userId?: string | null): Promise<void> {
  await AsyncStorage.setItem(tourKey(tourId, userId), 'true');
}

const WORLD_SLUGS = ['beer', 'whisky', 'rum'] as const;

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
