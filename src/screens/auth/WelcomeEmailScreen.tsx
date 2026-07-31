import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ImageBackground,
  Animated,
  TouchableOpacity,
  Dimensions,
  Alert,
  AppState,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../../navigation';
import { supabase } from '../../lib/supabase';
import { markOnboardingDone } from '../../lib/onboarding';

type Props = NativeStackScreenProps<RootStackParamList, 'WelcomeEmail'>;

const POLL_MS = 3000;

const { width, height } = Dimensions.get('window');

const BURST_COUNT = 150;
const BURST_STARS = Array.from({ length: BURST_COUNT }, (_, i) => ({
  x: ((i * 1.618033) % 1) * (width - 10) + Math.sin(i * 3.14) * 8,
  color: ['#C8A96E', '#D4A853', '#F5E6C8', '#9A7040', '#E8D9B0', '#FFE5A0'][i % 6],
  duration: 1400 + (i * 53) % 900,
  staggerDelay: Math.sqrt(i / BURST_COUNT) * 1600,
}));

const C = {
  bg:         '#0D0A05',
  gold:       '#C8A96E',
  goldBright: '#D4A853',
  goldDark:   '#9A7040',
  parchment:  '#F5E6C8',
  parchmentM: '#EDD9A3',
  green:      '#2D6A4F',
  greenDark:  '#1A3D2B',
} as const;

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
      <Text style={{ color, fontSize: 14 }}>✦</Text>
    </Animated.View>
  );
}

const SEAL = 150;
const CONF_SEAL = 160;

