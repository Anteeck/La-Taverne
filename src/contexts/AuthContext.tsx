import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { Linking } from 'react-native';
import { Session, User } from '@supabase/supabase-js';
import { supabase } from '../lib/supabase';
import { registerPushToken } from '../lib/notifications';
import { identifyPurchasesUser, resetSyncInFlight } from '../lib/purchases';
import { withTimeout, TimeoutError } from '../lib/withTimeout';
import { useTaverneAlert } from './TaverneAlertContext';
import { useLang } from './LanguageContext';
import { Profile } from '../types';

interface AuthContextType {
  session: Session | null;
  user: User | null;
  profile: Profile | null;
  loading: boolean;
  profileLoading: boolean;
  isRecovering: boolean;
  signOut: () => Promise<void>;
  refreshProfile: () => Promise<void>;
  patchProfile: (patch: Partial<Profile>) => void;
  clearRecovering: () => void;
}

const AuthContext = createContext<AuthContextType>({
  session: null,
  user: null,
  profile: null,
  loading: true,
  profileLoading: true,
  isRecovering: false,
  signOut: async () => {},
  refreshProfile: async () => {},
  patchProfile: () => {},
  clearRecovering: () => {},
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [profileLoading, setProfileLoading] = useState(true);
  const [isRecovering, setIsRecovering] = useState(false);
  // Détecté de façon synchrone dès qu'un lien de récupération de mot de passe est reconnu
  // (avant même que supabase.auth.setSession() ait fini de s'appliquer) — permet à
  // getSession() ci-dessous de ne pas écraser cette session avec un résultat potentiellement
  // obsolète s'il se résout après coup (les deux appels sont concurrents, sans ordre garanti).
  const recoveryPendingRef = useRef(false);
  const showAlert = useTaverneAlert();
  const { t, lang } = useLang();
  // registerPushToken réécrivait profiles.push_token à CHAQUE fetchProfile (donc à chaque
  // refreshProfile(), très fréquent — après chaque gain d'XP par ex.), ce qui annulait
  // silencieusement l'opt-out explicite fait dans SettingScreen (push_token mis à null).
  // On ne l'enregistre donc plus qu'une fois par session authentifiée.
  const pushTokenRegisteredRef = useRef(false);
  // Évite un double aller-retour au démarrage : getSession() (ci-dessous) et
  // onAuthStateChange peuvent tous deux déclencher fetchProfile() pour le même utilisateur à
  // quelques millisecondes d'écart (ex. TOKEN_REFRESHED émis pendant que getSession() rafraîchit
  // en interne un token proche de l'expiration). Audit du 10/09/2026.
  const fetchProfileInFlightRef = useRef<string | null>(null);

  useEffect(() => {
    // withTimeout ici : getSession() peut déclencher un refresh réseau du token si celui-ci a
    // expiré — sur un réseau qui "connecte" sans jamais répondre (portail captif, cellulaire
    // très dégradé), la promesse peut ne jamais se résoudre, laissant loading=true à vie et
    // donc TOUTE l'app bloquée derrière le spinner de démarrage (Navigation ne rend rien
    // d'autre tant que loading est vrai). Audit résilience réseau du 07/09/2026.
    withTimeout(supabase.auth.getSession(), 15000).then(({ data: { session }, error }) => {
      if (error) {
        supabase.auth.signOut({ scope: 'local' });
        setSession(null);
        setProfile(null);
        setProfileLoading(false);
        setLoading(false);
        return;
      }
      if (recoveryPendingRef.current) { setLoading(false); return; }
      setSession(session);
      if (session) fetchProfile(session.user.id);
      else setProfileLoading(false);
      setLoading(false);
    }).catch(() => {
      // Timeout ou erreur réseau au tout premier démarrage : on ne force PAS de déconnexion
      // ici (contrairement à une vraie erreur d'auth ci-dessus) — juste un aléa réseau passager
      // ne doit pas faire perdre sa session à un utilisateur déjà connecté. On débloque
      // simplement le spinner ; l'app démarre "hors-ligne" (session/profil restent null pour
      // cette session JS), l'utilisateur retombe sur l'écran de connexion et peut réessayer.
      setLoading(false);
      setProfileLoading(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'INITIAL_SESSION') return;
      // PASSWORD_RECOVERY n'est émis que par la détection d'URL native du SDK
      // (detectSessionInUrl) ou verifyOtp/exchangeCodeForSession avec type:'recovery' —
      // ni l'un ni l'autre n'est utilisé ici (detectSessionInUrl:false dans supabase.ts,
      // et handleDeepLink appelle setSession() directement pour un lien de récupération).
      // isRecovering est donc toujours positionné explicitement par handleDeepLink,
      // jamais via cet événement — retiré pour ne pas laisser croire le contraire.
      if (!session && (event === 'TOKEN_REFRESHED' || event === 'SIGNED_OUT')) {
        setIsRecovering(false);
        pushTokenRegisteredRef.current = false;
        fetchProfileInFlightRef.current = null;
        // Même logique que fetchProfileInFlightRef : sans ça, une synchro d'abonnement encore
        // en cours pour ce compte pouvait être réutilisée par erreur par le compte suivant qui
        // se connecterait sur ce même appareil. Signalé le 12/09/2026.
        resetSyncInFlight();
        setSession(null);
        setProfile(null);
        setProfileLoading(false);
        return;
      }
      setSession(session);
      if (session) fetchProfile(session.user.id);
      else { setProfile(null); setProfileLoading(false); }
    });

    async function handleDeepLink(url: string) {
      const fragment = url.split('#')[1] ?? '';
      const params = new URLSearchParams(fragment);
      const accessToken  = params.get('access_token');
      const refreshToken = params.get('refresh_token');
      const type = params.get('type');
      if (!accessToken || !refreshToken) return;
      if (type === 'recovery') { recoveryPendingRef.current = true; setIsRecovering(true); }
      try {
        const { error } = await supabase.auth.setSession({ access_token: accessToken, refresh_token: refreshToken });
        if (error) {
          recoveryPendingRef.current = false;
          setIsRecovering(false);
          showAlert(t('expiredLinkTitle'), t('expiredLinkMsg'));
        }
      } catch {
        recoveryPendingRef.current = false;
        setIsRecovering(false);
        showAlert(t('error'), t('invalidLinkMsg'));
      }
    }

    const linkingSub = Linking.addEventListener('url', ({ url }) => handleDeepLink(url));
    Linking.getInitialURL().then((url) => { if (url) handleDeepLink(url); }).catch(() => {});

    return () => {
      subscription.unsubscribe();
      linkingSub.remove();
    };
  }, []);

  async function fetchProfile(userId: string, attempt = 1) {
    if (attempt === 1) {
      if (fetchProfileInFlightRef.current === userId) return;
      fetchProfileInFlightRef.current = userId;
    }
    setProfileLoading(true);
    try {
      // withTimeout : sans lui, un réseau qui traîne laisse profileLoading=true à vie —
      // Navigation n'affiche alors QUE le spinner de démarrage, aucun écran de l'app n'est
      // jamais rendu. Audit résilience réseau du 07/09/2026.
      // Promise.resolve(...) : le "thenable" renvoyé par .single() n'est pas une vraie
      // Promise (pas de .catch()/.finally()) — Promise.race() (dans withTimeout) exige
      // une vraie Promise, même pattern déjà utilisé dans SettingScreen.sendContact().
      const { data, error } = await withTimeout(
        Promise.resolve(supabase.from('profiles').select('*').eq('id', userId).single()),
        12000,
      );
      if (error) {
        // Profil pas encore créé par le trigger (nouveau compte) — on réessaie jusqu'à 3 fois
        if (error.code === 'PGRST116' && attempt < 3) {
          await new Promise(r => setTimeout(r, 1000));
          return fetchProfile(userId, attempt + 1);
        }
        // Après 3 tentatives ou autre erreur → déconnexion locale
        await supabase.auth.signOut({ scope: 'local' });
        setSession(null);
        setProfile(null);
        setProfileLoading(false);
        fetchProfileInFlightRef.current = null;
        resetSyncInFlight();
        return;
      }
      // Attendu AVANT setProfile : sinon l'écran de sélection de monde peut lancer
      // syncPurchasesWithSupabase() (sur son useFocusEffect, dès que profile.id devient
      // non-null) avant que RevenueCat ait fini d'associer cet utilisateur — getCustomerInfo()
      // renvoie alors encore l'état anonyme (sans abonnement), ce qui est pris pour une
      // expiration réelle et écrase subscription_plan en base avec null à chaque redémarrage.
      // Bornée par un timeout court : App.tsx identifie déjà l'utilisateur RevenueCat au tout
      // début du lancement (voir project_revenuecat_identify_race) — cet appel-ci est une
      // seconde identification défensive, pas la première ; si le réseau traîne ici, mieux
      // vaut laisser passer l'utilisateur que de le bloquer indéfiniment sur ce seul appel.
      try { await withTimeout(identifyPurchasesUser(userId), 8000); } catch { /* best-effort */ }
      setProfile(data);
      setProfileLoading(false);
      fetchProfileInFlightRef.current = null;
      if (!pushTokenRegisteredRef.current) {
        pushTokenRegisteredRef.current = true;
        // Répercuté directement dans le profil en mémoire : sans ça, SettingScreen initialise
        // son toggle "Notifications" avec l'ancienne valeur (souvent null) au moment du
        // montage, et ne se corrige que par hasard, au prochain refreshProfile() déclenché
        // ailleurs (ex. gain d'XP) — jusque-là le toggle affichait "désactivé" à tort.
        // .catch : registerPushToken() avale déjà ses propres erreurs en interne (retourne
        // null), mais rien ne garantissait que le .then() lui-même (setProfile) ne rejette
        // jamais — sans filet, ç'aurait été une promesse non gérée. Audit du 07/09/2026.
        registerPushToken(userId).then(token => {
          if (token) setProfile(prev => prev ? { ...prev, push_token: token } : prev);
        }).catch(() => {});
      }
    } catch (e) {
      // Timeout/erreur réseau distingué d'un vrai échec : on retente (même filet que
      // PGRST116 ci-dessus) plutôt que de déconnecter immédiatement un utilisateur valide
      // victime d'un simple aléa réseau — la déconnexion forcée reste réservée aux erreurs
      // non retentables (compte supprimé, JWT invalide, etc.), pas à un timeout.
      if (e instanceof TimeoutError && attempt < 3) {
        await new Promise(r => setTimeout(r, 1000));
        return fetchProfile(userId, attempt + 1);
      }
      if (e instanceof TimeoutError) {
        // Réseau indisponible après plusieurs tentatives : on laisse la session en place
        // (pas de signOut) et on débloque juste le spinner — un prochain refreshProfile()
        // (retour au premier plan, pull-to-refresh, etc.) retentera normalement.
        setProfileLoading(false);
        fetchProfileInFlightRef.current = null;
        showAlert(
          t('unstableConnectionTitle'),
          t('loadProfileError'),
          [{ text: t('retryBtn'), onPress: () => fetchProfile(userId) }],
        );
        return;
      }
      await supabase.auth.signOut({ scope: 'local' });
      setSession(null);
      setProfile(null);
      setProfileLoading(false);
      fetchProfileInFlightRef.current = null;
      resetSyncInFlight();
    }
  }

  const refreshProfile = useCallback(async () => {
    if (session) await fetchProfile(session.user.id);
  }, [session]);

  const patchProfile = useCallback((patch: Partial<Profile>) => {
    setProfile((prev) => prev ? { ...prev, ...patch } : prev);
  }, []);

  // Répercute la langue choisie (LanguageContext, jusqu'ici persistée seulement en local via
  // AsyncStorage) vers profiles.lang : sans ça, aucun code côté serveur (Edge Functions,
  // notifications push...) ne pouvait savoir dans quelle langue écrire à un utilisateur donné.
  // Se déclenche au chargement du profil ET à chaque changement de langue en session. Audit du
  // 10/09/2026.
  useEffect(() => {
    const userId = session?.user?.id;
    if (!userId || !profile || profile.lang === lang) return;
    Promise.resolve(supabase.from('profiles').update({ lang }).eq('id', userId)).then(({ error }) => {
      if (!error) patchProfile({ lang });
    }).catch(() => {});
  }, [lang, profile?.lang, session?.user?.id, patchProfile]);

  const signOut = useCallback(async () => {
    setIsRecovering(false);
    // Sur un appareil partagé/réinstallé, le push_token restait en base attaché au
    // compte sortant : une notif envoyée à ce compte pouvait atterrir sur l'appareil
    // physique désormais utilisé par quelqu'un d'autre. On l'efface avant de couper
    // la session (après, l'écriture RLS n'est plus autorisée).
    if (session?.user?.id) {
      try { await supabase.from('profiles').update({ push_token: null }).eq('id', session.user.id); } catch { /* non critique */ }
    }
    pushTokenRegisteredRef.current = false;
    const { error } = await supabase.auth.signOut();
    if (error) {
      // supabase.auth.signOut() ne lève pas d'exception sur une erreur réseau : il renvoie
      // { error } sans jamais effacer la session locale ni déclencher SIGNED_OUT, donc
      // l'utilisateur resterait connecté sans aucun message si on ne vérifiait pas ce retour.
      // On force quand même l'effacement local (scope 'local' ne fait aucun appel réseau)
      // pour que l'app se déconnecte visuellement, puis on relance l'erreur pour que
      // l'écran appelant puisse afficher un message.
      await supabase.auth.signOut({ scope: 'local' }).catch(() => {});
      throw error;
    }
  }, [session]);

  const clearRecovering = useCallback(() => setIsRecovering(false), []);

  // useMemo : sans lui, cet objet (+ ses 4 fonctions déjà stabilisées ci-dessus via
  // useCallback) était recréé à CHAQUE render du Provider, forçant tous les écrans qui
  // consomment useAuth() (17 au total) à re-render même quand seul un champ qu'ils
  // n'utilisent pas avait changé. Audit performance du 07/09/2026.
  const value = useMemo(
    () => ({ session, user: session?.user ?? null, profile, loading, profileLoading, isRecovering, signOut, refreshProfile, patchProfile, clearRecovering }),
    [session, profile, loading, profileLoading, isRecovering, signOut, refreshProfile, patchProfile, clearRecovering],
  );

  return (
    <AuthContext.Provider
      value={value}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
