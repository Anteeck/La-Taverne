import React, { useState } from 'react';
import {
  View, TextInput, TouchableOpacity,
  StyleSheet, ActivityIndicator, ImageBackground,
} from 'react-native';
import { Text } from '../../components/Text';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Path, Circle, Line } from 'react-native-svg';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';
import { useLang } from '../../contexts/LanguageContext';
import { useTaverneAlert } from '../../contexts/TaverneAlertContext';
import { scale, verticalScale, moderateScale } from '../../lib/responsive';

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

export default function ResetPasswordScreen() {
  const showAlert = useTaverneAlert();
  const { t } = useLang();
  const { clearRecovering } = useAuth();
  const [password, setPassword]   = useState('');
  const [confirm, setConfirm]     = useState('');
  const [showPw, setShowPw]       = useState(false);
  const [showCf, setShowCf]       = useState(false);
  const [loading, setLoading]     = useState(false);

  function handleCancel() {
    // Sans ce bouton, un utilisateur hors-ligne ou qui abandonne restait bloqué sur cet
    // écran indéfiniment : clearRecovering() n'était sinon appelé qu'après un updateUser()
    // réussi (voir handleReset), aucune autre sortie n'existait.
    showAlert(t('cancelQuestionTitle'), t('cancelQuestionMsg'), [
      { text: t('stayBtn'), style: 'cancel' },
      { text: t('cancel'), style: 'destructive', onPress: clearRecovering },
    ]);
  }

  async function handleReset() {
    if (!isValidPassword(password)) {
      showAlert(t('invalidPasswordTitle'), t('passwordRequirementsMsg'));
      return;
    }
    if (password !== confirm) {
      showAlert(t('error'), t('passwordMismatch'));
      return;
    }
    setLoading(true);
    try {
      const { error } = await supabase.auth.updateUser({ password });
      if (error) {
        showAlert(t('error'), error.message);
      } else {
        showAlert(t('successTitle'), t('passwordUpdatedMsg'), [
          { text: 'OK', onPress: clearRecovering },
        ]);
      }
    } catch { showAlert(t('error'), t('updatePasswordError')); }
    finally { setLoading(false); }
  }

  return (
    <ImageBackground
      source={require('../../../assets/Taverne.jpg')}
      style={styles.container}
      resizeMode="cover"
    >
      <View style={[StyleSheet.absoluteFill, styles.overlay]} />
      <SafeAreaView style={styles.safe}>
        <View style={styles.card}>
          <Text style={styles.title}>{t('newPasswordTitle')}</Text>
          <View style={styles.divider} />
          <Text style={styles.subtitle}>{t('choosePasswordSubtitle')}</Text>

          <View style={styles.inputRow}>
            <TextInput
              style={styles.inputInner}
              placeholder={t('newPasswordPlaceholder')}
              placeholderTextColor="rgba(245,236,215,0.4)"
              value={password}
              onChangeText={setPassword}
              secureTextEntry={!showPw}
              autoCapitalize="none"
            />
            <TouchableOpacity onPress={() => setShowPw(v => !v)} style={styles.eyeBtn} accessibilityRole="button" accessibilityLabel={showPw ? t('hidePasswordLabel') : t('showPasswordLabel')}>
              <EyeIcon visible={showPw} />
            </TouchableOpacity>
          </View>

          <View style={styles.inputRow}>
            <TextInput
              style={styles.inputInner}
              placeholder={t('confirmPasswordPlaceholder')}
              placeholderTextColor="rgba(245,236,215,0.4)"
              value={confirm}
              onChangeText={setConfirm}
              secureTextEntry={!showCf}
              autoCapitalize="none"
            />
            <TouchableOpacity onPress={() => setShowCf(v => !v)} style={styles.eyeBtn} accessibilityRole="button" accessibilityLabel={showCf ? t('hidePasswordLabel') : t('showPasswordLabel')}>
              <EyeIcon visible={showCf} />
            </TouchableOpacity>
          </View>

          <TouchableOpacity style={styles.btn} onPress={handleReset} disabled={loading} activeOpacity={0.85}>
            {loading
              ? <ActivityIndicator color="#0D0A05" />
              : <Text style={styles.btnText}>{t('confirmSubscriptionBtn').toUpperCase()}</Text>
            }
          </TouchableOpacity>

          <TouchableOpacity onPress={handleCancel} disabled={loading} style={styles.cancelBtn}>
            <Text style={styles.cancelText}>{t('cancel')}</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  overlay:   { backgroundColor: 'rgba(5,2,0,0.75)' },
  safe:      { flex: 1, justifyContent: 'center', alignItems: 'center', paddingHorizontal: scale(24) },

  card: {
    width: '100%',
    backgroundColor: 'rgba(12,9,4,0.9)',
    borderWidth: 1,
    borderColor: '#3A2810',
    borderRadius: 4,
    paddingHorizontal: scale(28),
    paddingVertical: verticalScale(36),
    alignItems: 'center',
  },

  title: {
    fontFamily: 'Cinzel-Bold',
    fontSize: moderateScale(18, 0.3),
    color: '#C8A96E',
    letterSpacing: 3,
    textAlign: 'center',
    marginBottom: verticalScale(10),
  },
  divider:  { width: scale(50), height: 1, backgroundColor: '#C8A96E', opacity: 0.4, marginBottom: verticalScale(14) },
  subtitle: {
    fontFamily: 'Cinzel',
    fontSize: moderateScale(12, 0.3),
    color: 'rgba(245,236,215,0.55)',
    textAlign: 'center',
    lineHeight: verticalScale(20),
    marginBottom: verticalScale(24),
  },

  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderWidth: 1,
    borderColor: 'rgba(200,169,110,0.3)',
    borderRadius: moderateScale(10),
    marginBottom: verticalScale(14),
    paddingHorizontal: scale(14),
  },
  inputInner: {
    flex: 1,
    color: '#F5ECD7',
    fontFamily: 'Cinzel',
    fontSize: moderateScale(13, 0.3),
    paddingVertical: moderateScale(14),
  },
  eyeBtn: { paddingHorizontal: moderateScale(6), justifyContent: 'center' },

  btn: {
    width: '100%',
    marginTop: verticalScale(8),
    borderRadius: moderateScale(14),
    backgroundColor: '#C8A96E',
    borderWidth: 1,
    borderColor: '#8B6914',
    paddingVertical: moderateScale(15),
    alignItems: 'center',
  },
  btnText: {
    fontFamily: 'Cinzel-Bold',
    fontSize: moderateScale(15, 0.3),
    color: '#0D0A05',
    letterSpacing: 0.5,
  },
  cancelBtn: { marginTop: verticalScale(16), alignItems: 'center' },
  cancelText: {
    fontFamily: 'Cinzel',
    fontSize: moderateScale(12, 0.3),
    color: 'rgba(245,236,215,0.55)',
    textDecorationLine: 'underline',
  },
});
