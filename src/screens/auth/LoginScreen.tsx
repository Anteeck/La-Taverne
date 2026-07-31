import React, { useState, useRef, useEffect } from 'react';
import {
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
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
} from 'react-native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import Svg, { Path, Circle, Line } from 'react-native-svg';
import { supabase } from '../../lib/supabase';
import { RootStackParamList } from '../../navigation';
import { useLang } from '../../contexts/LanguageContext';

type Props = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'Login'>;
  route: { params?: { prefillEmail?: string } };
};

type FieldStatus = 'idle' | 'checking' | 'ok' | 'error';

function formatBirthDate(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (digits.length <= 2) return digits;
  if (digits.length <= 4) return digits.slice(0, 2) + '/' + digits.slice(2);
  return digits.slice(0, 2) + '/' + digits.slice(2, 4) + '/' + digits.slice(4, 8);
}

const MDY_LANGS = new Set(['en']);

function isAtLeast18(dateStr: string, mdy = false): boolean | null {
  const parts = dateStr.split('/');
  if (parts.length !== 3) return null;
  const [p1, p2, year] = parts.map(Number);
  const day   = mdy ? p2 : p1;
  const month = mdy ? p1 : p2;
  if (!day || !month || !year || year < 1900 || year > new Date().getFullYear()) return null;
  if (month < 1 || month > 12 || day < 1 || day > 31) return null;
  const birth = new Date(year, month - 1, day);
  if (isNaN(birth.getTime())) return null;
  let age = new Date().getFullYear() - birth.getFullYear();
  const m = new Date().getMonth() - birth.getMonth();
  if (m < 0 || (m === 0 && new Date().getDate() < birth.getDate())) age--;
  return age >= 18;
}

