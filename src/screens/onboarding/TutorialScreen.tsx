import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  StyleSheet,
  ImageBackground,
  Image,
  Animated,
  TouchableOpacity,
  Dimensions,
  Platform,
  PanResponder,
} from 'react-native';
import { Text } from '../../components/Text';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../../navigation';
import { scale, verticalScale, moderateScale } from '../../lib/responsive';
import { useLang } from '../../contexts/LanguageContext';

type Props = NativeStackScreenProps<RootStackParamList, 'Tutorial'>;

const C = {
  bg:         '#0D0A05',
  gold:       '#C8A96E',
  goldBright: '#D4A853',
  goldDark:   '#9A7040',
  parchmentM: '#EDD9A3',
  green:      '#2D6A4F',
  greenDark:  '#1A3D2B',
} as const;

type Step =
  | { isGroup: true;  textKey: string; color: string; mascotBottomRatio: number; bubbleTopOffset?: number }
  | { isGroup: false; name: string; image: any; textKey: string; color: string; mascotBottomRatio: number; mascotScale?: number; mascotOffsetX?: number; bubbleTopOffset?: number };

// textKey (pas de texte en dur) : ces 4 bulles n'avaient jamais été traduites, contrairement
// au reste de l'onboarding — STEPS est en dehors du composant (donc pas de useLang() ici),
// résolu via t(current.textKey) au rendu. Audit traductions du 10/09/2026.
const STEPS: Step[] = [
  {
    isGroup: true,
    textKey: 'tutoWelcome',
    color: '#C8A96E',
    mascotBottomRatio: Platform.OS === 'android' ? 0.19 : 0.12,
    bubbleTopOffset: verticalScale(40),
  },
  {
    isGroup: false,
    name: 'Hoppy',
    image: require('../../../assets/mascot-beer.png'),
    textKey: 'tutoHoppy',
    color: '#C8A96E',
    mascotBottomRatio: 0.10,
    mascotScale: 1.6,
    bubbleTopOffset: verticalScale(80),
  },
  {
    isGroup: false,
    name: 'Malty',
    image: require('../../../assets/mascot-whisky.png'),
    textKey: 'tutoMalty',
    color: '#D4A853',
    mascotBottomRatio: 0.07,
    mascotScale: 1.6,
    bubbleTopOffset: verticalScale(80),
  },
  {
    isGroup: false,
    name: 'Rummy',
    image: require('../../../assets/mascot-rhum.png'),
    textKey: 'tutoRummy',
    color: '#9A7040',
    mascotBottomRatio: 0.10,
    mascotScale: 1.6,
    mascotOffsetX: Platform.OS === 'ios' ? scale(-10) : 0,
    bubbleTopOffset: verticalScale(80),
  },
];

