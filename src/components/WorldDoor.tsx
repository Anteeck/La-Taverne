import React, { useEffect, useRef } from 'react';
import { Animated, Dimensions, Easing, Image, StyleSheet, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

const { width, height } = Dimensions.get('window');

const CARD_W = width * 0.58;
const CARD_H = height * 0.50;
const ARCH = CARD_W * 0.7;
const PANEL_W = CARD_W / 2;

const themes: Record<string, {
  world: [string, string, string];
  mascot: any;
  light: string;
}> = {
  beer: {
    world: ['#F5A623', '#C8860A', '#2A1000'],
    mascot: require('../../assets/mascot-beer.png'),
    light: '#FFF5CC',
  },
  whisky: {
    world: ['#C8A96E', '#5C3A1E', '#0F0802'],
    mascot: require('../../assets/mascot-whisky.png'),
    light: '#FFF0D0',
  },
  rum: {
    world: ['#5ACA8A', '#2A8A5A', '#001A0A'],
    mascot: require('../../assets/mascot-rhum.png'),
    light: '#DFFFEE',
  },
};

const PLANK_COLORS = [
  ['#6B3D0E', '#8B5A2B', '#5C3209'],
  ['#7A4A18', '#9B6B35', '#6B3D0E'],
  ['#5C3209', '#7A4A18', '#4A2A06'],
  ['#8B5A2B', '#6B3D0E', '#7A4A18'],
  ['#6B3D0E', '#5C3209', '#8B5A2B'],
  ['#9B6B35', '#7A4A18', '#6B3D0E'],
];

function WoodPanel({ side, openAnim }: { side: 'left' | 'right'; openAnim: Animated.Value }) {
  const translateX = openAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, side === 'left' ? -(PANEL_W + 10) : PANEL_W + 10],
  });

  return (
    <Animated.View style={[styles.panel, { transform: [{ translateX }] }]}>
      {/* Planches de bois */}
      {PLANK_COLORS.map((colors, i) => (
        <View key={i} style={[styles.plank, { height: `${100 / PLANK_COLORS.length}%` }]}>
          <LinearGradient
            colors={colors as [string, string, string]}
            style={StyleSheet.absoluteFill}
            start={{ x: 0, y: 0.5 }}
            end={{ x: 1, y: 0.5 }}
          />
          {/* Lignes de grain dans chaque planche */}
          {[0.2, 0.45, 0.7, 0.88].map((pos, j) => (
            <View key={j} style={[styles.grain, { top: `${pos * 100}%` }]} />
          ))}
          {/* Séparation entre planches */}
          <View style={styles.plankGap} />
        </View>
      ))}

      {/* Panneau décoratif haut (encadrement en relief) */}
      <View style={[styles.decorFrame, styles.decorTop]}>
        <LinearGradient colors={['#3A1E06', '#7A4A18', '#3A1E06']} style={StyleSheet.absoluteFill} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} />
        <View style={styles.decorInner} />
        {/* Clous aux coins */}
        {['topleft', 'topright', 'bottomleft', 'bottomright'].map((pos) => (
          <View key={pos} style={[styles.nail, styles[pos as keyof typeof styles]]} />
        ))}
      </View>

      {/* Panneau décoratif bas */}
      <View style={[styles.decorFrame, styles.decorBottom]}>
        <LinearGradient colors={['#3A1E06', '#7A4A18', '#3A1E06']} style={StyleSheet.absoluteFill} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} />
        <View style={styles.decorInner} />
        {['topleft', 'topright', 'bottomleft', 'bottomright'].map((pos) => (
          <View key={pos} style={[styles.nail, styles[pos as keyof typeof styles]]} />
        ))}
      </View>

      {/* Ferrures (pentures) */}
      <View style={[styles.hinge, styles.hingeTop, { [side === 'left' ? 'left' : 'right']: 0 }]}>
        <LinearGradient colors={['#888', '#555', '#888']} style={StyleSheet.absoluteFill} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} />
      </View>
      <View style={[styles.hinge, styles.hingeBottom, { [side === 'left' ? 'left' : 'right']: 0 }]}>
        <LinearGradient colors={['#888', '#555', '#888']} style={StyleSheet.absoluteFill} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} />
      </View>

      {/* Poignée */}
      <View style={[styles.handleBase, { [side === 'left' ? 'right' : 'left']: 8 }]}>
        <LinearGradient colors={['#AAA', '#666', '#AAA']} style={StyleSheet.absoluteFill} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} />
      </View>

      {/* Ombre bord intérieur */}
      <LinearGradient
        colors={side === 'left' ? ['transparent', 'rgba(0,0,0,0.35)'] : ['rgba(0,0,0,0.35)', 'transparent']}
        style={[StyleSheet.absoluteFill, { opacity: 0.6 }]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
      />

      {/* Vieillissement : ombres aux bords */}
      <LinearGradient
        colors={['rgba(0,0,0,0.4)', 'transparent', 'transparent', 'rgba(0,0,0,0.25)']}
        style={StyleSheet.absoluteFill}
        start={{ x: 0, y: 0 }}
        end={{ x: 0, y: 1 }}
      />
    </Animated.View>
  );
}

