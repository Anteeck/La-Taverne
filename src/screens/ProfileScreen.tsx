import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { PrimaryButton } from '@/components/PrimaryButton';
import { useAuth } from '@/store/AuthContext';
import { useUserData } from '@/store/UserDataContext';
import { BADGES } from '@/data/badges';
import { WORLDS } from '@/theme/worlds';
import { DRINKS } from '@/data/drinks';
import { radius, spacing, typography } from '@/theme/typography';
import type { MainStackParamList } from '@/navigation/types';

type Props = NativeStackScreenProps<MainStackParamList, 'Profile'>;

export function ProfileScreen({ navigation }: Props) {
  const { user, logout } = useAuth();
  const { ratings, comments, unlockedBadges } = useUserData();

  const worldsExplored = new Set(
    ratings
      .map((r) => DRINKS.find((d) => d.id === r.drinkId)?.worldId)
      .filter(Boolean),
  );

  return (
    <LinearGradient colors={['#1A1208', '#0A0604']} style={{ flex: 1 }}>
      <SafeAreaView style={{ flex: 1 }} edges={['top']}>
        <ScrollView contentContainerStyle={styles.content}>
          <View style={styles.header}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>
                {(user?.pseudo ?? '?').slice(0, 1).toUpperCase()}
              </Text>
            </View>
            <Text style={[typography.title, { color: '#FDF6E3' }]}>
              {user?.pseudo ?? 'Voyageur'}
            </Text>
            <Text style={[typography.caption, { color: '#7A6B58' }]}>{user?.email}</Text>
          </View>

          <View style={styles.statsRow}>
            <Stat value={ratings.length} label="Notes" />
            <Stat value={comments.length} label="Commentaires" />
            <Stat value={unlockedBadges.length} label="Badges" />
          </View>

          <Section title="Tes mondes">
            <View style={styles.worldsRow}>
              {Object.values(WORLDS).map((world) => {
                const explored = worldsExplored.has(world.id);
                return (
                  <View
                    key={world.id}
                    style={[
                      styles.worldChip,
                      {
                        borderColor: explored ? world.palette.primary : '#3A3024',
                        opacity: explored ? 1 : 0.45,
                      },
                    ]}
                  >
                    <Text style={styles.worldEmoji}>{world.emoji}</Text>
                    <Text style={[typography.caption, { color: '#FDF6E3' }]}>{world.name.replace('Le Monde ', '').replace('du ', '').replace('de la ', '')}</Text>
                  </View>
                );
              })}
            </View>
          </Section>

          <Section title="Progression">
            <Pressable
              onPress={() => navigation.navigate('Badges')}
              style={({ pressed }) => [styles.linkCard, pressed && { opacity: 0.8 }]}
            >
              <View style={{ flex: 1 }}>
                <Text style={[typography.bodyStrong, { color: '#FDF6E3' }]}>
                  Mes badges
                </Text>
                <Text style={[typography.caption, { color: '#C9B886' }]}>
                  {unlockedBadges.length} / {BADGES.length} débloqués
                </Text>
              </View>
              <Text style={styles.chevron}>›</Text>
            </Pressable>
          </Section>

          <PrimaryButton
            label="Se déconnecter"
            onPress={logout}
            color="#3A3024"
            textColor="#FDF6E3"
            style={{ marginTop: spacing.lg }}
          />
        </ScrollView>
      </SafeAreaView>
    </LinearGradient>
  );
}

function Stat({ value, label }: { value: number; label: string }) {
  return (
    <View style={styles.stat}>
      <Text style={[typography.title, { color: '#E8A317' }]}>{value}</Text>
      <Text style={[typography.caption, { color: '#C9B886' }]}>{label}</Text>
    </View>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <View style={styles.section}>
      <Text style={[typography.label, { color: '#E8A317' }]}>{title}</Text>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  content: { padding: spacing.lg, gap: spacing.lg, paddingBottom: spacing.xxl },
  header: { alignItems: 'center', gap: spacing.sm },
  avatar: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: '#2A1F10',
    borderWidth: 2,
    borderColor: '#E8A317',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { fontSize: 36, fontWeight: '800', color: '#E8A317' },
  statsRow: {
    flexDirection: 'row',
    backgroundColor: '#2A1F10',
    borderRadius: radius.lg,
    padding: spacing.md,
    gap: spacing.md,
    borderWidth: 1,
    borderColor: '#3A3024',
  },
  stat: { flex: 1, alignItems: 'center', gap: 2 },
  section: { gap: spacing.sm },
  worldsRow: { flexDirection: 'row', gap: spacing.sm },
  worldChip: {
    flex: 1,
    backgroundColor: '#2A1F10',
    padding: spacing.md,
    borderRadius: radius.md,
    alignItems: 'center',
    gap: 4,
    borderWidth: 1,
  },
  worldEmoji: { fontSize: 28 },
  linkCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#2A1F10',
    padding: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: '#3A3024',
  },
  chevron: { color: '#E8A317', fontSize: 28, fontWeight: '700' },
});