const VALID_EMAIL_DOMAINS = new Set([
  'gmail.com', 'googlemail.com',
  'hotmail.com', 'hotmail.fr', 'hotmail.be', 'hotmail.es', 'hotmail.it', 'hotmail.de', 'hotmail.co.uk',
  'outlook.com', 'outlook.fr', 'outlook.be', 'outlook.es', 'outlook.it', 'outlook.de',
  'live.com', 'live.fr', 'live.be', 'live.co.uk',
  'yahoo.com', 'yahoo.fr', 'yahoo.be', 'yahoo.co.uk', 'yahoo.es', 'yahoo.it', 'yahoo.de',
  'icloud.com', 'me.com', 'mac.com',
  'orange.fr', 'orange.be', 'orange.es',
  'sfr.fr', 'sfr.be',
  'free.fr', 'free.be',
  'laposte.net',
  'wanadoo.fr',
  'bbox.fr',
  'bouyguestelecom.fr',
  'numericable.fr', 'neuf.fr', 'noos.fr',
  'aliceadsl.fr', 'cegetel.net', 'club-internet.fr',
  'protonmail.com', 'protonmail.ch', 'proton.me',
  'tutanota.com', 'tutamail.com',
  'mail.com', 'gmx.com', 'gmx.fr', 'gmx.net', 'gmx.de',
  'msn.com', 'aol.com',
  'yandex.com', 'yandex.ru', 'yandex.fr',
  'mail.ru', 'inbox.ru', 'list.ru', 'bk.ru',
  'web.de', 'freenet.de', 't-online.de',
  'libero.it', 'virgilio.it', 'tiscali.it',
]);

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
  ok:      { fontSize: 13, fontWeight: 'bold', color: '#2D6A4F', width: 18 },
  err:     { fontSize: 13, fontWeight: 'bold', color: '#8B2020', width: 18 },
  label:   { fontSize: 12, marginLeft: 4 },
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
  const { t, lang } = useLang();
  const mdy = MDY_LANGS.has(lang);
  const dateHint = mdy ? 'MM/DD/YYYY' : 'DD/MM/YYYY';
  const [mode, setMode] = useState<'login' | 'register'>('login');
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

  // Statuts calculés immédiatement
  const passwordStatus: FieldStatus = password.length === 0 ? 'idle' : isValidPassword(password) ? 'ok' : 'error';
  const confirmStatus: FieldStatus  = confirmPassword.length === 0 ? 'idle' : confirmPassword === password ? 'ok' : 'error';
  const birthStatus: FieldStatus    = birthDate.length === 0 ? 'idle' : birthDate.length < 10 ? 'error' : isAtLeast18(birthDate, mdy) === true ? 'ok' : 'error';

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
  }

  function handlePseudoChange(val: string) {
    setPseudo(val);
    if (pseudoTimer.current) clearTimeout(pseudoTimer.current);
    if (!val.trim()) { setPseudoStatus('idle'); return; }
    setPseudoStatus('checking');
    pseudoTimer.current = setTimeout(async () => {
      const { data } = await supabase.rpc('is_pseudo_available', { p_pseudo: val.trim() });
      setPseudoStatus(data ? 'ok' : 'error');
    }, 600);
  }

  function handleEmailChange(val: string) {
    setEmailOrPseudo(val);
    if (mode !== 'register') return;
    if (emailTimer.current) clearTimeout(emailTimer.current);
    if (!val.trim()) { setEmailStatus('idle'); return; }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    const domain = val.trim().split('@')[1]?.toLowerCase();
    if (!emailRegex.test(val.trim()) || !domain || !VALID_EMAIL_DOMAINS.has(domain)) { setEmailStatus('error'); return; }
    setEmailStatus('checking');
    emailTimer.current = setTimeout(async () => {
      const { data } = await supabase.rpc('is_email_available', { p_email: val.trim() });
      setEmailStatus(data ? 'ok' : 'error');
    }, 600);
  }

  // Nettoyage des timers
  useEffect(() => () => {
    if (pseudoTimer.current) clearTimeout(pseudoTimer.current);
    if (emailTimer.current)  clearTimeout(emailTimer.current);
  }, []);

  async function handleLogin() {
    if (!emailOrPseudo || !password) { Alert.alert('Erreur', t('fillAllFields')); return; }
    setLoading(true);
    let loginEmail = emailOrPseudo.trim();
    if (!loginEmail.includes('@')) {
      const { data, error: rpcError } = await supabase.rpc('get_email_by_pseudo', { p_pseudo: loginEmail });
      if (rpcError || !data) {
        setLoading(false);
        Alert.alert(t('loginFailed'), t('loginError'));
        return;
      }
      loginEmail = data as string;
    }
    const { error } = await supabase.auth.signInWithPassword({ email: loginEmail, password });
    setLoading(false);
    if (error) Alert.alert(t('loginFailed'), t('loginError'));
  }

  async function handleRegister() {
    if (!pseudo || !emailOrPseudo || !password || !confirmPassword || !birthDate) { Alert.alert('Erreur', t('fillAllFields')); return; }
    if (!isValidPassword(password)) { Alert.alert('Erreur', t('passwordTooShort')); return; }
    if (password !== confirmPassword) { Alert.alert('Erreur', t('passwordMismatch')); return; }
    const ageCheck = isAtLeast18(birthDate, mdy);
    if (ageCheck === null) { Alert.alert(t('invalidDate'), t('invalidDateMsg')); return; }
    if (!ageCheck) { Alert.alert(t('underAge'), t('underAgeMsg')); return; }
    setLoading(true);
    const [{ data: pseudoOk }, { data: emailOk }] = await Promise.all([
      supabase.rpc('is_pseudo_available', { p_pseudo: pseudo.trim() }),
      supabase.rpc('is_email_available', { p_email: emailOrPseudo.trim() }),
    ]);
    if (!pseudoOk) { setLoading(false); Alert.alert('Erreur', t('pseudoTaken')); return; }
    if (!emailOk)  { setLoading(false); Alert.alert('Erreur', t('emailTaken'));  return; }
    const [p1, p2, y] = birthDate.split('/');
    const isoDate = mdy
      ? `${y}-${p1.padStart(2, '0')}-${p2.padStart(2, '0')}`
      : `${y}-${p2.padStart(2, '0')}-${p1.padStart(2, '0')}`;
    const { error } = await supabase.auth.signUp({ email: emailOrPseudo.trim(), password, options: { data: { pseudo, birth_date: isoDate }, emailRedirectTo: 'lataverne://auth/callback' } });
    if (error) { setLoading(false); Alert.alert('Erreur', error.message); return; }
    setLoading(false);
    navigation.navigate('WelcomeEmail', { email: emailOrPseudo.trim() });
  }

  return (
    <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
    <ImageBackground
      source={require('../../../assets/connexion_interface/background_connexion.png')}
      style={styles.container}
      resizeMode="contain"
    >
      <Image
        source={require('../../../assets/connexion_interface/banner_connexion.png')}
        style={styles.banner}
        resizeMode="contain"
      />
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.inner}>

        <ImageBackground
          source={require('../../../assets/connexion_interface/panel_connexion.png')}
          style={[styles.panel, mode === 'register' && { marginTop: Math.round(H * 0.296) }]}
          resizeMode="stretch"
        >
          <View style={[styles.formInner, mode === 'register' && { paddingTop: 8 }]}>

            {/* Toggle */}
            <View style={[styles.toggle, mode === 'register' && { marginTop: REG_PAD }]}>
              <TouchableOpacity
                style={[styles.toggleBtn, mode === 'login' && styles.toggleBtnActive]}
                onPress={() => switchMode('login')}
              >
                <Text style={[styles.toggleText, mode === 'login' && styles.toggleTextActive]}>Connexion</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.toggleBtn, mode === 'register' && styles.toggleBtnActive]}
                onPress={() => switchMode('register')}
              >
                <Text style={[styles.toggleText, mode === 'register' && styles.toggleTextActive]}>Inscription</Text>
              </TouchableOpacity>
            </View>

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
                    />
                    <StatusIcon status={birthStatus} />
                  </View>
                </>
              )}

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
                      <TouchableOpacity onPress={() => setShowPassword(v => !v)} style={s.eyeBtn}>
                        <EyeIcon visible={showPassword} />
                      </TouchableOpacity>
                    )}
                  </View>
                  {mode === 'register' && <StatusIcon status={passwordStatus} />}
                </View>
                {mode === 'register' && password.length > 0 && !isValidPassword(password) && (
                  <View style={[styles.criteriaBox, { position: 'absolute', top: 50, zIndex: 10 }]}>
                    <CriterionRow met={password.length >= 8}          label={t('critLength')} />
                    <CriterionRow met={/[A-Z]/.test(password)}        label={t('critUpper')} />
                    <CriterionRow met={/[a-z]/.test(password)}        label={t('critLower')} />
                    <CriterionRow met={/[0-9]/.test(password)}        label={t('critDigit')} />
                    <CriterionRow met={/[^a-zA-Z0-9]/.test(password)} label={t('critSpecial')} />
                  </View>
                )}
              </View>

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
                    <TouchableOpacity onPress={() => setShowConfirmPassword(v => !v)} style={s.eyeBtn}>
                      <EyeIcon visible={showConfirmPassword} />
                    </TouchableOpacity>
                  </View>
                  <StatusIcon status={confirmStatus} />
                </View>
              )}

              <TouchableOpacity style={[styles.button, mode === 'register' && { width: FORM_W, marginLeft: -REG_PAD }]} onPress={mode === 'login' ? handleLogin : handleRegister} disabled={loading}>
                {loading
                  ? <ActivityIndicator color="#0D0A05" />
                  : <Text style={styles.buttonText}>{mode === 'login' ? t('login') : t('register')}</Text>
                }
              </TouchableOpacity>

              {mode === 'login' && (
                <>
                  <View style={styles.separator}>
                    <View style={styles.sepLine} />
                    <Text style={styles.sepText}>{t('or')}</Text>
                    <View style={styles.sepLine} />
                  </View>

                  <TouchableOpacity style={styles.googleBtn} onPress={() => Alert.alert('Google', 'Bientôt disponible')}>
                    <Text style={styles.googleBtnText}>G  {t('continueWithGoogle')}</Text>
                  </TouchableOpacity>

                  <TouchableOpacity style={styles.appleBtn} onPress={() => Alert.alert('Apple', 'Bientôt disponible')}>
                    <Text style={styles.appleBtnText}> {t('continueWithApple')}</Text>
                  </TouchableOpacity>
                </>
              )}
            </ScrollView>
          </View>
        </ImageBackground>

        <TouchableOpacity style={styles.langBack} onPress={() => navigation.navigate('Language')}>
          <Image source={require('../../../assets/Languages_button.png')} style={styles.langImg} resizeMode="contain" />
          <Text style={styles.langText}>{t('settingsLang')}</Text>
        </TouchableOpacity>
      </KeyboardAvoidingView>
    </ImageBackground>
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
  icon:            { width: 26, textAlign: 'center', fontSize: 18, fontWeight: 'bold', marginLeft: 6 },
  iconOk:          { color: '#2D6A4F' },
  iconErr:         { color: '#8B2020' },
  iconPlaceholder: { width: 26, marginLeft: 6 },
  eyeBtn:          { paddingHorizontal: 6, justifyContent: 'center' },
});

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0D0A05' },
  inner:     { flex: 1, justifyContent: 'center' },
  langBack:  { flexDirection: 'row', alignItems: 'center', alignSelf: 'center', marginTop: 16, zIndex: 10, gap: 8 },
  langImg:   { width: 44, height: 44 },
  langText:  { color: '#C8A96E', fontSize: 14, fontFamily: 'Cinzel-Bold' },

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
    minHeight: Math.round(H * 0.62),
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
  toggleText:      { color: '#6A5030', fontSize: 13, fontFamily: 'Cinzel-Bold' },
  toggleTextActive:{ color: '#C8860A' },

  inputRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 14, width: FORM_W },

  input: {
    backgroundColor: 'rgba(10,6,0,0.55)',
    borderRadius: 10, padding: 14,
    color: '#F5ECD7', fontSize: 15,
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
    borderRadius: 10, padding: Platform.OS === 'ios' ? 16 : 14,
    color: '#F5ECD7', fontSize: Platform.OS === 'ios' ? 17 : 15,
    borderWidth: 1, borderColor: 'rgba(200,169,110,0.35)',
    flex: 1,
  },
  inputWithEye: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: 'rgba(10,6,0,0.55)',
    borderRadius: 10, borderWidth: 1, borderColor: 'rgba(200,169,110,0.35)',
    paddingLeft: Platform.OS === 'ios' ? 16 : 14, paddingRight: 6,
  },
  inputInner: { flex: 1, color: '#F5ECD7', fontSize: Platform.OS === 'ios' ? 17 : 15, paddingVertical: Platform.OS === 'ios' ? 16 : 14 },

  button: {
    backgroundColor: '#1E0A02', borderRadius: 12, padding: Platform.OS === 'ios' ? 16 : 14,
    alignItems: 'center', marginBottom: 18, marginTop: 4,
    width: BTN_W, borderWidth: 1.5, borderColor: '#C8860A',
  },
  buttonText: { color: '#C8860A', fontFamily: 'Cinzel-Bold', fontSize: Platform.OS === 'ios' ? 17 : 16 },

  link:      { color: '#C8A96E', textAlign: 'center', fontSize: 14 },
  separator: { flexDirection: 'row', alignItems: 'center', width: BTN_W, marginBottom: 14 },
  sepLine:   { flex: 1, height: 1, backgroundColor: 'rgba(200,169,110,0.25)' },
  sepText:   { color: '#7A6A4E', fontSize: 12, marginHorizontal: 10 },

  googleBtn: { width: BTN_W, backgroundColor: '#fff', borderRadius: 12, padding: 13, alignItems: 'center', marginBottom: 12 },
  googleBtnText: { color: '#222', fontWeight: '600', fontSize: 14 },

  appleBtn: { width: BTN_W, backgroundColor: '#000', borderRadius: 12, padding: 13, alignItems: 'center', marginBottom: 18, borderWidth: 1, borderColor: 'rgba(255,255,255,0.15)' },
  appleBtnText: { color: '#fff', fontWeight: '600', fontSize: 14 },
});
