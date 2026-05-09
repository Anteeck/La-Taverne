import React, { useEffect } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { useUserData } from '@/store/UserDataContext';
import { getBadgeById } from '@/data/badges';
import { radius, spacing, typography } from '@/theme/typography';

export function BadgeUnlockToast() {
  const { newlyUnlocked, acknowledgeBadge } = useUserData();
  const scale = useSharedValue(0);
  const rotate = useSharedValue(0);

  useEffect(() => {
    if (newlyUnlocked) {
      scale.value = withSequence(
        withSpring(1.1, { damping: 8 }),
        withSpring(1, { damping: 10 }),
      );
      rotate.value = withSequence(
        withTiming(-8, { duration: 120 }),
        withTiming(8, { duration: 200 }),
        withTiming(0, { duration: 160 }),
      );
    } else {
      scale.value = 0;
    }
  }, [newlyUnlocked, scale, rotate]);

  const iconStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }, { rotate: `${rotate.value}deg` }],
  }));

  if (!newlyUnlocked) return null;
  const badge = getBadgeById(newlyUnlocked.badgeId);
  if (!badge) return null;

  return (
    <Modal transparent animationType="fade" visible onRequestClose={acknowledgeBadge}>
      <Pressable style={styles.backdrop} onPress={acknowledgeBadge}>
        <View style={styles.card}>
          <Text style={[typography.label, styles.kicker]}>Nouveau badge</Text>
          <Animated.Text style={[styles.icon, iconStyle]}>{badge.icon}</Animated.Text>
          <Text style={[typography.title, styles.name]}>{badge.name}</Text>
          <Text style={[typography.body, styles.description]}>{badge.description}</Text>
          <Text style={[typography.caption, styles.hint]}>Touche pour continuer</Text>
        </View>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.7)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.lg,
  },
  card: {
    backgroundColor: '#2A1F10',
    borderRadius: radius.xl,
    padding: spacing.xl,
    alignItems: 'center',
    gap: spacing.sm,
    borderWidth: 2,
    borderColor: '#E8A317',
    maxWidth: 360,
    width: '100%',
  },
  kicker: { color: '#E8A317' },
  icon: { fontSize: 96 },
  name: { color: '#FDF6E3', textAlign: 'center' },
  description: { color: '#C9B886', textAlign: 'center' },
  hint: { color: '#7A6B58', marginTop: spacing.md },
});
