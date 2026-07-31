import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ImageBackground,
  Image,
  Animated,
  TouchableOpacity,
  Dimensions,
  Platform,
  PanResponder,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../../navigation';

type Props = NativeStackScreenProps<RootStackParamList, 'Tutorial'>;

const { width } = Dimensions.get('window');

const C = {
  bg:        '#0D0A05',
  gold:      '#C8A96E',
  goldBright:'#D4A853',
  goldDark:  '#9A7040',
  parchment: '#F5E6C8',
  parchmentM:'#EDD9A3',
  green:     '#2D6A4F',
  greenDark: '#1A3D2B',
} as const;

type Step =
  | { isGroup: true;  text: string; color: string; bubbleOffset: number }
  | { isGroup: false; name: string; image: any; text: string; color: string; bubbleOffset: number; mascotScale: number; mascotBottom: number; mascotOffsetX?: number };

const STEPS: Step[] = [
  {
    isGroup: true,
    text: "Bienvenue à La Taverne ! Nous sommes tes guides et nous t'accompagnerons dans ta découverte des meilleurs breuvages du monde !",
    color: '#C8A96E',
    bubbleOffset: 0,
  },
  {
    isGroup: false,
    name: 'Hoppy',
    image: require('../../../assets/mascot-beer.png'),
    text: "Salut aventurier ! Je m'appelle Hoppy, ton guide dans le monde de la bière. Découvre et note les meilleures bières du monde !",
    color: '#C8A96E',
    bubbleOffset: Platform.OS === 'android' ? 10 : 60,
    mascotScale: Platform.OS === 'android' ? 1.7 : 1.0,
    mascotBottom: 100,
  },
  {
    isGroup: false,
    name: 'Malty',
    image: require('../../../assets/mascot-whisky.png'),
    text: "Et moi c'est Malty, guide du monde du whisky. Des Highlands aux îles d'Islay, je t'accompagne dans les plus grands single malts !",
    color: '#D4A853',
    bubbleOffset: 70,
    mascotScale: Platform.OS === 'android' ? 1.6 : 1.0,
    mascotBottom: 60,
  },
  {
    isGroup: false,
    name: 'Rummy',
    image: require('../../../assets/mascot-rhum.png'),
    text: "Moi c'est Rummy, guide du monde du rhum ! Des Caraïbes aux îles lointaines, les meilleurs rhums n'auront plus de secrets pour toi.",
    color: '#9A7040',
    bubbleOffset: Platform.OS === 'android' ? 80 : 140,
    mascotScale: Platform.OS === 'android' ? 2.0 : 1.5,
    mascotBottom: 100,
    mascotOffsetX: Platform.OS === 'android' ? 0 : -10,
  },
];

