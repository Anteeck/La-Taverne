import type { World, WorldId } from '@/types';

export const WORLDS: Record<WorldId, World> = {
  beer: {
    id: 'beer',
    name: 'Le Monde de la Bière',
    tagline: 'Convivial, frais, accessible',
    description:
      "Pousse la porte de la taverne. Houblon, malt et mousse t'attendent dans une ambiance chaleureuse.",
    emoji: '🍺',
    palette: {
      primary: '#E8A317',
      secondary: '#D97706',
      accent: '#84CC16',
      background: '#1A1208',
      surface: '#2A1F10',
      text: '#FDF6E3',
      textMuted: '#C9B886',
      gradient: ['#E8A317', '#7C4A03'],
    },
  },
  whisky: {
    id: 'whisky',
    name: 'Le Monde du Whisky',
    tagline: 'Profond, mature, premium',
    description:
      'Les fûts de chêne murmurent leur histoire. Ambre fumé, tourbe et caractère noble.',
    emoji: '🥃',
    palette: {
      primary: '#B8860B',
      secondary: '#5C2E0F',
      accent: '#8B4513',
      background: '#0F0A06',
      surface: '#1F1611',
      text: '#F5E6D3',
      textMuted: '#A89280',
      gradient: ['#B8860B', '#2A1810'],
    },
  },
  rum: {
    id: 'rum',
    name: 'Le Monde du Rhum',
    tagline: 'Exotique, solaire, aventureux',
    description:
      'Cap sur les îles. Cannes à sucre, soleil et embruns dans chaque gorgée.',
    emoji: '🌴',
    palette: {
      primary: '#FF8C42',
      secondary: '#0EA5E9',
      accent: '#22C55E',
      background: '#0A1F2E',
      surface: '#0F2D42',
      text: '#FFF8E7',
      textMuted: '#9DC1D8',
      gradient: ['#FF8C42', '#0EA5E9'],
    },
  },
};

export const WORLD_LIST: World[] = [WORLDS.beer, WORLDS.whisky, WORLDS.rum];