interface Props {
  worldSlug: string;
  onComplete: () => void;
}

export default function WorldDoor({ worldSlug, onComplete }: Props) {
  const t = themes[worldSlug] ?? themes.beer;

  const doorOpen = useRef(new Animated.Value(0)).current;
  const zoom = useRef(new Animated.Value(1)).current;
  const globalOpacity = useRef(new Animated.Value(1)).current;
  const worldOpacity = useRef(new Animated.Value(0)).current;
  const lightOpacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.sequence([
      Animated.parallel([
        Animated.timing(doorOpen, { toValue: 1, duration: 800, easing: Easing.inOut(Easing.cubic), useNativeDriver: true }),
        Animated.timing(worldOpacity, { toValue: 1, duration: 800, useNativeDriver: true }),
        Animated.sequence([
          Animated.delay(300),
          Animated.timing(lightOpacity, { toValue: 0.9, duration: 400, useNativeDriver: true }),
        ]),
      ]),
      Animated.timing(zoom, { toValue: 5, duration: 600, easing: Easing.in(Easing.cubic), useNativeDriver: true }),
      Animated.timing(globalOpacity, { toValue: 0, duration: 200, useNativeDriver: true }),
    ]).start(() => onComplete());
  }, []);

  return (
    <View style={styles.overlay} pointerEvents="none">
      <Animated.View style={[styles.cardShape, { transform: [{ scale: zoom }], opacity: globalOpacity }]}>
        {/* Monde derrière */}
        <Animated.View style={[StyleSheet.absoluteFill, { opacity: worldOpacity }]}>
          <LinearGradient colors={t.world} style={StyleSheet.absoluteFill} />
          <Image source={t.mascot} style={styles.mascotBehind} resizeMode="contain" />
        </Animated.View>

        {/* Flash blanc */}
        <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: t.light, opacity: lightOpacity }]} />

        {/* Porte gauche */}
        <WoodPanel side="left" openAnim={doorOpen} />
        {/* Porte droite */}
        <WoodPanel side="right" openAnim={doorOpen} />

        {/* Ligne centrale de fermeture */}
        <View style={styles.centerLine} />
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 100,
    justifyContent: 'center',
    alignItems: 'center',
  },
  cardShape: {
    width: CARD_W,
    height: CARD_H,
    borderRadius: 20,
    borderTopLeftRadius: ARCH,
    borderTopRightRadius: ARCH,
    overflow: 'hidden',
    flexDirection: 'row',
  },
  mascotBehind: {
    position: 'absolute',
    width: CARD_W * 0.75,
    height: CARD_W * 0.75,
    alignSelf: 'center',
    bottom: CARD_H * 0.05,
  },
  panel: {
    width: PANEL_W,
    height: '100%',
    overflow: 'hidden',
  },
  plank: {
    width: '100%',
    overflow: 'hidden',
  },
  grain: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 1,
    backgroundColor: 'rgba(0,0,0,0.12)',
  },
  plankGap: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 2,
    backgroundColor: 'rgba(0,0,0,0.45)',
  },
  decorFrame: {
    position: 'absolute',
    left: 6,
    right: 6,
    borderRadius: 3,
    overflow: 'hidden',
  },
  decorTop: { top: '8%', height: '22%' },
  decorBottom: { bottom: '6%', height: '30%' },
  decorInner: {
    position: 'absolute',
    top: 4,
    left: 4,
    right: 4,
    bottom: 4,
    borderRadius: 2,
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.3)',
    backgroundColor: 'rgba(0,0,0,0.15)',
  },
  nail: {
    position: 'absolute',
    width: 5,
    height: 5,
    borderRadius: 2.5,
    backgroundColor: '#888',
  },
  topleft: { top: 4, left: 4 },
  topright: { top: 4, right: 4 },
  bottomleft: { bottom: 4, left: 4 },
  bottomright: { bottom: 4, right: 4 },
  hinge: {
    position: 'absolute',
    width: 14,
    height: 36,
    borderRadius: 2,
    overflow: 'hidden',
  },
  hingeTop: { top: '18%' },
  hingeBottom: { bottom: '18%' },
  handleBase: {
    position: 'absolute',
    top: '50%',
    marginTop: -20,
    width: 8,
    height: 40,
    borderRadius: 4,
    overflow: 'hidden',
  },
  centerLine: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: PANEL_W - 1,
    width: 2,
    backgroundColor: 'rgba(0,0,0,0.6)',
  },
} as any);
