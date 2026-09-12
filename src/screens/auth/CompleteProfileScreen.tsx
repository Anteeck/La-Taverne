import React, { useEffect, useRef, useState } from 'react';
import {
  Text, TextInput, TouchableOpacity, StyleSheet, View,
  ImageBackground, Image, KeyboardAvoidingView, Platform, ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../navigation';
import { useAuth } from '../../contexts/AuthContext';
import { useLang } from '../../contexts/LanguageContext';
import { useTaverneAlert } from '../../contexts/TaverneAlertContext';
import { supabase } from '../../lib/supabase';
import { formatBirthDate, isAtLeast18, MDY_LANGS } from './LoginScreen';
import { scale, verticalScale, moderateScale } from '../../lib/responsive';
import { withTimeout } from '../../lib/withTimeout';

type Props = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'CompleteProfile'>;
};

type FieldStatus = 'idle' | 'checking' | 'ok' | 'error';

export default function CompleteProfileScreen(_props: Props) {
  const { user, patchProfile, signOut } = useAuth();
  const { t, lang } = useLang();
  const showAlert = useTaverneAlert();
  const mdy = MDY_LANGS.has(lang);
  const dateHint = mdy ? 'MM/DD/YYYY' : 'DD/MM/YYYY';

  const [pseudo, setPseudo] = useState('');
  const [birthDate, setBirthDate] = useState('');
  const [pseudoStatus, setPseudoStatus] = useState<FieldStatus>('idle');
  const [saving, setSaving] = useState(false);
  const pseudoTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  // isMounted : clearTimeout (ci-dessous) n'annule que le minuteur s'il n'a pas encore
  // déclenché — si le débounce a déjà lancé la RPC réseau quand l'écran est démonté
  // (ex. "Abandonner" -> signOut pendant l'attente réseau), le setState arrivait quand même
  // après coup. Même pattern que LoginScreen.tsx. Audit du 10/09/2026.
  const isMounted = useRef(true);
  useEffect(() => { return () => { isMounted.current = false; }; }, []);

  // Sans ce nettoyage, quitter l'écran (ex. "Abandonner" -> signOut) pendant la fenêtre de
  // debounce laisse le timer déclencher une RPC réseau et un setState sur écran démonté.
  useEffect(() => () => { if (pseudoTimer.current) clearTimeout(pseudoTimer.current); }, []);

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
        // Coupure réseau pendant la vérification : sans ce catch, le statut restait bloqué
        // sur 'checking' indéfiniment (ni ✓ ni ✗). La vérification finale à la validation
        // (handleCreate) rattrape le cas si le pseudo était en fait pris.
        if (isMounted.current) setPseudoStatus('idle');
      }
    }, 600);
  }

  async function handleCreate() {
    if (!user || saving) return;
    if (!pseudo.trim() || !birthDate) { showAlert(t('error'), t('fillAllFields')); return; }
    if (pseudoStatus === 'error') { showAlert(t('error'), t('pseudoTaken')); return; }
    const ageCheck = isAtLeast18(birthDate, mdy);
    if (ageCheck === null) { showAlert(t('invalidDate'), t('invalidDateMsg')); return; }
    if (!ageCheck) { showAlert(t('underAge'), t('underAgeMsg')); return; }

    setSaving(true);
    try {
      // withTimeout : cet écran n'a pas de sortie "propre" quand saving reste bloqué (le
      // bouton "Abandonner" lui-même est disabled={saving}) — sans borne, une coupure réseau
      // ici figeait les deux seuls boutons de l'écran indéfiniment. Audit résilience réseau
      // du 07/09/2026.
      const { data: pseudoOk } = await withTimeout(
        Promise.resolve(supabase.rpc('is_pseudo_available', { p_pseudo: pseudo.trim() })),
        12000,
      );
      if (!pseudoOk) { showAlert(t('error'), t('pseudoTaken')); return; }

      const [p1, p2, y] = birthDate.split('/');
      const isoDate = mdy
        ? `${y}-${p1.padStart(2, '0')}-${p2.padStart(2, '0')}`
        : `${y}-${p2.padStart(2, '0')}-${p1.padStart(2, '0')}`;

      // birth_date doit être écrit directement dans profiles (pas via auth.updateUser,
      // qui ne modifie que les métadonnées auth.users — jamais lues nulle part dans
      // l'app : AddDrinkScreen/DrinkDetailScreen lisent toujours profiles.birth_date).
      // Sans ça, la vérification d'âge restait cassée pour tout compte créé via ce
      // formulaire (connexion Google/Apple), qui ne passe pas par le trigger d'inscription
      // classique qui fait ce lien pour les autres comptes.
      const { error } = await withTimeout(
        Promise.resolve(supabase.from('profiles').update({ pseudo: pseudo.trim(), birth_date: isoDate }).eq('id', user.id)),
        12000,
      );
      if (error) { showAlert(t('error'), error.message); return; }

      patchProfile({ pseudo: pseudo.trim(), birth_date: isoDate });
    } catch { showAlert(t('error'), t('completeProfileError')); }
    finally { setSaving(false); }
  }

  function handleCancel() {
    showAlert(t('abandonQuestionTitle'), t('abandonQuestionMsg'), [
      { text: t('cancel'), style: 'cancel' },
      { text: t('abandonBtn'), style: 'destructive', onPress: () => signOut() },
    ]);
  }

  return (
    <ImageBackground source={require('../../../assets/Taverne.jpg')} style={styles.bg} resizeMode="cover">
      <View style={styles.overlay} />
      <SafeAreaView style={styles.safe}>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.flex}>
          <ScrollView
            style={styles.scroll}
            contentContainerStyle={styles.scrollContent}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            <View style={styles.header}>
              <Image source={require('../../../assets/Lantern.png')} style={styles.lantern} resizeMode="contain" />
              <Text style={styles.title}>{t('completeProfileTitle')}</Text>
              <Text style={styles.subtitle}>{t('completeProfileMsg')}</Text>
            </View>

            <View style={styles.form}>
              <View style={styles.inputRow}>
                <TextInput
                  style={styles.input}
                  placeholder={t('pseudo')}
                  placeholderTextColor="#7A6A4E"
                  value={pseudo}
                  onChangeText={handlePseudoChange}
                  maxLength={20}
                />
                {pseudoStatus === 'ok' && <Text style={[styles.statusIcon, styles.statusOk]}>✓</Text>}
                {pseudoStatus === 'error' && <Text style={[styles.statusIcon, styles.statusErr]}>✗</Text>}
              </View>

              <TextInput
                style={styles.input}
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
            </View>

            <View style={styles.actions}>
              <TouchableOpacity style={styles.cancelBtn} onPress={handleCancel} disabled={saving}>
                <Text style={styles.cancelText}>{t('cancel')}</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.createBtn, saving && styles.createBtnDisabled]}
                onPress={handleCreate}
                disabled={saving}
              >
                <Text style={styles.createText}>{saving ? '…' : t('createBtn')}</Text>
              </TouchableOpacity>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  bg: { flex: 1 },
  overlay: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(5,2,0,0.72)' },
  safe: { flex: 1, alignItems: 'center', paddingHorizontal: scale(24) },
  flex: { flex: 1, width: '100%', alignItems: 'center' },
  scroll: { width: '100%' },
  scrollContent: { flexGrow: 1, alignItems: 'center', justifyContent: 'center' },

  header: { alignItems: 'center', gap: moderateScale(12), marginBottom: verticalScale(36) },
  lantern: { width: scale(60), height: scale(80), opacity: 0.9 },
  title: { fontFamily: 'Cinzel-Bold', fontSize: moderateScale(24, 0.3), color: '#C8A96E', letterSpacing: 1.5, textAlign: 'center' },
  subtitle: { fontFamily: 'Cinzel', fontSize: moderateScale(13, 0.3), color: '#F5ECD7', textAlign: 'center', lineHeight: verticalScale(20), opacity: 0.85, maxWidth: scale(300) },

  form: { width: '100%', gap: moderateScale(14), marginBottom: verticalScale(32) },
  inputRow: { flexDirection: 'row', alignItems: 'center', gap: moderateScale(10) },
  input: {
    flex: 1,
    backgroundColor: 'rgba(10,6,0,0.55)',
    borderRadius: moderateScale(10), padding: Platform.OS === 'ios' ? moderateScale(16) : moderateScale(13),
    color: '#F5ECD7', fontSize: Platform.OS === 'ios' ? moderateScale(16, 0.3) : moderateScale(14, 0.3),
    borderWidth: 1, borderColor: 'rgba(200,169,110,0.35)',
  },
  statusIcon: { width: scale(20), textAlign: 'center', fontSize: moderateScale(16, 0.3), fontWeight: 'bold' },
  statusOk: { color: '#2D6A4F' },
  statusErr: { color: '#8B2020' },

  actions: { flexDirection: 'row', gap: moderateScale(12), width: '100%' },
  cancelBtn: {
    flex: 1, borderRadius: moderateScale(14), paddingVertical: moderateScale(15), alignItems: 'center',
    borderWidth: 1, borderColor: '#4A3520',
  },
  cancelText: { fontFamily: 'Cinzel-Bold', fontSize: moderateScale(14, 0.3), color: '#9A8060', letterSpacing: 1 },
  createBtn: {
    flex: 1, backgroundColor: '#C8A96E', borderRadius: moderateScale(14), paddingVertical: moderateScale(15),
    alignItems: 'center', borderWidth: 1, borderColor: '#8B6914',
  },
  createBtnDisabled: { opacity: 0.5 },
  createText: { fontFamily: 'Cinzel-Bold', fontSize: moderateScale(14, 0.3), color: '#0D0A05', letterSpacing: 1 },
});
