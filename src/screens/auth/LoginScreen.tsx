import React, { useState, useRef, useEffect } from 'react';
import {
  TextInput,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  ImageBackground,
  Image,
  View,
  ScrollView,
  Keyboard,
  TouchableWithoutFeedback,
  Dimensions,
  Animated,
} from 'react-native';
import { Text } from '../../components/Text';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import Svg, { Path, Circle, Line } from 'react-native-svg';
import * as SecureStore from 'expo-secure-store';
import * as AppleAuthentication from 'expo-apple-authentication';
import type * as GoogleSigninPkg from '@react-native-google-signin/google-signin';
import { supabase } from '../../lib/supabase';
import { RootStackParamList } from '../../navigation';
import { useLang } from '../../contexts/LanguageContext';
import { useTaverneAlert } from '../../contexts/TaverneAlertContext';
import { scale, verticalScale, moderateScale } from '../../lib/responsive';
import { withTimeout } from '../../lib/withTimeout';
import { PRIVACY_POLICY_URL, CGU_URL, openExternalLink } from '../../lib/legalLinks';

// Le package accède au module natif dès son chargement (pas seulement à l'appel de
// .configure()), ce qui plante immédiatement sur Expo Go. On le charge donc via un
// require() différé et protégé, jamais via un import statique.
let GoogleSignin: typeof GoogleSigninPkg.GoogleSignin | undefined;
let statusCodes: typeof GoogleSigninPkg.statusCodes | undefined;
let isErrorWithCode: typeof GoogleSigninPkg.isErrorWithCode | undefined;
let isSuccessResponse: typeof GoogleSigninPkg.isSuccessResponse | undefined;
try {
  const googleSigninModule = require('@react-native-google-signin/google-signin') as typeof GoogleSigninPkg;
  GoogleSignin = googleSigninModule.GoogleSignin;
  statusCodes = googleSigninModule.statusCodes;
  isErrorWithCode = googleSigninModule.isErrorWithCode;
  isSuccessResponse = googleSigninModule.isSuccessResponse;
  GoogleSignin.configure({
    webClientId: process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID,
    iosClientId: process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID,
  });
} catch { /* module natif indisponible (Expo Go) */ }

type Props = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'Login'>;
  route: { params?: { prefillEmail?: string } };
};

type FieldStatus = 'idle' | 'checking' | 'ok' | 'error';

export function formatBirthDate(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (digits.length <= 2) return digits;
  if (digits.length <= 4) return digits.slice(0, 2) + '/' + digits.slice(2);
  return digits.slice(0, 2) + '/' + digits.slice(2, 4) + '/' + digits.slice(4, 8);
}

export const MDY_LANGS = new Set(['en']);

