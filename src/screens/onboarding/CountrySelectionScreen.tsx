import React, { useState } from 'react';
import { TouchableOpacity, StyleSheet, View,
  ImageBackground, Dimensions, Image,
} from 'react-native';
import { Text } from '../../components/Text';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../navigation';
import { useCountry, CountryCode } from '../../contexts/CountryContext';
import { useAuth } from '../../contexts/AuthContext';
import { supabase } from '../../lib/supabase';
import { useTaverneAlert } from '../../contexts/TaverneAlertContext';
import { useLang } from '../../contexts/LanguageContext';
import { translateCountry } from '../../lib/countries';
import { scale, verticalScale, moderateScale } from '../../lib/responsive';
import { withTimeout } from '../../lib/withTimeout';

const { width } = Dimensions.get('window');

// label/desc résolus au rendu (translateCountry + t()), pas figés en français ici — code reste
// la valeur stockée en base (country/chosen_world), jamais traduite. Signalé le 10/09/2026.
const COUNTRIES: { code: CountryCode; flag: string }[] = [
  { code: 'France',   flag: '🇫🇷' },
  { code: 'Belgique', flag: '🇧🇪' },
];

type Props = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'CountrySelection'>;
};

export default function CountrySelectionScreen({ navigation }: Props) {
  const { country, countryChosen, chooseCountry } = useCountry();
  const { profile, profileLoading, patchProfile } = useAuth();
  const { t, lang } = useLang();
  const showAlert = useTaverneAlert();
  const [selected, setSelected] = useState<CountryCode | null>(country);
  const [saving, setSaving] = useState(false);

  async function handleConfirm() {
    if (!selected || saving) return;
    setSaving(true);
    const canGoBack = navigation.canGoBack();
    try {
      // La confirmation Supabase doit réussir avant de marquer le pays "choisi" en local
      // (chooseCountry écrit dans AsyncStorage) — sinon une coupure réseau ici laissait l'app
      // penser le pays acquis alors que profiles.country n'avait jamais été écrit, ce qui
      // pouvait débloquer un badge "pays exclusif" pour un pays jamais vraiment enregistré.
      if (profile) {
        // withTimeout : cet écran n'a pas de bouton retour au tout premier onboarding — sans
        // borne, une coupure réseau ici laissait saving=true à vie, figeant le seul bouton de
        // l'écran indéfiniment. Audit résilience réseau du 07/09/2026.
        const { error } = await withTimeout(
          Promise.resolve(supabase.from('profiles').update({ country: selected }).eq('id', profile.id)),
          12000,
        );
        if (error) { showAlert(t('error'), t('saveCountryError')); return; }
        patchProfile({ country: selected });
      }
      await chooseCountry(selected);
      if (canGoBack) navigation.goBack();
      else navigation.navigate('AvatarSelection');
    } catch { showAlert(t('error'), t('genericErrorRetry')); }
    finally { setSaving(false); }
  }

  return (
    <ImageBackground source={require('../../../assets/Taverne.jpg')} style={styles.bg} resizeMode="cover">
      <View style={styles.overlay} />
      <SafeAreaView style={styles.safe}>
        {countryChosen && navigation.canGoBack() && (
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn} accessibilityRole="button" accessibilityLabel={t('back')}>
            <Text style={styles.backText}>←</Text>
          </TouchableOpacity>
        )}
        <View style={styles.header}>
          <Image source={require('../../../assets/Lantern.png')} style={styles.lantern} resizeMode="contain" />
          <Text style={styles.title}>{t('whereFromTitle')}</Text>
          <Text style={styles.subtitle}>{t('chooseRegionSubtitle')}</Text>
        </View>

        <View style={styles.cards}>
          {COUNTRIES.map((c) => {
            const countryLabel = translateCountry(c.code, lang) ?? c.code;
            return (
              <TouchableOpacity
                key={c.code}
                style={[styles.card, selected === c.code && styles.cardSelected]}
                onPress={() => setSelected(c.code)}
                activeOpacity={0.8}
              >
                <Text style={styles.flag}>{c.flag}</Text>
                <Text style={[styles.cardLabel, selected === c.code && styles.cardLabelSelected]}>{countryLabel}</Text>
                <Text style={styles.cardDesc}>{t('exclusiveBadgesDesc').replace('{country}', countryLabel)}</Text>
                {selected === c.code && <View style={styles.cardCheck}><Text style={styles.cardCheckText}>✓</Text></View>}
              </TouchableOpacity>
            );
          })}
        </View>

        <TouchableOpacity
          style={[styles.confirmBtn, (!selected || saving || profileLoading) && styles.confirmBtnDisabled]}
          onPress={handleConfirm}
          disabled={!selected || saving || profileLoading}
          activeOpacity={0.85}
        >
          <Text style={styles.confirmText}>{saving ? t('savingEllipsis') : t('continueBtn')}</Text>
        </TouchableOpacity>
      </SafeAreaView>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  bg: { flex: 1 },
  overlay: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(5,2,0,0.72)' },
  safe: { flex: 1, alignItems: 'center', justifyContent: 'space-between', paddingVertical: verticalScale(32), paddingHorizontal: scale(24) },
  backBtn: { position: 'absolute', top: verticalScale(36), left: scale(16), padding: moderateScale(8), zIndex: 10 },
  backText: { color: '#C8A96E', fontSize: moderateScale(24, 0.3) },

  header: { alignItems: 'center', gap: moderateScale(12) },
  lantern: { width: scale(60), height: scale(80), opacity: 0.9 },
  title: { fontFamily: 'Cinzel-Bold', fontSize: moderateScale(26, 0.3), color: '#C8A96E', letterSpacing: 2, textAlign: 'center' },
  subtitle: { fontFamily: 'Cinzel', fontSize: moderateScale(13, 0.3), color: '#F5ECD7', textAlign: 'center', lineHeight: verticalScale(20), opacity: 0.85 },

  cards: { flexDirection: 'row', gap: moderateScale(16), width: '100%', justifyContent: 'center' },
  card: {
    width: (width - scale(64)) / 2,
    backgroundColor: 'rgba(26,14,4,0.85)',
    borderRadius: moderateScale(16), borderWidth: 1.5, borderColor: '#4A3520',
    paddingVertical: moderateScale(28), paddingHorizontal: moderateScale(12),
    alignItems: 'center', gap: moderateScale(10),
  },
  cardSelected: { borderColor: '#C8A96E', backgroundColor: 'rgba(200,169,110,0.12)' },
  flag: { fontSize: moderateScale(52, 0.3) },
  cardLabel: { fontFamily: 'Cinzel-Bold', fontSize: moderateScale(16, 0.3), color: '#F5ECD7', textAlign: 'center' },
  cardLabelSelected: { color: '#C8A96E' },
  cardDesc: { fontFamily: 'Cinzel', fontSize: moderateScale(10, 0.3), color: '#7A6A4E', textAlign: 'center', lineHeight: verticalScale(14) },
  cardCheck: {
    position: 'absolute', top: scale(10), right: scale(10),
    width: scale(22), height: scale(22), borderRadius: scale(11),
    backgroundColor: '#C8A96E', alignItems: 'center', justifyContent: 'center',
  },
  cardCheckText: { color: '#0D0A05', fontSize: moderateScale(12, 0.3), fontWeight: 'bold' },

  confirmBtn: {
    backgroundColor: '#C8A96E', borderRadius: moderateScale(14), paddingVertical: moderateScale(16),
    width: '100%', alignItems: 'center', borderWidth: 1, borderColor: '#8B6914',
  },
  confirmBtnDisabled: { opacity: 0.35 },
  confirmText: { fontFamily: 'Cinzel-Bold', fontSize: moderateScale(16, 0.3), color: '#0D0A05', letterSpacing: 1 },
});
