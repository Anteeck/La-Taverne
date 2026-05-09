import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { WorldCard } from '@/components/WorldCard';
import { WORLD_LIST } from '@/theme/worlds';
import { useAuth } from '@/store/AuthContext';
import { spacing, typography } from '@/theme/typography';
import type { MainStackParamList } from '@/navigation/types';

type Props = NativeStackScreenProps<MainStackParamList, 'WorldSelect'>;

export function WorldSelectScreen({ navigation }: Props) {
  const { user } = useAuth();

  return (
    <LinearGradient colors={['#1A1208', '#0A0604']} style={{ flex: 1 }}>
      <SafeAreaView style={{ flex: 1 }} edges={['top']}>
        <ScrollView contentContainerStyle={styles.content}>
          <View style={styles.header}>
            <View style={{ flex: 1 }}>
              <Text style={[typography.label, styles.kicker]}>La Taverne</Text>
              <Text style={[typography.display, styles.title]}>
                Choisis ton monde, {user?.pseudo ?? 'voyageur'}
              </Text>
            </View>
            <Pressable
              onPress={() => navigation.navigate('Profile')}
              style={styles.profileButton}
              hitSlop={8}
            >
              <Text style={styles.profileEmoji}>👤</Text>
            </Pressable>
          </View>

          <View style={styles.cards}>
            {WORLD_LIST.map((world) => (
              <WorldCard
                key={world.id}
                world={world}
                onPress={() => navigation.navigate('DrinkList', { worldId: world.id })}
              />
            ))}
          </View>
        </ScrollView>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  content: { padding: spacing.lg, gap: spacing.lg, paddingBottom: spacing.xxl },
  header: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.md },
  kicker: { color: '#E8A317' },
  title: { color: '#FDF6E3' },
  profileButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#2A1F10',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#3A3024',
  },
  profileEmoji: { fontSize: 22 },
  cards: { gap: spacing.md },
});
