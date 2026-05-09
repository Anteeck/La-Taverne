import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { BADGES } from '@/data/badges';
import { useUserData } from '@/store/UserDataContext';
import { BadgeItem } from '@/components/BadgeItem';
import { spacing, typography } from '@/theme/typography';

export function BadgesScreen() {
  const { unlockedBadges } = useUserData();
  const owned = new Set(unlockedBadges.map((b) => b.badgeId));

  return (
    <LinearGradient colors={['#1A1208', '#0A0604']} style={{ flex: 1 }}>
      <SafeAreaView style={{ flex: 1 }} edges={['bottom']}>
        <ScrollView contentContainerStyle={styles.content}>
          <View style={styles.header}>
            <Text style={[typography.label, { color: '#E8A317' }]}>Collection</Text>
            <Text style={[typography.display, { color: '#FDF6E3' }]}>Tes Badges</Text>
            <Text style={[typography.body, { color: '#C9B886' }]}>
              {unlockedBadges.length} / {BADGES.length} débloqués
            </Text>
          </View>

          <View style={styles.list}>
            {BADGES.map((badge) => (
              <BadgeItem key={badge.id} badge={badge} unlocked={owned.has(badge.id)} />
            ))}
          </View>
        </ScrollView>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  content: { padding: spacing.lg, gap: spacing.lg, paddingBottom: spacing.xxl },
  header: { gap: spacing.xs, marginBottom: spacing.md },
  list: { gap: spacing.sm },
});
