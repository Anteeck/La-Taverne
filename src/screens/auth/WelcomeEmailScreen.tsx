import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  StyleSheet,
  ImageBackground,
  Animated,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import { Text } from '../../components/Text';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../../navigation';
import { supabase, supabaseUrl, supabaseAnonKey } from '../../lib/supabase';
import { markOnboardingDone } from '../../lib/onboarding';
import { useTaverneAlert } from '../../contexts/TaverneAlertContext';
import { useLang } from '../../contexts/LanguageContext';
import { withTimeout } from '../../lib/withTimeout';
import { scale, verticalScale, moderateScale } from '../../lib/responsive';

type Props = NativeStackScreenProps<RootStackParamList, 'WelcomeEmail'>;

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
      <Text style={{ color, fontSize: moderateScale(14, 0.3) }}>✦</Text>
    </Animated.View>
  );
}

const SEAL = scale(150);
const CONF_SEAL = scale(160);

export default function WelcomeEmailScreen({ route }: Props) {
  const showAlert = useTaverneAlert();
  const { t } = useLang();
  const { email } = route.params;
  const [password, setPassword] = useState('');
  const isMounted = useRef(true);
  useEffect(() => { return () => { isMounted.current = false; }; }, []);

  useEffect(() => {
    SecureStore.getItemAsync('tmp_auth_password').then(p => {
      if (p) { setPassword(p); SecureStore.deleteItemAsync('tmp_auth_password').catch(() => {}); }
    }).catch(() => {});
  }, []);
  const [resending, setResending] = useState(false);
  const [resent,    setResent]    = useState(false);
  const [checking,  setChecking]  = useState(false);
  const [confirmed, setConfirmed] = useState(false);
  // Monte les 150 <Animated.Text> du burst uniquement une fois le burst réellement déclenché
  // (juste avant handleRefresh), au lieu de les garder montés en permanence dès l'arrivée sur
  // l'écran (coût de réconciliation/layout inutile pour un nouvel utilisateur qui n'a encore
  // rien touché). Audit performance du 07/09/2026.
  const [burstStarted, setBurstStarted] = useState(false);
  const [finishing, setFinishing] = useState(false);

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
    // Sans ce garde, un double-tap rapide relance deux fois signInWithPassword + l'écriture
    // onboarding_done en parallèle (deux connexions concurrentes pour la même transition).
    if (finishing) return;
    if (!password) {
      showAlert(t('sessionExpiredTitle'), t('sessionExpiredMsg'));
      return;
    }
    setFinishing(true);
    await new Promise<void>(resolve => {
      Animated.parallel([
        Animated.timing(confContentOp, { toValue: 0, duration: 350, useNativeDriver: true }),
        Animated.timing(confSealOp,    { toValue: 0, duration: 350, useNativeDriver: true }),
      ]).start(() => {
        Animated.timing(exitOp, { toValue: 1, duration: 600, useNativeDriver: true }).start(() => resolve());
      });
    });
    try {
      // withTimeout : contrairement à handleRefresh juste en dessous (qui borne déjà son appel
      // réseau), cet appel n'avait aucune limite — sans elle, une coupure réseau ici laissait
      // finishing=true à vie sur un écran sans bouton retour. Audit résilience réseau du
      // 07/09/2026.
      const { data, error } = await withTimeout(supabase.auth.signInWithPassword({ email, password }), 15000);
      if (!isMounted.current) return;
      if (data?.session) {
        const uid = data.session.user.id;
        try { await AsyncStorage.setItem(`onboarding_done_${uid}`, 'true'); } catch { }
        // Persiste aussi côté Supabase (comme EmailConfirmedScreen) : sans ça, ce chemin
        // — le plus emprunté, via le bouton "J'ai confirmé mon email" — ne survivait pas
        // à une réinstallation, et l'écran "Accès accordé" réapparaissait inutilement.
        supabase.from('profiles').update({ onboarding_done: true }).eq('id', uid).then(({ error: updErr }) => {
          if (updErr && __DEV__) console.warn('onboarding_done update error:', updErr);
        });
        markOnboardingDone();
      } else {
        // Le contenu/sceau avaient déjà été animés à 0 (opacité) avant l'appel réseau —
        // sans les remettre à 1 ici, l'écran restait vide (juste exitOp qui redisparaît)
        // sans aucun bouton pour réessayer, forçant à relancer l'app.
        exitOp.setValue(0);
        confContentOp.setValue(1);
        confSealOp.setValue(1);
        showAlert(t('error'), error?.message ?? t('connectionFailedMsg'));
        setFinishing(false);
      }
    } catch {
      if (isMounted.current) {
        exitOp.setValue(0);
        confContentOp.setValue(1);
        confSealOp.setValue(1);
        showAlert(t('error'), t('connectionErrorMsg'));
        setFinishing(false);
      }
    }
  }

  async function handleRefresh() {
    if (!password) {
      showAlert(t('sessionExpiredTitle'), t('sessionExpiredMsg'));
      return;
    }
    setChecking(true);
    try {
      // Vérification sans créer de session persistante (évite la redirection par le navigator)
      const fetchTimeout = new Promise<never>((_, reject) => setTimeout(() => reject(new Error('timeout')), 10000));
      const res = await Promise.race([
        fetch(`${supabaseUrl}/auth/v1/token?grant_type=password`, {
          method: 'POST',
          headers: { apikey: supabaseAnonKey, 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, password }),
        }),
        fetchTimeout,
      ]);

      if (res.ok) {
        if (!isMounted.current) return;
        setChecking(false);

        // isMounted revérifié dans chaque callback : contrairement à finish() (même écran),
        // ce chemin enchaîne des setTimeout jusqu'à 3s après la réponse réseau — largement
        // assez pour que l'utilisateur ait quitté l'écran entretemps (ex. deep link de
        // confirmation traité en parallèle par ailleurs).
        // Burst étoiles
        setBurstStarted(true);
        BURST_STARS.forEach((b, i) => {
          setTimeout(() => {
            if (!isMounted.current) return;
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
          if (!isMounted.current) return;
          Animated.timing(contentOut, { toValue: 0, duration: 400, useNativeDriver: true }).start();
        }, 400);

        // Contenu "confirmé" apparaît sans naviguer
        setTimeout(() => {
          if (!isMounted.current) return;
          setConfirmed(true);
        }, 3000);
      } else {
        const body = await res.json().catch(() => ({}));
        setChecking(false);
        showAlert(t('emailNotConfirmedTitle'), t('emailNotConfirmedMsg'));
      }
    } catch (_) {
      setChecking(false);
      showAlert(t('networkErrorTitle'), t('verifyCheckError'));
    }
  }

  async function handleResend() {
    setResending(true);
    try {
      const { error } = await supabase.auth.resend({ type: 'signup', email });
      if (error) {
        showAlert(t('error'), error.message);
      } else {
        setResent(true);
        setTimeout(() => setResent(false), 4000);
      }
    } catch { showAlert(t('error'), t('resendEmailError')); }
    finally { setResending(false); }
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
              <Text style={s.title}>{t('confirmYourEmailTitle')}</Text>
              <Text style={s.subtitle}>{t('emailSentToSubtitle')}</Text>
              <Text style={s.emailText}>{email}</Text>
              <Text style={s.body}>
                {t('emailConfirmActionBody')}
              </Text>
              <Text style={s.hint}>{t('checkSpamHint')}</Text>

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
                    {resent ? t('resendEmailSuccess') : resending ? t('sendingEllipsis') : t('resendEmailBtn')}
                  </Text>
                </LinearGradient>
              </TouchableOpacity>

              <TouchableOpacity
                style={s.refreshBtn}
                onPress={handleRefresh}
                disabled={checking}
                activeOpacity={0.75}
              >
                <Text style={s.refreshBtnText}>{checking ? t('checkingEllipsis') : t('confirmedEmailRefreshBtn')}</Text>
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
                  <Text style={s.confSealLabel}>{t('confirmedSealLabel')}</Text>
                </View>
              </View>
              {Array.from({ length: 12 }).map((_, i) => (
                <View key={i} style={[s.confSealRay, { transform: [{ rotate: `${i * 30}deg` }] }]} />
              ))}
            </Animated.View>

            <Animated.View collapsable={false} style={[s.content, { opacity: confContentOp, transform: [{ translateY: confContentY }] }]}>
              <Text style={s.ornament}>{'✦ ── ✦ ── ✦'}</Text>
              <Text style={s.title}>{t('congratsTitle')}</Text>
              <Text style={s.subtitle}>{t('emailConfirmedSubtitle')}</Text>
              <Text style={s.body}>{t('welcomeConfrerieBody')}</Text>

              <TouchableOpacity style={s.startBtn} onPress={finish} disabled={finishing} activeOpacity={0.82}>
                <LinearGradient
                  colors={[C.greenDark, C.green, C.greenDark]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={s.startBtnGradient}
                >
                  <Text style={s.startBtnLeaf}>✦</Text>
                  <Text style={s.startBtnText}>{t('startAdventureBtn')}</Text>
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

          {/* Burst étoiles — monté seulement une fois déclenché, voir burstStarted */}
          {burstStarted && <View style={StyleSheet.absoluteFill} pointerEvents="none">
            {BURST_STARS.map((b, i) => (
              <Animated.Text
                key={i}
                style={{
                  position: 'absolute',
                  bottom: 0,
                  left: b.x,
                  fontSize: moderateScale(14, 0.3),
                  color: b.color,
                  opacity: burstOp[i],
                  transform: [{ translateY: burstY[i] }],
                }}
              >✦</Animated.Text>
            ))}
          </View>}
        </LinearGradient>
      </ImageBackground>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  root:    { flex: 1, backgroundColor: C.bg },
  bg:      { flex: 1 },
  overlay: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: scale(32) },

  particleContainer: { position: 'absolute', bottom: 0, left: 0, right: 0, height: height },

  // Sceau "en attente"
  sealWrap: { width: SEAL, height: SEAL, alignItems: 'center', justifyContent: 'center', marginBottom: verticalScale(36), position: 'relative' },
  sealOuter: { width: SEAL, height: SEAL, borderRadius: SEAL / 2, borderWidth: 4, borderColor: C.goldDark, backgroundColor: 'rgba(154,112,64,0.1)', alignItems: 'center', justifyContent: 'center', zIndex: 2 },
  sealInner: { width: SEAL - 22, height: SEAL - 22, borderRadius: (SEAL - 22) / 2, borderWidth: 2, borderColor: 'rgba(154,112,64,0.5)', alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(154,112,64,0.06)' },
  sealIcon:  { fontSize: moderateScale(44, 0.3), color: C.goldDark, lineHeight: verticalScale(52), marginTop: -14 },
  sealLabel: { fontFamily: 'Cinzel', fontSize: moderateScale(8, 0.3), color: C.goldDark, letterSpacing: 2.5, marginTop: -2 },
  sealRay:   { position: 'absolute', width: 1.5, height: SEAL / 2 + 8, top: -8, left: SEAL / 2 - 0.75, backgroundColor: C.goldDark, opacity: 0.15, zIndex: 1, transformOrigin: `0.75px ${SEAL / 2 + 8}px` } as any,

  // Contenu commun
  content:  { alignItems: 'center', width: '100%' },
  ornament: { color: C.goldDark, fontSize: moderateScale(11, 0.3), letterSpacing: 4, marginBottom: verticalScale(14), opacity: 0.7 },
  title:    { fontFamily: 'Cinzel', fontSize: moderateScale(26, 0.3), fontWeight: '900', color: C.gold, letterSpacing: 1, textAlign: 'center', marginBottom: verticalScale(10) },
  subtitle: { fontFamily: 'Cinzel', fontSize: moderateScale(14, 0.3), color: C.parchment, textAlign: 'center', letterSpacing: 0.5, lineHeight: verticalScale(22), marginBottom: verticalScale(4) },
  emailText:{ fontFamily: 'Cinzel', fontSize: moderateScale(13, 0.3), color: C.gold, textAlign: 'center', letterSpacing: 0.5, marginBottom: verticalScale(16), opacity: 0.9 },
  body:     { fontSize: moderateScale(13, 0.3), color: C.parchmentM, textAlign: 'center', lineHeight: verticalScale(21), fontStyle: 'italic', marginBottom: verticalScale(8), opacity: 0.8 },
  hint:     { fontSize: moderateScale(11, 0.3), color: C.goldDark, textAlign: 'center', letterSpacing: 0.5, marginBottom: verticalScale(28), opacity: 0.6 },

  btn:        { width: '100%', borderRadius: moderateScale(8), overflow: 'hidden', borderWidth: 1, borderColor: C.goldDark },
  btnSuccess: { borderColor: C.green },
  btnGradient:{ alignItems: 'center', justifyContent: 'center', paddingVertical: moderateScale(16) },
  btnText:    { fontFamily: 'Cinzel', color: C.parchment, fontSize: moderateScale(13, 0.3), fontWeight: '700', letterSpacing: 1.5 },

  refreshBtn:     { marginTop: verticalScale(16), alignItems: 'center', borderWidth: 1, borderColor: C.gold, borderRadius: moderateScale(8), paddingVertical: moderateScale(14), paddingHorizontal: scale(24), width: '100%' },
  refreshBtnText: { fontFamily: 'Cinzel', color: C.gold, fontSize: moderateScale(13, 0.3), fontWeight: '700', letterSpacing: 1 },

  // Overlay "confirmé"
  confirmedOverlay: { alignItems: 'center', justifyContent: 'center', paddingHorizontal: scale(32) },

  confSealWrap:  { width: CONF_SEAL, height: CONF_SEAL, alignItems: 'center', justifyContent: 'center', marginBottom: verticalScale(40), position: 'relative' },
  confSealOuter: { width: CONF_SEAL, height: CONF_SEAL, borderRadius: CONF_SEAL / 2, borderWidth: 5, borderColor: C.gold, backgroundColor: 'rgba(200,169,110,0.12)', alignItems: 'center', justifyContent: 'center', zIndex: 2 },
  confSealInner: { width: CONF_SEAL - 24, height: CONF_SEAL - 24, borderRadius: (CONF_SEAL - 24) / 2, borderWidth: 2, borderColor: C.goldDark, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(200,169,110,0.08)' },
  confSealCheck: { fontFamily: 'Cinzel', fontSize: moderateScale(52, 0.3), color: C.gold, lineHeight: verticalScale(60) },
  confSealLabel: { fontFamily: 'Cinzel', fontSize: moderateScale(9, 0.3), color: C.goldDark, letterSpacing: 3, marginTop: -4 },
  confSealRay:   { position: 'absolute', width: 2, height: CONF_SEAL / 2 + 10, top: -10, left: CONF_SEAL / 2 - 1, backgroundColor: C.goldDark, opacity: 0.2, zIndex: 1, transformOrigin: `1px ${CONF_SEAL / 2 + 10}px` } as any,

  startBtn:          { width: '100%', borderRadius: moderateScale(8), overflow: 'hidden', marginTop: verticalScale(28), elevation: 10 },
  startBtnGradient:  { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: moderateScale(18), paddingHorizontal: scale(16), gap: moderateScale(10) },
  startBtnLeaf:      { color: C.gold, fontSize: moderateScale(13, 0.3) },
  startBtnText:      { fontFamily: 'Cinzel', color: C.gold, fontSize: moderateScale(13, 0.3), fontWeight: '700', letterSpacing: 1.5 },
});
