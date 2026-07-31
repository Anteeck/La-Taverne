import React, { useState } from 'react';
import {
  Text, TouchableOpacity, StyleSheet, View,
  ImageBackground, Dimensions, Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../navigation';
import { useCountry, CountryCode } from '../../contexts/CountryContext';
import { useAuth } from '../../contexts/AuthContext';
import { supabase } from '../../lib/supabase';

const { width } = Dimensions.get('window');

const COUNTRIES: { code: CountryCode; flag: string; label: string; desc: string }[] = [
  { code: 'France',   flag: '🇫🇷', label: 'France',   desc: 'Badges exclusifs France' },
  { code: 'Belgique', flag: '🇧🇪', label: 'Belgique', desc: 'Badges exclusifs Belgique' },
];

type Props = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'CountrySelection'>;
};

export default function CountrySelectionScreen({ navigation }: Props) {
  const { country, countryChosen, chooseCountry } = useCountry();
  const { profile, patchProfile } = useAuth();
  const [selected, setSelected] = useState<CountryCode | null>(country);

  async function handleConfirm() {
    if (!selected) return;
    await chooseCountry(selected);
    if (profile) {
      await supabase.from('profiles').update({ country: selected }).eq('id', profile.id);
      patchProfile({ country: selected });
    }
    if (navigation.canGoBack()) navigation.goBack();
    else navigation.navigate('AvatarSelection');
  }

  return (
    <ImageBackground source={require('../../../assets/Taverne.jpg')} style={styles.bg} resizeMode="cover">
      <View style={styles.overlay} />
      <SafeAreaView style={styles.safe}>
        {countryChosen && navigation.canGoBack() && (
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
            <Text style={styles.backText}>←</Text>
          </TouchableOpacity>
        )}
        <View style={styles.header}>
          <Image source={require('../../../assets/Lantern.png')} style={styles.lantern} resizeMode="contain" />
          <Text style={styles.title}>D'où viens-tu ?</Text>
          <Text style={styles.subtitle}>Choisis ta région pour débloquer{'\n'}des badges exclusifs</Text>
        </View>

        <View style={styles.cards}>
          {COUNTRIES.map((c) => (
            <TouchableOpacity
              key={c.code}
              style={[styles.card, selected === c.code && styles.cardSelected]}
              onPress={() => setSelected(c.code)}
              activeOpacity={0.8}
            >
              <Text style={styles.flag}>{c.flag}</Text>
              <Text style={[styles.cardLabel, selected === c.code && styles.cardLabelSelected]}>{c.label}</Text>
              <Text style={styles.cardDesc}>{c.desc}</Text>
              {selected === c.code && <View style={styles.cardCheck}><Text style={styles.cardCheckText}>✓</Text></View>}
            </TouchableOpacity>
          ))}
        </View>

        <TouchableOpacity
          style={[styles.confirmBtn, !selected && styles.confirmBtnDisabled]}
          onPress={handleConfirm}
          disabled={!selected}
          activeOpacity={0.85}
        >
          <Text style={styles.confirmText}>Continuer</Text>
        </TouchableOpacity>
      </SafeAreaView>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  bg: { flex: 1 },
  overlay: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(5,2,0,0.72)' },
  safe: { flex: 1, alignItems: 'center', justifyContent: 'space-between', paddingVertical: 32, paddingHorizontal: 24 },
  backBtn: { position: 'absolute', top: 36, left: 16, padding: 8, zIndex: 10 },
  backText: { color: '#C8A96E', fontSize: 24 },

  header: { alignItems: 'center', gap: 12 },
  lantern: { width: 60, height: 80, opacity: 0.9 },
  title: { fontFamily: 'Cinzel-Bold', fontSize: 26, color: '#C8A96E', letterSpacing: 2, textAlign: 'center' },
  subtitle: { fontFamily: 'Cinzel', fontSize: 13, color: '#F5ECD7', textAlign: 'center', lineHeight: 20, opacity: 0.85 },

  cards: { flexDirection: 'row', gap: 16, width: '100%', justifyContent: 'center' },
  card: {
    width: (width - 64) / 2,
    backgroundColor: 'rgba(26,14,4,0.85)',
    borderRadius: 16, borderWidth: 1.5, borderColor: '#4A3520',
    paddingVertical: 28, paddingHorizontal: 12,
    alignItems: 'center', gap: 10,
  },
  cardSelected: { borderColor: '#C8A96E', backgroundColor: 'rgba(200,169,110,0.12)' },
  flag: { fontSize: 52 },
  cardLabel: { fontFamily: 'Cinzel-Bold', fontSize: 16, color: '#F5ECD7', textAlign: 'center' },
  cardLabelSelected: { color: '#C8A96E' },
  cardDesc: { fontFamily: 'Cinzel', fontSize: 10, color: '#7A6A4E', textAlign: 'center', lineHeight: 14 },
  cardCheck: {
    position: 'absolute', top: 10, right: 10,
    width: 22, height: 22, borderRadius: 11,
    backgroundColor: '#C8A96E', alignItems: 'center', justifyContent: 'center',
  },
  cardCheckText: { color: '#0D0A05', fontSize: 12, fontWeight: 'bold' },

  confirmBtn: {
    backgroundColor: '#C8A96E', borderRadius: 14, paddingVertical: 16,
    width: '100%', alignItems: 'center', borderWidth: 1, borderColor: '#8B6914',
  },
  confirmBtnDisabled: { opacity: 0.35 },
  confirmText: { fontFamily: 'Cinzel-Bold', fontSize: 16, color: '#0D0A05', letterSpacing: 1 },
});
