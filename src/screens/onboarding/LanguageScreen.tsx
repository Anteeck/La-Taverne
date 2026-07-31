import React, { useState } from 'react';
import {
  Text,
  TouchableOpacity,
  StyleSheet,
  View,
  ImageBackground,
  ScrollView,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useLang } from '../../contexts/LanguageContext';
import { RootStackParamList } from '../../navigation';
import { ACTIVE_LANGUAGES } from '../../config/languages';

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
const CARD_W = (width - 48 - 10) / 2;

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
    paddingTop: 28,
    paddingBottom: 16,
    paddingHorizontal: 24,
  },
  logoEmoji: { fontSize: 36, marginBottom: 6 },
  title: {
    fontSize: 26,
    fontFamily: 'Cinzel-Bold',
    color: '#C8A96E',
    letterSpacing: 4,
    marginBottom: 8,
  },
  divider: {
    width: 60,
    height: 1,
    backgroundColor: '#C8A96E',
    opacity: 0.4,
    marginBottom: 10,
  },
  subtitle: {
    fontSize: 14,
    fontFamily: 'Cinzel',
    color: '#F5ECD7',
    textAlign: 'center',
    lineHeight: 22,
  },
  subtitleSub: {
    color: 'rgba(200,169,110,0.6)',
    fontSize: 12,
  },

  scroll: { flex: 1 },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 24,
    gap: 10,
    paddingBottom: 8,
  },

  card: {
    width: CARD_W,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    paddingVertical: 12,
    paddingHorizontal: 10,
    borderRadius: 12,
    backgroundColor: 'rgba(26,16,8,0.85)',
    borderWidth: 1,
    borderColor: 'rgba(200,169,110,0.2)',
  },
  cardSelected: {
    borderColor: '#C8A96E',
    backgroundColor: 'rgba(200,169,110,0.15)',
  },
  flag: { fontSize: 22 },
  langName: {
    flex: 1,
    fontSize: 13,
    fontFamily: 'Cinzel',
    color: 'rgba(245,236,215,0.5)',
    flexShrink: 1,
  },
  langNameSelected: { color: '#C8A96E', fontFamily: 'Cinzel-Bold' },
  checkBadge: {
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: '#C8A96E',
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkText: { fontSize: 10, color: '#0D0A05', fontWeight: 'bold' },

  confirmBtn: {
    marginHorizontal: 24,
    marginBottom: 16,
    marginTop: 8,
    borderRadius: 14,
    overflow: 'hidden',
    backgroundColor: '#C8A96E',
    borderWidth: 1,
    borderColor: '#8B6914',
  },
  confirmInner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 15,
    gap: 10,
  },
  confirmFlag: { fontSize: 22 },
  confirmText: {
    fontSize: 15,
    fontFamily: 'Cinzel-Bold',
    color: '#0D0A05',
    letterSpacing: 0.5,
  },
});
