import React, { useState, useRef, useEffect } from 'react';
import { TouchableOpacity, StyleSheet, View,
  ImageBackground, Image, ScrollView, Dimensions, ActivityIndicator,
} from 'react-native';
import { Text } from '../../components/Text';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';
import { useLang } from '../../contexts/LanguageContext';
import { AVATAR_KEYS, getAvatarSource } from '../../lib/avatars';
import { RootStackParamList } from '../../navigation';
import { useTaverneAlert } from '../../contexts/TaverneAlertContext';
import { scale, verticalScale, moderateScale } from '../../lib/responsive';
import { withTimeout } from '../../lib/withTimeout';

type Props = {
  navigation?: NativeStackNavigationProp<RootStackParamList, 'AvatarSelection'>;
};

const { width } = Dimensions.get('window');
const COLS = 4;
const AVATAR_W = (width - scale(48) - (COLS - 1) * scale(10)) / COLS;
const AVATAR_H = AVATAR_W * (530 / 471);

export default function AvatarSelectionScreen({ navigation }: Props) {
  const showAlert = useTaverneAlert();
  const { user, profile, patchProfile } = useAuth();
  const { t } = useLang();
  // Quand cet écran sert à CHANGER un avatar déjà choisi (accès depuis ProfileScreen), sans
  // ça la présélection démarrait toujours sur AVATAR_KEYS[0] au lieu du vrai avatar actuel —
  // un utilisateur qui tapait "Confirmer" sans rien changer se retrouvait avec son avatar
  // silencieusement remplacé par le premier de la liste.
  const [selected, setSelected] = useState(
    profile?.avatar_url && AVATAR_KEYS.includes(profile.avatar_url) ? profile.avatar_url : AVATAR_KEYS[0]
  );
  const [saving, setSaving] = useState(false);
  const isFirstTime = useRef(!profile?.avatar_url);
  const shouldNavigateTutorial = useRef(false);

  useEffect(() => {
    if (shouldNavigateTutorial.current && profile?.avatar_url) {
      shouldNavigateTutorial.current = false;
      navigation?.navigate('Tutorial');
    }
  }, [profile?.avatar_url]);

  async function handleConfirm() {
    const userId = profile?.id ?? user?.id;
    if (!userId) { showAlert(t('error'), t('userNotFoundMsg')); return; }
    setSaving(true);
    try {
      // withTimeout : cet écran n'a AUCUN bouton retour lors du tout premier onboarding —
      // sans borne, une coupure réseau en plein appel laissait saving=true à vie, figeant le
      // seul bouton de l'écran indéfiniment (le nouvel utilisateur n'avait plus aucune sortie
      // possible sans tuer l'app). Audit résilience réseau du 07/09/2026.
      const { error } = await withTimeout(
        Promise.resolve(supabase.from('profiles').update({ avatar_url: selected }).eq('id', userId)),
        12000,
      );
      if (error) { showAlert(t('error'), error.message); return; }
      if (isFirstTime.current) {
        shouldNavigateTutorial.current = true;
        patchProfile({ avatar_url: selected });
      } else {
        patchProfile({ avatar_url: selected });
        if (navigation?.canGoBack()) navigation.goBack();
      }
    } catch (e: any) {
      showAlert(t('error'), e?.name === 'TimeoutError' ? t('saveError') : (e?.message ?? t('saveError')));
    } finally {
      setSaving(false);
    }
  }

  return (
    <ImageBackground
      source={require('../../../assets/Taverne.jpg')}
      style={styles.container}
      resizeMode="cover"
    >
      <View style={[StyleSheet.absoluteFill, styles.overlay]} />
      <SafeAreaView style={styles.safe}>

        <View style={styles.header}>
          <Text style={styles.title}>{t('chooseAvatar')}</Text>
          <View style={styles.divider} />
          <Text style={styles.subtitle}>{t('chooseAvatarSub')}</Text>
        </View>

        {/* Prévisualisation */}
        <View style={styles.previewWrap}>
          <View style={styles.previewRing}>
            <Image source={getAvatarSource(selected)} style={styles.previewImg} />
          </View>
          <Text style={styles.previewName}>{profile?.pseudo?.toUpperCase()}</Text>
        </View>

        {/* Grille */}
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.grid}
          showsVerticalScrollIndicator={false}
        >
          {AVATAR_KEYS.map((key) => {
            const isSelected = key === selected;
            return (
              <TouchableOpacity
                key={key}
                style={styles.avatarBtn}
                onPress={() => setSelected(key)}
                activeOpacity={0.75}
              >
                <Image source={getAvatarSource(key)} style={styles.avatarImg} />
                {isSelected && <View style={styles.checkBadge}><Text style={styles.checkText}>✓</Text></View>}
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {/* Bouton confirmer */}
        <TouchableOpacity
          style={styles.confirmBtn}
          onPress={handleConfirm}
          disabled={saving}
          activeOpacity={0.85}
        >
          {saving ? (
            <ActivityIndicator color="#0D0A05" />
          ) : (
            <Text style={styles.confirmText}>{t('confirmAvatar')}</Text>
          )}
        </TouchableOpacity>

      </SafeAreaView>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  overlay: { backgroundColor: 'rgba(5,2,0,0.72)' },
  safe: { flex: 1 },

  header: { alignItems: 'center', paddingTop: verticalScale(24), paddingBottom: verticalScale(10), paddingHorizontal: scale(24) },
  title: {
    fontSize: moderateScale(22, 0.3), fontFamily: 'Cinzel-Bold',
    color: '#C8A96E', letterSpacing: 3, marginBottom: verticalScale(8), textAlign: 'center',
  },
  divider: { width: scale(50), height: 1, backgroundColor: '#C8A96E', opacity: 0.4, marginBottom: verticalScale(8) },
  subtitle: { fontSize: moderateScale(12, 0.3), fontFamily: 'Cinzel', color: 'rgba(245,236,215,0.55)', textAlign: 'center' },

  previewWrap: { alignItems: 'center', marginVertical: verticalScale(10) },
  previewRing: {
    width: scale(130), height: Math.round(scale(130) * (530 / 471)),
    marginBottom: verticalScale(6),
  },
  previewImg: { width: '100%', height: '100%' },
  previewName: { fontSize: moderateScale(13, 0.3), fontFamily: 'Cinzel-Bold', color: '#F5ECD7', letterSpacing: 1 },

  scroll: { flex: 1 },
  grid: {
    flexDirection: 'row', flexWrap: 'wrap',
    paddingHorizontal: scale(24), gap: moderateScale(10), paddingBottom: verticalScale(8),
  },

  avatarBtn: { width: AVATAR_W, height: AVATAR_H },
  avatarImg: { width: '100%', height: '100%' },
  checkBadge: {
    position: 'absolute', bottom: scale(4), right: scale(4),
    width: scale(20), height: scale(20), borderRadius: scale(10),
    backgroundColor: '#C8A96E', alignItems: 'center', justifyContent: 'center',
  },
  checkText: { fontSize: moderateScale(11, 0.3), color: '#0D0A05', fontWeight: 'bold' },

  confirmBtn: {
    marginHorizontal: scale(24), marginBottom: verticalScale(16), marginTop: verticalScale(8),
    borderRadius: moderateScale(14), backgroundColor: '#C8A96E',
    borderWidth: 1, borderColor: '#8B6914',
    paddingVertical: moderateScale(15), alignItems: 'center',
  },
  confirmText: {
    fontSize: moderateScale(15, 0.3), fontFamily: 'Cinzel-Bold',
    color: '#0D0A05', letterSpacing: 0.5,
  },
});
