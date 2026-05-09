import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import type { BadgeRule } from '@/data/badges';
import { radius, spacing, typography } from '@/theme/typography';

interface Props {
  badge: BadgeRule;
  unlocked: boolean;
}

export function BadgeItem({ badge, unlocked }: Props) {
  return (
    <View style={[styles.card, unlocked ? styles.unlocked : styles.locked]}>
      <Text style={[styles.icon, !unlocked && styles.iconLocked]}>{badge.icon}</Text>
      <View style={styles.body}>
        <Text style={[typography.bodyStrong, { color: unlocked ? '#FDF6E3' : '#7A6B58' }]}>
          {badge.name}
        </Text>
        <Text style={[typography.caption, { color: unlocked ? '#C9B886' : '#5C5040' }]}>
          {badge.description}
        </Text>
      </View>
      {unlocked && <Text style={styles.checkmark}>✓</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.md,
    borderRadius: radius.md,
    gap: spacing.md,
    borderWidth: 1,
  },
  unlocked: { backgroundColor: '#2A1F10', borderColor: '#E8A317' },
  locked: { backgroundColor: '#1A1410', borderColor: '#3A3024' },
  icon: { fontSize: 36 },
  iconLocked: { opacity: 0.35 },
  body: { flex: 1, gap: 2 },
  checkmark: { color: '#84CC16', fontSize: 20, fontWeight: '700' },
});
