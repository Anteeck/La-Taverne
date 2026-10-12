import React, { useEffect, useRef } from 'react';
import {
  View,
  StyleSheet,
  ImageBackground,
  Animated,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import { Text } from '../../components/Text';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../../navigation';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';
import { useCountry } from '../../contexts/CountryContext';
import { useLang } from '../../contexts/LanguageContext';
import { markOnboardingDone } from '../../lib/onboarding';
import { scale, verticalScale, moderateScale } from '../../lib/responsive';

type Props = NativeStackScreenProps<RootStackParamList, 'EmailConfirmed'>;

const { width, height } = Dimensions.get('window');

const C = {
  bg:            '#0D0A05',
  gold:          '#C8A96E',
  goldBright:    '#D4A853',
  goldDark:      '#9A7040',
  parchment:     '#F5E6C8',
  parchmentMid:  '#EDD9A3',
  parchmentDark: '#CEB87A',
  text:          '#2C1A08',
  textLight:     '#5C3A1E',
  green:         '#2D6A4F',
  greenDark:     '#1A3D2B',
} as const;

// ─── Floating particle ────────────────────────────────────────────────────────
function Particle({ delay, x, color }: { delay: number; x: number; color: string }) {
  const y   = useRef(new Animated.Value(0)).current;
  const op  = useRef(new Animated.Value(0)).current;
  const rot = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const anim = Animated.loop(
      Animated.sequence([
        Animated.delay(delay),
        Animated.parallel([
          Animated.timing(op,  { toValue: 1,    duration: 400,  useNativeDriver: true }),
          Animated.timing(y,   { toValue: -(height + 50), duration: 2400, useNativeDriver: true }),
          Animated.timing(rot, { toValue: 1,    duration: 2400, useNativeDriver: true }),
        ]),
        Animated.timing(op, { toValue: 0, duration: 300, useNativeDriver: true }),
        Animated.parallel([
          Animated.timing(y,   { toValue: 0, duration: 0, useNativeDriver: true }),
          Animated.timing(rot, { toValue: 0, duration: 0, useNativeDriver: true }),
        ]),
      ])
    );
    anim.start();
    return () => anim.stop();
  }, []);

  const spin = rot.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] });

  return (
    <Animated.View style={{ position: 'absolute', bottom: 0, left: x, opacity: op, transform: [{ translateY: y }, { rotate: spin }] }}>
      <Text style={{ color, fontSize: moderateScale(16, 0.3) }}>✦</Text>
    </Animated.View>
  );
}

