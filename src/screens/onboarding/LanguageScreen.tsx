import React, { useState } from 'react';
import {
  TouchableOpacity,
  StyleSheet,
  View,
  ImageBackground,
  ScrollView,
  Dimensions,
} from 'react-native';
import { Text } from '../../components/Text';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useLang } from '../../contexts/LanguageContext';
import { RootStackParamList } from '../../navigation';
import { ACTIVE_LANGUAGES } from '../../config/languages';
import { scale, verticalScale, moderateScale } from '../../lib/responsive';

const CONTINUE_LABELS: Record<string, string> = {
  fr: 'Continuer en',
  en: 'Continue in',
  es: 'Continuar en',
  de: 'Weiter auf',
  it: 'Continua in',
  nl: 'Doorgaan in',
  pl: 'Kontynuuj w',
  sv: 'Fortsätt på',
  da: 'Fortsæt på',
  fi: 'Jatka kielellä',
  no: 'Fortsett på',
  cs: 'Pokračovat v',
  hu: 'Folytatás',
  ro: 'Continuați în',
  ru: 'Продолжить на',
};

const { width } = Dimensions.get('window');
const CARD_W = (width - scale(48) - scale(10)) / 2;

type Props = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'Language'>;
};

export default function LanguageScreen({ navigation }: Props) {
  const { chooseLang } = useLang();
  const [selected, setSelected] = useState('fr');

  function handleConfirm() {
    chooseLang(selected);
    if (navigation.canGoBack()) navigation.goBack();
  }

  const current = ACTIVE_LANGUAGES.find(l => l.code === selected) ?? ACTIVE_LANGUAGES[0];

  return (
    <ImageBackground
      source={require('../../../assets/Taverne.jpg')}
      style={styles.container}
      resizeMode="cover"
    >
      <View style={[StyleSheet.absoluteFill, styles.overlay]} />
      <SafeAreaView style={styles.safe}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.logoEmoji}>🍺</Text>
          <Text style={styles.title}>LA TAVERNE</Text>
          <View style={styles.divider} />
          <Text style={styles.subtitle}>
            Choisissez votre langue{'\n'}
            <Text style={styles.subtitleSub}>Choose your language</Text>
          </Text>
        </View>

        {/* Grid */}
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.grid}
          showsVerticalScrollIndicator={false}
        >
          {ACTIVE_LANGUAGES.map((lang) => {
            const isSelected = lang.code === selected;
            return (
              <TouchableOpacity
                key={lang.code}
                style={[styles.card, isSelected && styles.cardSelected]}
                onPress={() => setSelected(lang.code)}
                activeOpacity={0.75}
              >
                <Text style={styles.flag}>{lang.flag}</Text>
                <Text style={[styles.langName, isSelected && styles.langNameSelected]} numberOfLines={1} adjustsFontSizeToFit>
                  {lang.native}
                </Text>
                {isSelected && (
                  <View style={styles.checkBadge}>
                    <Text style={styles.checkText}>✓</Text>
                  </View>
                )}
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {/* Confirm button */}
        <TouchableOpacity style={styles.confirmBtn} onPress={handleConfirm} activeOpacity={0.85}>
          <View style={styles.confirmInner}>
            <Text style={styles.confirmFlag}>{current.flag}</Text>
            <Text style={styles.confirmText}>{CONTINUE_LABELS[selected] ?? 'Continue in'} {current.native}</Text>
          </View>
        </TouchableOpacity>
      </SafeAreaView>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  overlay: { backgroundColor: 'rgba(5,2,0,0.72)' },
  safe: { flex: 1 },

  header: {
    alignItems: 'center',
    paddingTop: verticalScale(28),
    paddingBottom: verticalScale(16),
    paddingHorizontal: scale(24),
  },
  logoEmoji: { fontSize: moderateScale(36, 0.3), marginBottom: verticalScale(6) },
  title: {
    fontSize: moderateScale(26, 0.3),
    fontFamily: 'Cinzel-Bold',
    color: '#C8A96E',
    letterSpacing: 4,
    marginBottom: verticalScale(8),
  },
  divider: {
    width: scale(60),
    height: 1,
    backgroundColor: '#C8A96E',
    opacity: 0.4,
    marginBottom: verticalScale(10),
  },
  subtitle: {
    fontSize: moderateScale(14, 0.3),
    fontFamily: 'Cinzel',
    color: '#F5ECD7',
    textAlign: 'center',
    lineHeight: verticalScale(22),
  },
  subtitleSub: {
    color: 'rgba(200,169,110,0.6)',
    fontSize: moderateScale(12, 0.3),
  },

  scroll: { flex: 1 },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: scale(24),
    gap: moderateScale(10),
    paddingBottom: verticalScale(8),
  },

  card: {
    width: CARD_W,
    flexDirection: 'row',
    alignItems: 'center',
    gap: moderateScale(7),
    paddingVertical: moderateScale(12),
    paddingHorizontal: moderateScale(10),
    borderRadius: moderateScale(12),
    backgroundColor: 'rgba(26,16,8,0.85)',
    borderWidth: 1,
    borderColor: 'rgba(200,169,110,0.2)',
  },
  cardSelected: {
    borderColor: '#C8A96E',
    backgroundColor: 'rgba(200,169,110,0.15)',
  },
  flag: { fontSize: moderateScale(22, 0.3) },
  langName: {
    flex: 1,
    fontSize: moderateScale(13, 0.3),
    fontFamily: 'Cinzel',
    color: 'rgba(245,236,215,0.5)',
    flexShrink: 1,
  },
  langNameSelected: { color: '#C8A96E', fontFamily: 'Cinzel-Bold' },
  checkBadge: {
    width: scale(18),
    height: scale(18),
    borderRadius: scale(9),
    backgroundColor: '#C8A96E',
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkText: { fontSize: moderateScale(10, 0.3), color: '#0D0A05', fontWeight: 'bold' },

  confirmBtn: {
    marginHorizontal: scale(24),
    marginBottom: verticalScale(16),
    marginTop: verticalScale(8),
    borderRadius: moderateScale(14),
    overflow: 'hidden',
    backgroundColor: '#C8A96E',
    borderWidth: 1,
    borderColor: '#8B6914',
  },
  confirmInner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: moderateScale(15),
    gap: moderateScale(10),
  },
  confirmFlag: { fontSize: moderateScale(22, 0.3) },
  confirmText: {
    fontSize: moderateScale(15, 0.3),
    fontFamily: 'Cinzel-Bold',
    color: '#0D0A05',
    letterSpacing: 0.5,
  },
});
