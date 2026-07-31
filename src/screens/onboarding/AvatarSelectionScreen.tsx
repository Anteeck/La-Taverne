import React, { useState, useRef, useEffect } from 'react';
import {
  Text, TouchableOpacity, StyleSheet, View,
  ImageBackground, Image, ScrollView, Dimensions, ActivityIndicator, Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';
import { useLang } from '../../contexts/LanguageContext';
import { AVATAR_KEYS, getAvatarSource } from '../../lib/avatars';
import { RootStackParamList } from '../../navigation';

type Props = {
  navigation?: NativeStackNavigationProp<RootStackParamList, 'AvatarSelection'>;
};

const { width } = Dimensions.get('window');
const COLS = 4;
const AVATAR_W = (width - 48 - (COLS - 1) * 10) / COLS;
const AVATAR_H = AVATAR_W * (530 / 471);

export default function AvatarSelectionScreen({ navigation }: Props) {
  const { user, profile, patchProfile } = useAuth();
  const { t } = useLang();
  const [selected, setSelected] = useState(AVATAR_KEYS[0]);
  const [saving, setSaving] = useState(false);
  const isFirstTime = useRef(!profile?.avatar_url);

  useEffect(() => {
    if (isFirstTime.current && profile?.avatar_url) {
      navigation?.navigate('Tutorial');
    }
  }, [profile?.avatar_url]);

  async function handleConfirm() {
    const userId = profile?.id ?? user?.id;
    if (!userId) { Alert.alert('Erreur', 'Utilisateur introuvable'); return; }
    setSaving(true);
    const pseudo = profile?.pseudo ?? (user as any)?.user_metadata?.pseudo ?? '';
    const { error } = await supabase
      .from('profiles')
      .upsert({ id: userId, pseudo, avatar_url: selected }, { onConflict: 'id' })
      .select();
    if (error) {
      Alert.alert('Erreur RLS', error.message);
      setSaving(false);
      return;
    }
    setSaving(false);
    patchProfile({ avatar_url: selected });
    if (navigation?.canGoBack()) {
      navigation.goBack();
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

  header: { alignItems: 'center', paddingTop: 24, paddingBottom: 10, paddingHorizontal: 24 },
  title: {
    fontSize: 22, fontFamily: 'Cinzel-Bold',
    color: '#C8A96E', letterSpacing: 3, marginBottom: 8, textAlign: 'center',
  },
  divider: { width: 50, height: 1, backgroundColor: '#C8A96E', opacity: 0.4, marginBottom: 8 },
  subtitle: { fontSize: 12, fontFamily: 'Cinzel', color: 'rgba(245,236,215,0.55)', textAlign: 'center' },

  previewWrap: { alignItems: 'center', marginVertical: 10 },
  previewRing: {
    width: 130, height: Math.round(130 * (530 / 471)),
    marginBottom: 6,
  },
  previewImg: { width: '100%', height: '100%' },
  previewName: { fontSize: 13, fontFamily: 'Cinzel-Bold', color: '#F5ECD7', letterSpacing: 1 },

  scroll: { flex: 1 },
  grid: {
    flexDirection: 'row', flexWrap: 'wrap',
    paddingHorizontal: 24, gap: 10, paddingBottom: 8,
  },

  avatarBtn: { width: AVATAR_W, height: AVATAR_H },
  avatarImg: { width: '100%', height: '100%' },
  checkBadge: {
    position: 'absolute', bottom: 4, right: 4,
    width: 20, height: 20, borderRadius: 10,
    backgroundColor: '#C8A96E', alignItems: 'center', justifyContent: 'center',
  },
  checkText: { fontSize: 11, color: '#0D0A05', fontWeight: 'bold' },

  confirmBtn: {
    marginHorizontal: 24, marginBottom: 16, marginTop: 8,
    borderRadius: 14, backgroundColor: '#C8A96E',
    borderWidth: 1, borderColor: '#8B6914',
    paddingVertical: 15, alignItems: 'center',
  },
  confirmText: {
    fontSize: 15, fontFamily: 'Cinzel-Bold',
    color: '#0D0A05', letterSpacing: 0.5,
  },
});
