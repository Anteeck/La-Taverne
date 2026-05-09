import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { WorldSelectScreen } from '@/screens/WorldSelectScreen';
import { DrinkListScreen } from '@/screens/DrinkListScreen';
import { DrinkDetailScreen } from '@/screens/DrinkDetailScreen';
import { ProfileScreen } from '@/screens/ProfileScreen';
import { BadgesScreen } from '@/screens/BadgesScreen';
import type { MainStackParamList } from '@/navigation/types';

const Stack = createNativeStackNavigator<MainStackParamList>();

export function MainStack() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: '#1A1208' },
        headerTintColor: '#FDF6E3',
        headerTitleStyle: { fontWeight: '700' },
        contentStyle: { backgroundColor: '#0A0604' },
      }}
    >
      <Stack.Screen
        name="WorldSelect"
        component={WorldSelectScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="DrinkList"
        component={DrinkListScreen}
        options={{ title: '' }}
      />
      <Stack.Screen
        name="DrinkDetail"
        component={DrinkDetailScreen}
        options={{ title: '' }}
      />
      <Stack.Screen name="Profile" component={ProfileScreen} options={{ title: 'Profil' }} />
      <Stack.Screen name="Badges" component={BadgesScreen} options={{ title: 'Badges' }} />
    </Stack.Navigator>
  );
}
