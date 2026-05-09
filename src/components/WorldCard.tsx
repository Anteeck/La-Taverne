import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import type { World } from '@/types';
import { radius, spacing, typography } from '@/theme/typography';

interface Props {
  world: World;
  onPress: () => void;
}

export function WorldCard({ world, onPress }: Props) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.wrapper, pressed && { transform: [{ scale: 0.98 }] }]}
    >
      <LinearGradient
        colors={world.palette.gradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.card}
      >
        <Text style={styles.emoji}>{world.emoji}</Text>
        <View style={styles.textBlock}>
          <Text style={[typography.label, { color: world.palette.text, opacity: 0.85 }]}>
            {world.tagline}
          </Text>
          <Text style={[typography.title, { color: world.palette.text }]}>{world.name}</Text>
          <Text style={[typography.body, { color: world.palette.text, opacity: 0.85 }]}>
            {world.description}
          </Text>
        </View>
      </LinearGradient>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  wrapper: { borderRadius: radius.xl, overflow: 'hidden' },
  card: {
    padding: spacing.lg,
    minHeight: 200,
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  emoji: { fontSize: 56 },
  textBlock: { gap: spacing.xs },
});
