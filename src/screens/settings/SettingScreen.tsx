import React, { useState, useRef } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, Switch,
  ImageBackground, Image, Alert, Dimensions,
  Animated, ScrollView, Easing, Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../navigation';
import { supabase } from '../../lib/supabase';
import { useLang } from '../../contexts/LanguageContext';
import { useAuth } from '../../contexts/AuthContext';
import { useCountry } from '../../contexts/CountryContext';
import { isCreatorAccount } from '../../lib/creator';
import { useAudio } from '../../contexts/AudioContext';
import { ACTIVE_LANGUAGES } from '../../config/languages';

const LANG_ITEM_H = 37;
const LANG_LIST_H = ACTIVE_LANGUAGES.length * LANG_ITEM_H;

const { width } = Dimensions.get('window');
const CARD_W = width * 0.95;
const CARD_H = CARD_W * 1.32;

type Props = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'Settings'>;
};

export default function SettingScreen({ navigation }: Props) {
  const { lang, chooseLang, t } = useLang();
  const { user } = useAuth();
  const { country } = useCountry();
  const isCreator = isCreatorAccount(user?.email);
  const { soundEnabled, setSoundEnabled } = useAudio();
  const [notifications, setNotifications] = useState(true);
  const [showLangPicker, setShowLangPicker] = useState(false);
  const langAnim = useRef(new Animated.Value(0)).current;

  const currentLang = ACTIVE_LANGUAGES.find(l => l.code === lang) ?? ACTIVE_LANGUAGES[0];

  const langHeight = langAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, LANG_LIST_H],
  });

  function toggleLangPicker() {
    const next = !showLangPicker;
    setShowLangPicker(next);
    Animated.timing(langAnim, {
      toValue: next ? 1 : 0,
      duration: next ? 350 : 250,
      easing: next ? Easing.out(Easing.cubic) : Easing.in(Easing.cubic),
      useNativeDriver: false,
    }).start();
  }


  async function handleLogout() {
    Alert.alert(t('signOutTitle'), t('settingsLogoutConfirm'), [
      { text: t('cancel'), style: 'cancel' },
      { text: t('signOut'), style: 'destructive', onPress: () => supabase.auth.signOut() },
    ]);
  }


  return (
    <ImageBackground source={require('../../../assets/Taverne.jpg')} style={styles.container} resizeMode="cover">
      <View style={[StyleSheet.absoluteFill, styles.overlay]} />
      <SafeAreaView style={styles.safe}>

        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Text style={styles.backText}>←</Text>
        </TouchableOpacity>

        <ImageBackground
          source={require('../../../assets/Setting_page.png')}
          style={styles.card}
          resizeMode="stretch"
          imageStyle={styles.cardImage}
        >
          {/* Contenu — commence après le titre "PARAMÈTRES" */}
          <View style={styles.cardContent}>

            {/* Groupe des 5 lignes */}
            <View style={styles.rowsGroup}>
              <TouchableOpacity style={styles.row} onPress={toggleLangPicker}>
                <Image source={require('../../../assets/Languages_button.png')} style={styles.rowIconImg} resizeMode="contain" />
                <View style={styles.rowInfo}>
                  <Text style={styles.rowLabel}>{t('settingsLang')}</Text>
                </View>
                <Text style={styles.rowValue}>{currentLang.flag} {currentLang.native}</Text>
                <Text style={styles.rowChevron}>{showLangPicker ? '∧' : '∨'}</Text>
              </TouchableOpacity>

              <View style={{ overflow: 'hidden' }}>
                <Animated.View style={{ height: langHeight }}>
                  <ScrollView style={styles.langList} showsVerticalScrollIndicator={true}
                    indicatorStyle="white"
                    persistentScrollbar={true} scrollEnabled>
                    {ACTIVE_LANGUAGES.map(l => (
                      <TouchableOpacity
                        key={l.code}
                        style={[styles.langItem, lang === l.code && styles.langItemActive]}
                        onPress={() => { chooseLang(l.code); toggleLangPicker(); }}
                      >
                        <Text style={styles.langItemText}>{l.flag}  {l.native}</Text>
                        {lang === l.code && <Text style={styles.langCheck}>✓</Text>}
                      </TouchableOpacity>
                    ))}
                  </ScrollView>
                </Animated.View>
              </View>

              <View style={[styles.row, Platform.OS === 'ios' && { marginTop: -6 }]}>
                <Image source={require('../../../assets/Notifications_button.png')} style={styles.rowIconImg} resizeMode="contain" />
                <View style={styles.rowInfo}>
                  <Text style={styles.rowLabel}>{t('settingsNotif')}</Text>
                </View>
                <Switch value={notifications} onValueChange={setNotifications}
                  trackColor={{ false: '#3A2A10', true: '#C8860A' }}
                  thumbColor={notifications ? '#F5A623' : '#888'}
                  style={Platform.OS === 'android' ? { transform: [{ scale: 1.3 }, { translateX: -8 }] } : undefined} />
              </View>

              <View style={styles.row}>
                <Image source={require('../../../assets/Sound_button.png')} style={styles.rowIconImg} resizeMode="contain" />
                <View style={styles.rowInfo}>
                  <Text style={styles.rowLabel}>{t('settingsSound')}</Text>
                </View>
                <Switch value={soundEnabled} onValueChange={setSoundEnabled}
                  trackColor={{ false: '#3A2A10', true: '#C8860A' }}
                  thumbColor={soundEnabled ? '#F5A623' : '#888'}
                  style={Platform.OS === 'android' ? { transform: [{ scale: 1.3 }, { translateX: -8 }] } : undefined} />
              </View>

              <TouchableOpacity style={styles.row} onPress={() => navigation.navigate('Profile')}>
                <Image source={require('../../../assets/Profil_button.png')} style={styles.rowIconImg} resizeMode="contain" />
                <View style={styles.rowInfo}>
                  <Text style={styles.rowLabel}>{t('settingsAccount')}</Text>
                </View>
                <Text style={styles.rowChevron}>›</Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.row} onPress={() => navigation.navigate('CountrySelection')}>
                <Text style={styles.rowIconEmoji}>{country === 'France' ? '🇫🇷' : country === 'Belgique' ? '🇧🇪' : '🌍'}</Text>
                <View style={styles.rowInfo}>
                  <Text style={styles.rowLabel}>Pays</Text>
                </View>
                <Text style={styles.rowValue}>{country ?? '—'}</Text>
                <Text style={styles.rowChevron}>›</Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.row}>
                <Image source={require('../../../assets/Contact_button.png')} style={styles.rowIconImg} resizeMode="contain" />
                <View style={styles.rowInfo}>
                  <Text style={styles.rowLabel}>{t('settingsContact')}</Text>
                </View>
                <Text style={styles.rowChevron}>›</Text>
              </TouchableOpacity>

            </View>

            {/* Bouton disconnect */}
            <TouchableOpacity style={styles.logoutRow} onPress={handleLogout}>
              <View style={styles.disconnectWrap}>
                <Image source={require('../../../assets/Disconnect_button.png')} style={styles.disconnectBtn} resizeMode="contain" />
                <Text style={styles.disconnectText}>{t('signOut')}</Text>
              </View>
            </TouchableOpacity>

          </View>
        </ImageBackground>

        <Text style={styles.pageTitle}>{t('settingsTitle')}</Text>

      </SafeAreaView>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  overlay: { backgroundColor: 'rgba(5,2,0,0.55)' },
  safe: { flex: 1, alignItems: 'center', justifyContent: 'center' },

  backBtn: { position: 'absolute', top: 36, left: 16, padding: 8, zIndex: 10 },
  backText: { color: '#C8A96E', fontSize: 24 },
  pageTitle: { position: 'absolute', top: 268, left: 5, right: 0, textAlign: 'center', color: '#F5ECD7', fontSize: Platform.OS === 'android' ? 12 : 16, fontWeight: 'bold', letterSpacing: 3, textShadowColor: '#8B6914', textShadowOffset: { width: 1, height: 1 }, textShadowRadius: 2, zIndex: 10, transform: Platform.OS === 'android' ? [{ translateX: -2 }] : [] },

  card: { width: CARD_W, height: CARD_H },
  cardImage: { borderRadius: 12 },

  cardContent: { flex: 1, paddingHorizontal: 26, paddingTop: CARD_H * 0.20, paddingBottom: 16, justifyContent: 'space-between' },

  rowsGroup: { gap: 5, marginTop: Platform.OS === 'android' ? 22 : 30 },

  row: { flexDirection: 'row', alignItems: 'center', paddingVertical: 8, gap: 8, backgroundColor: 'rgba(0,0,0,0.15)', borderRadius: 8, paddingHorizontal: 10 },
  rowIcon: { fontSize: 16, width: 24, textAlign: 'center' },
  rowIconImg: { width: 28, height: 28 },
  rowIconEmoji: { fontSize: 22, width: 28, textAlign: 'center' },
  rowInfo: { flex: 1 },
  rowLabel: { color: '#F5ECD7', fontSize: Platform.OS === 'android' ? 10 : 12, fontWeight: '700', letterSpacing: 0.8 },
  rowValue: { color: '#C8A96E', fontSize: Platform.OS === 'android' ? 9 : 11 },
  rowChevron: { color: '#C8A96E', fontSize: Platform.OS === 'android' ? 13 : 16 },

  divider: { height: 5 },

  langList: { backgroundColor: 'rgba(10,5,0,0.92)', borderRadius: 8, marginBottom: 2 },
  langItem: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 12, paddingVertical: 8 },
  langItemActive: { backgroundColor: 'rgba(200,134,10,0.2)' },
  langItemText: { color: '#F5ECD7', fontSize: Platform.OS === 'android' ? 11 : 13 },
  langCheck: { color: '#C8860A', fontSize: Platform.OS === 'android' ? 12 : 14 },

  logoutRow: { alignItems: 'center', justifyContent: 'center' },
  disconnectWrap: { width: '95%', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', transform: [{ translateY: -20 }] },
  disconnectBtn: { width: '100%', height: 58 },
  disconnectText: { position: 'absolute', color: '#F5ECD7', fontSize: Platform.OS === 'android' ? 9 : 11, fontWeight: 'bold', letterSpacing: 0.8, paddingHorizontal: 8 },
});