export default function TutorialScreen({ navigation }: Props) {
  const [step, setStep] = useState(0);
  const { t } = useLang();
  const insets = useSafeAreaInsets();
  const { width: screenW, height: screenH } = Dimensions.get('window');

  const isTablet = screenW >= 600;

  // Toutes les positions en % de screenH — s'adapte à chaque écran
  const bubbleTop   = insets.top + screenH * 0.01;
  const dotsTop     = insets.top + screenH * 0.04;
  const btnBottom   = insets.bottom + screenH * 0.04;

  // Taille des mascottes individuelles
  // Taille des mascottes du groupe (plafonnée pour tablettes)
  const groupBase = Math.min(screenW, isTablet ? 480 : screenW);

  const mascotY  = useRef(new Animated.Value(30)).current;
  const mascotOp = useRef(new Animated.Value(0)).current;
  const bubbleOp = useRef(new Animated.Value(0)).current;
  const bubbleY  = useRef(new Animated.Value(20)).current;
  const btnOp    = useRef(new Animated.Value(0)).current;

  const stepRef = useRef(step);
  const nextRef = useRef<() => void>(() => {});
  const prevRef = useRef<() => void>(() => {});
  // Un double-tap rapide sur le bouton final relance next() pendant que l'animation de sortie
  // du 1er appel tourne encore : stopAnimation() sur des valeurs déjà en vol déclenche leur
  // callback .start() immédiatement (finished:false), donc les DEUX appels finissent par
  // exécuter navigation.navigate('WorldSelection') — empilant l'écran deux fois.
  const navigatingRef = useRef(false);

  const swipe = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (_, gs) => Math.abs(gs.dx) > 20 && Math.abs(gs.dy) < Math.abs(gs.dx),
      onPanResponderRelease: (_, gs) => {
        if (gs.dx < -50)     nextRef.current();
        else if (gs.dx > 50) prevRef.current();
      },
      onShouldBlockNativeResponder: () => false,
    })
  ).current;

  useEffect(() => { stepRef.current = step; }, [step]);
  useEffect(() => { animateIn(); }, [step]);

  function animateIn() {
    mascotY.stopAnimation();
    mascotOp.stopAnimation();
    bubbleOp.stopAnimation();
    bubbleY.stopAnimation();
    btnOp.stopAnimation();
    mascotY.setValue(30);
    mascotOp.setValue(0);
    bubbleOp.setValue(0);
    bubbleY.setValue(20);
    btnOp.setValue(0);

    Animated.sequence([
      Animated.delay(100),
      Animated.parallel([
        Animated.timing(mascotOp, { toValue: 1, duration: 200, useNativeDriver: true }),
        Animated.spring(mascotY,  { toValue: 0, friction: 8, tension: 80, useNativeDriver: true }),
      ]),
      Animated.delay(150),
      Animated.parallel([
        Animated.timing(bubbleOp, { toValue: 1, duration: 350, useNativeDriver: true }),
        Animated.timing(bubbleY,  { toValue: 0, duration: 350, useNativeDriver: true }),
      ]),
      Animated.delay(200),
      Animated.timing(btnOp, { toValue: 1, duration: 300, useNativeDriver: true }),
    ]).start();
  }

  function prev() {
    // Même verrou de ré-entrance que next() (navigatingRef) : stopAnimation() interrompt une
    // animation encore en vol et déclenche immédiatement SON callback .start() avec
    // finished:false. Sans garde, deux swipes arrière rapprochés pouvaient enchaîner deux
    // setStep(s => s - 1) et faire passer step à -1, plantant sur STEPS[-1].isGroup au rendu
    // suivant — même défaut que celui déjà corrigé sur next(), non appliqué ici. Audit du 10/09/2026.
    if (navigatingRef.current) return;
    if (stepRef.current === 0) return;
    navigatingRef.current = true;
    mascotOp.stopAnimation();
    bubbleOp.stopAnimation();
    btnOp.stopAnimation();
    Animated.parallel([
      Animated.timing(mascotOp, { toValue: 0, duration: 250, useNativeDriver: true }),
      Animated.timing(bubbleOp, { toValue: 0, duration: 200, useNativeDriver: true }),
      Animated.timing(btnOp,    { toValue: 0, duration: 200, useNativeDriver: true }),
    ]).start(() => {
      setStep(s => s - 1);
      navigatingRef.current = false;
    });
  }

  function next() {
    if (navigatingRef.current) return;
    navigatingRef.current = true;
    mascotOp.stopAnimation();
    bubbleOp.stopAnimation();
    btnOp.stopAnimation();
    Animated.parallel([
      Animated.timing(mascotOp, { toValue: 0, duration: 250, useNativeDriver: true }),
      Animated.timing(bubbleOp, { toValue: 0, duration: 200, useNativeDriver: true }),
      Animated.timing(btnOp,    { toValue: 0, duration: 200, useNativeDriver: true }),
    ]).start(() => {
      if (stepRef.current < STEPS.length - 1) {
        setStep(s => s + 1);
        navigatingRef.current = false;
      } else {
        navigation.navigate('WorldSelection');
      }
    });
  }

  nextRef.current = next;
  prevRef.current = prev;

  const current        = STEPS[step];
  const isLast         = step === STEPS.length - 1;
  const mascotScale    = !current.isGroup ? (current.mascotScale ?? 1) : 1;
  const mascotH        = screenH * 0.45 * mascotScale;
  const mascotW        = mascotH * 0.78;
  const mascotBottom   = insets.bottom + screenH * current.mascotBottomRatio;
  const bubbleTopExtra = current.bubbleTopOffset ?? 0;

  return (
    <SafeAreaView style={s.root} edges={[]}>
      <ImageBackground source={require('../../../assets/Taverne.jpg')} style={s.bg} resizeMode="cover">
        <View style={StyleSheet.absoluteFill} {...swipe.panHandlers}>
          <LinearGradient
            colors={['rgba(13,10,5,0.92)', 'rgba(13,10,5,0.68)', 'rgba(13,10,5,0.95)']}
            style={s.overlay}
          >
            {/* Indicateur d'étape */}
            <View style={[s.dots, { top: dotsTop }]}>
              {STEPS.map((_, i) => (
                <View key={i} style={[s.dot, i === step && s.dotActive]} />
              ))}
            </View>

            {/* Bulle de dialogue */}
            <Animated.View style={[s.bubble, {
              top: bubbleTop + bubbleTopExtra,
              opacity: bubbleOp,
              transform: [{ translateY: bubbleY }],
            }]}>
              {current.isGroup ? (
                <>
                  <Text style={s.bubbleTitle}>{t('tavernWelcomesTitle')}</Text>
                  <Text style={s.bubbleBody}>{t(current.textKey)}</Text>
                </>
              ) : (
                <>
                  <Text style={[s.bubbleName, { color: current.color }]}>{current.name}</Text>
                  <Text style={s.bubbleBody}>{t(current.textKey)}</Text>
                </>
              )}
              <View style={s.bubbleArrow} />
            </Animated.View>

            {/* Mascotte(s) */}
            <Animated.View style={[s.mascotWrap, {
              bottom: mascotBottom,
              opacity: mascotOp,
              transform: [
                { translateX: !current.isGroup ? (current.mascotOffsetX ?? 0) : 0 },
                { translateY: mascotY },
              ],
            }]}>
              {current.isGroup ? (
                <View style={[s.groupRow, { width: screenW }]}>
                  <Image
                    source={require('../../../assets/mascot-beer.png')}
                    style={[s.groupMascotHoppy, { width: groupBase * 0.50, height: groupBase * 1.5 }]}
                    resizeMode="contain"
                  />
                  <Image
                    source={require('../../../assets/mascot-whisky.png')}
                    style={[s.groupMascotCenter, { width: groupBase * 0.58, height: groupBase * 1.65 }]}
                    resizeMode="contain"
                  />
                  <Image
                    source={require('../../../assets/mascot-rhum.png')}
                    style={[s.groupMascotRummy, { width: groupBase * 0.62, height: groupBase * 1.85 }]}
                    resizeMode="contain"
                  />
                </View>
              ) : (
                <Image
                  source={current.image}
                  style={{ width: mascotW, height: mascotH }}
                  resizeMode="contain"
                />
              )}
            </Animated.View>

            {/* Bouton */}
            <Animated.View collapsable={false} style={[s.btnWrap, { opacity: btnOp, bottom: btnBottom }]}>
              <TouchableOpacity style={s.btn} onPress={next} activeOpacity={0.82}>
                <LinearGradient
                  colors={[C.greenDark, C.green, C.greenDark]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={s.btnGradient}
                >
                  <Text style={s.btnLeaf}>✦</Text>
                  <Text style={s.btnText}>{isLast ? t('tutorialEnterBtn') : t('tutorialNextBtn')}</Text>
                  <Text style={s.btnLeaf}>✦</Text>
                </LinearGradient>
              </TouchableOpacity>
            </Animated.View>

          </LinearGradient>
        </View>
      </ImageBackground>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  root:    { flex: 1, backgroundColor: C.bg },
  bg:      { flex: 1 },
  overlay: { flex: 1 },

  dots:      { position: 'absolute', alignSelf: 'center', flexDirection: 'row', gap: moderateScale(8) },
  dot:       { width: scale(6), height: scale(6), borderRadius: scale(3), backgroundColor: 'rgba(200,169,110,0.3)' },
  dotActive: { backgroundColor: C.gold, width: scale(18) },

  bubble: {
    position: 'absolute',
    left: scale(36),
    right: scale(36),
    backgroundColor: 'rgba(20,14,6,0.88)',
    borderWidth: 1.5,
    borderColor: '#9A7040',
    borderRadius: moderateScale(14),
    padding: moderateScale(14),
    alignItems: 'center',
  },
  bubbleTitle: {
    fontFamily: 'Cinzel',
    fontSize: moderateScale(16, 0.3),
    fontWeight: '900',
    color: '#C8A96E',
    textAlign: 'center',
    marginBottom: verticalScale(8),
    letterSpacing: 0.5,
  },
  bubbleName: {
    fontFamily: 'Cinzel',
    fontSize: moderateScale(18, 0.3),
    fontWeight: '900',
    textAlign: 'center',
    marginBottom: verticalScale(8),
    letterSpacing: 1,
  },
  bubbleBody: {
    fontSize: moderateScale(12, 0.3),
    color: C.parchmentM,
    textAlign: 'center',
    lineHeight: verticalScale(18),
    fontStyle: 'italic',
  },
  bubbleArrow: {
    position: 'absolute',
    bottom: verticalScale(-14),
    alignSelf: 'center',
    width: 0, height: 0,
    borderLeftWidth: scale(14), borderRightWidth: scale(14), borderTopWidth: scale(14),
    borderLeftColor: 'transparent', borderRightColor: 'transparent',
    borderTopColor: '#9A7040',
  },

  mascotWrap: { position: 'absolute', left: 0, right: 0, alignItems: 'center', overflow: 'visible' },

  groupRow:          { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'center' },
  groupMascotHoppy:  { marginHorizontal: scale(-35), marginBottom: verticalScale(72), transform: [{ translateX: scale(48) }] },
  groupMascotCenter: { marginBottom: verticalScale(90), marginHorizontal: scale(-35), transform: [{ translateX: scale(32) }] },
  groupMascotRummy:  { marginHorizontal: scale(-35), marginBottom: verticalScale(12), transform: [{ translateX: scale(-8) }] },

  btnWrap:     { position: 'absolute', left: scale(28), right: scale(28) },
  btn:         { width: '100%', borderRadius: moderateScale(10), overflow: 'hidden', elevation: 10 },
  btnGradient: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: moderateScale(18), paddingHorizontal: scale(16), gap: moderateScale(10) },
  btnLeaf:     { color: C.gold, fontSize: moderateScale(13, 0.3) },
  btnText:     { fontFamily: 'Cinzel', color: C.gold, fontSize: moderateScale(13, 0.3), fontWeight: '700', letterSpacing: 1.5 },
});
