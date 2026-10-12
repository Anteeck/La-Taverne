import React, { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, View, Platform, PanResponder } from 'react-native';
import { NavigationContainer, DefaultTheme, useNavigationContainerRef } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import AsyncStorage from '@react-native-async-storage/async-storage';

import { useAuth } from '../contexts/AuthContext';
import { useLang } from '../contexts/LanguageContext';
import { useCountry } from '../contexts/CountryContext';
import { registerOnboardingDoneCallback, registerOnboardingResetCallback } from '../lib/onboarding';
import CountrySelectionScreen from '../screens/onboarding/CountrySelectionScreen';
import LanguageScreen from '../screens/onboarding/LanguageScreen';
import AvatarSelectionScreen from '../screens/onboarding/AvatarSelectionScreen';
import LoginScreen from '../screens/auth/LoginScreen';
import CompleteProfileScreen from '../screens/auth/CompleteProfileScreen';
import WelcomeEmailScreen from '../screens/auth/WelcomeEmailScreen';
import EmailConfirmedScreen from '../screens/auth/EmailConfirmedScreen';
import WorldSelectionScreen from '../screens/worlds/WorldSelectionScreen';
import DrinkListScreen from '../screens/drinks/DrinkListScreen';
import DrinkDetailScreen from '../screens/drinks/DrinkDetailScreen';
import AddDrinkScreen from '../screens/drinks/AddDrinkScreen';
import ProfileScreen from '../screens/profile/ProfileScreen';
import SettingScreen from '../screens/settings/SettingScreen';
import StatisticsScreen from '../screens/drinks/StatisticsScreen';
import CollectionScreen from '../screens/drinks/CollectionScreen';
import AllDrinksScreen from '../screens/drinks/AllDrinksScreen';
import QuestsScreen from '../screens/drinks/QuestsScreen';
import TutorialScreen from '../screens/onboarding/TutorialScreen';
import BadgesScreen from '../screens/profile/BadgesScreen';
import ResetPasswordScreen from '../screens/auth/ResetPasswordScreen';