export default function TutorialScreen({ navigation }: Props) {
  const [step, setStep] = useState(0);
  const insets = useSafeAreaInsets();

  const mascotY  = useRef(new Animated.Value(30)).current;
  const mascotOp = useRef(new Animated.Value(0)).current;
  const mascotSc = useRef(new Animated.Value(1)).current;
  const bubbleOp = useRef(new Animated.Value(0)).current;
  const bubbleY  = useRef(new Animated.Value(20)).current;
  const btnOp    = useRef(new Animated.Value(0)).current;

  const stepRef = useRef(step);
  const nextRef = useRef<() => void>(() => {});
  const prevRef = useRef<() => void>(() => {});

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
  useEffect(() => { animateIn(step); }, [step]);

  function animateIn(s: number) {
    const stepData = STEPS[s];
    const offset = stepData.bubbleOffset;
    const sc = stepData.isGroup ? 1 : stepData.mascotScale;
    mascotY.setValue(30);
    mascotOp.setValue(0);
    mascotSc.setValue(sc);
    bubbleOp.setValue(0);
    bubbleY.setValue(offset + 20);
    btnOp.setValue(0);

    Animated.sequence([
      Animated.delay(100),
      Animated.parallel([
        Animated.timing(mascotOp, { toValue: 1, duration: 200, useNativeDriver: true }),
        Animated.spring(mascotY,  { toValue: 0, friction: 8, tension: 80, useNativeDriver: true }),
      ]),
      Animated.delay(150),
      Animated.parallel([
        Animated.timing(bubbleOp, { toValue: 1,      duration: 350, useNativeDriver: true }),
        Animated.timing(bubbleY,  { toValue: offset, duration: 350, useNativeDriver: true }),
      ]),
      Animated.delay(200),
      Animated.timing(btnOp, { toValue: 1, duration: 300, useNativeDriver: true }),
    ]).start();
  }

  function prev() {
    if (stepRef.current === 0) return;
    Animated.parallel([
      Animated.timing(mascotOp, { toValue: 0, duration: 250, useNativeDriver: true }),
      Animated.timing(bubbleOp, { toValue: 0, duration: 200, useNativeDriver: true }),
      Animated.timing(btnOp,    { toValue: 0, duration: 200, useNativeDriver: true }),
    ]).start(() => setStep(s => s - 1));
  }

  function next() {
    Animated.parallel([
      Animated.timing(mascotOp, { toValue: 0, duration: 250, useNativeDriver: true }),
      Animated.timing(bubbleOp, { toValue: 0, duration: 200, useNativeDriver: true }),
      Animated.timing(btnOp,    { toValue: 0, duration: 200, useNativeDriver: true }),
    ]).start(() => {
      if (stepRef.current < STEPS.length - 1) {
        setStep(s => s + 1);
      } else {
        navigation.navigate('WorldSelection');
      }
    });
  }

  nextRef.current = next;
  prevRef.current = prev;

  const current = STEPS[step];
  const isLast  = step === STEPS.length - 1;

  return (
    <SafeAreaView style={s.root} edges={[]}>
      <ImageBackground source={require('../../../assets/Taverne.jpg')} style={s.bg} resizeMode="cover">
        <View style={StyleSheet.absoluteFill} {...swipe.panHandlers}>
        <LinearGradient
          colors={['rgba(13,10,5,0.92)', 'rgba(13,10,5,0.68)', 'rgba(13,10,5,0.95)']}
          style={s.overlay}
        >
          {/* Indicateur d'étape */}
          <View style={[s.dots, { top: Platform.OS === 'android' ? 52 + insets.top : 52 }]}>
            {STEPS.map((_, i) => (
              <View key={i} style={[s.dot, i === step && s.dotActive]} />
            ))}
          </View>

          {/* Texte de bienvenue au-dessus des mascottes (groupe uniquement) */}
          {current.isGroup && (
            <Animated.View style={[s.groupTextBox, { opacity: bubbleOp, top: Platform.OS === 'android' ? 75 + insets.top : 80, transform: [{ translateY: bubbleY }] }]}>
              <Text style={s.groupTextTitle}>La Taverne vous accueille !</Text>
              <Text style={s.groupTextBody}>{current.text}</Text>
              <View style={s.groupTextArrow} />
            </Animated.View>
          )}

          {/* Bulle de dialogue (étapes individuelles) */}
          {!current.isGroup && (
            <Animated.View style={[s.groupTextBox, { opacity: bubbleOp, top: Platform.OS === 'android' ? 75 + insets.top : 80, transform: [{ translateY: bubbleY }] }]}>
              <Text style={[s.bubbleName, { color: current.color }]}>{current.name}</Text>
              <Text style={s.bubbleText}>{current.text}</Text>
              <View style={s.groupTextArrow} />
            </Animated.View>
          )}

          {/* Mascottes (position absolue pour ne pas être contraintes par le flex) */}
          <Animated.View style={[s.mascotWrap, current.isGroup ? [s.mascotWrapGroup, { bottom: Platform.OS === 'android' ? 125 + insets.bottom : 140 }] : { bottom: Platform.OS === 'android' ? current.mascotBottom + 80 + insets.bottom : current.mascotBottom }, { opacity: mascotOp, transform: [{ translateX: !current.isGroup ? (current.mascotOffsetX ?? 0) : 0 }, { translateY: mascotY }, { scale: mascotSc }] }]}>
            {current.isGroup ? (
              <View style={s.groupRow}>
                <Image source={require('../../../assets/mascot-beer.png')}   style={s.groupMascotHoppy} resizeMode="contain" />
                <Image source={require('../../../assets/mascot-whisky.png')} style={[s.groupMascot, s.groupMascotCenter]} resizeMode="contain" />
                <Image source={require('../../../assets/mascot-rhum.png')}   style={s.groupMascotRummy} resizeMode="contain" />
              </View>
            ) : (
              <Image
                source={current.image}
                style={{ width: width * (Platform.OS === 'android' ? 0.8 : 1.2), height: width * (Platform.OS === 'android' ? 0.95 : 1.45) }}
                resizeMode="contain"
              />
            )}
          </Animated.View>

          {/* Bouton */}
          <Animated.View collapsable={false} style={[s.btnWrap, { opacity: btnOp, bottom: Platform.OS === 'android' ? 44 + insets.bottom : 44 }]}>
            <TouchableOpacity style={s.btn} onPress={next} activeOpacity={0.82}>
              <LinearGradient
                colors={[C.greenDark, C.green, C.greenDark]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={s.btnGradient}
              >
                <Text style={s.btnLeaf}>✦</Text>
                <Text style={s.btnText}>{isLast ? 'ENTRER DANS LA TAVERNE' : 'SUIVANT'}</Text>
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
  overlay: { flex: 1, alignItems: 'center', justifyContent: 'flex-end', paddingBottom: 44, paddingHorizontal: 28 },

  dots:      { position: 'absolute', top: 52, flexDirection: 'row', gap: 8 },
  dot:       { width: 6, height: 6, borderRadius: 3, backgroundColor: 'rgba(200,169,110,0.3)' },
  dotActive: { backgroundColor: C.gold, width: 18 },

  bubble: {
    width: '100%',
    backgroundColor: 'rgba(20,14,6,0.92)',
    borderWidth: 1.5,
    borderColor: C.goldDark,
    borderRadius: 16,
    padding: 20,
    marginBottom: 8,
    position: 'relative',
  },
  bubbleWelcomeTitle: {
    fontFamily: 'Cinzel',
    fontSize: 18,
    fontWeight: '900',
    color: C.gold,
    textAlign: 'center',
    marginBottom: 8,
    letterSpacing: 0.5,
  },
  bubbleName: {
    fontFamily: 'Cinzel',
    fontSize: 20,
    fontWeight: '900',
    textAlign: 'center',
    marginBottom: 8,
    letterSpacing: 1,
  },
  bubbleText: {
    fontSize: 14,
    color: C.parchmentM,
    textAlign: 'center',
    lineHeight: 22,
    fontStyle: 'italic',
  },
  bubbleTail: {
    position: 'absolute',
    bottom: -10,
    alignSelf: 'center',
    width: 0,
    height: 0,
    borderLeftWidth: 10,
    borderRightWidth: 10,
    borderTopWidth: 10,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    borderTopColor: C.goldDark,
  },

  groupTextBox: {
    position: 'absolute',
    left: Platform.OS === 'android' ? 36 : 24,
    right: Platform.OS === 'android' ? 36 : 24,
    backgroundColor: 'rgba(20,14,6,0.88)',
    borderWidth: 1.5,
    borderColor: '#9A7040',
    borderRadius: Platform.OS === 'android' ? 10 : 14,
    padding: Platform.OS === 'android' ? 7 : 18,
    alignItems: 'center',
  },
  groupTextTitle: {
    fontFamily: 'Cinzel',
    fontSize: Platform.OS === 'android' ? 16 : 18,
    fontWeight: '900',
    color: '#C8A96E',
    textAlign: 'center',
    marginBottom: Platform.OS === 'android' ? 7 : 8,
    letterSpacing: 0.5,
  },
  groupTextBody: {
    fontSize: Platform.OS === 'android' ? 10 : 13,
    color: '#EDD9A3',
    textAlign: 'center',
    lineHeight: Platform.OS === 'android' ? 15 : 20,
    fontStyle: 'italic',
  },
  groupTextArrow: {
    position: 'absolute',
    bottom: -14,
    alignSelf: 'center',
    width: 0,
    height: 0,
    borderLeftWidth: 14,
    borderRightWidth: 14,
    borderTopWidth: 14,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    borderTopColor: '#9A7040',
  },

  mascotWrap:      { position: 'absolute', bottom: 230, left: 0, right: 0, alignItems: 'center', overflow: 'visible' },
  mascotWrapGroup: {},

  groupRow:          { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'center', gap: 0, width: width, marginHorizontal: -28 },
  groupMascot:       { width: width * 0.50, height: width * 1.5,  marginHorizontal: -35 },
  groupMascotHoppy:  { width: width * 0.50, height: width * 1.5,  marginHorizontal: -35, marginBottom: 72, transform: [{ translateX: 48 }] },
  groupMascotCenter: { width: width * 0.58, height: width * 1.65, marginBottom: 90, marginHorizontal: -35, transform: [{ translateX: 32 }] },
  groupMascotRummy:  { width: width * 0.62, height: width * 1.85, marginHorizontal: -35, marginBottom: 12, transform: [{ translateX: -8 }] },

  btnWrap:     { position: 'absolute', bottom: 0, left: 28, right: 28 },
  btn:         { width: '100%', borderRadius: 10, overflow: 'hidden', elevation: 10 },
  btnGradient: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 18, paddingHorizontal: 16, gap: 10 },
  btnLeaf:     { color: C.gold, fontSize: 13 },
  btnText:     { fontFamily: 'Cinzel', color: C.gold, fontSize: 13, fontWeight: '700', letterSpacing: 1.5 },
});
