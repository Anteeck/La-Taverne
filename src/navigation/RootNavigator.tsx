import React from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { NavigationContainer, DefaultTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useAuth } from '@/store/AuthContext';
import { useOnboarding } from '@/store/OnboardingContext';
import { OnboardingScreen } from '@/screens/OnboardingScreen';
import { AuthStack } from '@/navigation/AuthStack';
import { MainStack } from '@/navigation/MainStack';
import { BadgeUnlockToast } from '@/components/BadgeUnlockToast';
import type { RootStackParamList } from '@/navigation/types';

const Stack = createNativeStackNavigator<RootStackParamList>();

const NavTheme = {
  ...DefaultTheme,
  dark: true,
  colors: {
    ...DefaultTheme.colors,
    background: '#0A0604',
    card: '#1A1208',
    text: '#FDF6E3',
    border: '#3A3024',
    primary: '#E8A317',
  },
};

export function RootNavigator() {
  const { user, isLoading: authLoading } = useAuth();
  const { hasSeenOnboarding, isLoading: onboardingLoading } = useOnboarding();

  if (authLoading || onboardingLoading) {
    return (
      <View style={styles.splash}>
        <ActivityIndicator color="#E8A317" size="large" />
      </View>
    );
  }

  return (
    <NavigationContainer theme={NavTheme}>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {!hasSeenOnboarding ? (
          <Stack.Screen name="Onboarding" component={OnboardingScreen} />
        ) : !user ? (
          <Stack.Screen name="Auth" component={AuthStack} />
        ) : (
          <Stack.Screen name="Main" component={MainStack} />
        )}
      </Stack.Navigator>
      <BadgeUnlockToast />
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  splash: {
    flex: 1,
    backgroundColor: '#0A0604',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