export default function EmailConfirmedScreen(_props: Props) {
  const { user, profile, patchProfile } = useAuth();
  const { resetCountry } = useCountry();
  const { t } = useLang();

  async function finish() {
    // L'écriture locale (AsyncStorage, pas de réseau) est awaitée AVANT la transition :
    // sans ça, tuer l'app juste après le tap (réseau lent pour la confirmation d'email)
    // laissait onboarding_done non écrit nulle part et réaffichait cet écran au lancement
    // suivant, sans qu'aucun retry n'existe ailleurs dans le code pour rattraper le coup.
    const uid = user?.id;
    const key = uid ? `onboarding_done_${uid}` : 'onboarding_done';
    try { await AsyncStorage.setItem(key, 'true'); } catch { /* best-effort */ }
    markOnboardingDone();
    (async () => {
      try {
        if (!profile?.country) await resetCountry();
        if (uid) {
          const { error } = await supabase.from('profiles').update({ onboarding_done: true }).eq('id', uid);
          if (error && __DEV__) console.warn('onboarding_done update error:', error);
          patchProfile({ onboarding_done: true });
        }
      } catch { /* flag local déjà écrit ; la sync serveur n'est qu'un rattrapage best-effort */ }
    })();
  }

  // Seal stamp
  const sealScale   = useRef(new Animated.Value(4)).current;
  const sealOpacity = useRef(new Animated.Value(0)).current;
  const sealRotate  = useRef(new Animated.Value(-20)).current;

  // Content
  const contentOp = useRef(new Animated.Value(0)).current;
  const contentY  = useRef(new Animated.Value(30)).current;


  useEffect(() => {
    Animated.sequence([
      Animated.delay(200),
      Animated.parallel([
        Animated.timing(sealOpacity, { toValue: 1, duration: 150, useNativeDriver: true }),
        Animated.spring(sealScale,   { toValue: 1, friction: 5, tension: 120, useNativeDriver: true }),
        Animated.timing(sealRotate,  { toValue: 0, duration: 300, useNativeDriver: true }),
      ]),
      Animated.delay(100),
      Animated.parallel([
        Animated.timing(contentOp, { toValue: 1, duration: 400, useNativeDriver: true }),
        Animated.timing(contentY,  { toValue: 0, duration: 400, useNativeDriver: true }),
      ]),
    ]).start();
  }, []);

  const sealSpin = sealRotate.interpolate({ inputRange: [-20, 0], outputRange: ['-20deg', '0deg'] });

  const particles = [
    { delay: 0,    x: width * 0.05, color: C.gold },
    { delay: 300,  x: width * 0.13, color: C.goldBright },
    { delay: 600,  x: width * 0.21, color: C.goldDark },
    { delay: 900,  x: width * 0.29, color: C.gold },
    { delay: 200,  x: width * 0.37, color: C.goldBright },
    { delay: 500,  x: width * 0.45, color: C.gold },
    { delay: 800,  x: width * 0.53, color: C.goldDark },
    { delay: 100,  x: width * 0.61, color: C.goldBright },
    { delay: 400,  x: width * 0.69, color: C.gold },
    { delay: 700,  x: width * 0.77, color: C.goldBright },
    { delay: 1000, x: width * 0.85, color: C.goldDark },
    { delay: 1200, x: width * 0.92, color: C.gold },
    { delay: 150,  x: width * 0.10, color: C.goldBright },
    { delay: 450,  x: width * 0.25, color: C.gold },
    { delay: 750,  x: width * 0.40, color: C.goldDark },
    { delay: 1050, x: width * 0.55, color: C.goldBright },
    { delay: 350,  x: width * 0.65, color: C.gold },
    { delay: 650,  x: width * 0.74, color: C.goldDark },
    { delay: 950,  x: width * 0.82, color: C.goldBright },
    { delay: 1150, x: width * 0.95, color: C.gold },
  ];

  return (
    <SafeAreaView style={s.root} edges={['bottom']}>
      <ImageBackground
        source={require('../../../assets/Taverne.jpg')}
        style={s.bg}
        resizeMode="cover"
      >
        <LinearGradient
          colors={['rgba(13,10,5,0.85)', 'rgba(13,10,5,0.75)', 'rgba(13,10,5,0.92)']}
          style={s.overlay}
        >
          {/* Particules flottantes régulières */}
          <View style={s.particleContainer} pointerEvents="none">
            {particles.map((p, i) => (
              <Particle key={i} {...p} />
            ))}
          </View>

          {/* Seal */}
          <Animated.View
            style={[s.sealWrap, { opacity: sealOpacity, transform: [{ scale: sealScale }, { rotate: sealSpin }] }]}
          >
            <View style={s.sealOuter}>
              <View style={s.sealInner}>
                <Text style={s.sealCheck}>✓</Text>
                <Text style={s.sealLabel}>{t('confirmedSealLabel')}</Text>
              </View>
            </View>
            {Array.from({ length: 12 }).map((_, i) => (
              <View key={i} style={[s.sealRay, { transform: [{ rotate: `${i * 30}deg` }] }]} />
            ))}
          </Animated.View>

          {/* Content */}
          <Animated.View collapsable={false} style={[s.content, { opacity: contentOp, transform: [{ translateY: contentY }] }]}>
            <Text style={s.ornament}>{'✦ ── ✦ ── ✦'}</Text>
            <Text style={s.title}>{t('accessGrantedTitle')}</Text>
            <Text style={s.subtitle}>{t('welcomeConfrerieAdventurerSubtitle')}</Text>
            <Text style={s.body}>{t('accountReadyBody')}</Text>

            <TouchableOpacity style={s.btn} onPress={finish} activeOpacity={0.82}>
              <LinearGradient
                colors={[C.greenDark, C.green, C.greenDark]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={s.btnGradient}
              >
                <Text style={s.btnLeaf}>{'✦'}</Text>
                <Text style={s.btnText}>{t('startAdventureBtn')}</Text>
                <Text style={s.btnLeaf}>{'✦'}</Text>
              </LinearGradient>
            </TouchableOpacity>

          </Animated.View>
        </LinearGradient>
      </ImageBackground>
    </SafeAreaView>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────
const SEAL_SIZE = scale(160);

const s = StyleSheet.create({
  root:    { flex: 1, backgroundColor: C.bg },
  bg:      { flex: 1 },
  overlay: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: scale(32) },

  particleContainer: { position: 'absolute', bottom: 0, left: 0, right: 0, height: height },

  sealWrap: { width: SEAL_SIZE, height: SEAL_SIZE, alignItems: 'center', justifyContent: 'center', marginBottom: verticalScale(40), position: 'relative' },
  sealOuter: {
    width: SEAL_SIZE, height: SEAL_SIZE, borderRadius: SEAL_SIZE / 2,
    borderWidth: 5, borderColor: C.gold,
    backgroundColor: 'rgba(200,169,110,0.12)',
    alignItems: 'center', justifyContent: 'center', zIndex: 2,
  },
  sealInner: {
    width: SEAL_SIZE - 24, height: SEAL_SIZE - 24, borderRadius: (SEAL_SIZE - 24) / 2,
    borderWidth: 2, borderColor: C.goldDark,
    alignItems: 'center', justifyContent: 'center',
    backgroundColor: 'rgba(200,169,110,0.08)',
  },
  sealCheck: { fontFamily: 'Cinzel', fontSize: moderateScale(52, 0.3), color: C.gold, lineHeight: verticalScale(60) },
  sealLabel: { fontFamily: 'Cinzel', fontSize: moderateScale(9, 0.3), color: C.goldDark, letterSpacing: 3, marginTop: -4 },
  sealRay: {
    position: 'absolute', width: 2, height: SEAL_SIZE / 2 + 10,
    top: -10, left: SEAL_SIZE / 2 - 1,
    backgroundColor: C.goldDark, opacity: 0.2, zIndex: 1,
    transformOrigin: `1px ${SEAL_SIZE / 2 + 10}px`,
  } as any,

  content:  { alignItems: 'center', width: '100%' },
  ornament: { color: C.gold, fontSize: moderateScale(12, 0.3), letterSpacing: 4, marginBottom: verticalScale(14), opacity: 0.8 },
  title: {
    fontFamily: 'Cinzel', fontSize: moderateScale(34, 0.3), fontWeight: '900',
    color: C.gold, letterSpacing: 2, textAlign: 'center', marginBottom: verticalScale(10),
  },
  subtitle: {
    fontFamily: 'Cinzel', fontSize: moderateScale(16, 0.3), color: C.parchment,
    textAlign: 'center', letterSpacing: 1, lineHeight: verticalScale(24), marginBottom: verticalScale(12),
  },
  body: {
    fontSize: moderateScale(14, 0.3), color: C.parchmentMid, textAlign: 'center',
    lineHeight: verticalScale(22), fontStyle: 'italic', marginBottom: verticalScale(36), opacity: 0.85,
  },
  btn: {
    width: '100%', borderRadius: moderateScale(8), overflow: 'hidden', marginBottom: verticalScale(20),
    shadowColor: '#000', shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.5, shadowRadius: 12, elevation: 10,
  },
  btnGradient: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: moderateScale(18), paddingHorizontal: moderateScale(16), gap: moderateScale(10) },
  btnLeaf: { color: C.gold, fontSize: moderateScale(13, 0.3) },
  btnText: { fontFamily: 'Cinzel', color: C.gold, fontSize: moderateScale(13, 0.3), fontWeight: '700', letterSpacing: 1.5 },

});
