import type { Badge, Rating, Comment } from '@/types';
import { DRINKS } from '@/data/drinks';

export interface BadgeRule extends Badge {
  evaluate: (state: { ratings: Rating[]; comments: Comment[] }) => boolean;
}

export const BADGES: BadgeRule[] = [
  {
    id: 'first-sip',
    name: 'Premier Verre',
    description: 'Note ta toute première boisson.',
    icon: '🍷',
    evaluate: ({ ratings }) => ratings.length >= 1,
  },
  {
    id: 'connoisseur',
    name: 'Connaisseur',
    description: 'Note 5 boissons différentes.',
    icon: '🎖️',
    evaluate: ({ ratings }) => ratings.length >= 5,
  },
  {
    id: 'globetrotter',
    name: 'Globe-trotter',
    description: 'Goûte au moins une boisson dans chacun des 3 mondes.',
    icon: '🗺️',
    evaluate: ({ ratings }) => {
      const worlds = new Set(
        ratings
          .map((r) => DRINKS.find((d) => d.id === r.drinkId)?.worldId)
          .filter(Boolean),
      );
      return worlds.size >= 3;
    },
  },
  {
    id: 'critic',
    name: 'Critique',
    description: 'Rédige 3 commentaires.',
    icon: '✒️',
    evaluate: ({ comments }) => comments.length >= 3,
  },
  {
    id: 'master-brewer',
    name: 'Maître Brasseur',
    description: 'Note 5 bières différentes.',
    icon: '🍺',
    evaluate: ({ ratings }) =>
      ratings.filter(
        (r) => DRINKS.find((d) => d.id === r.drinkId)?.worldId === 'beer',
      ).length >= 5,
  },
  {
    id: 'whisky-lover',
    name: 'Amateur de Whisky',
    description: 'Note 5 whiskys différents.',
    icon: '🥃',
    evaluate: ({ ratings }) =>
      ratings.filter(
        (r) => DRINKS.find((d) => d.id === r.drinkId)?.worldId === 'whisky',
      ).length >= 5,
  },
  {
    id: 'island-adventurer',
    name: 'Aventurier des Îles',
    description: 'Note 5 rhums différents.',
    icon: '🌴',
    evaluate: ({ ratings }) =>
      ratings.filter(
        (r) => DRINKS.find((d) => d.id === r.drinkId)?.worldId === 'rum',
      ).length >= 5,
  },
  {
    id: 'top-rated',
    name: 'Cinq Étoiles',
    description: 'Attribue la note maximale à une boisson.',
    icon: '⭐',
    evaluate: ({ ratings }) => ratings.some((r) => r.value === 5),
  },
];

export function getBadgeById(id: string): BadgeRule | undefined {
  return BADGES.find((b) => b.id === id);
}
