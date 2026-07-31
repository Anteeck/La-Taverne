import React, { useEffect, useState } from 'react';
import {
  Text,
  TouchableOpacity,
  StyleSheet,
  Alert,
  View,
  Image,
  Modal,
  TextInput,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import Svg, { Path, Circle, Line } from 'react-native-svg';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';
import { useLang } from '../../contexts/LanguageContext';
import { getAvatarSource } from '../../lib/avatars';
import { UserBadge } from '../../types';
import { RootStackParamList } from '../../navigation';
import { getBadgeImage } from '../../lib/badges';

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

type Props = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'Profile'>;
};

export default function ProfileScreen({ navigation }: Props) {
  const { profile, signOut, user } = useAuth();
  const { t, lang } = useLang();
  const [badges, setBadges] = useState<UserBadge[]>([]);
  const [badgeNames, setBadgeNames] = useState<Record<string, string>>({});
  const [ratingsCount, setRatingsCount] = useState(0);
  const [showPwdModal, setShowPwdModal] = useState(false);
  const [pwdStep, setPwdStep] = useState<1 | 2 | 3>(1);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteStep, setDeleteStep] = useState<1 | 2>(1);
  const [deleteOtp, setDeleteOtp] = useState('');
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [newPwd, setNewPwd] = useState('');
  const [confirmPwd, setConfirmPwd] = useState('');
  const [mailInput, setMailInput] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [pwdLoading, setPwdLoading] = useState(false);
  const [oldPwd, setOldPwd] = useState('');
  const [showOldPwd, setShowOldPwd] = useState(false);
  const [showNewPwd, setShowNewPwd] = useState(false);
  const [showConfirmPwd, setShowConfirmPwd] = useState(false);

  useEffect(() => {
    if (profile) {
      fetchBadges();
      fetchStats();
    }
  }, [profile, lang]);

  async function fetchBadges() {
    if (!profile) return;
    const { data } = await supabase
      .from('user_badges')
      .select('*, badge:badges(*)')
      .eq('user_id', profile.id)
      .order('earned_at', { ascending: false });
    setBadges(data ?? []);

    if (lang !== 'fr' && data && data.length > 0) {
      const ids = data.map((row: any) => row.badge.id);
      const { data: trData } = await supabase
        .from('badge_translations')
        .select('badge_id,name')
        .in('badge_id', ids)
        .eq('lang', lang);
      const names: Record<string, string> = {};
      for (const tr of trData ?? []) names[(tr as any).badge_id] = (tr as any).name;
      setBadgeNames(names);
    } else {
      setBadgeNames({});
    }
  }

  async function fetchStats() {
    if (!profile) return;
    const { count } = await supabase
      .from('user_ratings')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', profile.id);
    setRatingsCount(count ?? 0);
  }

  function resetPwdModal() {
    setShowPwdModal(false);
    setPwdStep(1);
    setOldPwd('');
    setNewPwd('');
    setConfirmPwd('');
    setMailInput('');
    setOtpCode('');
  }

  async function handlePwdStep1() {
    if (!oldPwd || !newPwd || !confirmPwd) { Alert.alert('Erreur', t('fillAllFields')); return; }
    if (newPwd !== confirmPwd) { Alert.alert('Erreur', t('passwordMismatch')); return; }
    if (!/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/.test(newPwd)) {
      Alert.alert('Erreur', t('passwordTooShort')); return;
    }
    setPwdLoading(true);
    const { error } = await supabase.auth.signInWithPassword({ email: user?.email ?? '', password: oldPwd });
    setPwdLoading(false);
    if (error) { Alert.alert('Erreur', t('oldPasswordWrong')); return; }
    setMailInput(user?.email ?? '');
    setPwdStep(2);
  }

  async function handlePwdStep2() {
    setPwdLoading(true);
    const { error } = await supabase.auth.reauthenticate();
    setPwdLoading(false);
    if (error) {
      const msg = error.message.toLowerCase().includes('rate') ? t('emailRateLimit') : error.message;
      Alert.alert('Erreur', msg);
      return;
    }
    setPwdStep(3);
  }

  async function handlePwdStep3() {
    if (!otpCode.trim()) { Alert.alert('Erreur', t('fillAllFields')); return; }
    setPwdLoading(true);
    const { error } = await supabase.auth.updateUser({ password: newPwd, nonce: otpCode.trim() });
    setPwdLoading(false);
    if (error) { Alert.alert('Erreur', error.message); return; }
    resetPwdModal();
    Alert.alert(t('passwordChanged'), t('passwordChangedMsg'));
  }

  async function handleSignOut() {
    Alert.alert(t('signOutTitle'), t('signOutMsg'), [
      { text: t('cancel'), style: 'cancel' },
      { text: t('signOut'), style: 'destructive', onPress: signOut },
    ]);
  }

  function handleDeleteAccount() {
    Alert.alert(t('deleteAccountTitle'), t('deleteAccountMsg'), [
      { text: t('cancel'), style: 'cancel' },
      { text: t('deleteAccountConfirm'), style: 'destructive', onPress: () => setShowDeleteModal(true) },
    ]);
  }

  function resetDeleteModal() {
    setShowDeleteModal(false);
    setDeleteStep(1);
    setDeleteOtp('');
  }

  async function handleDeleteStep1() {
    setDeleteLoading(true);
    const { error } = await supabase.auth.reauthenticate();
    setDeleteLoading(false);
    if (error) {
      const msg = error.message.toLowerCase().includes('rate') ? t('emailRateLimit') : error.message;
      Alert.alert('Erreur', msg);
      return;
    }
    setDeleteStep(2);
  }

  async function handleDeleteStep2() {
    if (!deleteOtp.trim()) { Alert.alert('Erreur', t('fillAllFields')); return; }
    setDeleteLoading(true);
    const { error: nonceError } = await supabase.auth.updateUser({ data: {}, nonce: deleteOtp.trim() });
    if (nonceError) { setDeleteLoading(false); Alert.alert('Erreur', nonceError.message); return; }
    const { error } = await supabase.rpc('delete_user');
    setDeleteLoading(false);
    if (error) { Alert.alert('Erreur', error.message); return; }
    resetDeleteModal();
    await signOut();
  }

  return (
    <LinearGradient colors={['#1A0E05', '#0D0A05']} style={styles.container}>
      <SafeAreaView style={styles.safe}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <Text style={styles.back}>{t('back')}</Text>
          </TouchableOpacity>
          <Text style={styles.title}>{t('myProfile')}</Text>
        </View>

        <View style={styles.profileCard}>
          <TouchableOpacity onPress={() => navigation.navigate('AvatarSelection')} activeOpacity={0.8}>
            {profile?.avatar_url && getAvatarSource(profile.avatar_url)
              ? <Image source={getAvatarSource(profile.avatar_url)} style={styles.avatarImg} />
              : <Text style={styles.avatar}>👤</Text>
            }
          </TouchableOpacity>
          <Text style={styles.pseudo}>{profile?.pseudo ?? 'Tavernier'}</Text>
          <View style={styles.statsRow}>
            <View style={styles.stat}>
              <Text style={styles.statValue}>{ratingsCount}</Text>
              <Text style={styles.statLabel}>{t('ratingsCount')}</Text>
            </View>
            <View style={styles.statDivider} />
            <TouchableOpacity style={styles.stat} onPress={() => navigation.navigate('Badges')} activeOpacity={0.7}>
              <Text style={styles.statValue}>{badges.length}</Text>
              <Text style={styles.statLabel}>{t('badgesCount')}</Text>
            </TouchableOpacity>
          </View>
        </View>

        <TouchableOpacity style={styles.changePwdButton} onPress={() => setShowPwdModal(true)}>
          <Text style={styles.changePwdText}>{t('changePassword')}</Text>
        </TouchableOpacity>


        <TouchableOpacity style={styles.signOutButton} onPress={handleSignOut}>
          <Text style={styles.signOutText}>{t('signOut')}</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.deleteButton} onPress={handleDeleteAccount}>
          <Text style={styles.deleteText}>{t('deleteAccount')}</Text>
        </TouchableOpacity>
      </SafeAreaView>

      <Modal visible={showDeleteModal} transparent animationType="fade" onRequestClose={resetDeleteModal}>
        <KeyboardAvoidingView style={styles.modalOverlay} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          <View style={styles.modalCard}>
            <Text style={[styles.modalTitle, { color: '#CC4444' }]}>{t('deleteAccountTitle')}</Text>

            {deleteStep === 1 && (
              <>
                <Text style={styles.modalHint}>{t('otpWillBeSent')}</Text>
                <Text style={styles.modalEmail}>{user?.email}</Text>
                <View style={styles.modalButtons}>
                  <TouchableOpacity style={styles.modalCancel} onPress={resetDeleteModal}>
                    <Text style={styles.modalCancelText}>{t('cancel')}</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={[styles.modalConfirm, { backgroundColor: '#8B0000' }]} onPress={handleDeleteStep1} disabled={deleteLoading}>
                    <Text style={styles.modalConfirmText}>{deleteLoading ? '…' : t('sendCode')}</Text>
                  </TouchableOpacity>
                </View>
              </>
            )}

            {deleteStep === 2 && (
              <>
                <Text style={styles.modalHint}>{t('otpSent')}</Text>
                <TextInput
                  style={styles.modalInput}
                  placeholder={t('otpCode')}
                  placeholderTextColor="#7A6A4E"
                  value={deleteOtp}
                  onChangeText={setDeleteOtp}
                  keyboardType="number-pad"
                  maxLength={6}
                />
                <View style={styles.modalButtons}>
                  <TouchableOpacity style={styles.modalCancel} onPress={resetDeleteModal}>
                    <Text style={styles.modalCancelText}>{t('cancel')}</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={[styles.modalConfirm, { backgroundColor: '#8B0000' }]} onPress={handleDeleteStep2} disabled={deleteLoading}>
                    <Text style={styles.modalConfirmText}>{deleteLoading ? '…' : t('deleteAccountConfirm')}</Text>
                  </TouchableOpacity>
                </View>
              </>
            )}
          </View>
        </KeyboardAvoidingView>
      </Modal>

      <Modal visible={showPwdModal} transparent animationType="fade" onRequestClose={resetPwdModal}>
        <KeyboardAvoidingView style={styles.modalOverlay} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>{t('changePassword')}</Text>

            {pwdStep === 1 && (
              <>
                <View style={styles.modalInputRow}>
                  <TextInput
                    style={styles.modalInputFlex}
                    placeholder={t('oldPasswordLabel')}
                    placeholderTextColor="#7A6A4E"
                    value={oldPwd}
                    onChangeText={setOldPwd}
                    secureTextEntry={!showOldPwd}
                    textContentType="password"
                    autoComplete="current-password"
                  />
                  <TouchableOpacity onPress={() => setShowOldPwd(v => !v)} style={styles.eyeBtn}>
                    <EyeIcon visible={showOldPwd} />
                  </TouchableOpacity>
                </View>
                <View style={styles.modalInputRow}>
                  <TextInput
                    style={styles.modalInputFlex}
                    placeholder={t('newPasswordLabel')}
                    placeholderTextColor="#7A6A4E"
                    value={newPwd}
                    onChangeText={setNewPwd}
                    secureTextEntry={!showNewPwd}
                    textContentType="newPassword"
                    autoComplete="password-new"
                  />
                  <TouchableOpacity onPress={() => setShowNewPwd(v => !v)} style={styles.eyeBtn}>
                    <EyeIcon visible={showNewPwd} />
                  </TouchableOpacity>
                </View>
                <View style={styles.modalInputRow}>
                  <TextInput
                    style={styles.modalInputFlex}
                    placeholder={t('confirmNewPassword')}
                    placeholderTextColor="#7A6A4E"
                    value={confirmPwd}
                    onChangeText={setConfirmPwd}
                    secureTextEntry={!showConfirmPwd}
                    textContentType="newPassword"
                    autoComplete="password-new"
                  />
                  <TouchableOpacity onPress={() => setShowConfirmPwd(v => !v)} style={styles.eyeBtn}>
                    <EyeIcon visible={showConfirmPwd} />
                  </TouchableOpacity>
                </View>
                <View style={styles.modalButtons}>
                  <TouchableOpacity style={styles.modalCancel} onPress={resetPwdModal}>
                    <Text style={styles.modalCancelText}>{t('cancel')}</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.modalConfirm} onPress={handlePwdStep1}>
                    <Text style={styles.modalConfirmText}>OK</Text>
                  </TouchableOpacity>
                </View>
              </>
            )}

            {pwdStep === 2 && (
              <>
                <Text style={styles.modalHint}>{t('otpWillBeSent')}</Text>
                <Text style={styles.modalEmail}>{user?.email}</Text>
                <View style={styles.modalButtons}>
                  <TouchableOpacity style={styles.modalCancel} onPress={resetPwdModal}>
                    <Text style={styles.modalCancelText}>{t('cancel')}</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.modalConfirm} onPress={handlePwdStep2} disabled={pwdLoading}>
                    <Text style={styles.modalConfirmText}>{pwdLoading ? '…' : t('sendCode')}</Text>
                  </TouchableOpacity>
                </View>
              </>
            )}

            {pwdStep === 3 && (
              <>
                <Text style={styles.modalHint}>{t('otpSent')}</Text>
                <TextInput
                  style={styles.modalInput}
                  placeholder={t('otpCode')}
                  placeholderTextColor="#7A6A4E"
                  value={otpCode}
                  onChangeText={setOtpCode}
                  keyboardType="number-pad"
                  maxLength={6}
                />
                <View style={styles.modalButtons}>
                  <TouchableOpacity style={styles.modalCancel} onPress={resetPwdModal}>
                    <Text style={styles.modalCancelText}>{t('cancel')}</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.modalConfirm} onPress={handlePwdStep3} disabled={pwdLoading}>
                    <Text style={styles.modalConfirmText}>{pwdLoading ? '…' : 'OK'}</Text>
                  </TouchableOpacity>
                </View>
              </>
            )}
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  safe: { flex: 1 },
  header: { padding: 20, paddingBottom: 8 },
  back: { color: '#C8A96E', fontSize: 16, marginBottom: 12 },
  title: { fontSize: 26, fontWeight: 'bold', color: '#C8A96E' },
  profileCard: {
    marginHorizontal: 40,
    marginVertical: 20,
    backgroundColor: '#1E1408',
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#3A2A10',
  },
  avatar: { fontSize: 56, marginBottom: 12 },
  avatarImg: { width: 160, height: Math.round(160 * (530 / 471)), marginBottom: 12 },
  pseudo: { fontSize: 22, fontWeight: 'bold', color: '#F5ECD7', marginBottom: 20 },
  statsRow: { flexDirection: 'row', alignItems: 'center' },
  stat: { alignItems: 'center', paddingHorizontal: 24 },
  statValue: { fontSize: 28, fontWeight: 'bold', color: '#C8A96E' },
  statLabel: { fontSize: 12, color: '#7A6A4E', marginTop: 2 },
  statDivider: { width: 1, height: 40, backgroundColor: '#3A2A10' },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#C8A96E',
    marginHorizontal: 20,
    marginBottom: 12,
  },
  emptyBadges: {
    color: '#7A6A4E',
    textAlign: 'center',
    paddingHorizontal: 40,
    fontSize: 14,
    lineHeight: 20,
  },
  badgeGrid: { paddingHorizontal: 14 },
  badgeItem: {
    flex: 1,
    margin: 6,
    backgroundColor: '#1E1408',
    borderRadius: 12,
    padding: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#3A2A10',
  },
  badgeIcon: { fontSize: 32, marginBottom: 6 },
  badgeIconImg: { width: 56, height: 56, marginBottom: 6 },
  badgeName: { fontSize: 11, color: '#C8A96E', textAlign: 'center' },
  changePwdButton: {
    alignSelf: 'center',
    marginBottom: 16,
    paddingVertical: 10,
    paddingHorizontal: 24,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#3A2A10',
    backgroundColor: '#1E1408',
  },
  changePwdText: { color: '#C8A96E', fontSize: 15 },
  signOutButton: {
    margin: 20,
    marginTop: 'auto',
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#8B0000',
    alignItems: 'center',
  },
  signOutText: { color: '#CC4444', fontSize: 16 },
  deleteButton: {
    marginHorizontal: 20,
    marginBottom: 12,
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#5A0000',
    alignItems: 'center',
  },
  deleteText: { color: '#883333', fontSize: 14 },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.7)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  modalCard: {
    width: '100%',
    backgroundColor: '#1E1408',
    borderRadius: 16,
    padding: 24,
    borderWidth: 1,
    borderColor: '#3A2A10',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#C8A96E',
    textAlign: 'center',
    marginBottom: 20,
  },
  modalInput: {
    backgroundColor: '#120C04',
    borderWidth: 1,
    borderColor: '#3A2A10',
    borderRadius: 10,
    padding: 14,
    color: '#F5ECD7',
    fontSize: 15,
    marginBottom: 12,
  },
  modalInputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#120C04',
    borderWidth: 1,
    borderColor: '#3A2A10',
    borderRadius: 10,
    marginBottom: 12,
  },
  modalInputFlex: {
    flex: 1,
    padding: 14,
    color: '#F5ECD7',
    fontSize: 15,
  },
  eyeBtn: { paddingHorizontal: 12, justifyContent: 'center' },
  modalButtons: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 8,
  },
  modalCancel: {
    flex: 1,
    padding: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#3A2A10',
    alignItems: 'center',
  },
  modalCancelText: { color: '#7A6A4E', fontSize: 15 },
  modalConfirm: {
    flex: 1,
    padding: 12,
    borderRadius: 10,
    backgroundColor: '#C8A96E',
    alignItems: 'center',
  },
  modalConfirmText: { color: '#0D0A05', fontSize: 15, fontWeight: '600' },
  modalHint: { color: '#7A6A4E', fontSize: 13, textAlign: 'center', marginBottom: 8 },
  modalEmail: { color: '#C8A96E', fontSize: 14, textAlign: 'center', marginBottom: 20 },
});