export function isAtLeast18(dateStr: string, mdy = false): boolean | null {
  const parts = dateStr.split('/');
  if (parts.length !== 3) return null;
  const [p1, p2, year] = parts.map(Number);
  const day   = mdy ? p2 : p1;
  const month = mdy ? p1 : p2;
  if (!day || !month || !year || year < 1900 || year > new Date().getFullYear()) return null;
  if (month < 1 || month > 12 || day < 1 || day > 31) return null;
  const birth = new Date(year, month - 1, day);
  // new Date() « roule » silencieusement un jour hors plage vers le mois suivant (ex.
  // 31/02 -> 2 mars) au lieu de le rejeter : sans cette revérification, une date invalide
  // pouvait être acceptée ici puis provoquer une erreur Postgres brute (cast ::date) ou un
  // crash du trigger handle_new_user au moment de l'écriture, bien plus tard et confus.
  if (isNaN(birth.getTime()) || birth.getDate() !== day || birth.getMonth() !== month - 1 || birth.getFullYear() !== year) return null;
  let age = new Date().getFullYear() - birth.getFullYear();
  const m = new Date().getMonth() - birth.getMonth();
  if (m < 0 || (m === 0 && new Date().getDate() < birth.getDate())) age--;
  return age >= 18;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function isValidPassword(pw: string): boolean {
  return pw.length >= 8 && /[A-Z]/.test(pw) && /[a-z]/.test(pw) && /[0-9]/.test(pw) && /[^a-zA-Z0-9]/.test(pw);
}

function EyeIcon({ visible }: { visible: boolean }) {
  const color = visible ? '#C8A96E' : '#7A6A4E';
  if (visible) {
    return (
      <Svg width={20} height={20} viewBox="0 0 24 24">
        <Path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" stroke={color} strokeWidth={2} fill="none" strokeLinecap="round" strokeLinejoin="round"/>
        <Circle cx={12} cy={12} r={3} stroke={color} strokeWidth={2} fill="none"/>
      </Svg>
    );
  }
  return (
    <Svg width={20} height={20} viewBox="0 0 24 24">
      <Path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" stroke={color} strokeWidth={2} fill="none" strokeLinecap="round" strokeLinejoin="round"/>
      <Line x1={1} y1={1} x2={23} y2={23} stroke={color} strokeWidth={2} strokeLinecap="round"/>
    </Svg>
  );
}

function CriterionRow({ met, label }: { met: boolean; label: string }) {
  return (
    <View style={cs.row}>
      <Text style={met ? cs.ok : cs.err}>{met ? '✓' : '✗'}</Text>
      <Text style={[cs.label, met ? cs.labelOk : cs.labelErr]}>{label}</Text>
    </View>
  );
}

const cs = StyleSheet.create({
  row:     { flexDirection: 'row', alignItems: 'center', marginBottom: 4 },
  ok:      { fontSize: moderateScale(13, 0.3), fontWeight: 'bold', color: '#2D6A4F', width: 18 },
  err:     { fontSize: moderateScale(13, 0.3), fontWeight: 'bold', color: '#8B2020', width: 18 },
  label:   { fontSize: moderateScale(12, 0.3), marginLeft: 4 },
  labelOk: { color: '#A8D5B5' },
  labelErr:{ color: '#C49090' },
});

function StatusIcon({ status }: { status: FieldStatus }) {
  if (status === 'checking') return <ActivityIndicator size="small" color="#C8A96E" style={s.icon} />;
  if (status === 'ok')    return <Text style={[s.icon, s.iconOk]}>✓</Text>;
  if (status === 'error') return <Text style={[s.icon, s.iconErr]}>✗</Text>;
  return <View style={s.iconPlaceholder} />;
}

export default function LoginScreen({ navigation, route }: Props) {
  const showAlert = useTaverneAlert();
  const { t, lang } = useLang();
  const mdy = MDY_LANGS.has(lang);
  const dateHint = mdy ? 'MM/DD/YYYY' : 'DD/MM/YYYY';
  const [mode, setMode] = useState<'login' | 'register' | 'forgot'>('login');
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotSent, setForgotSent] = useState(false);
  const [emailOrPseudo, setEmailOrPseudo] = useState(route?.params?.prefillEmail ?? '');
  const [password, setPassword]           = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [pseudo, setPseudo]               = useState('');
  const [birthDate, setBirthDate]         = useState('');
  const [loading, setLoading]             = useState(false);

  const [showPassword, setShowPassword]           = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [pseudoStatus, setPseudoStatus] = useState<FieldStatus>('idle');
  const [emailStatus,  setEmailStatus]  = useState<FieldStatus>('idle');
  const pseudoTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const emailTimer  = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isMounted   = useRef(true);
  useEffect(() => { return () => { isMounted.current = false; }; }, []);

  // Fond et contenu (bannière + formulaire) apparaissent ensemble, Animated.parallel — pas en
  // séquence. Demandé le 10/09/2026.
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const contentFadeAnim = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 1000, useNativeDriver: true }),
      Animated.timing(contentFadeAnim, { toValue: 1, duration: 500, useNativeDriver: true }),
    ]).start();
  }, [fadeAnim, contentFadeAnim]);

  const [googleLoading, setGoogleLoading] = useState(false);
  const [appleLoading, setAppleLoading] = useState(false);
  const [appleAvailable, setAppleAvailable] = useState(false);

  useEffect(() => {
    if (Platform.OS === 'ios') {
      AppleAuthentication.isAvailableAsync().then(setAppleAvailable);
    }
  }, []);

  async function handleGooglePress() {
    if (!GoogleSignin || !isSuccessResponse || !isErrorWithCode || !statusCodes) {
      showAlert(t('error'), t('googleUnavailableExpoGo'));
      return;
    }
    setGoogleLoading(true);
    try {
      await GoogleSignin.hasPlayServices();
      // Sur Android, Google Sign-In met en cache le dernier compte utilisé (Play Services) et
      // signIn() le reconnecte silencieusement sans jamais réafficher le sélecteur de compte —
      // contrairement à iOS qui le redemande systématiquement. signOut() ici ne vide QUE ce
      // cache natif Google (pas la session Supabase), pour forcer le choix à chaque tentative.
      // Erreur ignorée : rien à nettoyer si aucun compte Google n'était en cache.
      await GoogleSignin.signOut().catch(() => {});
      const response = await GoogleSignin.signIn();
      if (!isSuccessResponse(response)) return; // annulé par l'utilisateur
      const idToken = response.data.idToken;
      if (!idToken) { showAlert(t('error'), t('googleNoTokenMsg')); return; }
      // withTimeout : un réseau qui "connecte" sans jamais répondre ici laissait googleLoading=true
      // à vie, contrairement au même appel déjà borné dans WelcomeEmailScreen.tsx — audit du 10/09/2026.
      const { error } = await withTimeout(supabase.auth.signInWithIdToken({ provider: 'google', token: idToken }), 15000);
      if (error) showAlert(t('error'), error.message);
    } catch (e) {
      if (isErrorWithCode(e) && (e.code === statusCodes.SIGN_IN_CANCELLED || e.code === statusCodes.IN_PROGRESS)) {
        // rien à faire, l'utilisateur a annulé ou une connexion est déjà en cours
      } else {
        showAlert(t('error'), t('googleLoginError'));
      }
    } finally {
      setGoogleLoading(false);
    }
  }

  async function handleApplePress() {
    setAppleLoading(true);
    try {
      const credential = await AppleAuthentication.signInAsync({
        requestedScopes: [
          AppleAuthentication.AppleAuthenticationScope.FULL_NAME,
          AppleAuthentication.AppleAuthenticationScope.EMAIL,
        ],
      });
      if (!credential.identityToken) { showAlert(t('error'), t('appleNoTokenMsg')); return; }
      // withTimeout : même raison que handleGooglePress ci-dessus.
      const { error } = await withTimeout(supabase.auth.signInWithIdToken({ provider: 'apple', token: credential.identityToken }), 15000);
      if (error) showAlert(t('error'), error.message);
    } catch (e: any) {
      if (e?.code !== 'ERR_REQUEST_CANCELED') showAlert(t('error'), t('appleLoginError'));
    } finally {
      setAppleLoading(false);
    }
  }

  // Statuts calculés immédiatement
  const passwordStatus: FieldStatus = password.length === 0 ? 'idle' : isValidPassword(password) ? 'ok' : 'error';
  const confirmStatus: FieldStatus  = confirmPassword.length === 0 ? 'idle' : confirmPassword === password ? 'ok' : 'error';
  const birthStatus: FieldStatus    = birthDate.length === 0 ? 'idle' : birthDate.length < 10 ? 'error' : isAtLeast18(birthDate, mdy) === true ? 'ok' : 'error';

  async function handleForgotPassword() {
    if (loading) return;
    if (!forgotEmail.trim()) { showAlert(t('error'), t('enterEmailMsg')); return; }
    setLoading(true);
    try {
      // withTimeout : cf. commentaire de handleLogin plus bas — sans lui, loading=true à vie
      // sur un réseau qui pend. Audit du 10/09/2026.
      const { error } = await withTimeout(supabase.auth.resetPasswordForEmail(forgotEmail.trim(), {
        redirectTo: 'https://lighthearted-cannoli-69fc10.netlify.app',
      }), 15000);
      if (error) { showAlert(t('error'), error.message); return; }
      setForgotSent(true);
    } catch { showAlert(t('error'), t('resetLinkError')); }
    finally { setLoading(false); }
  }

  function switchMode(next: 'login' | 'register') {
    if (pseudoTimer.current) clearTimeout(pseudoTimer.current);
    if (emailTimer.current)  clearTimeout(emailTimer.current);
    setMode(next);
    setEmailOrPseudo('');
    setConfirmPassword('');
    setPseudo('');
    setBirthDate('');
    setPassword('');
    setPseudoStatus('idle');
    setEmailStatus('idle');
    setShowPassword(false);
    setShowConfirmPassword(false);
    setForgotEmail('');
    setForgotSent(false);
  }

  function handlePseudoChange(val: string) {
    setPseudo(val);
    if (pseudoTimer.current) clearTimeout(pseudoTimer.current);
    if (!val.trim()) { setPseudoStatus('idle'); return; }
    setPseudoStatus('checking');
    pseudoTimer.current = setTimeout(async () => {
      try {
        const { data } = await supabase.rpc('is_pseudo_available', { p_pseudo: val.trim() });
        if (isMounted.current) setPseudoStatus(data ? 'ok' : 'error');
      } catch {
        if (isMounted.current) setPseudoStatus('idle');
      }
    }, 600);
  }

  function handleEmailChange(val: string) {
    setEmailOrPseudo(val);
    if (mode !== 'register') return;
    if (emailTimer.current) clearTimeout(emailTimer.current);
    if (!val.trim()) { setEmailStatus('idle'); return; }
    if (!EMAIL_REGEX.test(val.trim())) { setEmailStatus('error'); return; }
    setEmailStatus('checking');
    emailTimer.current = setTimeout(async () => {
      try {
        const { data } = await supabase.rpc('is_email_available', { p_email: val.trim() });
        if (isMounted.current) setEmailStatus(data ? 'ok' : 'error');
      } catch {
        if (isMounted.current) setEmailStatus('idle');
      }
    }, 600);
  }

  // Nettoyage des timers
  useEffect(() => () => {
    if (pseudoTimer.current) clearTimeout(pseudoTimer.current);
    if (emailTimer.current)  clearTimeout(emailTimer.current);
  }, []);

  async function handleLogin() {
    if (loading) return;
    if (!emailOrPseudo || !password) { showAlert(t('error'), t('fillAllFields')); return; }
    setLoading(true);
    try {
      // withTimeout sur les deux appels réseau : le premier écran de l'app n'avait, contrairement
      // à tout le reste du parcours d'authentification (WelcomeEmailScreen, CompleteProfileScreen,
      // AuthContext), aucune protection — un réseau qui "connecte" sans jamais répondre laissait
      // le bouton de connexion bloqué à vie. Audit résilience réseau du 10/09/2026.
      let loginEmail = emailOrPseudo.trim();
      if (!loginEmail.includes('@')) {
        const { data, error: rpcError } = await withTimeout(supabase.rpc('get_email_by_pseudo', { p_pseudo: loginEmail }), 15000);
        if (rpcError || !data) { showAlert(t('loginFailed'), t('loginError')); return; }
        loginEmail = data as string;
      }
      const { error } = await withTimeout(supabase.auth.signInWithPassword({ email: loginEmail, password }), 15000);
      if (error) {
        if (error.message.toLowerCase().includes('email not confirmed')) {
          try { await SecureStore.setItemAsync('tmp_auth_password', password); } catch { /* optionnel */ }
          navigation.navigate('WelcomeEmail', { email: loginEmail });
        } else {
          showAlert(t('loginFailed'), t('loginError'));
        }
      }
    } catch { showAlert(t('loginFailed'), t('loginError')); }
    finally { setLoading(false); }
  }

  async function handleRegister() {
    if (loading) return;
    // .trim() ici : un pseudo composé uniquement d'espaces passait ce test (chaîne non vide)
    // alors que handlePseudoChange ne le signale jamais comme invalide (il retombe sur 'idle').
    if (!pseudo.trim() || !emailOrPseudo || !password || !confirmPassword || !birthDate) { showAlert(t('error'), t('fillAllFields')); return; }
    if (pseudoStatus === 'error') { showAlert(t('error'), t('pseudoTaken')); return; }
    if (emailStatus === 'error') { showAlert(t('error'), t('invalidEmailMsg')); return; }
    if (!isValidPassword(password)) { showAlert(t('error'), t('passwordTooShort')); return; }
    if (password !== confirmPassword) { showAlert(t('error'), t('passwordMismatch')); return; }
    const ageCheck = isAtLeast18(birthDate, mdy);
    if (ageCheck === null) { showAlert(t('invalidDate'), t('invalidDateMsg')); return; }
    if (!ageCheck) { showAlert(t('underAge'), t('underAgeMsg')); return; }
    setLoading(true);
    try {
      // withTimeout : même raison que handleLogin ci-dessus.
      const [{ data: pseudoOk }, { data: emailOk }] = await withTimeout(Promise.all([
        supabase.rpc('is_pseudo_available', { p_pseudo: pseudo.trim() }),
        supabase.rpc('is_email_available', { p_email: emailOrPseudo.trim() }),
      ]), 15000);
      if (!pseudoOk) { showAlert(t('error'), t('pseudoTaken')); return; }
      if (!emailOk)  { showAlert(t('error'), t('emailTaken'));  return; }
      const [p1, p2, y] = birthDate.split('/');
      const isoDate = mdy
        ? `${y}-${p1.padStart(2, '0')}-${p2.padStart(2, '0')}`
        : `${y}-${p2.padStart(2, '0')}-${p1.padStart(2, '0')}`;
      // .trim() ici aussi : la vérification de dispo juste au-dessus (is_pseudo_available)
      // est faite sur pseudo.trim() — écrire la valeur brute permettrait à "Jean" et "  Jean  "
      // de coexister comme deux pseudos visuellement identiques mais distincts en base.
      const { error } = await withTimeout(supabase.auth.signUp({ email: emailOrPseudo.trim(), password, options: { data: { pseudo: pseudo.trim(), birth_date: isoDate }, emailRedirectTo: 'lataverne://auth/callback' } }), 15000);
      if (error) { showAlert(t('error'), error.message); return; }
      try { await SecureStore.setItemAsync('tmp_auth_password', password); } catch { /* optionnel */ }
      navigation.navigate('WelcomeEmail', { email: emailOrPseudo.trim() });
    } catch { showAlert(t('error'), t('registerError')); }
    finally { setLoading(false); }
  }

  return (
    <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
    <View style={styles.container}>
      {/* Animated.Image plutôt que ImageBackground : le fond apparaissait instantanément,
          seul le contenu (bannière/formulaire) juste en dessous avait le fondu d'ouverture.
          Séquencé (voir fadeAnim/contentFadeAnim plus haut) : le fond apparaît d'abord, puis
          la bannière/le formulaire une fois ce premier fondu terminé. Demandé le 10/09/2026. */}
      <Animated.Image
        source={require('../../../assets/connexion_interface/background_connexion1.png')}
        style={[StyleSheet.absoluteFill, { opacity: fadeAnim }]}
        resizeMode="contain"
      />
      <Animated.View style={{ flex: 1, opacity: contentFadeAnim }}>
      <Image
        source={require('../../../assets/connexion_interface/banner_connexion.png')}
        style={styles.banner}
        resizeMode="contain"
      />
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.inner}>

        <ImageBackground
          source={require('../../../assets/connexion_interface/panel_connexion.png')}
          style={[styles.panel, mode === 'register' && { marginTop: Math.round(H * 0.296) }, mode === 'forgot' && { minHeight: Math.round(H * 0.30), marginTop: Math.round(H * 0.08) }]}
          resizeMode="stretch"
        >
          <View style={[styles.formInner, mode === 'register' && { paddingTop: 8 }]}>

            {/* Toggle */}
            {mode !== 'forgot' && (
              <View style={[styles.toggle, mode === 'register' && { marginTop: REG_PAD }]}>
                <TouchableOpacity
                  style={[styles.toggleBtn, mode === 'login' && styles.toggleBtnActive]}
                  onPress={() => switchMode('login')}
                >
                  <Text style={[styles.toggleText, mode === 'login' && styles.toggleTextActive]}>{t('loginTab')}</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.toggleBtn, mode === 'register' && styles.toggleBtnActive]}
                  onPress={() => switchMode('register')}
                >
                  <Text style={[styles.toggleText, mode === 'register' && styles.toggleTextActive]}>{t('registerTab')}</Text>
                </TouchableOpacity>
              </View>
            )}

            <ScrollView style={{ alignSelf: 'stretch', marginTop: mode === 'register' ? -REG_PAD : 0 }} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled" contentContainerStyle={{ alignItems: 'center', paddingLeft: mode === 'register' ? REG_PAD : 0, paddingTop: mode === 'register' ? Math.round(H * 0.028) : 0 }}>
              {mode === 'register' && (
                <>
                  <View style={styles.inputRow}>
                    <TextInput
                      style={styles.inputFlex}
                      placeholder={t('pseudo')}
                      placeholderTextColor="#7A6A4E"
                      value={pseudo}
                      onChangeText={handlePseudoChange}
                      maxLength={20}
                    />
                    <StatusIcon status={pseudoStatus} />
                  </View>
                  <View style={styles.inputRow}>
                    <TextInput
                      style={styles.inputFlex}
                      placeholder={dateHint}
                      placeholderTextColor="#7A6A4E"
                      value={birthDate}
                      onChangeText={(v) => setBirthDate(formatBirthDate(v))}
                      keyboardType="numeric"
                      maxLength={10}
                      autoCorrect={false}
                      spellCheck={false}
                      textContentType="none"
                    />
                    <StatusIcon status={birthStatus} />
                  </View>
                </>
              )}

              {mode !== 'forgot' && (
                <View style={styles.inputRow}>
                  <TextInput
                    style={styles.inputFlex}
                    placeholder={mode === 'login' ? t('emailOrPseudo') : t('email')}
                    placeholderTextColor="#7A6A4E"
                    value={emailOrPseudo}
                    onChangeText={handleEmailChange}
                    autoCapitalize="none"
                    keyboardType={mode === 'login' ? 'default' : 'email-address'}
                    autoComplete="off"
                    importantForAutofill="no"
                  />
                  {mode === 'register' && <StatusIcon status={emailStatus} />}
                </View>
              )}

              {mode !== 'forgot' && (
                <View style={{ width: FORM_W, position: 'relative', zIndex: 5 }}>
                  <View style={styles.inputRow}>
                    <View style={[styles.inputWithEye, { flex: 1 }]}>
                      <TextInput
                        style={styles.inputInner}
                        placeholder={mode === 'login' ? t('password') : t('passwordHint')}
                        placeholderTextColor="#7A6A4E"
                        value={password}
                        onChangeText={setPassword}
                        secureTextEntry={!showPassword}
                        textContentType={mode === 'register' ? 'newPassword' : 'password'}
                        autoComplete={mode === 'register' ? 'password-new' : 'current-password'}
                      />
                      {mode === 'register' && (
                        <TouchableOpacity onPress={() => setShowPassword(v => !v)} style={s.eyeBtn} accessibilityRole="button" accessibilityLabel={showPassword ? t('hidePasswordLabel') : t('showPasswordLabel')}>
                          <EyeIcon visible={showPassword} />
                        </TouchableOpacity>
                      )}
                    </View>
                    {mode === 'register' && <StatusIcon status={passwordStatus} />}
                  </View>
                  {mode === 'register' && password.length > 0 && !isValidPassword(password) && (
                    <View style={[styles.criteriaBox, { position: 'absolute', top: verticalScale(50), zIndex: 10 }]}>
                      <CriterionRow met={password.length >= 8}          label={t('critLength')} />
                      <CriterionRow met={/[A-Z]/.test(password)}        label={t('critUpper')} />
                      <CriterionRow met={/[a-z]/.test(password)}        label={t('critLower')} />
                      <CriterionRow met={/[0-9]/.test(password)}        label={t('critDigit')} />
                      <CriterionRow met={/[^a-zA-Z0-9]/.test(password)} label={t('critSpecial')} />
                    </View>
                  )}
                </View>
              )}

              {mode === 'register' && (
                <View style={styles.inputRow}>
                  <View style={[styles.inputWithEye, { flex: 1 }]}>
                    <TextInput
                      style={styles.inputInner}
                      placeholder={t('passwordConfirm')}
                      placeholderTextColor="#7A6A4E"
                      value={confirmPassword}
                      onChangeText={setConfirmPassword}
                      secureTextEntry={!showConfirmPassword}
                    />
                    <TouchableOpacity onPress={() => setShowConfirmPassword(v => !v)} style={s.eyeBtn} accessibilityRole="button" accessibilityLabel={showConfirmPassword ? t('hidePasswordLabel') : t('showPasswordLabel')}>
                      <EyeIcon visible={showConfirmPassword} />
                    </TouchableOpacity>
                  </View>
                  <StatusIcon status={confirmStatus} />
                </View>
              )}

              {mode === 'forgot' ? (
                forgotSent ? (
                  <>
                    <Text style={styles.forgotSuccess}>
                      {t('resetLinkSentTo')}{'\n'}{forgotEmail}
                    </Text>
                    <TouchableOpacity onPress={() => { setMode('login'); setForgotSent(false); setForgotEmail(''); }}>
                      <Text style={styles.forgotBack}>{t('backToLoginLink')}</Text>
                    </TouchableOpacity>
                  </>
                ) : (
                  <>
                    <View style={styles.inputRow}>
                      <TextInput
                        style={styles.inputFlex}
                        placeholder={t('forgotEmailPlaceholder')}
                        placeholderTextColor="#7A6A4E"
                        value={forgotEmail}
                        onChangeText={setForgotEmail}
                        autoCapitalize="none"
                        keyboardType="email-address"
                      />
                    </View>
                    <TouchableOpacity style={styles.button} onPress={handleForgotPassword} disabled={loading}>
                      <Text style={styles.buttonText}>{t('sendResetLinkBtn')}</Text>
                      {loading && <ActivityIndicator color="#0D0A05" size="small" style={{ position: 'absolute', right: 12 }} />}
                    </TouchableOpacity>
                    <TouchableOpacity onPress={() => setMode('login')} style={{ marginTop: 12 }}>
                      <Text style={styles.forgotBack}>{t('backToLoginLink')}</Text>
                    </TouchableOpacity>
                  </>
                )
              ) : (
                <TouchableOpacity style={[styles.button, mode === 'register' && { width: FORM_W, marginLeft: -REG_PAD }]} onPress={mode === 'login' ? handleLogin : handleRegister} disabled={loading}>
                  <Text style={styles.buttonText}>{mode === 'login' ? t('login') : t('register')}</Text>
                  {loading && <ActivityIndicator color="#0D0A05" size="small" style={{ position: 'absolute', right: 12 }} />}
                </TouchableOpacity>
              )}

              {mode === 'login' && (
                <TouchableOpacity onPress={() => setMode('forgot')} style={{ marginTop: 8, marginBottom: 4 }}>
                  <Text style={styles.forgotLink}>{t('forgotPassword')}</Text>
                </TouchableOpacity>
              )}

              {mode === 'login' && (
                <>
                  <View style={styles.separator}>
                    <View style={styles.sepLine} />
                    <Text style={styles.sepText}>{t('or')}</Text>
                    <View style={styles.sepLine} />
                  </View>

                  <TouchableOpacity style={styles.googleBtn} onPress={handleGooglePress} disabled={googleLoading}>
                    <Text style={styles.googleBtnText}>G  {googleLoading ? '...' : t('continueWithGoogle')}</Text>
                  </TouchableOpacity>

                  {Platform.OS === 'ios' && appleAvailable && (
                    <TouchableOpacity style={styles.appleBtn} onPress={handleApplePress} disabled={appleLoading}>
                      <Text style={styles.appleBtnText}> {appleLoading ? '...' : t('continueWithApple')}</Text>
                    </TouchableOpacity>
                  )}
                </>
              )}

              {/* Accès à la politique de confidentialité (App Store 5.1.1) : consentement à
                  l'inscription, simple lien à la connexion. En bas de la zone défilante pour ne
                  déplacer aucun élément existant de ce formulaire réglé au pixel près. */}
              {mode !== 'forgot' && (
                <Text style={[styles.legalNote, mode === 'register' && { marginLeft: -REG_PAD }]}>
                  {mode === 'register' ? t('registerConsentPrefix') : ''}
                  <Text
                    style={styles.legalLink}
                    onPress={() => { openExternalLink(CGU_URL).then(ok => { if (!ok) showAlert(t('error'), t('openLinkError')); }); }}
                    accessibilityRole="link"
                  >
                    {t('termsOfUseLink')}
                  </Text>
                  {' · '}
                  <Text
                    style={styles.legalLink}
                    onPress={() => { openExternalLink(PRIVACY_POLICY_URL).then(ok => { if (!ok) showAlert(t('error'), t('openLinkError')); }); }}
                    accessibilityRole="link"
                  >
                    {t('privacyPolicyLink')}
                  </Text>
                </Text>
              )}
            </ScrollView>
          </View>
        </ImageBackground>

        {mode !== 'forgot' && (
          <TouchableOpacity style={[styles.langBack, mode === 'register' && { marginTop: 4 }]} onPress={() => navigation.navigate('Language')}>
            <Image source={require('../../../assets/Languages_button.png')} style={styles.langImg} resizeMode="contain" />
            <Text style={styles.langText}>{t('settingsLang')}</Text>
          </TouchableOpacity>
        )}
      </KeyboardAvoidingView>
      </Animated.View>
    </View>
    </TouchableWithoutFeedback>
  );
}

