import React, { useEffect, useRef, useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import { Image, View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { Asset } from 'expo-asset';
import * as Font from 'expo-font';
import * as SplashScreen from 'expo-splash-screen';

SplashScreen.preventAutoHideAsync();
import * as Linking from 'expo-linking';
import { useAudioPlayer, setAudioModeAsync } from 'expo-audio';
import { AuthProvider } from './src/contexts/AuthContext';
import { LanguageProvider } from './src/contexts/LanguageContext';
import { CountryProvider } from './src/contexts/CountryContext';
import { BadgeNotificationProvider } from './src/contexts/BadgeNotificationContext';
import { AudioProvider, useAudio } from './src/contexts/AudioContext';
import Navigation from './src/navigation';
import { supabase } from './src/lib/supabase';

const PRELOAD = [
  // Shared / WorldSelection
  require('./assets/Taverne.jpg'),
  require('./assets/Banner_Taverne.png'),
  require('./assets/Lantern.png'),
  require('./assets/Setting_button.png'),
  require('./assets/World_button_beer.png'),
  require('./assets/World_button_Rhum.png'),
  require('./assets/World_button_whisky.png'),
  require('./assets/mascot-beer.png'),
  require('./assets/mascott_beer2.png'),
  require('./assets/mascot-rhum.png'),
  require('./assets/mascot-whisky.png'),
  // Settings
  require('./assets/Setting_page.png'),
  require('./assets/Languages_button.png'),
  require('./assets/Notifications_button.png'),
  require('./assets/Sound_button.png'),
  require('./assets/Profil_button.png'),
  require('./assets/Contact_button.png'),
  require('./assets/Disconnect_button.png'),
  // Rum world
  require('./assets/Background_rhum.png'),
  require('./assets/scan_rum.png'),
  require('./assets/Button_rhum.png'),
  require('./assets/mascot_rum2.png'),
  require('./assets/Glass_of_rum.png'),
  require('./assets/Pack_of_rum.png'),
  require('./assets/Parchment.png'),
  require('./assets/Statistics.png'),
  require('./assets/Camenbert.png'),
  require('./assets/Quests.png'),
  // Beer world
  require('./assets/Background_beer.png'),
  require('./assets/scan_picture.png'),
  require('./assets/name_of_beer.png'),
  require('./assets/brewery.png'),
  require('./assets/logo_houblon.png'),
  require('./assets/houblon.png'),
  require('./assets/earth.png'),
  require('./assets/alcool.png'),
  require('./assets/note.png'),
  require('./assets/page_add.png'),
  require('./assets/Button_beer.png'),
  require('./assets/Glass_beer.png'),
  require('./assets/pack_of_beer.png'),
  // Rum badges
  require('./assets/badges_rums/badge1_rum.png'),
  require('./assets/badges_rums/badge2_rum.png'),
  require('./assets/badges_rums/badge3_rum.png'),
  require('./assets/badges_rums/badge4_rum.png'),
  require('./assets/badges_rums/badge5_rum.png'),
  require('./assets/badges_rums/badge6_rum.png'),
  require('./assets/badges_rums/badge7_rum.png'),
  require('./assets/badges_rums/badge8_rum.png'),
  require('./assets/badges_rums/badge9_rum.png'),
  require('./assets/badges_rums/badge10_rum.png'),
  require('./assets/badges_rums/badge_all.png'),
  // Whisky badges
  require('./assets/badges_whisky/badge1_whisky.png'),
  require('./assets/badges_whisky/badge2_whisky.png'),
  require('./assets/badges_whisky/badge3_whisky.png'),
  require('./assets/badges_whisky/badge4_whisky.png'),
  require('./assets/badges_whisky/badge5_whisky.png'),
  require('./assets/badges_whisky/badge6_whisky.png'),
  require('./assets/badges_whisky/badge7_whisky.png'),
  require('./assets/badges_whisky/badge8_whisky.png'),
  require('./assets/badges_whisky/badge9_whisky.png'),
  require('./assets/badges_whisky/badge10_whisky.png'),
  require('./assets/badges_whisky/badge11_whisky.png'),
  require('./assets/badges_whisky/badge_all.png'),
  // Beer badges
  require('./assets/badges_beer/badge1_beer.png'),
  require('./assets/badges_beer/badge2_beer.png'),
  require('./assets/badges_beer/badge3_beer.png'),
  require('./assets/badges_beer/badge4_beer.png'),
  require('./assets/badges_beer/badge5_beer.png'),
  require('./assets/badges_beer/badge8_beer.png'),
  require('./assets/badges_beer/badge9_beer.png'),
  require('./assets/badges_beer/badge10_beer.png'),
  require('./assets/badges_beer/badge_all.png'),
  // Beer badges – France
  require('./assets/badges_beer/France/badge6_beer.png'),
  require('./assets/badges_beer/France/badge7_beer.png'),
  // Beer badges – Belgique
  require('./assets/badges_beer/Belgique/Badge11_beer_belge.png'),
  require('./assets/badges_beer/Belgique/Badge12_beer_belge.png'),
  // Connexion
  require('./assets/connexion_interface/background_connexion.png'),
  require('./assets/connexion_interface/banner_connexion.png'),
  require('./assets/connexion_interface/panel_connexion.png'),
  // Whisky world
  require('./assets/Background_whisky.png'),
  require('./assets/Button_whisky.png'),
  require('./assets/mascot_whisky2.png'),
  require('./assets/Glass_of_whisky.png'),
  require('./assets/Pack_of_whisky.png'),
];

function AppInner() {
  const { soundEnabled } = useAudio();
  const soundEnabledRef = useRef(soundEnabled);
  const player = useAudioPlayer(require('./La Taverne.mp3'));

  useEffect(() => {
    soundEnabledRef.current = soundEnabled;
    player.muted = !soundEnabled;
  }, [soundEnabled, player]);

  useEffect(() => {
    async function startMusic() {
      await setAudioModeAsync({ playsInSilentMode: true, staysActiveInBackground: true });
      player.loop = true;
      player.volume = 0.6;
      player.muted = !soundEnabledRef.current;
      player.play();
    }
    startMusic();
  }, []);

  useEffect(() => {
    const handleUrl = async (url: string) => {
      if (url.includes('code=')) {
        await supabase.auth.exchangeCodeForSession(url);
      } else if (url.includes('token_hash=')) {
        const qs = url.split('?')[1] ?? '';
        const params = new URLSearchParams(qs);
        const token_hash = params.get('token_hash');
        const type = params.get('type') as any;
        if (token_hash && type) await supabase.auth.verifyOtp({ token_hash, type });
      }
    };
    Linking.getInitialURL().then((url) => { if (url) handleUrl(url); });
    const sub = Linking.addEventListener('url', ({ url }) => handleUrl(url));
    return () => sub.remove();
  }, []);

  return (
    <>
      <Navigation />
      <StatusBar style="light" />
    </>
  );
}

export default function App() {
  const [ready, setReady] = useState(false);
  const [splashDone, setSplashDone] = useState(false);

  useEffect(() => {
    const finish = () => {
      setReady(true);
      SplashScreen.hideAsync().catch(() => {});
      setTimeout(() => setSplashDone(true), 5000);
    };
    Promise.all([
      Asset.loadAsync(PRELOAD),
      Font.loadAsync({
        'Cinzel': require('./assets/fonts/Cinzel.ttf'),
        'Cinzel-Bold': require('./assets/fonts/Cinzel-Bold.ttf'),
      }),
    ]).then(finish).catch(finish);
  }, []);

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      {splashDone ? (
        <AudioProvider>
          <CountryProvider>
            <LanguageProvider>
              <AuthProvider>
                <BadgeNotificationProvider>
                  <AppInner />
                </BadgeNotificationProvider>
              </AuthProvider>
            </LanguageProvider>
          </CountryProvider>
        </AudioProvider>
      ) : (
        <View style={{ flex: 1 }}>
          <Image
            source={require('./assets/Splash_screen_LaTaverne.png')}
            style={{ flex: 1, width: '100%', height: '100%' }}
            resizeMode="cover"
          />
        </View>
      )}
    </GestureHandlerRootView>
  );
}
