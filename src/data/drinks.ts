import type { Drink } from '@/types';

export const DRINKS: Drink[] = [
  {
    id: 'beer-001',
    worldId: 'beer',
    name: 'Chouffe Blonde',
    type: 'Blonde belge',
    region: 'Achouffe, Belgique',
    description:
      "Une blonde belge fruitée et épicée, brassée au pied des Ardennes. Notes de coriandre et finale houblonnée.",
    photo:
      'https://images.unsplash.com/photo-1535958636474-b021ee887b13?w=800',
    abv: 8,
  },
  {
    id: 'beer-002',
    worldId: 'beer',
    name: 'Pelforth Brune',
    type: 'Brune',
    region: 'Nord, France',
    description:
      'Une brune onctueuse aux notes de café et de caramel. Robe profonde et mousse généreuse.',
    photo:
      'https://images.unsplash.com/photo-1577633046533-c4cef3eb4ae8?w=800',
    abv: 6.5,
  },
  {
    id: 'beer-003',
    worldId: 'beer',
    name: 'Punk IPA',
    type: 'India Pale Ale',
    region: 'Ellon, Écosse',
    description:
      "L'IPA emblématique de BrewDog. Fruits tropicaux, agrumes et amertume vive du houblon.",
    photo:
      'https://images.unsplash.com/photo-1608270586620-248524c67de9?w=800',
    abv: 5.6,
  },
  {
    id: 'beer-004',
    worldId: 'beer',
    name: 'Trappiste Rochefort 10',
    type: 'Quadrupel',
    region: 'Rochefort, Belgique',
    description:
      'Bière trappiste rare et complexe. Fruits noirs, dattes et chocolat noir dans un équilibre parfait.',
    photo:
      'https://images.unsplash.com/photo-1505075106905-fb052892c116?w=800',
    abv: 11.3,
  },
  {
    id: 'beer-005',
    worldId: 'beer',
    name: 'Blanche de Bruges',
    type: 'Blanche',
    region: 'Bruges, Belgique',
    description:
      'Une blanche désaltérante et fraîche. Coriandre, écorce d\'orange et froment non malté.',
    photo:
      'https://images.unsplash.com/photo-1571767454098-246b94fbcf70?w=800',
    abv: 5,
  },

  {
    id: 'whisky-001',
    worldId: 'whisky',
    name: 'Lagavulin 16',
    type: 'Single Malt tourbé',
    region: 'Islay, Écosse',
    description:
      "L'icône d'Islay. Tourbe puissante, iode et fumée maritime adoucies par 16 ans en fût.",
    photo:
      'https://images.unsplash.com/photo-1582819509237-d6b78b9c54c4?w=800',
    abv: 43,
  },
  {
    id: 'whisky-002',
    worldId: 'whisky',
    name: 'Yamazaki 12',
    type: 'Single Malt japonais',
    region: 'Yamazaki, Japon',
    description:
      'La référence japonaise. Élégance, fruits mûrs et finale délicatement boisée.',
    photo:
      'https://images.unsplash.com/photo-1609447078506-3ec1f1a8ec9f?w=800',
    abv: 43,
  },
  {
    id: 'whisky-003',
    worldId: 'whisky',
    name: 'Bulleit Bourbon',
    type: 'Bourbon',
    region: 'Kentucky, USA',
    description:
      "Un bourbon riche en seigle. Vanille, miel et épices chaudes pour un profil franc.",
    photo:
      'https://images.unsplash.com/photo-1527281400683-1aae777175f8?w=800',
    abv: 45,
  },
  {
    id: 'whisky-004',
    worldId: 'whisky',
    name: 'Glenfiddich 15',
    type: 'Single Malt Speyside',
    region: 'Dufftown, Écosse',
    description:
      'Solera Vat unique. Notes de miel, sherry et épices douces, signature de la Speyside.',
    photo:
      'https://images.unsplash.com/photo-1574631613011-92dffd9fc781?w=800',
    abv: 40,
  },
  {
    id: 'whisky-005',
    worldId: 'whisky',
    name: 'Redbreast 12',
    type: 'Single Pot Still',
    region: 'Midleton, Irlande',
    description:
      "L'Irlande dans toute sa splendeur. Triple distillation, fruits confits et épices.",
    photo:
      'https://images.unsplash.com/photo-1620219365994-f51a3a45f5a8?w=800',
    abv: 40,
  },

  {
    id: 'rum-001',
    worldId: 'rum',
    name: 'Diplomático Reserva Exclusiva',
    type: 'Rhum ambré',
    region: 'Venezuela',
    description:
      'Un rhum doux et rond. Caramel, chocolat et fruits secs pour un caractère gourmand.',
    photo:
      'https://images.unsplash.com/photo-1568643062744-a40fb20a6b27?w=800',
    abv: 40,
  },
  {
    id: 'rum-002',
    worldId: 'rum',
    name: 'Trois Rivières Cuvée de l\'Océan',
    type: 'Rhum agricole blanc',
    region: 'Martinique',
    description:
      "Le sel marin se mêle à la canne fraîche. Un agricole vif et aromatique, signature des Antilles.",
    photo:
      'https://images.unsplash.com/photo-1551734413-0c5cba74cb33?w=800',
    abv: 42,
  },
  {
    id: 'rum-003',
    worldId: 'rum',
    name: 'Plantation XO 20th Anniversary',
    type: 'Rhum vieux',
    region: 'Barbade',
    description:
      'Vieillissement double en fûts de bourbon puis de cognac. Vanille, orange confite, finale boisée.',
    photo:
      'https://images.unsplash.com/photo-1582106245687-cbb466a9f07f?w=800',
    abv: 40,
  },
  {
    id: 'rum-004',
    worldId: 'rum',
    name: 'Don Papa 10',
    type: 'Rhum ambré',
    region: 'Negros, Philippines',
    description:
      'Un rhum exotique aux arômes de mangue, miel et vanille. Sucré et accessible.',
    photo:
      'https://images.unsplash.com/photo-1614313913007-2b4ae8ce32d6?w=800',
    abv: 43,
  },
  {
    id: 'rum-005',
    worldId: 'rum',
    name: 'Clément Shrubb',
    type: 'Rhum arrangé',
    region: 'Martinique',
    description:
      "Liqueur traditionnelle à base de rhum agricole et d'écorces d'oranges amères. Festif.",
    photo:
      'https://images.unsplash.com/photo-1609951651556-5334e2706168?w=800',
    abv: 40,
  },
];

export function getDrinksByWorld(worldId: string): Drink[] {
  return DRINKS.filter((d) => d.worldId === worldId);
}

export function getDrinkById(drinkId: string): Drink | undefined {
  return DRINKS.find((d) => d.id === drinkId);
}
