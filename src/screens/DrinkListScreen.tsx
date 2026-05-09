import React, { useLayoutEffect } from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { DrinkCard } from '@/components/DrinkCard';
import { WORLDS } from '@/theme/worlds';
import { getDrinksByWorld } from '@/data/drinks';
import { useUserData } from '@/store/UserDataContext';
import { spacing, typography } from '@/theme/typography';
import type { MainStackParamList } from '@/navigation/types';

type Props = NativeStackScreenProps<MainStackParamList, 'DrinkList'>;

export function DrinkListScreen({ navigation, route }: Props) {
  const { worldId } = route.params;
  const world = WORLDS[worldId];
  const drinks = getDrinksByWorld(worldId);
  const { getRating } = useUserData();

  useLayoutEffect(() => {
    navigation.setOptions({
      headerStyle: { backgroundColor: world.palette.background },
      headerTintColor: world.palette.text,
      headerTitle: world.name,
    });
  }, [navigation, world]);

  return (
    <LinearGradient
      colors={[world.palette.background, '#000']}
      style={{ flex: 1 }}
    >
      <SafeAreaView style={{ flex: 1 }} edges={['bottom']}>
        <FlatList
          data={drinks}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.list}
          ItemSeparatorComponent={() => <View style={{ height: spacing.md }} />}
          ListHeaderComponent={
            <View style={styles.header}>
              <Text style={styles.emoji}>{world.emoji}</Text>
              <Text style={[typography.body, { color: world.palette.textMuted }]}>
                {world.tagline}
              </Text>
              <Text style={[typography.caption, { color: world.palette.primary }]}>
                {drinks.length} boissons à découvrir
              </Text>
            </View>
          }
          renderItem={({ item }) => (
            <DrinkCard
              drink={item}
              world={world}
              rating={getRating(item.id)?.value}
              onPress={() => navigation.navigate('DrinkDetail', { drinkId: item.id })}
            />
          )}
        />
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  list: { padding: spacing.lg },
  header: { gap: spacing.xs, marginBottom: spacing.lg, alignItems: 'flex-start' },
  emoji: { fontSize: 48 },
});
