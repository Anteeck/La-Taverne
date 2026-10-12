import React, { useEffect, useRef } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';
import GhostHand from './GhostHand';
import { scale, moderateScale } from '../lib/responsive';

type Props = {
  /** Position verticale du bloc (px depuis le haut de l'écran) */
  top: number;
};

const HAND = moderateScale(58, 0.3);
const CARD_W = moderateScale(240, 0.3);
const CARD_H = moderateScale(72, 0.3);
const RING = moderateScale(22, 0.3);

/**
 * Doigt qui appuie et MAINTIENT une carte-exemple, avec deux ondes qui se propagent depuis le
 * point d'appui pour montrer un geste prolongé (par opposition au glissement de SwipeBackHint)
 * — la carte rougit brièvement pour confirmer ce que fait ce geste. Boucle stoppée au
 * démontage. Ajouté le 25/09/2026 pour expliquer la suppression d'une boisson dans
 * "Ma Collection" (onLongPress → removeFromCollection).
 */
export default function SwipeHoldHint({ top }: Props) {
  const handOpacity  = useRef(new Animated.Value(0)).current;
  const handY        = useRef(new Animated.Value(-scale(18))).current;
  const cardScale    = useRef(new Animated.Value(1)).current;
  const tintOpacity  = useRef(new Animated.Value(0)).current;
  const ripple1      = useRef(new Animated.Value(0)).current;
  const ripple2      = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const CYCLE = 3400;
    const rippleLoop = (v: Animated.Value, startDelay: number) => Animated.loop(
      Animated.sequence([
        Animated.delay(startDelay),
        Animated.timing(v, { toValue: 1, duration: 800, easing: Easing.out(Easing.ease), useNativeDriver: true }),
        Animated.timing(v, { toValue: 0, duration: 0, useNativeDriver: true }),
        Animated.delay(CYCLE - startDelay - 800),
      ])
    );
    const r1 = rippleLoop(ripple1, 550);
    const r2 = rippleLoop(ripple2, 950);

    const main = Animated.loop(
      Animated.sequence([
        // Le doigt descend et se pose sur la carte
        Animated.parallel([
          Animated.timing(handOpacity, { toValue: 1, duration: 250, useNativeDriver: true }),
          Animated.timing(handY,       { toValue: 0, duration: 300, easing: Easing.out(Easing.quad), useNativeDriver: true }),
          Animated.timing(cardScale,   { toValue: 0.96, duration: 300, useNativeDriver: true }),
        ]),
        // Maintien (les ondes tournent en parallèle, cf. ci-dessus)
        Animated.delay(850),
        // Confirmation : la carte rougit brièvement
        Animated.timing(tintOpacity, { toValue: 1, duration: 200, useNativeDriver: true }),
        Animated.delay(450),
        // Relâche : tout revient à son état de repos
        Animated.parallel([
          Animated.timing(tintOpacity,  { toValue: 0, duration: 250, useNativeDriver: true }),
          Animated.timing(cardScale,    { toValue: 1, duration: 250, useNativeDriver: true }),
          Animated.timing(handOpacity,  { toValue: 0, duration: 300, useNativeDriver: true }),
          Animated.timing(handY,        { toValue: -scale(18), duration: 300, useNativeDriver: true }),
        ]),
        Animated.delay(600),
      ])
    );

    r1.start(); r2.start(); main.start();
    return () => {
      r1.stop(); r2.stop(); main.stop();
      handOpacity.setValue(0); handY.setValue(-scale(18)); cardScale.setValue(1);
      tintOpacity.setValue(0);
      ripple1.setValue(0); ripple2.setValue(0);
    };
  }, [handOpacity, handY, cardScale, tintOpacity, ripple1, ripple2]);

  const rippleStyle = (v: Animated.Value) => ({
    opacity: v.interpolate({ inputRange: [0, 0.15, 1], outputRange: [0, 0.55, 0] }),
    transform: [{ scale: v.interpolate({ inputRange: [0, 1], outputRange: [0.3, 2] }) }],
  });

  return (
    <View style={[styles.wrap, { top }]} pointerEvents="none" accessible={false} importantForAccessibility="no-hide-descendants">
      <Animated.View style={[styles.card, { transform: [{ scale: cardScale }] }]}>
        {/* Icône retirée (demandé le 07/10/2026) : elle était toujours 🍺 quel que soit le
            monde (bière/whisky/rhum) consultant "Ma Collection", trompeur hors du monde bière. */}
        <View style={styles.cardLines}>
          <View style={styles.cardLineLong} />
          <View style={styles.cardLineShort} />
        </View>
        <Animated.View style={[StyleSheet.absoluteFill, styles.cardTint, { opacity: tintOpacity }]} />
      </Animated.View>

      <View style={styles.gesturePoint} pointerEvents="none">
        <Animated.View style={[styles.ripple, rippleStyle(ripple1)]} />
        <Animated.View style={[styles.ripple, rippleStyle(ripple2)]} />
        <Animated.View style={[styles.hand, { opacity: handOpacity, transform: [{ translateY: handY }] }]}>
          <GhostHand size={HAND} />
        </Animated.View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { position: 'absolute', left: 0, right: 0, alignItems: 'center', height: CARD_H + HAND * 1.5 + moderateScale(30, 0.3) },

  card: {
    width: CARD_W, height: CARD_H, borderRadius: moderateScale(10), backgroundColor: 'rgba(26,14,4,0.92)',
    borderWidth: 1.5, borderColor: '#C8A96E77', flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: scale(10), gap: scale(8), overflow: 'hidden',
  },
  cardLines: { flex: 1, gap: moderateScale(8) },
  cardLineLong:  { height: moderateScale(9), borderRadius: 4, width: '75%', backgroundColor: 'rgba(245,236,215,0.35)' },
  cardLineShort: { height: moderateScale(9), borderRadius: 4, width: '45%', backgroundColor: 'rgba(200,169,110,0.28)' },
  cardTint: { backgroundColor: 'rgba(204,68,68,0.35)' },

  // Ancré sur le centre vertical de la carte (top de wrap + CARD_H/2), le doigt vient s'y poser
  gesturePoint: {
    position: 'absolute', top: CARD_H / 2 - RING / 2, alignSelf: 'center',
    width: RING, height: RING, alignItems: 'center',
  },
  ripple: {
    position: 'absolute', top: 0, width: RING, height: RING, borderRadius: RING / 2,
    borderWidth: 1.5, borderColor: '#CC4444',
  },
  hand: { position: 'absolute', top: HAND * 0.1 },
});
