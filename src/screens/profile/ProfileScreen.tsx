import React, { useEffect, useRef, useState } from 'react';
import {
  TouchableOpacity,
  StyleSheet,
  View,
  Image,
  Modal,
  TextInput,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { Text } from '../../components/Text';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import Svg, { Path, Circle, Line } from 'react-native-svg';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';
import { useLang } from '../../contexts/LanguageContext';
import { useCountry } from '../../contexts/CountryContext';
import { resetOnboardingDone } from '../../lib/onboarding';
import { getAvatarSource } from '../../lib/avatars';
import { UserBadge } from '../../types';
import { RootStackParamList } from '../../navigation';
import { getBadgeImage } from '../../lib/badges';
import { useTaverneAlert } from '../../contexts/TaverneAlertContext';
import { scale, verticalScale, moderateScale } from '../../lib/responsive';
import { doRestorePurchases, requestServerSync } from '../../lib/purchases';
import { withTimeout } from '../../lib/withTimeout';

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
  const { profile, signOut, user, refreshProfile } = useAuth();
  const { t, lang } = useLang();
  const { resetCountry } = useCountry();
  const showAlert = useTaverneAlert();
  const [badges, setBadges] = useState<UserBadge[]>([]);
  const [badgeNames, setBadgeNames] = useState<Record<string, string>>({});
  const [ratingsCount, setRatingsCount] = useState(0);
  const [loadError, setLoadError] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteStep, setDeleteStep] = useState<1 | 2>(1);
  const [deleteOtp, setDeleteOtp] = useState('');
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [changingPassword, setChangingPassword] = useState(false);
  const [restoring, setRestoring] = useState(false);
  // profile change de référence à chaque sync AuthContext (ex. après un gain d'XP) — sans
  // ce jeton, deux appels concurrents à loadAll() peuvent s'entrelacer et laisser
  // badges/ratingsCount dans un état incohérent si le plus lent répond en dernier.
  const loadTokenRef = useRef(0);
  // isMounted : loadTokenRef protège contre un appel PLUS ANCIEN qui répondrait après un
  // appel plus récent (deux loadAll() concurrents), mais rien n'incrémente ce jeton au
  // démontage — un unique loadAll() encore en attente réseau au moment de quitter l'écran
  // continuait donc de setState après coup. Audit du 10/09/2026.
  const isMounted = useRef(true);
  useEffect(() => { return () => { isMounted.current = false; }; }, []);

  useEffect(() => {
    if (profile) loadAll();
  }, [profile, lang]);

  async function loadAll() {
    if (!profile) return;
    const myToken = ++loadTokenRef.current;
    setLoadError(false);
    try {
      const [{ data, error: e1 }, { data: ratingsData, error: e2 }] = await Promise.all([
        supabase.from('user_badges').select('*, badge:badges(*)').eq('user_id', profile.id).order('earned_at', { ascending: false }),
        supabase.from('user_ratings').select('drink_id').eq('user_id', profile.id),
      ]);
      if (loadTokenRef.current !== myToken || !isMounted.current) return;
      if (e1 || e2) { setLoadError(true); return; }
      // .filter(r => r.badge) : une ligne user_badges dont le badge_id référencé n'existe plus
      // dans la table badges (contenu supprimé/renommé) aurait sinon fait planter .id sur null
      // ici même et plus loin dans le rendu (badge.name, badge.icon, ...).
      const badgeRows = (data ?? []).filter((row: any) => row.badge);
      setBadges(badgeRows);
      // drink_id distincts (comme StatisticsScreen.tsx), pas le nombre de lignes brutes : un
      // utilisateur peut noter plusieurs formats/âges d'une même boisson, ce qui gonflait ce
      // chiffre au-delà du vrai nombre de boissons notées affiché ailleurs dans l'app.
      setRatingsCount(new Set((ratingsData ?? []).map((r: any) => r.drink_id).filter(Boolean)).size);

      if (lang !== 'fr' && badgeRows.length > 0) {
        const ids = badgeRows.map((row: any) => row.badge.id);
        const { data: trData } = await supabase.from('badge_translations').select('badge_id,name').in('badge_id', ids).eq('lang', lang);
        if (loadTokenRef.current !== myToken || !isMounted.current) return;
        const names: Record<string, string> = {};
        for (const tr of trData ?? []) names[(tr as any).badge_id] = (tr as any).name;
        setBadgeNames(names);
      } else {
        setBadgeNames({});
      }
    } catch {
      if (loadTokenRef.current === myToken && isMounted.current) setLoadError(true);
    }
  }

  async function handleChangePassword() {
    if (!user?.email || changingPassword) return;
    setChangingPassword(true);
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(user.email, {
        redirectTo: 'https://lighthearted-cannoli-69fc10.netlify.app',
      });
      if (error) { showAlert(t('error'), error.message); return; }
      showAlert(t('passwordChanged'), t('resetLinkSentMsg').replace('{email}', user.email));
    } catch { showAlert(t('error'), t('resetLinkError')); }
    finally { setChangingPassword(false); }
  }

  // Ce bouton doit rester accessible ici, indépendamment du paywall (WorldSelectionScreen) :
  // celui-ci ne s'affiche jamais une fois un abonnement "all" actif, ce qui priverait un
  // utilisateur d'un moyen de restaurer ses achats en cas de désynchro locale/réinstallation
  // — un point que l'App Store exige de garder raisonnablement accessible.
  async function handleRestorePurchases() {
    if (!user || restoring) return;
    setRestoring(true);
    try {
      await doRestorePurchases();
      const activePlan = await withTimeout(requestServerSync(supabase), 15000);
      if (!isMounted.current) return;
      if (activePlan) {
        await refreshProfile();
        // showAlert (pas un setState de cet écran) doit s'afficher même si refreshProfile() a
        // fait démonter cet écran entre-temps (le rafraîchissement du profil bascule toute
        // l'app sur l'écran de chargement global, voir navigation/index.tsx) — sinon
        // l'utilisateur ne voit jamais la confirmation d'un achat pourtant bien restauré.
        showAlert('✓', t('purchaseRestoredMsg'));
      } else {
        showAlert(t('noPurchaseTitle'), t('noActiveSubscriptionMsg'));
      }
    } catch (_) {
      if (isMounted.current) showAlert(t('error'), t('restorePurchasesError'));
    } finally {
      if (isMounted.current) setRestoring(false);
    }
  }

  async function handleSignOut() {
    showAlert(t('signOutTitle'), t('signOutMsg'), [
      { text: t('cancel'), style: 'cancel' },
      {
        text: t('signOut'), style: 'destructive', onPress: async () => {
          try { await signOut(); } catch { showAlert(t('error'), t('signOutError')); }
        },
      },
    ], { compact: true });
  }

  function handleDeleteAccount() {
    showAlert(t('deleteAccountTitle'), t('deleteAccountMsg'), [
      { text: t('cancel'), style: 'cancel' },
      { text: t('deleteAccountConfirm'), style: 'destructive', onPress: () => setShowDeleteModal(true) },
    ], { compact: true });
  }

  function resetDeleteModal() {
    setShowDeleteModal(false);
    setDeleteStep(1);
    setDeleteOtp('');
  }

  // showDeleteModal est une <Modal> — afficher showAlert (elle aussi une <Modal>) pendant
  // qu'elle est ouverte fige l'app sur iOS (deux Modal natives superposées), y compris le
  // bouton OK de l'alerte elle-même. On ferme donc systématiquement le modal de suppression
  // avant toute erreur, et on le rouvre via le bouton OK pour ne pas perdre la progression
  // (étape atteinte, code déjà saisi) sur une simple erreur réseau.
  function showDeleteError(msg: string) {
    setShowDeleteModal(false);
    showAlert(t('error'), msg, [{ text: 'OK', onPress: () => setShowDeleteModal(true) }]);
  }

  async function handleDeleteStep1() {
    if (deleteLoading) return;
    setDeleteLoading(true);
    try {
      // withTimeout : la modale de suppression bloque explicitement le bouton "Annuler" et le
      // retour Android tant que deleteLoading est vrai — sans borne sur cet appel, une coupure
      // réseau ici figeait la modale entière, sans aucune sortie possible. Audit résilience
      // réseau du 07/09/2026.
      const { error } = await withTimeout(supabase.auth.reauthenticate(), 15000);
      if (error) {
        const msg = error.message.toLowerCase().includes('rate') ? t('emailRateLimit') : error.message;
        showDeleteError(msg);
        return;
      }
      setDeleteStep(2);
    } catch { showDeleteError(t('sendCodeError')); }
    finally { setDeleteLoading(false); }
  }

  async function handleDeleteStep2() {
    if (deleteLoading) return;
    if (!deleteOtp.trim()) { showDeleteError(t('fillAllFields')); return; }
    setDeleteLoading(true);
    try {
      const { error: nonceError } = await withTimeout(supabase.auth.updateUser({ data: {}, nonce: deleteOtp.trim() }), 15000);
      if (nonceError) { showDeleteError(nonceError.message); return; }
      const { error } = await withTimeout(Promise.resolve(supabase.rpc('delete_user')), 15000);
      if (error) { showDeleteError(error.message); return; }
      const userId = user?.id;
      if (userId) {
        const allKeys = await AsyncStorage.getAllKeys();
        const userKeys = allKeys.filter(k => k.includes(userId));
        if (userKeys.length > 0) await AsyncStorage.multiRemove(userKeys);
      }
      await resetCountry();
      resetOnboardingDone();
      resetDeleteModal();
      await signOut();
    } catch { showDeleteError(t('deleteAccountError')); }
    finally { setDeleteLoading(false); }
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
          {loadError ? (
            <TouchableOpacity onPress={loadAll} style={styles.retryBtn}>
              <Text style={styles.retryText}>{t('retryBtn')}</Text>
            </TouchableOpacity>
          ) : (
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
          )}
        </View>

        <TouchableOpacity style={styles.changePwdButton} onPress={handleChangePassword} disabled={changingPassword}>
          <Text style={styles.changePwdText}>{t('changePassword')}</Text>
        </TouchableOpacity>

        <TouchableOpacity onPress={handleRestorePurchases} disabled={restoring} style={styles.restoreRow}>
          <Text style={styles.restoreText}>{restoring ? '…' : t('restorePurchasesBtn')}</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.signOutButton} onPress={handleSignOut}>
          <Text style={styles.signOutText}>{t('signOut')}</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.deleteButton} onPress={handleDeleteAccount}>
          <Text style={styles.deleteText}>{t('deleteAccount')}</Text>
        </TouchableOpacity>
      </SafeAreaView>

      <Modal visible={showDeleteModal} transparent animationType="fade" onRequestClose={() => { if (!deleteLoading) resetDeleteModal(); }}>
        <KeyboardAvoidingView style={styles.modalOverlay} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          <View style={styles.modalCard}>
            <Text style={[styles.modalTitle, { color: '#CC4444' }]}>{t('deleteAccountTitle')}</Text>

            {deleteStep === 1 && (
              <>
                <Text style={styles.modalHint}>{t('otpWillBeSent')}</Text>
                <Text style={styles.modalEmail}>{user?.email}</Text>
                <View style={styles.modalButtons}>
                  <TouchableOpacity style={styles.modalCancel} onPress={resetDeleteModal} disabled={deleteLoading}>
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
                  <TouchableOpacity style={styles.modalCancel} onPress={resetDeleteModal} disabled={deleteLoading}>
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

    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  safe: { flex: 1 },
  header: { padding: 20, paddingBottom: 8 },
  back: { color: '#C8A96E', fontSize: moderateScale(16, 0.3), marginBottom: 12 },
  title: { fontSize: moderateScale(26, 0.3), fontWeight: 'bold', color: '#C8A96E' },
  profileCard: {
    marginHorizontal: scale(40),
    marginVertical: verticalScale(20),
    backgroundColor: '#1E1408',
    borderRadius: moderateScale(16),
    padding: moderateScale(16),
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#3A2A10',
  },
  avatar: { fontSize: moderateScale(56, 0.3), marginBottom: 12 },
  avatarImg: { width: scale(160), height: Math.round(scale(160) * (530 / 471)), marginBottom: verticalScale(12) },
  pseudo: { fontSize: moderateScale(22, 0.3), fontWeight: 'bold', color: '#F5ECD7', marginBottom: 20 },
  statsRow: { flexDirection: 'row', alignItems: 'center' },
  stat: { alignItems: 'center', paddingHorizontal: 24 },
  statValue: { fontSize: moderateScale(28, 0.3), fontWeight: 'bold', color: '#C8A96E' },
  statLabel: { fontSize: moderateScale(12, 0.3), color: '#7A6A4E', marginTop: 2 },
  statDivider: { width: 1, height: verticalScale(40), backgroundColor: '#3A2A10' },
  retryBtn: { marginTop: 8, paddingVertical: 12, paddingHorizontal: 28, borderRadius: 10, backgroundColor: '#C8A96E' },
  retryText: { color: '#1A0E05', fontSize: moderateScale(14, 0.3), fontWeight: 'bold' },
  sectionTitle: {
    fontSize: moderateScale(18, 0.3),
    fontWeight: '600',
    color: '#C8A96E',
    marginHorizontal: 20,
    marginBottom: 12,
  },
  emptyBadges: {
    color: '#7A6A4E',
    textAlign: 'center',
    paddingHorizontal: 40,
    fontSize: moderateScale(14, 0.3),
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
  badgeIcon: { fontSize: moderateScale(32, 0.3), marginBottom: 6 },
  badgeIconImg: { width: scale(56), height: scale(56), marginBottom: verticalScale(6) },
  badgeName: { fontSize: moderateScale(11, 0.3), color: '#C8A96E', textAlign: 'center' },
  changePwdButton: {
    alignSelf: 'center',
    marginBottom: 16,
    paddingVertical: Platform.OS === 'android' ? moderateScale(7) : moderateScale(10),
    paddingHorizontal: Platform.OS === 'android' ? moderateScale(18) : moderateScale(24),
    borderRadius: moderateScale(10),
    borderWidth: 1,
    borderColor: '#3A2A10',
    backgroundColor: '#1E1408',
  },
  changePwdText: { color: '#C8A96E', fontSize: moderateScale(15, 0.3) },
  restoreRow: { alignItems: 'center', justifyContent: 'center', marginTop: verticalScale(8) },
  restoreText: { color: '#7A6A4E', fontFamily: 'Cinzel', fontSize: moderateScale(14, 0.3), textDecorationLine: 'underline' },
  signOutButton: {
    margin: scale(20),
    marginTop: Platform.OS === 'ios' ? verticalScale(40) : verticalScale(30),
    padding: Platform.OS === 'android' ? moderateScale(10) : moderateScale(14),
    borderRadius: moderateScale(12),
    borderWidth: 1,
    borderColor: '#8B0000',
    alignItems: 'center',
  },
  signOutText: { color: '#CC4444', fontSize: moderateScale(16, 0.3) },
  deleteButton: {
    marginHorizontal: scale(20),
    marginBottom: verticalScale(12),
    padding: Platform.OS === 'android' ? moderateScale(10) : moderateScale(14),
    borderRadius: moderateScale(12),
    borderWidth: 1,
    borderColor: '#5A0000',
    alignItems: 'center',
  },
  // #883333 sur ce fond quasi noir tombait à ~2,4:1 de contraste (bien sous le minimum WCAG
  // AA de 4,5:1) — remonté à #CC4444, déjà utilisé ailleurs dans l'app (ex. DrinkDetailScreen)
  // pour les actions destructives, ce qui garde la cohérence de palette.
  deleteText: { color: '#CC4444', fontSize: moderateScale(14, 0.3) },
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
    fontSize: moderateScale(18, 0.3),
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
    fontSize: moderateScale(15, 0.3),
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
    fontSize: moderateScale(15, 0.3),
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
  modalCancelText: { color: '#7A6A4E', fontSize: moderateScale(15, 0.3) },
  modalConfirm: {
    flex: 1,
    padding: 12,
    borderRadius: 10,
    backgroundColor: '#C8A96E',
    alignItems: 'center',
  },
  modalConfirmText: { color: '#0D0A05', fontSize: moderateScale(15, 0.3), fontWeight: '600' },
  modalHint: { color: '#7A6A4E', fontSize: moderateScale(13, 0.3), textAlign: 'center', marginBottom: 8 },
  modalEmail: { color: '#C8A96E', fontSize: moderateScale(14, 0.3), textAlign: 'center', marginBottom: 20 },
});