const { width: W, height: H } = Dimensions.get('window');

// Toutes les valeurs sont calculées proportionnellement à la taille de l'écran
// Référence : iPhone 14 (W=390, H=844)
const FORM_W    = Platform.OS === 'ios' ? Math.round(W * 0.82)  : Math.round(W * 0.749);
const BTN_W     = Platform.OS === 'ios' ? Math.round(W * 0.74)  : Math.round(W * 0.667);
const REG_PAD   = Math.round(W * 0.072);
const PANEL_L   = Platform.OS === 'ios' ? Math.round(W * 0.20)  : Math.round(W * 0.159);
const PANEL_ML  = -Math.round(W * 0.192);

const s = StyleSheet.create({
  icon:            { width: scale(26), textAlign: 'center', fontSize: moderateScale(18, 0.3), fontWeight: 'bold', marginLeft: scale(6) },
  iconOk:          { color: '#2D6A4F' },
  iconErr:         { color: '#8B2020' },
  iconPlaceholder: { width: scale(26), marginLeft: scale(6) },
  eyeBtn:          { paddingHorizontal: moderateScale(6), justifyContent: 'center' },
});

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0D0A05' },
  inner:     { flex: 1, justifyContent: 'center' },
  langBack:  { flexDirection: 'row', alignItems: 'center', alignSelf: 'center', marginTop: 16, zIndex: 10, gap: 8 },
  langImg:   { width: scale(44), height: scale(44) },
  langText:  { color: '#C8A96E', fontSize: moderateScale(14, 0.3), fontFamily: 'Cinzel-Bold' },

  banner: {
    position: 'absolute',
    top:    Math.round(H * 0.095),
    alignSelf: 'center',
    width: '100%',
    height: Math.round(H * 0.190),
  },
  panel: {
    width: '115%',
    alignSelf: 'center',
    minHeight: Math.round(H * (Platform.OS === 'android' ? 0.50 : 0.62)),
    marginTop: Math.round(H * 0.249),
    marginLeft: PANEL_ML,
    justifyContent: 'center',
  },
  formInner: {
    paddingTop:    Math.round(H * 0.053),
    paddingBottom: 24,
    alignItems:    'center',
    paddingLeft:   PANEL_L,
    marginTop:     0,
  },

  toggle:          { flexDirection: 'row', marginBottom: 20, backgroundColor: 'rgba(22,8,2,0.9)', borderRadius: 10, padding: 3, borderWidth: 1, borderColor: 'rgba(200,130,10,0.4)' },
  toggleBtn:       { paddingVertical: 8, paddingHorizontal: 20, borderRadius: 8 },
  toggleBtnActive: { borderWidth: 1, borderColor: '#C8860A', backgroundColor: 'rgba(200,130,10,0.12)' },
  toggleText:      { color: '#6A5030', fontSize: moderateScale(13, 0.3), fontFamily: 'Cinzel-Bold' },
  toggleTextActive:{ color: '#C8860A' },

  inputRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 14, width: FORM_W },

  input: {
    backgroundColor: 'rgba(10,6,0,0.55)',
    borderRadius: 10, padding: 14,
    color: '#F5ECD7', fontSize: moderateScale(15, 0.3),
    borderWidth: 1, borderColor: 'rgba(200,169,110,0.35)',
    flex: 1,
  },
  criteriaBox: {
    backgroundColor: '#0A0600',
    borderRadius: 8, padding: 10, marginBottom: 12,
    borderWidth: 1, borderColor: 'rgba(200,169,110,0.2)',
    width: FORM_W,
  },
  inputFlex: {
    backgroundColor: 'rgba(10,6,0,0.55)',
    borderRadius: 10, padding: Platform.OS === 'ios' ? 16 : 11,
    color: '#F5ECD7', fontSize: moderateScale(17, 0.3),
    borderWidth: 1, borderColor: 'rgba(200,169,110,0.35)',
    flex: 1,
  },
  inputWithEye: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: 'rgba(10,6,0,0.55)',
    borderRadius: 10, borderWidth: 1, borderColor: 'rgba(200,169,110,0.35)',
    paddingLeft: Platform.OS === 'ios' ? 16 : 11, paddingRight: 6,
  },
  inputInner: { flex: 1, color: '#F5ECD7', fontSize: moderateScale(17, 0.3), paddingVertical: Platform.OS === 'ios' ? 16 : 11 },

  button: {
    backgroundColor: '#1E0A02', borderRadius: 12, padding: Platform.OS === 'ios' ? 16 : 11,
    alignItems: 'center', marginBottom: 18, marginTop: 4,
    width: BTN_W, borderWidth: 1.5, borderColor: '#C8860A',
  },
  buttonText: { color: '#C8860A', fontFamily: 'Cinzel-Bold', fontSize: moderateScale(17, 0.3) },

  link:      { color: '#C8A96E', textAlign: 'center', fontSize: moderateScale(14, 0.3) },
  separator: { flexDirection: 'row', alignItems: 'center', width: BTN_W, marginBottom: 14 },
  sepLine:   { flex: 1, height: 1, backgroundColor: 'rgba(200,169,110,0.25)' },
  sepText:   { color: '#7A6A4E', fontSize: moderateScale(12, 0.3), marginHorizontal: 10 },

  googleBtn: { width: BTN_W, backgroundColor: '#fff', borderRadius: 12, padding: Platform.OS === 'android' ? moderateScale(10) : moderateScale(13), alignItems: 'center', marginBottom: 12 },
  googleBtnText: { color: '#222', fontWeight: '600', fontSize: moderateScale(14, 0.3) },

  appleBtn: { width: BTN_W, backgroundColor: '#000', borderRadius: 12, padding: Platform.OS === 'android' ? moderateScale(10) : moderateScale(13), alignItems: 'center', marginBottom: 18, borderWidth: 1, borderColor: 'rgba(255,255,255,0.15)' },
  appleBtnText: { color: '#fff', fontWeight: '600', fontSize: moderateScale(14, 0.3) },

  legalNote:     { width: FORM_W, color: 'rgba(200,169,110,0.6)', fontSize: moderateScale(10, 0.3), fontFamily: 'Cinzel', textAlign: 'center', marginTop: 2, marginBottom: 6 },
  legalLink:     { color: '#C8A96E', fontFamily: 'Cinzel-Bold', textDecorationLine: 'underline' },
  forgotLink:    { color: 'rgba(200,169,110,0.6)', fontSize: moderateScale(13, 0.3), fontFamily: 'Cinzel', textAlign: 'center' },
  forgotBack:    { color: 'rgba(200,169,110,0.6)', fontSize: moderateScale(13, 0.3), fontFamily: 'Cinzel', textAlign: 'center', marginTop: 4 },
  forgotSuccess: { color: '#C8A96E', fontSize: moderateScale(13, 0.3), fontFamily: 'Cinzel', textAlign: 'center', lineHeight: 22, marginBottom: 16 },
});
