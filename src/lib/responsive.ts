import { Dimensions, Platform } from 'react-native';

const { width: SCREEN_W, height: SCREEN_H } = Dimensions.get('window');

// Référence : iPhone 14 (390×844) — même base que celle déjà utilisée dans LoginScreen.tsx
const BASE_WIDTH = 390;
const BASE_HEIGHT = 844;

// Volontairement figé au chargement du module (pas réactif à un redimensionnement en cours de
// session, ex. écran partagé Android/pliable) — tenté en réactif le 05/09/2026, mais deux
// systèmes de positionnement différents (recentrage flex d'une carte vs position absolue par
// rapport à l'écran) dérivaient l'un de l'autre dès que la hauteur changeait sans que la
// largeur ne bouge, un cas par cas fragile à corriger sur chaque écran. Décision : garder le
// rendu identique au plein écran dans tous les cas (aucun risque de régression), et rendre
// chaque écran défilable pour laisser voir, au scroll, ce qui ne tient plus dans une fenêtre
// réduite — voir le commentaire dans chaque écran concerné pour le pattern exact.
export const scale = (size: number) => (SCREEN_W / BASE_WIDTH) * size;
export const verticalScale = (size: number) => (SCREEN_H / BASE_HEIGHT) * size;

// Sur Android, de nombreux écrans réels sont bien plus étroits que la référence (390, un iPhone
// 14) — moderateScale y réduisait donc bien plus fort que prévu, alors que sur un appareil proche
// de cette référence (constaté : Redmi Note 10S, largeur logique ~393dp) la réduction restait
// quasi nulle. Plusieurs testeurs bêta Android (modèles différents) ont signalé un texte trop
// petit partout, alors qu'aucun retour négatif sur iOS. On adoucit donc de moitié UNIQUEMENT le
// cas "écran Android plus étroit que la référence" (jamais le cas "plus large", jamais iOS) —
// sur un écran proche de la référence (comme celui utilisé pour valider ce fix), l'effet reste
// quasi nul. Signalé le 14/09/2026.
const ANDROID_NARROW_SCREEN_DAMPING = 0.5;
function dampenNarrowAndroid(diff: number): number {
  return Platform.OS === 'android' && diff < 0 ? diff * ANDROID_NARROW_SCREEN_DAMPING : diff;
}

export const moderateScale = (size: number, factor = 0.5) => size + dampenNarrowAndroid(scale(size) - size) * factor;
export const moderateVerticalScale = (size: number, factor = 0.5) => size + dampenNarrowAndroid(verticalScale(size) - size) * factor;