export type RootStackParamList = {
  Language: undefined;
  Login: { prefillEmail?: string } | undefined;
  CompleteProfile: undefined;
  WelcomeEmail: { email: string };
  EmailConfirmed: undefined;
  AvatarSelection: undefined;
  WorldSelection: { openSubscription?: boolean; chosenWorld?: string } | undefined;
  DrinkList: { worldSlug: string; worldName: string; celebrateFirstDrink?: boolean; celebrateXp?: number };
  DrinkDetail: { drinkId: string; worldSlug: string; viewOnly?: boolean };
  AddDrink: { worldSlug: string; worldName: string };
  Statistics: { worldSlug: string };
  Collection: { worldSlug: string; newDrinkId?: string; newDrinkRating?: number; newDrinkXp?: number; celebrateFirstDrink?: boolean };
  AllDrinks: { worldSlug: string; searchQuery?: string };
  CountrySelection: undefined;
  Quests: { worldSlug: string };
  Tutorial: undefined;
  ResetPassword: undefined;
  Profile: undefined;
  Badges: undefined;
  Settings: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function Navigation() {
  const { session, loading, profile, profileLoading, isRecovering } = useAuth();
  const { langChosen, langLoaded } = useLang();
  const { countryChosen, countryLoaded, chooseCountry } = useCountry();
  const [onboardingDone, setOnboardingDone] = useState<boolean | null>(null);
  const [transitioning, setTransitioning] = useState(false);
  const prevSessionRef = useRef<typeof session>(undefined);
  const navigationRef = useNavigationContainerRef();

  const swipeBack = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: (e) =>
        Platform.OS === 'android' && e.nativeEvent.pageX < 40,
      // gs.x0 (pas gs.dx) : position de DÉPART du geste, figée dès le premier contact — contrairement
      // à onStartShouldSetPanResponder ci-dessus, un onMoveShouldSetPanResponder qui renvoie false
      // n'empêche pas React Native de le rappeler à chaque déplacement suivant. Sans re-vérifier x0
      // ici, un geste commencé n'importe où sur l'écran (ex. un swipe horizontal dans une liste) et
      // qui accélère suffisamment pouvait quand même déclencher ce PanResponder et provoquer un
      // retour en arrière non voulu — signalé par l'utilisateur le 25/09/2026.
      onMoveShouldSetPanResponder: (_, gs) =>
        Platform.OS === 'android' && gs.x0 < 40 && gs.dx > 10 && Math.abs(gs.dy) < gs.dx,
      onPanResponderRelease: (_, gs) => {
        if (gs.x0 < 40 && gs.dx > 80 && Math.abs(gs.dy) < 80 && navigationRef.canGoBack()) {
          navigationRef.goBack();
        }
      },
      onShouldBlockNativeResponder: () => false,
    })
  ).current;

  useEffect(() => {
    registerOnboardingDoneCallback(() => setOnboardingDone(true));
    registerOnboardingResetCallback(() => setOnboardingDone(false));
  }, []);

  useEffect(() => {
    if (prevSessionRef.current !== undefined && prevSessionRef.current !== null && session === null) {
      setTransitioning(true);
      const t = setTimeout(() => setTransitioning(false), 150);
      return () => clearTimeout(t);
    }
    prevSessionRef.current = session;
  }, [session]);

  // Synchronise le pays depuis le profil Supabase (cross-device)
  useEffect(() => {
    if (profile?.country && !countryChosen) {
      chooseCountry(profile.country as any);
    }
  }, [profile?.country]);

  // Source de vérité : la colonne `onboarding_done` de Supabase (survit à un changement
  // d'appareil ou une réinstallation, contrairement à un simple flag AsyncStorage).
  // On combine avec le flag AsyncStorage local (écrit de façon synchrone au clic sur
  // "Commencer l'aventure") pour éviter qu'un refetch du profil arrivant juste après —
  // avec une valeur pas encore à jour — ne fasse revenir l'utilisateur en arrière.
  useEffect(() => {
    const key = session?.user?.id ? `onboarding_done_${session.user.id}` : 'onboarding_done';
    let cancelled = false;
    (async () => {
      const localDone = (await AsyncStorage.getItem(key).catch(() => null)) === 'true';
      const remoteDone = !!profile?.onboarding_done;
      const done = localDone || remoteDone;
      if (cancelled) return;
      setOnboardingDone(done);
      if (done && !localDone) AsyncStorage.setItem(key, 'true').catch(() => {});
    })();
    return () => { cancelled = true; };
  }, [session?.user?.id, profile?.onboarding_done]);

  if (loading || !countryLoaded || !langLoaded || onboardingDone === null || transitioning || (session && profileLoading)) {
    return (
      <View style={{ flex: 1, backgroundColor: '#0D0A05', justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator color="#C8A96E" size="large" />
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: '#0A0600' }} {...swipeBack.panHandlers}>
    <NavigationContainer ref={navigationRef} theme={{ ...DefaultTheme, dark: true, colors: { ...DefaultTheme.colors, background: '#0A0600', card: '#0A0600', text: '#F5ECD7', border: '#0A0600', primary: '#C8A96E', notification: '#C8A96E' } }}>
      <Stack.Navigator key={!langChosen ? 'lang' : isRecovering ? 'recovering' : !session ? 'noauth' : (!profile?.pseudo || !profile?.birth_date) ? 'completeProfile' : !onboardingDone ? 'confirm' : 'app'} screenOptions={{ headerShown: false, animation: 'slide_from_right', contentStyle: { backgroundColor: '#0A0600' }, gestureEnabled: true, gestureDirection: 'horizontal' }}>
        {!langChosen ? (
          <Stack.Screen name="Language" component={LanguageScreen} />
        ) : isRecovering ? (
          <Stack.Screen name="ResetPassword" component={ResetPasswordScreen} options={{ animation: 'none' }} />
        ) : !session ? (
          <>
            <Stack.Screen name="Login" component={LoginScreen} />
            <Stack.Screen name="WelcomeEmail" component={WelcomeEmailScreen} />
            <Stack.Screen name="Language" component={LanguageScreen} />
          </>
        ) : !profile?.pseudo || !profile?.birth_date ? (
          // birth_date (pas seulement pseudo) : un compte créé via Google/Apple reçoit
          // désormais un pseudo temporaire généré par le trigger d'inscription (voir
          // fix_handle_new_user_social_pseudo_fallback.sql), donc !profile?.pseudo seul
          // ne suffit plus à détecter un profil incomplet — birth_date, lui, reste bien
          // null tant que CompleteProfileScreen n'a pas été rempli.
          <Stack.Screen name="CompleteProfile" component={CompleteProfileScreen} />
        ) : !onboardingDone ? (
          <Stack.Screen name="EmailConfirmed" component={EmailConfirmedScreen} />
        ) : !profile?.country ? (
          <>
            <Stack.Screen name="CountrySelection" component={CountrySelectionScreen} />
            <Stack.Screen name="AvatarSelection" component={AvatarSelectionScreen} />
          </>
        ) : !profile?.avatar_url ? (
          <Stack.Screen name="AvatarSelection" component={AvatarSelectionScreen} />
        ) : (
          <>
            <Stack.Screen name="WorldSelection" component={WorldSelectionScreen} />
            <Stack.Screen name="CountrySelection" component={CountrySelectionScreen} />
            <Stack.Screen name="Language" component={LanguageScreen} />
            <Stack.Screen name="Tutorial" component={TutorialScreen} options={{ animation: 'none' }} />
            <Stack.Screen name="EmailConfirmed" component={EmailConfirmedScreen} options={{ animation: 'none' }} />
            <Stack.Screen name="AvatarSelection" component={AvatarSelectionScreen} />
            <Stack.Screen name="DrinkList" component={DrinkListScreen} />
            <Stack.Screen name="DrinkDetail" component={DrinkDetailScreen} />
            <Stack.Screen name="AddDrink" component={AddDrinkScreen} />
            <Stack.Screen name="Profile" component={ProfileScreen} />
            <Stack.Screen name="Badges" component={BadgesScreen} />
            <Stack.Screen name="WelcomeEmail" component={WelcomeEmailScreen} />
            <Stack.Screen name="Settings" component={SettingScreen} options={{ gestureEnabled: true, gestureDirection: 'horizontal', animation: 'slide_from_right' }} />
            <Stack.Screen name="Statistics" component={StatisticsScreen} />
            <Stack.Screen name="Collection" component={CollectionScreen} />
            <Stack.Screen name="AllDrinks" component={AllDrinksScreen} />
            <Stack.Screen name="Quests" component={QuestsScreen} />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
    </View>
  );
}
