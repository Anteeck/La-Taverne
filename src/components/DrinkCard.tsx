import React from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import type { Drink, World } from '@/types';
import { radius, spacing, typography } from '@/theme/typography';
import { RatingStars } from '@/components/RatingStars';

interface Props {
  drink: Drink;
  world: World;
  rating?: number;
  onPress: () => void;
}

export function DrinkCard({ drink, world, rating, onPress }: Props) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.card,
        { backgroundColor: world.palette.surface, borderColor: world.palette.primary + '33' },
        pressed && { opacity: 0.85 },
      ]}
    >
      <Image source={{ uri: drink.photo }} style={styles.image} />
      <View style={styles.body}>
        <Text style={[typography.label, { color: world.palette.primary }]}>{drink.type}</Text>
        <Text style={[typography.heading, { color: world.palette.text }]} numberOfLines={1}>
          {drink.name}
        </Text>
        <Text style={[typography.caption, { color: world.palette.textMuted }]} numberOfLines={1}>
          {drink.region}
        </Text>
        <View style={styles.rating}>
          <RatingStars value={rating ?? 0} size={16} color={world.palette.primary} />
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: radius.lg,
    overflow: 'hidden',
    borderWidth: 1,
    flexDirection: 'row',
    gap: spacing.md,
  },
  image: { width: 96, height: 120 },
  body: { flex: 1, paddingVertical: spacing.md, paddingRight: spacing.md, gap: spacing.xs },
  rating: { marginTop: spacing.xs },
});
