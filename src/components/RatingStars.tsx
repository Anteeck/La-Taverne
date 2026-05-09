import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { spacing } from '@/theme/typography';

interface Props {
  value: number;
  onChange?: (value: number) => void;
  size?: number;
  color?: string;
  inactiveColor?: string;
}

export function RatingStars({
  value,
  onChange,
  size = 32,
  color = '#FFD166',
  inactiveColor = '#3A3024',
}: Props) {
  const interactive = Boolean(onChange);
  return (
    <View style={styles.row}>
      {[1, 2, 3, 4, 5].map((i) => {
        const filled = i <= value;
        const Star = (
          <Text style={[styles.star, { fontSize: size, color: filled ? color : inactiveColor }]}>
            ★
          </Text>
        );
        if (!interactive) {
          return <View key={i}>{Star}</View>;
        }
        return (
          <Pressable
            key={i}
            onPress={() => onChange?.(i === value ? 0 : i)}
            hitSlop={6}
            style={({ pressed }) => [styles.touchable, pressed && { opacity: 0.6 }]}
          >
            {Star}
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: spacing.xs },
  star: { lineHeight: undefined as unknown as number },
  touchable: { padding: 2 },
});
