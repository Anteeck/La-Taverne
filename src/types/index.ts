export type WorldId = 'beer' | 'whisky' | 'rum';

export interface WorldPalette {
  primary: string;
  secondary: string;
  accent: string;
  background: string;
  surface: string;
  text: string;
  textMuted: string;
  gradient: [string, string];
}

export interface World {
  id: WorldId;
  name: string;
  tagline: string;
  description: string;
  palette: WorldPalette;
  emoji: string;
}

export interface Drink {
  id: string;
  worldId: WorldId;
  name: string;
  type: string;
  region: string;
  description: string;
  photo: string;
  abv?: number;
}

export interface Rating {
  drinkId: string;
  value: number;
  updatedAt: number;
}

export interface Comment {
  drinkId: string;
  text: string;
  updatedAt: number;
}

export interface Badge {
  id: string;
  name: string;
  description: string;
  icon: string;
}

export interface UnlockedBadge {
  badgeId: string;
  unlockedAt: number;
}

export interface User {
  id: string;
  pseudo: string;
  email: string;
  createdAt: number;
}

export interface AuthCredentials {
  email: string;
  password: string;
}

export interface SignupPayload extends AuthCredentials {
  pseudo: string;
}
