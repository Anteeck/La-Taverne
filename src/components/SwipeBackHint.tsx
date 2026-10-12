import React, { useEffect, useRef } from 'react';
import { Animated, Easing, Dimensions, StyleSheet, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import GhostHand from './GhostHand';
import { scale, moderateScale } from '../lib/responsive';

type Props = {
  /** Position verticale du doigt (px depuis le haut de l'écran) */
  top: number;
};

const FINGER = moderateScale(72, 0.3);

/**
 * Doigt qui glisse du bord gauche vers la droite en boucle : montre le geste "retour en arrière".
 * Purement décoratif (pointerEvents="none"), animé en native driver, boucle stoppée au démontage.
 */
export default function SwipeBackHint({ top }: Props) {
  const progress = useRef(new Animated.Value(0)).current;
  const opacity = useRef(new Animated.Value(0)).current;
  const { width: screenW } = Dimensions.get('window');
  const travel = screenW * 0.5;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, { toValue: 1, duration: 250, useNativeDriver: true }),
        Animated.timing(progress, { toValue: 1, duration: 1100, easing: Easing.inOut(Easing.cubic), useNativeDriver: true }),
        Animated.timing(opacity, { toValue: 0, duration: 250, useNativeDriver: true }),
        Animated.delay(500),
        Animated.timing(progress, { toValue: 0, duration: 0, useNativeDriver: true }),
      ])
    );
    loop.start();
    return () => { loop.stop(); progress.setValue(0); opacity.setValue(0); };
  }, [progress, opacity]);

  const translateX = progress.interpolate({ inputRange: [0, 1], outputRange: [0, travel] });
  const trailScale = progress.interpolate({ inputRange: [0, 1], outputRange: [0.05, 1] });

  return (
    <View style={[styles.wrap, { top }]} pointerEvents="none" accessible={false} importantForAccessibility="no-hide-descendants">
      {/* Traînée dorée derrière le doigt */}
      <Animated.View style={[styles.trail, { width: travel, opacity, transform: [{ translateX: -travel / 2 }, { scaleX: trailScale }, { translateX: travel / 2 }] }]}>
        <LinearGradient colors={['rgba(200,169,110,0)', 'rgba(200,169,110,0.55)']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={StyleSheet.absoluteFill} />
      </Animated.View>
      <Animated.View style={[styles.finger, { opacity, transform: [{ translateX }] }]}>
        <View style={styles.touchDot} />
        <View style={styles.hand}>
          <GhostHand size={FINGER * 0.9} />
        </View>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { position: 'absolute', left: 0, right: 0, height: FINGER * 1.5 + moderateScale(40, 0.3) },
  trail: {
    position: 'absolute', left: scale(6), top: FINGER * 0.35 - 3, height: 6, borderRadius: 3,
    overflow: 'hidden',
  },
  finger: { position: 'absolute', left: scale(4), top: 0, width: FINGER, height: FINGER * 1.5, alignItems: 'center' },
  touchDot: {
    position: 'absolute', top: 0, width: FINGER * 0.7, height: FINGER * 0.7, borderRadius: FINGER * 0.35,
    backgroundColor: 'rgba(200,169,110,0.25)', borderWidth: 2, borderColor: '#C8A96E',
  },
  hand: { marginTop: FINGER * 0.2 },
});
