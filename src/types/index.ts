export interface World {
  id: string;
  slug: 'beer' | 'whisky' | 'rum';
  name: string;
  description: string;
  color_primary: string;
  color_secondary: string;
  icon: string;
}

export interface Drink {
  id: string;
  world_id: string;
  name: string;
  type: string | null;
  style_category: string | null;
  brand: string | null;
  brewery: string | null;
  search_name: string | null;
  barcode: string | null;
  abv: number | null;
  // Fourchette optionnelle (ex. Lindemans Pêcheresse existe en 1,1% ET 2,5% selon le marché) —
  // renseigné uniquement pour les rares boissons concernées, affiché "abv%-abv_max%" sur la
  // fiche détail quand présent. Ajouté le 17/09/2026.
  abv_max: number | null;
  country: string | null;
  description: string | null;
  image_url: string | null;
}

export interface UserRating {
  id: string;
  user_id: string;
  drink_id: string;
  rating: number;
  comment: string | null;
  format: string | null;
  drink_age: string | null;
  created_at: string;
  updated_at: string;
}

export interface Badge {
  id: string;
  name: string;
  description: string;
  icon: string;
  trigger_type: 'ratings_given' | 'worlds_explored' | 'drinks_tasted';
  trigger_value: number;
}

export interface UserBadge {
  id: string;
  user_id: string;
  badge_id: string;
  earned_at: string;
  badge: Badge;
}

export interface Profile {
  id: string;
  pseudo: string;
  birth_date: string | null;
  avatar_url: string | null;
  created_at: string;
  xp: number;
  completed_quests: number[];
  chosen_world: string | null;
  extra_world: string | null;
  has_subscription: boolean;
  subscription_plan: 'current' | 'extra' | 'all' | null;
  country: string | null;
  push_token: string | null;
  tours_seen: string[] | null;
  onboarding_done: boolean;
  lang: string | null;
}