export default function WelcomeEmailScreen({ route, navigation }: Props) {
  const { email } = route.params;
  const [resending, setResending] = useState(false);
  const [resent,    setResent]    = useState(false);
  const [checking,  setChecking]  = useState(false);
  const [confirmed, setConfirmed] = useState(false);
  const confirmedUserId = useRef<string | null>(null);

  // Burst
  const burstOp    = useRef(BURST_STARS.map(() => new Animated.Value(0))).current;
  const burstY     = useRef(BURST_STARS.map(() => new Animated.Value(0))).current;

  // Contenu "en attente"
  const contentOut   = useRef(new Animated.Value(1)).current;
  const sealScale    = useRef(new Animated.Value(4)).current;
  const sealOpacity  = useRef(new Animated.Value(0)).current;
  const sealRotate   = useRef(new Animated.Value(-20)).current;
  const contentOp    = useRef(new Animated.Value(0)).current;
  const contentY     = useRef(new Animated.Value(30)).current;
  const pulseAnim    = useRef(new Animated.Value(1)).current;

  // Sortie vers WorldSelection
  const exitOp = useRef(new Animated.Value(0)).current;

  // Contenu "confirmé"
  const confSealOp   = useRef(new Animated.Value(0)).current;
  const confSealSc   = useRef(new Animated.Value(4)).current;
  const confSealRot  = useRef(new Animated.Value(-20)).current;
  const confContentOp = useRef(new Animated.Value(0)).current;
  const confContentY  = useRef(new Animated.Value(30)).current;

  useEffect(() => {
    Animated.sequence([
      Animated.delay(300),
      Animated.parallel([
        Animated.timing(sealOpacity, { toValue: 1, duration: 150, useNativeDriver: true }),
        Animated.spring(sealScale,   { toValue: 1, friction: 5, tension: 120, useNativeDriver: true }),
        Animated.timing(sealRotate,  { toValue: 0, duration: 350, useNativeDriver: true }),
      ]),
      Animated.delay(200),
      Animated.parallel([
        Animated.timing(contentOp, { toValue: 1, duration: 600, useNativeDriver: true }),
        Animated.timing(contentY,  { toValue: 0, duration: 600, useNativeDriver: true }),
      ]),
    ]).start();

    const pulse = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 1.08, duration: 1200, useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 1,    duration: 1200, useNativeDriver: true }),
      ])
    );
    const t = setTimeout(() => pulse.start(), 1200);
    return () => { clearTimeout(t); pulse.stop(); };
  }, []);

  // Anime le contenu "confirmé" dès que confirmed passe à true
  useEffect(() => {
    if (!confirmed) return;
    Animated.sequence([
      Animated.delay(100),
      Animated.parallel([
        Animated.timing(confSealOp,  { toValue: 1, duration: 300, useNativeDriver: true }),
        Animated.spring(confSealSc,  { toValue: 1, friction: 5, tension: 120, useNativeDriver: true }),
        Animated.timing(confSealRot, { toValue: 0, duration: 300, useNativeDriver: true }),
      ]),
      Animated.delay(80),
      Animated.parallel([
        Animated.timing(confContentOp, { toValue: 1, duration: 400, useNativeDriver: true }),
        Animated.timing(confContentY,  { toValue: 0, duration: 400, useNativeDriver: true }),
      ]),
    ]).start();
  }, [confirmed]);

  const sealSpin     = sealRotate.interpolate({ inputRange: [-20, 0], outputRange: ['-20deg', '0deg'] });
  const confSealSpin = confSealRot.interpolate({ inputRange: [-20, 0], outputRange: ['-20deg', '0deg'] });

  async function finish() {
    // Contenu confirmé s'efface, les étoiles continuent
    Animated.parallel([
      Animated.timing(confContentOp, { toValue: 0, duration: 350, useNativeDriver: true }),
      Animated.timing(confSealOp,    { toValue: 0, duration: 350, useNativeDriver: true }),
    ]).start(() => {
      // Fondu noir → WorldSelection
      Animated.timing(exitOp, { toValue: 1, duration: 600, useNativeDriver: true }).start(async () => {
        const uid = confirmedUserId.current;
        const key = uid ? `onboarding_done_${uid}` : 'onboarding_done';
        await AsyncStorage.setItem(key, 'true');
        markOnboardingDone();
      });
    });
  }

  async function handleRefresh() {
    setChecking(true);
    const { data } = await supabase.auth.getSession();
    setChecking(false);
    if (data.session) {
      confirmedUserId.current = data.session.user.id ?? null;

      // Burst étoiles (effet boule de neige)
      BURST_STARS.forEach((b, i) => {
        setTimeout(() => {
          Animated.parallel([
            Animated.timing(burstOp[i], { toValue: 1, duration: 150, useNativeDriver: true }),
            Animated.timing(burstY[i],  { toValue: -(height * 1.6), duration: b.duration, useNativeDriver: true }),
          ]).start(() => {
            Animated.timing(burstOp[i], { toValue: 0, duration: 200, useNativeDriver: true }).start();
          });
        }, b.staggerDelay);
      });

      // Contenu "en attente" s'efface
      setTimeout(() => {
        Animated.timing(contentOut, { toValue: 0, duration: 400, useNativeDriver: true }).start();
      }, 400);

      // Contenu "confirmé" apparaît sans naviguer → étoiles continuent
      setTimeout(() => {
        setConfirmed(true);
      }, 3000);
    } else {
      Alert.alert('Email non confirmé', 'Clique sur le lien dans ton email puis réessaie.');
    }
  }

  async function handleResend() {
    setResending(true);
    const { error } = await supabase.auth.resend({ type: 'signup', email });
    setResending(false);
    if (error) {
      Alert.alert('Erreur', error.message);
    } else {
      setResent(true);
      setTimeout(() => setResent(false), 4000);
    }
  }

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
    <SafeAreaView style={s.root} edges={[]}>
      <ImageBackground source={require('../../../assets/Taverne.jpg')} style={s.bg} resizeMode="cover">
        <LinearGradient
          colors={['rgba(13,10,5,0.88)', 'rgba(13,10,5,0.78)', 'rgba(13,10,5,0.94)']}
          style={s.overlay}
        >
          <View style={s.particleContainer} pointerEvents="none">
            {particles.map((p, i) => <Particle key={i} {...p} />)}
          </View>

          {/* ── Contenu "en attente" ── */}
          <Animated.View style={{ opacity: contentOut, alignItems: 'center', width: '100%' }}>
            <Animated.View
              style={[s.sealWrap, { opacity: sealOpacity, transform: [{ scale: sealScale }, { rotate: sealSpin }] }]}
            >
              <Animated.View style={[s.sealOuter, { transform: [{ scale: pulseAnim }] }]}>
                <View style={s.sealInner}>
                  <Text style={s.sealIcon}>✉</Text>
                  <Text style={s.sealLabel}>EN ATTENTE</Text>
                </View>
              </Animated.View>
              {Array.from({ length: 12 }).map((_, i) => (
                <View key={i} style={[s.sealRay, { transform: [{ rotate: `${i * 30}deg` }] }]} />
              ))}
            </Animated.View>

            <Animated.View collapsable={false} style={[s.content, { opacity: contentOp, transform: [{ translateY: contentY }] }]}>
              <Text style={s.ornament}>{'✦ ── ✦ ── ✦'}</Text>
              <Text style={s.title}>Confirmez votre adresse</Text>
              <Text style={s.subtitle}>Un email a été envoyé à</Text>
              <Text style={s.emailText}>{email}</Text>
              <Text style={s.body}>
                {'Cliquez sur le lien dans l\'email pour\nactiver votre compte et rejoindre\nla confrérie.'}
              </Text>
              <Text style={s.hint}>Pensez à vérifier vos spams.</Text>

              <TouchableOpacity
                style={[s.btn, resent && s.btnSuccess]}
                onPress={handleResend}
                disabled={resending || resent}
                activeOpacity={0.82}
              >
                <LinearGradient
                  colors={resent ? [C.greenDark, C.green, C.greenDark] : [C.goldDark, '#7A5830', C.goldDark]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={s.btnGradient}
                >
                  <Text style={s.btnText}>
                    {resent ? '✓  Email renvoyé !' : resending ? 'Envoi…' : 'Renvoyer l\'email'}
                  </Text>
                </LinearGradient>
              </TouchableOpacity>

              <TouchableOpacity
                style={s.refreshBtn}
                onPress={handleRefresh}
                disabled={checking}
                activeOpacity={0.75}
              >
                <Text style={s.refreshBtnText}>{checking ? 'Vérification…' : '↻  J\'ai confirmé mon email'}</Text>
              </TouchableOpacity>
            </Animated.View>
          </Animated.View>

          {/* ── Contenu "confirmé" (par-dessus, sans navigation) ── */}
          {confirmed && <View style={[StyleSheet.absoluteFill, s.confirmedOverlay]} pointerEvents="box-none">
            <Animated.View
              style={[s.confSealWrap, { opacity: confSealOp, transform: [{ scale: confSealSc }, { rotate: confSealSpin }] }]}
            >
              <View style={s.confSealOuter}>
                <View style={s.confSealInner}>
                  <Text style={s.confSealCheck}>✓</Text>
                  <Text style={s.confSealLabel}>CONFIRMÉ</Text>
                </View>
              </View>
              {Array.from({ length: 12 }).map((_, i) => (
                <View key={i} style={[s.confSealRay, { transform: [{ rotate: `${i * 30}deg` }] }]} />
              ))}
            </Animated.View>

            <Animated.View collapsable={false} style={[s.content, { opacity: confContentOp, transform: [{ translateY: confContentY }] }]}>
              <Text style={s.ornament}>{'✦ ── ✦ ── ✦'}</Text>
              <Text style={s.title}>Accès accordé !</Text>
              <Text style={s.subtitle}>{'Bienvenue dans la confrérie,\naventurier !'}</Text>
              <Text style={s.body}>{'Votre adresse e-mail est confirmée.\nVotre collection vous attend.'}</Text>

              <TouchableOpacity style={s.startBtn} onPress={finish} activeOpacity={0.82}>
                <LinearGradient
                  colors={[C.greenDark, C.green, C.greenDark]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={s.startBtnGradient}
                >
                  <Text style={s.startBtnLeaf}>✦</Text>
                  <Text style={s.startBtnText}>COMMENCER L'AVENTURE</Text>
                  <Text style={s.startBtnLeaf}>✦</Text>
                </LinearGradient>
              </TouchableOpacity>
            </Animated.View>
          </View>}

          {/* Fondu de sortie vers WorldSelection */}
          <Animated.View
            style={[StyleSheet.absoluteFill, { backgroundColor: C.bg, opacity: exitOp }]}
            pointerEvents="none"
          />

          {/* Burst étoiles */}
          <View style={StyleSheet.absoluteFill} pointerEvents="none">
            {BURST_STARS.map((b, i) => (
              <Animated.Text
                key={i}
                style={{
                  position: 'absolute',
                  bottom: 0,
                  left: b.x,
                  fontSize: 14,
                  color: b.color,
                  opacity: burstOp[i],
                  transform: [{ translateY: burstY[i] }],
                }}
              >✦</Animated.Text>
            ))}
          </View>

        </LinearGradient>
      </ImageBackground>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  root:    { flex: 1, backgroundColor: C.bg },
  bg:      { flex: 1 },
  overlay: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 32 },

  particleContainer: { position: 'absolute', bottom: 0, left: 0, right: 0, height: height },

  // Sceau "en attente"
  sealWrap: { width: SEAL, height: SEAL, alignItems: 'center', justifyContent: 'center', marginBottom: 36, position: 'relative' },
  sealOuter: { width: SEAL, height: SEAL, borderRadius: SEAL / 2, borderWidth: 4, borderColor: C.goldDark, backgroundColor: 'rgba(154,112,64,0.1)', alignItems: 'center', justifyContent: 'center', zIndex: 2 },
  sealInner: { width: SEAL - 22, height: SEAL - 22, borderRadius: (SEAL - 22) / 2, borderWidth: 2, borderColor: 'rgba(154,112,64,0.5)', alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(154,112,64,0.06)' },
  sealIcon:  { fontSize: 44, color: C.goldDark, lineHeight: 52, marginTop: -14 },
  sealLabel: { fontFamily: 'Cinzel', fontSize: 8, color: C.goldDark, letterSpacing: 2.5, marginTop: -2 },
  sealRay:   { position: 'absolute', width: 1.5, height: SEAL / 2 + 8, top: -8, left: SEAL / 2 - 0.75, backgroundColor: C.goldDark, opacity: 0.15, zIndex: 1, transformOrigin: `0.75px ${SEAL / 2 + 8}px` } as any,

  // Contenu commun
  content:  { alignItems: 'center', width: '100%' },
  ornament: { color: C.goldDark, fontSize: 11, letterSpacing: 4, marginBottom: 14, opacity: 0.7 },
  title:    { fontFamily: 'Cinzel', fontSize: 26, fontWeight: '900', color: C.gold, letterSpacing: 1, textAlign: 'center', marginBottom: 10 },
  subtitle: { fontFamily: 'Cinzel', fontSize: 14, color: C.parchment, textAlign: 'center', letterSpacing: 0.5, lineHeight: 22, marginBottom: 4 },
  emailText:{ fontFamily: 'Cinzel', fontSize: 13, color: C.gold, textAlign: 'center', letterSpacing: 0.5, marginBottom: 16, opacity: 0.9 },
  body:     { fontSize: 13, color: C.parchmentM, textAlign: 'center', lineHeight: 21, fontStyle: 'italic', marginBottom: 8, opacity: 0.8 },
  hint:     { fontSize: 11, color: C.goldDark, textAlign: 'center', letterSpacing: 0.5, marginBottom: 28, opacity: 0.6 },

  btn:        { width: '100%', borderRadius: 8, overflow: 'hidden', borderWidth: 1, borderColor: C.goldDark },
  btnSuccess: { borderColor: C.green },
  btnGradient:{ alignItems: 'center', justifyContent: 'center', paddingVertical: 16 },
  btnText:    { fontFamily: 'Cinzel', color: C.parchment, fontSize: 13, fontWeight: '700', letterSpacing: 1.5 },

  refreshBtn:     { marginTop: 16, alignItems: 'center', borderWidth: 1, borderColor: C.gold, borderRadius: 8, paddingVertical: 14, paddingHorizontal: 24, width: '100%' },
  refreshBtnText: { fontFamily: 'Cinzel', color: C.gold, fontSize: 13, fontWeight: '700', letterSpacing: 1 },

  // Overlay "confirmé"
  confirmedOverlay: { alignItems: 'center', justifyContent: 'center', paddingHorizontal: 32 },

  confSealWrap:  { width: CONF_SEAL, height: CONF_SEAL, alignItems: 'center', justifyContent: 'center', marginBottom: 40, position: 'relative' },
  confSealOuter: { width: CONF_SEAL, height: CONF_SEAL, borderRadius: CONF_SEAL / 2, borderWidth: 5, borderColor: C.gold, backgroundColor: 'rgba(200,169,110,0.12)', alignItems: 'center', justifyContent: 'center', zIndex: 2 },
  confSealInner: { width: CONF_SEAL - 24, height: CONF_SEAL - 24, borderRadius: (CONF_SEAL - 24) / 2, borderWidth: 2, borderColor: C.goldDark, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(200,169,110,0.08)' },
  confSealCheck: { fontFamily: 'Cinzel', fontSize: 52, color: C.gold, lineHeight: 60 },
  confSealLabel: { fontFamily: 'Cinzel', fontSize: 9, color: C.goldDark, letterSpacing: 3, marginTop: -4 },
  confSealRay:   { position: 'absolute', width: 2, height: CONF_SEAL / 2 + 10, top: -10, left: CONF_SEAL / 2 - 1, backgroundColor: C.goldDark, opacity: 0.2, zIndex: 1, transformOrigin: `1px ${CONF_SEAL / 2 + 10}px` } as any,

  startBtn:          { width: '100%', borderRadius: 8, overflow: 'hidden', marginTop: 28, elevation: 10 },
  startBtnGradient:  { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 18, paddingHorizontal: 16, gap: 10 },
  startBtnLeaf:      { color: C.gold, fontSize: 13 },
  startBtnText:      { fontFamily: 'Cinzel', color: C.gold, fontSize: 13, fontWeight: '700', letterSpacing: 1.5 },
});
