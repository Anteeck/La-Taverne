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
import RegisterScreen from '../screens/auth/RegisterScreen';
import WelcomeEmailScreen from '../screens/auth/WelcomeEmailScreen';
import EmailConfirmedScreen from '../screens/auth/EmailConfirmedScreen';
import OnboardingScreen from '../screens/onboarding/OnboardingScreen';
import WorldSelectionScreen from '../screens/worlds/WorldSelectionScreen';
import DrinkListScreen from '../screens/drinks/DrinkListScreen';
import DrinkDetailScreen from '../screens/drinks/DrinkDetailScreen';
import AddDrinkScreen from '../screens/drinks/AddDrinkScreen';
import ProfileScreen from '../screens/profile/ProfileScreen';
import SettingScreen from '../screens/settings/SettingScreen';
import StatisticsScreen from '../screens/drinks/StatisticsScreen';
import CollectionScreen from '../screens/drinks/CollectionScreen';
import AllDrinksScreen from '../screens/drinks/AllDrinksScreen';
import StyleDrinksScreen from '../screens/drinks/StyleDrinksScreen';
import CountryDrinksScreen from '../screens/drinks/CountryDrinksScreen';
import AbvDrinksScreen from '../screens/drinks/AbvDrinksScreen';
import BrandDrinksScreen from '../screens/drinks/BrandDrinksScreen';
import QuestsScreen from '../screens/drinks/QuestsScreen';
import TutorialScreen from '../screens/onboarding/TutorialScreen';
import BadgesScreen from '../screens/profile/BadgesScreen';

export type RootStackParamList = {
  Language: undefined;
  Login: { prefillEmail?: string } | undefined;
  Register: undefined;
  WelcomeEmail: { email: string };
  EmailConfirmed: undefined;
  Onboarding: undefined;
  AvatarSelection: undefined;
  WorldSelection: { openSubscription?: boolean; chosenWorld?: string } | undefined;
  DrinkList: { worldSlug: string; worldName: string };
  DrinkDetail: { drinkId: string; worldSlug: string; viewOnly?: boolean };
  AddDrink: { worldSlug: string; worldName: string; preSelectDrinkId?: string };
  Statistics: { worldSlug: string };
  Collection: { worldSlug: string; newDrinkId?: string; newDrinkRating?: number };
  AllDrinks: { worldSlug: string; searchQuery?: string };
  StyleDrinks: { worldSlug: string; styleType: string; viewOnly?: boolean };
  CountrySelection: undefined;
  CountryDrinks: { worldSlug: string; country: string; viewOnly?: boolean };
  AbvDrinks: { worldSlug: string; operator: '<' | '>' | '='; value: number; viewOnly?: boolean };
  BrandDrinks: { worldSlug: string; brand: string; viewOnly?: boolean };
  Quests: { worldSlug: string };
  Tutorial: undefined;
  Profile: undefined;
  Badges: undefined;
  Settings: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function Navigation() {
  const { session, loading, profile, profileLoading } = useAuth();
  const { langChosen, langLoaded } = useLang();
  const { countryChosen, countryLoaded } = useCountry();
  const [onboardingDone, setOnboardingDone] = useState<boolean | null>(null);
  const [transitioning, setTransitioning] = useState(false);
  const prevSessionRef = useRef<typeof session>(undefined);
  const navigationRef = useNavigationContainerRef();

  const swipeBack = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: (e) =>
        Platform.OS === 'android' && e.nativeEvent.pageX < 40,
      onMoveShouldSetPanResponder: (_, gs) =>
        Platform.OS === 'android' && gs.dx > 10 && Math.abs(gs.dy) < gs.dx,
      onPanResponderRelease: (_, gs) => {
        if (gs.dx > 80 && Math.abs(gs.dy) < 80 && navigationRef.canGoBack()) {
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

  useEffect(() => {
    const key = session?.user?.id ? `onboarding_done_${session.user.id}` : 'onboarding_done';
    AsyncStorage.getItem(key).then((val) => {
      // Ne jamais rétrograder de true → false (évite la race condition avec markOnboardingDone)
      setOnboardingDone(prev => (prev === true ? true : val === 'true'));
    });
  }, [session]);

  if (loading || !countryLoaded || !langLoaded || onboardingDone === null || transitioning || (session && profileLoading && !profile)) {
    return (
      <View style={{ flex: 1, backgroundColor: '#0D0A05', justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator color="#C8A96E" size="large" />
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: '#0A0600' }} {...swipeBack.panHandlers}>
    <NavigationContainer ref={navigationRef} theme={{ ...DefaultTheme, dark: true, colors: { ...DefaultTheme.colors, background: '#0A0600', card: '#0A0600', text: '#F5ECD7', border: '#0A0600', primary: '#C8A96E', notification: '#C8A96E' } }}>
      <Stack.Navigator key={!langChosen ? 'lang' : !session ? 'noauth' : !onboardingDone ? 'confirm' : 'app'} screenOptions={{ headerShown: false, animation: 'slide_from_right', contentStyle: { backgroundColor: '#0A0600' }, gestureEnabled: true, gestureDirection: 'horizontal' }}>
        {!langChosen ? (
          <Stack.Screen name="Language" component={LanguageScreen} />
        ) : !session ? (
          <>
            <Stack.Screen name="Login" component={LoginScreen} />
            <Stack.Screen name="Register" component={RegisterScreen} />
            <Stack.Screen name="WelcomeEmail" component={WelcomeEmailScreen} />
            <Stack.Screen name="Language" component={LanguageScreen} />
          </>
        ) : !onboardingDone ? (
          <Stack.Screen name="EmailConfirmed" component={EmailConfirmedScreen} />
        ) : !countryChosen ? (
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
            <Stack.Screen name="StyleDrinks" component={StyleDrinksScreen} />
            <Stack.Screen name="CountryDrinks" component={CountryDrinksScreen} />
            <Stack.Screen name="AbvDrinks" component={AbvDrinksScreen} />
            <Stack.Screen name="BrandDrinks" component={BrandDrinksScreen} />
            <Stack.Screen name="Quests" component={QuestsScreen} />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
    </View>
  );
}
