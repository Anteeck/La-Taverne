import React, { useEffect, useRef, useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import { AppState, Image, View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { Asset } from 'expo-asset';
import * as Font from 'expo-font';
import * as SplashScreen from 'expo-splash-screen';
import * as Sentry from '@sentry/react-native';

SplashScreen.preventAutoHideAsync();

// Reporting de crash/erreurs en production — sans ça, une exception chez un utilisateur ne
// laisse aucune trace consultable après coup (ErrorBoundary.tsx ne fait qu'un console.error en
// __DEV__, jamais en prod). Pas de garde Platform.OS : fonctionne identiquement iOS/Android.
// Comme les autres clés du projet (RevenueCat, etc.), pas de valeur en dur ici — si
// EXPO_PUBLIC_SENTRY_DSN est absente (ex. avant sa création), Sentry.init() est simplement
// sauté sans planter l'app. Mis en place le 07/09/2026.
const SENTRY_DSN = process.env.EXPO_PUBLIC_SENTRY_DSN ?? '';
if (SENTRY_DSN) {
  Sentry.init({
    dsn: SENTRY_DSN,
    tracesSampleRate: 0.2,
    // __DEV__ : ne remonte que les erreurs des builds réels (dev-client/EAS), jamais depuis
    // Metro en local — évite de polluer le dashboard avec du bruit de développement.
    enabled: !__DEV__,
  });
}
import * as Linking from 'expo-linking';
import { useAudioPlayer, setAudioModeAsync } from 'expo-audio';
import { AuthProvider } from './src/contexts/AuthContext';
import { LanguageProvider } from './src/contexts/LanguageContext';
import { CountryProvider } from './src/contexts/CountryContext';
import { BadgeNotificationProvider } from './src/contexts/BadgeNotificationContext';
import { TaverneAlertProvider, useTaverneAlert } from './src/contexts/TaverneAlertContext';
import { AudioProvider, useAudio } from './src/contexts/AudioContext';
import Navigation from './src/navigation';
import ErrorBoundary from './src/components/ErrorBoundary';
import { supabase } from './src/lib/supabase';
import { configurePurchases, identifyPurchasesUser } from './src/lib/purchases';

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

const TRACKS = [
  require('./Musique/Verres de chêne.mp3'),
  require('./Musique/Musique 2 La Taverne.mp3'),
];

function AppInner() {
  const { soundEnabled } = useAudio();
  const showAlert = useTaverneAlert();
  const soundEnabledRef = useRef(soundEnabled);
  const trackIndexRef = useRef(0);
  const isSwitchingRef = useRef(false);
  const player = useAudioPlayer(TRACKS[0]);

  useEffect(() => {
    soundEnabledRef.current = soundEnabled;
    player.muted = !soundEnabled;
  }, [soundEnabled, player]);

  useEffect(() => {
    async function startMusic() {
      await setAudioModeAsync({ playsInSilentMode: true });
      player.loop = false;
      player.volume = 0.6;
      player.muted = !soundEnabledRef.current;
      player.play();
    }
    startMusic();

    const interval = setInterval(() => {
      if (!isSwitchingRef.current && player.duration > 0 && player.currentTime >= player.duration - 2.0) {
        isSwitchingRef.current = true;
        trackIndexRef.current = (trackIndexRef.current + 1) % TRACKS.length;
        player.replace(TRACKS[trackIndexRef.current]);
        player.loop = false;
        player.volume = 0.6;
        player.muted = !soundEnabledRef.current;
        setTimeout(() => {
          player.play();
          isSwitchingRef.current = false;
        }, 300);
      }
    }, 500);

    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const handleUrl = async (url: string) => {
      try {
        // La branche PKCE (exchangeCodeForSession sur un paramètre code=) a été retirée : elle
        // était du code mort, jamais empruntable tant que src/lib/supabase.ts force
        // flowType:'implicit' (confirmé par l'audit du 05/09/2026). Un lien de ce type
        // resterait de toute façon silencieusement ignoré (aucune des 2 branches ne matche).
        if (url.includes('token_hash=')) {
          const qs = url.split('?')[1] ?? '';
          const params = new URLSearchParams(qs);
          const token_hash = params.get('token_hash');
          const type = params.get('type') as any;
          if (token_hash && type) {
            const { error } = await supabase.auth.verifyOtp({ token_hash, type });
            if (error) showAlert('Lien expiré', 'Ce lien a expiré. Demande un nouveau lien.');
          }
        }
      } catch {
        showAlert('Erreur', 'Impossible de valider le lien. Vérifie ta connexion et réessaie.');
      }
    };
    Linking.getInitialURL().then((url) => { if (url) handleUrl(url); });
    const sub = Linking.addEventListener('url', ({ url }) => handleUrl(url));
    return () => sub.remove();
  }, []);

  return (
    <>
      <ErrorBoundary>
        <Navigation />
      </ErrorBoundary>
      <StatusBar style="light" />
    </>
  );
}

function App() {
  const [ready, setReady] = useState(false);
  const [splashDone, setSplashDone] = useState(false);

  useEffect(() => {
    // Sans ça, le SDK Supabase ne réarme pas explicitement son rafraîchissement de token au
    // retour au premier plan (le thread JS est suspendu en arrière-plan, ses setTimeout internes
    // ratent l'échéance) — recommandation officielle Supabase pour React Native.
    const appStateSub = AppState.addEventListener('change', (state) => {
      if (state === 'active') supabase.auth.startAutoRefresh();
      else supabase.auth.stopAutoRefresh();
    });
    configurePurchases();
    // Identifie l'utilisateur RevenueCat dès que possible, en parallèle du splash/chargement
    // des assets — pas seulement dans AuthContext (qui n'agit qu'après le splash de 5s + le
    // fetch du profil). Sans ça, l'observateur natif StoreKit de RevenueCat peut rattacher un
    // renouvellement en attente à l'ID anonyme pendant cette fenêtre, avant que logIn() n'ait
    // eu la moindre chance de s'exécuter — vu en conditions réelles : l'abonnement s'est
    // retrouvé transféré à un ID fantôme pendant 16 jours avant d'être rapatrié.
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session) identifyPurchasesUser(session.user.id);
    }).catch(() => {});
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
    return () => appStateSub.remove();
  }, []);

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      {splashDone ? (
        <AudioProvider>
          <CountryProvider>
            <LanguageProvider>
              <TaverneAlertProvider>
                <AuthProvider>
                  <BadgeNotificationProvider>
                    <AppInner />
                  </BadgeNotificationProvider>
                </AuthProvider>
              </TaverneAlertProvider>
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

// Sentry.wrap : capture aussi les erreurs de rendu survenant avant/autour d'ErrorBoundary
// (ex. dans App lui-même) et instrumente automatiquement la navigation pour le traçage de
// performance (tracesSampleRate ci-dessus). Sans DSN configurée, Sentry.wrap se comporte
// comme un simple passe-plat (SDK non initialisé, pas d'effet).
export default Sentry.wrap(App);
