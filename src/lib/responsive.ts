import { Dimensions } from 'react-native';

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
export const moderateScale = (size: number, factor = 0.5) => size + (scale(size) - size) * factor;
export const moderateVerticalScale = (size: number, factor = 0.5) => size + (verticalScale(size) - size) * factor;
