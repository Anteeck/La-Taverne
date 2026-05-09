import type { WorldId } from '@/types';

export type AuthStackParamList = {
  Login: undefined;
  Signup: undefined;
};

export type MainStackParamList = {
  WorldSelect: undefined;
  DrinkList: { worldId: WorldId };
  DrinkDetail: { drinkId: string };
  Profile: undefined;
  Badges: undefined;
};

export type RootStackParamList = {
  Onboarding: undefined;
  Auth: undefined;
  Main: undefined;
};
