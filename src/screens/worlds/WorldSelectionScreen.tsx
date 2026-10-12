import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  TouchableOpacity,
  StyleSheet,
  View,
  Image,
  Dimensions,
  Animated,
  Easing,
  ImageBackground,
  Modal,
  ActivityIndicator,
  Platform,
} from 'react-native';
import { Text } from '../../components/Text';
import Svg, { Image as SvgImage, Defs, Filter, FeColorMatrix } from 'react-native-svg';
import { getAvatarSource } from '../../lib/avatars';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useFocusEffect, useIsFocused } from '@react-navigation/native';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';
import { useLang } from '../../contexts/LanguageContext';
import { RootStackParamList } from '../../navigation';
import TourOverlay, { TourStep } from '../../components/TourOverlay';
import { hasSeenTour, markTourSeen, setForceTour, isForceTour, setForceXpIntro } from '../../lib/tour';
import { isCreatorAccount } from '../../lib/creator';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useBadgeNotification } from '../../contexts/BadgeNotificationContext';
import { resetOnboardingDone } from '../../lib/onboarding';
import { TERMS_OF_USE_URL, PRIVACY_POLICY_URL, openExternalLink } from '../../lib/legalLinks';
import { scale, verticalScale, moderateScale } from '../../lib/responsive';
import { useCountry } from '../../contexts/CountryContext';
import { useTaverneAlert } from '../../contexts/TaverneAlertContext';
import {
  getOffering,
  getPackageForPlan,
  doPurchasePackage,
  doRestorePurchases,
  syncPurchasesWithSupabase,
  requestServerSync,
} from '../../lib/purchases';
import type { PurchasesOffering } from 'react-native-purchases';
import { currentMonthKey } from '../../lib/quests';
import { withTimeout } from '../../lib/withTimeout';

const { width } = Dimensions.get('window');

// Position de la phrase de la bannière sur Android, calculée d'après l'image réellement affichée
// (Banner_Taverne.png = 612×408, resizeMode contain dans une boîte width × verticalScale(250)) :
// selon la forme de l'écran l'image est limitée par la hauteur OU par la largeur, donc un simple
// `bottom` fixe la décalait sur d'autres téléphones. 0.732 = fraction de la hauteur de l'image où
// se trouve le bas du texte (identique au réglage validé : 67 sous 250 sur un écran de 844).
const BANNER_BOX_H = verticalScale(250);
const BANNER_IMG_H = Math.min(BANNER_BOX_H, width / (612 / 408));
const ANDROID_TAGLINE_BOTTOM = 250 - ((BANNER_BOX_H - BANNER_IMG_H) / 2 + BANNER_IMG_H * 0.732);

const LANTERN_H = verticalScale(90);
const PIVOT = LANTERN_H / 2;

type Props = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'WorldSelection'>;
  route: { params?: { openSubscription?: boolean; chosenWorld?: string } };
};

// React.memo : ce composant est statique (aucune animation) et re-rendait pourtant à chaque
// render du parent (WorldSelectionScreen re-render assez souvent pendant ses fetchs
// d'arrière-plan) pour chaque monde verrouillé affiché — audit performance du 07/09/2026.
const GrayscaleImage = React.memo(function GrayscaleImage({ source, svgW, svgH, style, fid, ratio = 'xMidYMid meet' }: {
  source: any; svgW: number; svgH: number; style?: any; fid: string; ratio?: string;
}) {
  const uri = Image.resolveAssetSource(source)?.uri ?? '';
  if (!uri) return null;
  return (
    <Svg width={svgW} height={svgH} style={style}>
      <Defs><Filter id={fid}><FeColorMatrix type="saturate" values="0" /></Filter></Defs>
      <SvgImage href={uri} x={0} y={0} width={svgW} height={svgH} filter={`url(#${fid})`} preserveAspectRatio={ratio} />
    </Svg>
  );
});

const wtStyles = StyleSheet.create({
  container: {
    position: 'absolute', right: scale(8), top: 0, bottom: 0,
    width: '52%', justifyContent: 'center', alignItems: 'center', gap: moderateScale(2),
    paddingHorizontal: scale(12),
  },
  topGroup: {
    alignItems: 'center', gap: moderateScale(2),
    marginTop: Platform.OS === 'android' ? verticalScale(12) : 0,
  },
  label: {
    color: '#E8D9B0',
    fontSize: moderateScale(12, 0.3),
    fontFamily: 'Cinzel-Bold',
    letterSpacing: Platform.OS === 'android' ? 1 : 1.2,
    textAlign: 'center',
    opacity: 1,
  },
  title: {
    color: '#F5ECD7',
    fontSize: moderateScale(33, 0.3),
    fontFamily: 'Cinzel-Bold',
    letterSpacing: Platform.OS === 'android' ? 1.5 : 1.8,
    textAlign: 'center',
    textShadowColor: '#8B6914',
    textShadowOffset: { width: 2, height: 2 },
    textShadowRadius: 3,
    opacity: 0.97,
  },
  diamond: {
    color: '#C8A050',
    fontSize: moderateScale(12, 0.3),
    fontFamily: 'Cinzel',
    marginVertical: Platform.OS === 'android' ? verticalScale(1) : verticalScale(2),
    opacity: 0.97,
  },
  tagline: {
    color: '#C8A050',
    fontSize: moderateScale(10, 0.3),
    fontFamily: 'Cinzel-Bold',
    fontStyle: 'italic',
    textAlign: 'center',
    lineHeight: Platform.OS === 'android' ? verticalScale(12) : verticalScale(14),
    letterSpacing: Platform.OS === 'android' ? 0.2 : 0.25,
    opacity: 0.97,
  },
});

function WorldText({ label, title, tagline, locked }: { label: string; title: string; tagline: string; locked?: boolean }) {
  const gray = locked ? { color: '#555' } : undefined;
  return (
    <View style={wtStyles.container}>
      <View style={wtStyles.topGroup}>
        <Text style={[wtStyles.label,   gray]}>{label}</Text>
        <Text style={[wtStyles.title,   locked ? { color: '#555', textShadowColor: 'transparent' } : undefined]}>{title}</Text>
        <Text style={[wtStyles.diamond, gray]}>◆</Text>
      </View>
      <Text style={[wtStyles.tagline, gray]}>{tagline}</Text>
    </View>
  );
}

function XPBar({ current, max }: { current: number; max: number }) {
  const progress = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(progress, { toValue: current / max, duration: 1200, useNativeDriver: false }).start();
  }, [current]);
  return (
    <View style={styles.xpBarBg}>
      <Animated.View style={[styles.xpBarFill, { width: progress.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] }) }]} />
    </View>
  );
}

function usePendulum(duration: number, pivot: number = PIVOT, angle: number = 10) {
  const anim = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    anim.setValue(0);
    const loop = Animated.loop(
      Animated.timing(anim, { toValue: 1, duration, easing: Easing.linear, useNativeDriver: true })
    );
    loop.start();
    // Sans ce cleanup, la boucle continuait de tourner indéfiniment après le démontage de
    // l'écran (chaque aller-retour sur WorldSelection en ajoutait une nouvelle) — fuite
    // CPU/batterie cumulative.
    return () => loop.stop();
  }, []);
  const rotate = anim.interpolate({
    inputRange: [0, 0.25, 0.5, 0.75, 1],
    outputRange: [`0deg`, `${angle}deg`, `0deg`, `-${angle}deg`, `0deg`],
  });
  return {
    transform: [
      { translateY: -pivot },
      { rotate },
      { translateY: pivot },
    ],
  };
}

function usePendulumX(duration: number, pivot: number, angle: number = 6) {
  const anim = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    anim.setValue(0);
    const loop = Animated.loop(
      Animated.timing(anim, { toValue: 1, duration, easing: Easing.linear, useNativeDriver: true })
    );
    loop.start();
    return () => loop.stop();
  }, []);
  const rotateX = anim.interpolate({
    inputRange: [0, 0.25, 0.5, 0.75, 1],
    outputRange: [`0deg`, `${angle}deg`, `0deg`, `-${angle}deg`, `0deg`],
  });
  return {
    transform: [
      { perspective: 600 },
      { translateY: -pivot },
      { rotateX },
      { translateY: pivot },
    ],
  };
}

export default function WorldSelectionScreen({ navigation, route }: Props) {
  const showAlert = useTaverneAlert();
  const { profile, user, refreshProfile } = useAuth();
  const insets = useSafeAreaInsets();
  const { resetBadges, showBadge } = useBadgeNotification();
  const { t, resetLang } = useLang();
  const { resetCountry } = useCountry();
  const [stats, setStats] = useState({ level: 1, currentXP: 0, nextXP: 1000 });
  const [worldLevels, setWorldLevels] = useState<Record<string, number>>({ beer: 1, whisky: 1, rum: 1 });
  const [worldDrinkCounts, setWorldDrinkCounts] = useState<Record<string, number>>({ beer: 0, whisky: 0, rum: 0 });

  const leftPendulum = usePendulum(2800);
  const rightPendulum = usePendulum(3300);
  const bannerPendulum = usePendulumX(3800, 130, 6);

  const avatarRef = useRef<any>(null);
  const worldsRef = useRef<any>(null);
  const beerRef = useRef<any>(null);
  const whiskyRef = useRef<any>(null);
  const rumRef = useRef<any>(null);
  const [tourVisible, setTourVisible] = useState(false);
  const [isChoiceStep, setIsChoiceStep] = useState(false);
  const [confirmWorld, setConfirmWorld] = useState<'beer' | 'whisky' | 'rum' | null>(null);
  const [confirming, setConfirming] = useState(false);
  const [tourResumeIndex, setTourResumeIndex] = useState(0);
  const [lockedModal, setLockedModal] = useState(false);
  const [subModal, setSubModal] = useState(false);
  const subModalTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  // Empêche l'effet ci-dessous de se redéclencher pour le même passage de route.params —
  // sans ça, navigation.setParams(openSubscription: undefined) change une dépendance de son
  // propre effet, dont le cleanup annulait alors le minuteur tout juste programmé avant qu'il
  // sonne (setSubModal(true) jamais appelé, fenêtre d'abonnement muette). Bug signalé le 08/09.
  const openedSubscriptionRef = useRef(false);
  // Les 5 `setTimeout(() => setTourVisible(true), ...)` de cet écran (ouverture différée du
  // tuto après focus/skip/achat) n'étaient jamais nettoyés au démontage — audit fuites mémoire
  // du 07/09/2026. Centralisés ici pour tous être annulés d'un coup si l'écran est quitté.
  const tourTimersRef = useRef<ReturnType<typeof setTimeout>[]>([]);
  // isMounted : plusieurs setState de cet écran arrivent après un await réseau (getOffering,
  // hasSeenTour, achat/restauration RevenueCat, écriture profil) — sans garde, un utilisateur
  // qui quitte l'écran pendant l'attente déclenche un setState sur composant démonté. Audit du
  // 10/09/2026.
  const isMounted = useRef(true);
  useEffect(() => { return () => { isMounted.current = false; }; }, []);
  // Marqué à true dès que le tuto "world_selection" se termine par un vrai moyen (fin naturelle,
  // Passer, ou choix du monde) — protège contre le .then() de hasSeenTour ci-dessous, qui peut
  // résoudre APRÈS ce moment (round-trip Supabase) avec sa valeur `seen=false` figée au moment de
  // l'appel : sans ce ref, il rouvrait le tuto juste après que l'utilisateur ait choisi son monde
  // (un nouveau compte n'a jamais tours_seen en local, donc ce round-trip est quasi systématique).
  // Signalé le 12/09/2026.
  const tourHandledRef = useRef(false);
  function openTourLater(delay: number) {
    const id = setTimeout(() => { if (isMounted.current) setTourVisible(true); }, delay);
    tourTimersRef.current.push(id);
  }
  useEffect(() => () => { tourTimersRef.current.forEach(clearTimeout); }, []);
  const [selectedPlan, setSelectedPlan] = useState<'current' | 'extra' | 'all' | null>(null);
  const [subscribing, setSubscribing] = useState(false);
  const [pickExtraMode, setPickExtraMode] = useState(false);
  // Après un déclassement (ex. Les 3 Mondes -> Extra/Current), le serveur efface chosen_world
  // ET extra_world (voir sync-subscription/revenuecat-webhook) plutôt que de présumer lesquels
  // des 3 mondes déjà débloqués l'utilisateur veut garder — needed=2 pour Extra, needed=1 pour
  // Current. Distinct de pickExtraMode (qui, lui, garde chosen_world fixé et ne fait choisir
  // qu'un monde bonus en plus). Demandé le 11/09/2026.
  const [pickWorldsMode, setPickWorldsMode] = useState<{ needed: 1 | 2 } | null>(null);
  const [selectedWorldsForPick, setSelectedWorldsForPick] = useState<Array<'beer' | 'whisky' | 'rum'>>([]);
  // Un tap "fantôme" (résidu tactile d'un appui qui vient de fermer subModal/lockedModal — le
  // doigt encore posé/relâché exactement quand la modale disparaît peut traverser jusqu'à la
  // carte de monde en dessous) pouvait déclencher chooseWorld() puis, si le même phénomène se
  // reproduisait sur la modale de confirmation, valider un monde bonus SANS que l'utilisateur
  // n'ait consciemment tapé/confirmé quoi que ce soit — signalé le 11/09/2026 (achat "Extra"
  // ayant directement fixé Rhum, sans tuto ni fenêtre de confirmation perçue). On ignore les
  // taps sur les cartes de monde pendant une courte fenêtre après le passage en pickExtraMode.
  const pickExtraModeEnteredAtRef = useRef(0);
  const [offering, setOffering] = useState<PurchasesOffering | null>(null);
  // Message en ligne (pas showAlert) : les liens légaux sont dans la modale d'abonnement, et une
  // 2e <Modal> (l'alerte) par-dessus fige l'app sur iOS.
  const [legalLinkFailed, setLegalLinkFailed] = useState(false);
  useEffect(() => { if (!subModal) setLegalLinkFailed(false); }, [subModal]);
  function openLegalLink(url: string) {
    setLegalLinkFailed(false);
    openExternalLink(url).then(ok => { if (!ok) setLegalLinkFailed(true); });
  }

  const displayWorld = (profile?.chosen_world ?? route.params?.chosenWorld) as 'beer' | 'whisky' | 'rum' | undefined;

  useFocusEffect(
    useCallback(() => {
      if (profile) fetchStats();
      getOffering().then((o) => { if (isMounted.current) setOffering(o); });
      if (user && profile) {
        syncPurchasesWithSupabase({
          userId: user.id,
          currentPlan: profile.subscription_plan,
          supabaseClient: supabase,
          refreshProfile,
        });
      }
    }, [profile?.id, user?.id])
  );

  const isFocused = useIsFocused();
  // Effet séparé (pas dans le useFocusEffect ci-dessus) : syncPurchasesWithSupabase() n'est pas
  // attendu (fire-and-forget) — la vérification ci-dessous s'exécutait donc AVANT que la
  // resynchro ait pu rafraîchir `profile`, sur l'ancienne valeur (via la closure figée du
  // useCallback), et ne se redéclenchait jamais quand `profile` changeait ensuite en arrière-
  // plan (useFocusEffect ne réagit qu'au focus, pas aux changements de state). Résultat : la
  // fenêtre de choix des mondes après un déclassement ne s'affichait jamais. Ce useEffect réagit
  // directement aux champs du profil (toujours à jour) et se limite à l'écran actif via
  // isFocused pour ne pas ouvrir la fenêtre pendant que l'utilisateur est sur un autre écran.
  // Signalé le 11/09/2026.
  useEffect(() => {
    if (!isFocused || !profile) return;
    const needed = profile.subscription_plan === 'extra' && !profile.chosen_world ? 2
      : profile.subscription_plan === 'current' && !profile.chosen_world ? 1
      : null;
    // Écrit seulement si la valeur change réellement : sinon, un refreshProfile() qui ne change
    // rien (même `needed`) recréait quand même un nouvel objet à chaque appel, déclenchant un
    // re-render (et le re-render de la <Modal>, perçu comme un clignotement) à chaque focus même
    // quand rien n'avait changé. Signalé le 11/09/2026.
    if (needed !== (pickWorldsMode?.needed ?? null)) {
      setPickWorldsMode(needed === null ? null : { needed });
      setSelectedWorldsForPick([]);
    }
    if (needed === null && profile.subscription_plan === 'extra' && !profile.extra_world) {
      // Plan extra acheté mais extra_world pas encore choisi (ex. crash après paiement) —
      // chosen_world existe déjà, on ne fait choisir que le monde bonus en plus.
      pickExtraModeEnteredAtRef.current = Date.now();
      setPickExtraMode(true);
      setTourResumeIndex(2);
      openTourLater(400);
    }
  }, [isFocused, profile?.subscription_plan, profile?.chosen_world, profile?.extra_world]);

  useEffect(() => {
    hasSeenTour('world_selection', user?.id).then((seen) => {
      if (seen || tourHandledRef.current || !isMounted.current) return;
      // Pas openTourLater() ici : son setTimeout ne revérifie que isMounted au moment de sonner,
      // pas tourHandledRef — insuffisant quand confirmChooseWorld() (network) prend PLUS de temps
      // que ce hasSeenTour() lui-même et termine APRÈS que ce minuteur ait été programmé. On
      // revérifie donc aussi tourHandledRef au moment où le minuteur sonne, pas seulement avant
      // de le programmer. Signalé le 12/09/2026 (le fix précédent ne couvrait pas ce cas).
      const id = setTimeout(() => {
        if (isMounted.current && !tourHandledRef.current) setTourVisible(true);
      }, 600);
      tourTimersRef.current.push(id);
    });
  }, [user?.id]);

  useEffect(() => {
    if (!route.params?.openSubscription) {
      openedSubscriptionRef.current = false;
      return;
    }
    if (openedSubscriptionRef.current || !(profile || route.params?.chosenWorld)) return;
    if (profile?.subscription_plan === 'all') return;
    openedSubscriptionRef.current = true;
    setLockedModal(false);
    navigation.setParams({ openSubscription: undefined } as any);
    // Différé annulable : si l'utilisateur tape un monde verrouillé dans cette fenêtre de
    // 300ms (voir onWorldPress ci-dessous), subModal s'ouvrirait par-dessus lockedModal —
    // deux <Modal> RN visibles en même temps, risque de gel sur iOS. onWorldPress annule
    // ce timer avant d'ouvrir lockedModal pour empêcher cet empilement.
    // Le nettoyage de ce minuteur n'est PAS fait dans le cleanup de cet effet (voir l'effet
    // suivant, démontage uniquement) : navigation.setParams() ci-dessus change route.params,
    // une dépendance de cet effet — un cleanup ici annulerait le minuteur juste après l'avoir
    // créé, avant qu'il sonne (fenêtre d'abonnement jamais affichée). Bug signalé le 08/09.
    subModalTimerRef.current = setTimeout(() => setSubModal(true), 300);
  }, [route.params?.openSubscription, profile, route.params?.chosenWorld]);

  useEffect(() => {
    return () => {
      if (subModalTimerRef.current) { clearTimeout(subModalTimerRef.current); subModalTimerRef.current = null; }
    };
  }, []);

  function finishTour() {
    tourHandledRef.current = true;
    setTourVisible(false);
    markTourSeen('world_selection', user?.id);
  }

  function handleTourSkip() {
    if (!profile?.chosen_world) {
      const choiceIdx = tourSteps.findIndex(s => s.key === 'choice');
      if (choiceIdx >= 0) {
        setTourResumeIndex(choiceIdx);
        setTourVisible(false);
        openTourLater(50);
        return;
      }
    }
    finishTour();
  }

  function chooseWorld(slug: 'beer' | 'whisky' | 'rum') {
    // Ignore un appel qui arrive dans les 600ms suivant le passage en pickExtraMode (appelé
    // directement ici depuis onWorldPress ET depuis les `choices` du tuto) : un tap fantôme
    // résiduel de la fermeture de subModal/lockedModal pouvait sinon ouvrir la confirmation
    // d'un monde bonus sans aucune action consciente de l'utilisateur. N'affecte pas le tout
    // premier choix de monde (pickExtraModeEnteredAtRef reste à 0, jamais dans cette fenêtre).
    // Signalé le 11/09/2026.
    if (pickExtraMode && Date.now() - pickExtraModeEnteredAtRef.current < 600) return;
    // Dès que l'utilisateur interagit avec le choix de monde, la vérification hasSeenTour du
    // montage (voir plus haut) devient obsolète : le setTimeout qu'elle a pu programmer (600ms)
    // vérifie déjà tourHandledRef à son déclenchement, MAIS si confirmChooseWorld() met plus de
    // 600ms à répondre (réseau), ce minuteur peut sonner AVANT que finishTour() n'ait eu la
    // chance de positionner ce ref — rouvrant brièvement le tuto pendant l'attente réseau. On le
    // positionne donc ici aussi, dès le tap, bien avant tout appel réseau — le seul chemin encore
    // plus rapide que ce setTimeout. Signalé le 12/09/2026 (2e round, le 1er fix ne suffisait pas).
    tourHandledRef.current = true;
    setTourResumeIndex(tourSteps.findIndex(s => s.key === 'choice'));
    setTourVisible(false);
    setConfirmWorld(slug);
  }

  async function confirmChooseWorld() {
    if (!confirmWorld || !profile) return;
    setConfirming(true);
    try {
      let updateError;
      // withTimeout : sans lui, un réseau qui traîne laissait confirming=true à vie — le bouton
      // "Annuler" ci-dessous est lui aussi désactivé tant que confirming est vrai, donc aucune
      // échappatoire pour l'utilisateur. Promise.resolve() : le "thenable" renvoyé par
      // .update() n'est pas une vraie Promise, nécessaire pour Promise.race() (withTimeout.ts).
      // Audit résilience réseau du 11/09/2026.
      if (pickExtraMode) {
        // subscription_plan est déjà 'extra' en base (fixé par le serveur au moment
        // de l'achat, voir handleSubscribe) — on ne touche ici qu'au choix du monde bonus.
        const { error } = await withTimeout(Promise.resolve(supabase.from('profiles').update({ extra_world: confirmWorld }).eq('id', profile!.id)), 15000);
        updateError = error;
      } else {
        const { error } = await withTimeout(Promise.resolve(supabase.from('profiles').update({ chosen_world: confirmWorld }).eq('id', profile!.id)), 15000);
        updateError = error;
      }
      // confirmWorld pilote une <Modal> — afficher showAlert (elle aussi une <Modal>)
      // pendant qu'elle est ouverte fige l'app sur iOS. On la ferme avant toute erreur.
      // isMounted borné à cette seule branche (pas un early-return global juste après l'update) :
      // le chemin de succès ci-dessous doit continuer même si l'écran a été démonté entre-temps,
      // voir le commentaire sur finishTour() plus bas.
      if (updateError) { if (isMounted.current) { setConfirmWorld(null); showAlert(t('error'), t('saveWorldChoiceError')); } return; }
      await refreshProfile();
      const slug = confirmWorld;
      // finishTour() (donc markTourSeen()) DOIT s'exécuter même si ce composant a été démonté
      // entre-temps : refreshProfile() -> fetchProfile() met profileLoading=true le temps de
      // la requête, ce qui fait basculer TOUTE l'app sur l'écran de chargement global (voir
      // navigation/index.tsx, condition `session && profileLoading`) — démontant cet écran puis
      // le remontant à la fin. markTourSeen() n'a rien à voir avec le cycle de vie React (pas un
      // setState) ; le garder derrière isMounted faisait perdre l'appel à chaque fois que ce
      // remount survenait pendant la fenêtre réseau, laissant tours_seen vide et rejouant le
      // tuto en entier au remount suivant (sans l'étape de choix, chosen_world étant déjà
      // enregistré) — signalé le 13/09/2026, diagnostiqué via logs [TOUR-DEBUG].
      finishTour();
      if (!isMounted.current) return;
      setConfirmWorld(null);
      setPickExtraMode(false);
      const worldName = slug === 'beer' ? t('worldBeer') : slug === 'whisky' ? t('worldWhisky') : t('worldRhum');
      navigation.navigate('DrinkList', { worldSlug: slug, worldName });
    } catch { if (isMounted.current) { setConfirmWorld(null); showAlert(t('error'), t('saveWorldChoiceError')); } }
    finally { if (isMounted.current) setConfirming(false); }
  }

  function toggleWorldPick(slug: 'beer' | 'whisky' | 'rum') {
    if (!pickWorldsMode) return;
    setSelectedWorldsForPick(prev => {
      if (prev.includes(slug)) return prev.filter(w => w !== slug);
      if (prev.length >= pickWorldsMode.needed) return prev;
      return [...prev, slug];
    });
  }

  async function confirmPickWorlds() {
    if (!pickWorldsMode || !profile || selectedWorldsForPick.length !== pickWorldsMode.needed) return;
    setConfirming(true);
    try {
      const [chosen, extra] = selectedWorldsForPick;
      // withTimeout : cette fenêtre n'a pas de bouton "Annuler" (choix obligatoire après un
      // déclassement) — sans borne, un réseau qui traîne laisserait confirming=true à vie,
      // avec aucune échappatoire pour l'utilisateur (contrairement à confirmChooseWorld, qui a
      // au moins un bouton Annuler, lui aussi désactivé pendant confirming). Promise.resolve() :
      // le "thenable" renvoyé par .update() n'est pas une vraie Promise, nécessaire pour
      // Promise.race() (voir withTimeout.ts). Audit résilience réseau du 11/09/2026.
      const { error } = await withTimeout(
        Promise.resolve(supabase.from('profiles').update({
          chosen_world: chosen,
          extra_world: pickWorldsMode.needed === 2 ? (extra ?? null) : null,
        }).eq('id', profile.id)),
        15000,
      );
      if (!isMounted.current) return;
      if (error) { showAlert(t('error'), t('saveWorldChoiceError')); return; }
      await refreshProfile();
      if (!isMounted.current) return;
      setPickWorldsMode(null);
      setSelectedWorldsForPick([]);
    } catch { if (isMounted.current) showAlert(t('error'), t('saveWorldChoiceError')); }
    finally { if (isMounted.current) setConfirming(false); }
  }

  // Libellé court d'un monde (une entrée pas deux lignes, contrairement à worldBeer/worldWhisky/
  // worldRhum qui portent un retour à la ligne pour les gros titres) — utilisé pour composer le
  // message de confirmation du monde bonus ci-dessous.
  function shortWorldLabel(slug: 'beer' | 'whisky' | 'rum') {
    return slug === 'beer' ? t('worldFilterBeer') : slug === 'whisky' ? t('worldFilterWhisky') : t('worldFilterRum');
  }

  function isLocked(slug: 'beer' | 'whisky' | 'rum') {
    if (isChoiceStep) return false;
    if (pickExtraMode) return slug === profile?.chosen_world;
    if (!profile?.chosen_world) return false;
    const plan = profile.subscription_plan;
    if (plan === 'all') return false;
    if (plan === 'extra') return slug !== profile.chosen_world && slug !== profile.extra_world;
    if (plan === 'current') return slug !== profile.chosen_world;
    if (profile.has_subscription) return false; // legacy fallback
    if (profile.chosen_world === slug) return false;
    return true;
  }

  // Pas de case de secours "extra_world === slug" isolée (sans vérifier plan) dans isLocked/
  // isUnlimited : elle laissait le monde bonus débloqué en illimité même quand subscription_plan
  // avait été effacé par une resynchro ratée (ex. latence sandbox RevenueCat après un achat),
  // sans équivalent pour chosen_world — un monde payant restait ouvert, l'autre se refermait,
  // sans logique visible pour l'utilisateur. Les deux mondes doivent se comporter pareil.
  // Bug signalé le 08/09/2026 (capture d'écran : Bière 10/10, Rhum illimité).
  function isUnlimited(slug: 'beer' | 'whisky' | 'rum') {
    const plan = profile?.subscription_plan;
    if (plan === 'all') return true;
    if (plan === 'extra') return slug === profile?.chosen_world || slug === profile?.extra_world;
    if (plan === 'current') return slug === profile?.chosen_world;
    if (profile?.has_subscription) return true; // legacy fallback
    return false;
  }

  function onWorldPress(slug: 'beer' | 'whisky' | 'rum', worldName: string) {
    if (pickExtraMode) {
      if (slug === profile?.chosen_world) return;
      chooseWorld(slug);
      return;
    }
    // Aucun monde choisi → forcer le choix avant de laisser entrer
    if (!profile?.chosen_world) {
      chooseWorld(slug);
      return;
    }
    const locked = profile.chosen_world !== slug && !isUnlimited(slug);
    if (locked) {
      if (subModalTimerRef.current) { clearTimeout(subModalTimerRef.current); subModalTimerRef.current = null; }
      setLockedModal(true);
      return;
    }
    navigation.navigate('DrinkList', { worldSlug: slug, worldName });
  }

  async function handleSubscribe() {
    if (!user || !selectedPlan || subscribing) return;
    // L'offre RevenueCat peut ne pas avoir chargé au premier passage (réseau lent/coupure) :
    // sans ce filet, le bouton restait silencieusement inopérant jusqu'à ce que l'utilisateur
    // quitte puis rouvre l'écran (seul déclencheur du fetch, via useFocusEffect). On retente
    // une fois ici, avec un message clair si ça échoue encore.
    let currentOffering = offering;
    if (!currentOffering) {
      currentOffering = await getOffering();
      if (!isMounted.current) return;
      if (currentOffering) setOffering(currentOffering);
      else { showAlert(t('unavailableTitle'), t('offersLoadError')); return; }
    }

    // subModal pilote une <Modal> — afficher showAlert (elle aussi une <Modal>) pendant
    // qu'elle est ouverte fige l'app sur iOS (deux Modal natives superposées). On la ferme
    // donc avant chaque showAlert ci-dessous, y compris dans les branches d'erreur.
    const pkg = getPackageForPlan(selectedPlan, currentOffering);
    if (!pkg) {
      setSubModal(false);
      showAlert(t('unavailableTitle'), t('productUnavailableMsg'));
      return;
    }

    setSubscribing(true);
    try {
      await doPurchasePackage(pkg);

      // Le plan actif n'est plus lu depuis la réponse d'achat locale : on demande
      // au serveur de revérifier auprès de RevenueCat et d'écrire le résultat lui-même
      // (has_subscription/subscription_plan sont verrouillées côté DB pour le client).
      // withTimeout + son propre try/catch (pas le catch global ci-dessous) : à ce stade
      // l'achat a DÉJÀ réussi (argent débité) — si cet appel de confirmation traîne ou
      // échoue, ce n'est pas un échec d'achat (le catch global afficherait à tort "L'achat
      // a échoué"), donc on retombe volontairement sur la même branche que activePlan=null
      // ci-dessous, qui a le bon message ("paiement accepté, active-la au redémarrage").
      // Sans ce timeout, subscribing restait bloqué à true indéfiniment si l'appel ne
      // répondait jamais, gelant aussi le bouton "Restaurer mes achats" pour le reste de la
      // session (finally jamais atteint). Audit résilience réseau du 07/09/2026.
      let activePlan: Awaited<ReturnType<typeof requestServerSync>> = null;
      try { activePlan = await withTimeout(requestServerSync(supabase), 15000); } catch { activePlan = null; }
      if (!isMounted.current) return;
      if (!activePlan) {
        setSubModal(false);
        showAlert(t('paymentAcceptedTitle'), t('activationFailedMsg'));
        return;
      }

      if (activePlan === 'extra') {
        // Ne force plus pickExtraMode ici : depuis que les descentes de niveau existent
        // (11/09/2026), chosen_world peut être null à ce stade (ex. upgrade Current -> Extra
        // après un déclassement qui l'avait effacé) — l'ancien code présumait toujours
        // chosen_world déjà fixé, ce qui aurait déclenché le mauvais flux (choix d'UN monde
        // bonus au lieu de 2 sur 3). refreshProfile() ci-dessous met à jour subscription_plan/
        // chosen_world/extra_world, et l'effet réactif plus haut (basé sur ces mêmes champs)
        // choisit tout seul le bon flux (pickExtraMode si chosen_world existe déjà, sinon
        // pickWorldsMode({needed:2})). Signalé le 12/09/2026.
        await refreshProfile();
        if (!isMounted.current) return;
        setSubModal(false);
        setSelectedPlan(null);
        return;
      }

      if (activePlan === 'current' && !profile?.chosen_world && displayWorld) {
        await supabase.from('profiles').update({ chosen_world: displayWorld }).eq('id', user.id);
      }
      await refreshProfile();
      if (!isMounted.current) return;
      setSubModal(false);
      setSelectedPlan(null);
    } catch (e: any) {
      if (!e?.userCancelled && isMounted.current) {
        setSubModal(false);
        showAlert(t('error'), t('purchaseFailedMsg'));
      }
    } finally {
      if (isMounted.current) setSubscribing(false);
    }
  }

  async function handleRestorePurchases() {
    if (!user || subscribing) return;
    setSubscribing(true);
    try {
      await doRestorePurchases();
      // withTimeout : sans lui, subscribing restait bloqué à true si l'appel ne répondait
      // jamais, gelant aussi le bouton d'achat pour le reste de la session (finally jamais
      // atteint). Audit résilience réseau du 07/09/2026.
      const activePlan = await withTimeout(requestServerSync(supabase), 15000);
      if (!isMounted.current) return;
      if (activePlan) {
        await refreshProfile();
        // showAlert (pas un setState de cet écran) doit s'afficher même si refreshProfile() a
        // fait démonter cet écran entre-temps (voir le commentaire sur finishTour() plus haut) —
        // sinon l'utilisateur ne voit jamais la confirmation d'un achat pourtant bien restauré.
        showAlert('✓', t('purchaseRestoredMsg'));
        if (!isMounted.current) return;
        setSubModal(false);
        setSelectedPlan(null);
      } else {
        setSubModal(false);
        showAlert(t('noPurchaseTitle'), t('noActiveSubscriptionMsg'));
      }
    } catch (_) {
      if (isMounted.current) {
        setSubModal(false);
        showAlert(t('error'), t('restorePurchasesError'));
      }
    } finally {
      if (isMounted.current) setSubscribing(false);
    }
  }

  async function handleResetOnboarding() {
    showAlert('Reset complet', 'Efface onboarding, avatar et tous les tours ?', [
      { text: 'Annuler', style: 'cancel' },
      { text: 'Reset', style: 'destructive', onPress: async () => {
        if (!user) return;
        try {
          const allKeys = await AsyncStorage.getAllKeys();
          const toRemove = allKeys.filter(k =>
            k.includes(`_${user.id}`) || k === 'onboarding_done'
          );
          await AsyncStorage.multiRemove([...toRemove, 'app_country']);
          // has_subscription/subscription_plan ne sont plus modifiables depuis l'app
          // (verrouillées côté DB pour la sécurité, voir revoke_client_subscription_writes.sql) —
          // à réinitialiser depuis le SQL Editor Supabase si besoin en test.
          // country doit aussi être remis à null ici : navigation/index.tsx décide d'afficher
          // CountrySelectionScreen uniquement sur !profile?.country (la valeur en base), pas
          // sur l'état local — sans ce reset, l'étape "choix du pays" était sautée après un
          // reset alors que le bouton promettait un reset complet.
          await supabase.from('profiles').update({ avatar_url: null, chosen_world: null, extra_world: null, xp: 0, onboarding_done: false, country: null }).eq('id', user.id);
          resetOnboardingDone();
          await resetCountry();
          await resetLang();
          await refreshProfile();
        } catch { showAlert('Erreur', 'Reset incomplet. Réessaie.'); }
      }},
    ]);
  }

  async function handleResetSubscription() {
    // has_subscription/subscription_plan ne sont plus modifiables depuis l'app, même
    // pour ce compte créateur (verrouillées côté DB pour la sécurité, voir
    // revoke_client_subscription_writes.sql) — seul chosen_world/extra_world reste
    // réinitialisable ici. Pour un vrai reset d'abonnement en test, passer par le
    // SQL Editor Supabase ou par le bac à sable RevenueCat.
    showAlert('Réinitialiser choix de monde', 'Remettre chosen_world=null (l\'abonnement lui-même doit être réinitialisé via Supabase) ?', [
      { text: 'Annuler', style: 'cancel' },
      { text: 'Réinitialiser', style: 'destructive', onPress: async () => {
        if (!user) return;
        try {
          await supabase.from('profiles').update({ chosen_world: null, extra_world: null }).eq('id', user.id);
          await refreshProfile();
          showAlert('✓', 'Choix de monde remis à zéro.');
        } catch { showAlert('Erreur', 'Impossible de réinitialiser. Réessaie.'); }
      }},
    ]);
  }

  async function handleResetBadges() {
    showAlert('Réinitialiser badges', 'Supprimer tous tes badges ?', [
      { text: 'Annuler', style: 'cancel' },
      { text: 'Réinitialiser', style: 'destructive', onPress: async () => {
        if (!user) return;
        try {
          await resetBadges(user.id);
          showAlert('✓', 'Badges remis à zéro.');
        } catch { showAlert('Erreur', 'Impossible de réinitialiser les badges. Réessaie.'); }
      }},
    ]);
  }

  async function handleResetXP() {
    showAlert('Réinitialiser XP', 'Remettre ton XP et niveau à 0 ?', [
      { text: 'Annuler', style: 'cancel' },
      { text: 'Réinitialiser', style: 'destructive', onPress: async () => {
        if (!user) return;
        try {
          // reset_own_xp() (RPC) plutôt qu'un update direct : depuis le fix de sécurité
          // revoke_client_xp_writes.sql, un update client direct sur xp_beer/xp_rum/xp_whisky
          // est annulé par un trigger (empêche un utilisateur de s'auto-attribuer de l'XP).
          await supabase.from('profiles').update({ xp: 0 }).eq('id', user.id);
          await supabase.rpc('reset_own_xp');
          const monthKey = currentMonthKey();
          await AsyncStorage.multiRemove([
            `awarded_monthly_quests_beer_${user.id}_${monthKey}`,
            `awarded_monthly_quests_whisky_${user.id}_${monthKey}`,
            `awarded_monthly_quests_rum_${user.id}_${monthKey}`,
          ]);
          await supabase.from('monthly_quest_awards').delete().eq('user_id', user.id).eq('month_key', monthKey);
          showAlert('✓', 'XP remis à zéro.');
        } catch { showAlert('Erreur', 'Impossible de réinitialiser l\'XP. Réessaie.'); }
      }},
    ]);
  }

  // useMemo : sans lui, ce tableau (avec ses closures) était recréé à CHAQUE render — comme
  // TourOverlay remesure le spotlight dans un useEffect dépendant de `steps` (par référence),
  // chaque fetch réseau en arrière-plan de cet écran (fetchStats, getOffering,
  // syncPurchasesWithSupabase...) faisait clignoter le tuto (spotlight qui disparaît puis
  // remesure 80ms après) alors que rien n'avait changé dans le tuto lui-même. Audit
  // performance du 07/09/2026.
  const tourSteps: TourStep[] = useMemo(() => [
    { key: 'profile', ref: avatarRef, text: t('tourProfile'), spotlightOffsetY: Platform.OS === 'android' ? verticalScale(0) : 0, textSize: Platform.OS === 'android' ? moderateScale(14, 0.3) : undefined },
    { key: 'worlds', ref: worldsRef, text: t('tourWorlds'), tooltipPlacement: 'top', tooltipY: Platform.OS === 'android' ? verticalScale(45) : undefined, spotlightHeightAdjust: Platform.OS === 'android' ? verticalScale(-60) : 0, spotlightOffsetY: Platform.OS === 'android' ? verticalScale(0) : 0, textSize: Platform.OS === 'android' ? moderateScale(14, 0.3) : undefined },
    ...((((!profile?.chosen_world && !pickWorldsMode)) || isForceTour() || pickExtraMode) ? [{
      key: 'choice',
      ref: worldsRef,
      text: pickExtraMode ? t('chooseExtraWorldPrompt') : t('tourChoosePrompt'),
      tooltipPlacement: 'top',
      choicesOffsetY: Platform.OS === 'android' ? verticalScale(0) : 0,
      tooltipY: pickExtraMode ? (Platform.OS === 'android' ? verticalScale(180) : 180) : (Platform.OS === 'android' ? verticalScale(55) : undefined),
      textSize: Platform.OS === 'android' ? moderateScale(14, 0.3) : undefined,
      choices: pickExtraMode
        ? [
            ...(profile?.chosen_world !== 'beer'   ? [{ ref: beerRef,   onPress: () => chooseWorld('beer'),   accessibilityLabel: t('worldBeer')   }] : []),
            ...(profile?.chosen_world !== 'whisky' ? [{ ref: whiskyRef, onPress: () => chooseWorld('whisky'), accessibilityLabel: t('worldWhisky') }] : []),
            ...(profile?.chosen_world !== 'rum'    ? [{ ref: rumRef,    onPress: () => chooseWorld('rum'),    accessibilityLabel: t('worldRhum')   }] : []),
          ]
        : [
            { ref: beerRef,   onPress: () => chooseWorld('beer'),   accessibilityLabel: t('worldBeer')   },
            { ref: whiskyRef, onPress: () => chooseWorld('whisky'), accessibilityLabel: t('worldWhisky') },
            { ref: rumRef,    onPress: () => chooseWorld('rum'),    accessibilityLabel: t('worldRhum')   },
          ],
    } as TourStep] : []),
    // eslint-disable-next-line react-hooks/exhaustive-deps
  ], [t, profile?.chosen_world, pickExtraMode, pickWorldsMode]);

  async function fetchStats() {
    try {
      const [{ data: profileData }, { data: ratingsData }] = await Promise.all([
        supabase.from('profiles').select('xp_beer, xp_whisky, xp_rum').eq('id', profile!.id).single(),
        supabase.from('user_ratings').select('drink_id, drinks!inner(worlds!inner(slug))').eq('user_id', profile!.id),
      ]);

      const beerXP = (profileData as any)?.xp_beer ?? 0;
      const whiskyXP = (profileData as any)?.xp_whisky ?? 0;
      const rumXP = (profileData as any)?.xp_rum ?? 0;

      setWorldLevels({
        beer:   1 + Math.floor(beerXP / 1000),
        whisky: 1 + Math.floor(whiskyXP / 1000),
        rum:    1 + Math.floor(rumXP / 1000),
      });

      const avgXP = Math.floor((beerXP + whiskyXP + rumXP) / 3);
      setStats({ level: 1 + Math.floor(avgXP / 1000), currentXP: avgXP % 1000, nextXP: 1000 });

      // Compter les BOISSONS distinctes, pas les lignes de dégustation : une même boisson
      // avec plusieurs formats/âges (ex. bière en bouteille + canette + pression) a
      // plusieurs lignes dans user_ratings mais ne doit compter qu'une fois dans la limite
      // des 10 boissons gratuites — sinon ajouter un format à une boisson déjà collectée
      // gonflerait artificiellement ce compteur.
      const counts: Record<string, number> = { beer: 0, whisky: 0, rum: 0 };
      const seenPerWorld: Record<string, Set<string>> = { beer: new Set(), whisky: new Set(), rum: new Set() };
      (ratingsData ?? []).forEach((r: any) => {
        const slug = r.drinks?.worlds?.slug;
        if (slug && r.drink_id && !seenPerWorld[slug].has(r.drink_id)) {
          seenPerWorld[slug].add(r.drink_id);
          counts[slug] = (counts[slug] ?? 0) + 1;
        }
      });
      setWorldDrinkCounts(counts);
    } catch { /* stats non critiques */ }
  }

  return (
    <ImageBackground
      source={require('../../../assets/Taverne.jpg')}
      style={styles.container}
      resizeMode="cover"
    >
      <View style={[StyleSheet.absoluteFill, styles.overlay]} />

      <SafeAreaView style={styles.safe}>
        {/* Lanternes */}
        <Animated.Image
          source={require('../../../assets/Lantern.png')}
          style={[styles.lantern, styles.lanternLeft, leftPendulum]}
          resizeMode="contain"
        />
        <Animated.Image
          source={require('../../../assets/Lantern.png')}
          style={[styles.lantern, styles.lanternRight, rightPendulum]}
          resizeMode="contain"
        />

        {/* Profil centré entre les lanternes */}
        <View ref={avatarRef} style={[styles.topCenter, { top: Platform.OS === 'android' ? verticalScale(5) + insets.top : verticalScale(38) }]}>
          <TouchableOpacity onPress={() => navigation.navigate('AvatarSelection')} activeOpacity={0.8} style={styles.avatarRing}>
            {profile?.avatar_url && getAvatarSource(profile.avatar_url)
              ? <Image source={getAvatarSource(profile.avatar_url)} style={styles.avatarImg} />
              : <Text style={styles.avatarEmoji}>👨‍🍺</Text>
            }
          </TouchableOpacity>
          <View style={styles.xpRow}>
            <Text style={styles.levelBadgeText}>{t('level')} {stats.level}</Text>
            <Text style={styles.xpText}>{stats.currentXP}/{stats.nextXP}</Text>
          </View>
          <XPBar current={stats.currentXP} max={stats.nextXP} />
          <Text style={styles.profileName}>{profile?.pseudo?.toUpperCase() || 'TAVERNIER'}</Text>
        </View>

        {/* Banner */}
        <View style={styles.bannerContainer}>
          <Animated.View style={[{ width: width, height: 250 }, bannerPendulum]}>
            <Image
              source={require('../../../assets/Banner_Taverne.png')}
              style={styles.banner}
              resizeMode="contain"
            />
            <Text style={styles.bannerTagline} numberOfLines={1}>
              {t('bannerTagline')}
            </Text>
          </Animated.View>
        </View>

        {/* Mondes */}
        <View ref={worldsRef} style={styles.centerArea}>
          <TouchableOpacity ref={beerRef} activeOpacity={0.85} style={styles.worldTouch} onPress={() => onWorldPress('beer', t('worldBeer'))}>
            {isLocked('beer') ? (
              <>
                <GrayscaleImage source={require('../../../assets/World_button_beer.png')} svgW={width} svgH={verticalScale(170)} style={styles.worldBtn} fid="gs_btn_beer" ratio="none" />
                <GrayscaleImage source={require('../../../assets/mascot-beer.png')} svgW={scale(280)} svgH={scale(280)} style={[styles.mascot, styles.mascotBeer]} fid="gs_mascot_beer" />
              </>
            ) : (
              <>
                <Animated.Image source={require('../../../assets/World_button_beer.png')} style={styles.worldBtn} resizeMode="stretch" />
                <Animated.Image source={require('../../../assets/mascot-beer.png')} style={[styles.mascot, styles.mascotBeer]} resizeMode="contain" />
              </>
            )}
            <WorldText label={t('worldBeerLabel')} title={t('worldBeerTitle')} tagline={t('worldBeerTag')} locked={isLocked('beer')} />
            <View style={[styles.drinkCounter, { bottom: verticalScale(30) }]}>
              {isUnlimited('beer')
                ? <Text style={[styles.drinkCounterText, { fontSize: moderateScale(30, 0.3) }, isLocked('beer') && { color: '#555' }]}>∞</Text>
                : <Text style={[styles.drinkCounterText, isLocked('beer') && { color: '#555' }, worldDrinkCounts.beer >= 10 && { color: '#CC4444' }]}>{Math.min(worldDrinkCounts.beer, 10)}/10</Text>
              }
            </View>
            <View style={[styles.worldLevel, isLocked('beer') ? { backgroundColor: 'rgba(60,60,60,0.25)', borderColor: '#555' } : { backgroundColor: 'rgba(245,166,35,0.25)', borderColor: '#F5A623' }]}>
              <Text style={[styles.worldLevelText, { color: isLocked('beer') ? '#555' : '#F5A623' }]}>{t('level')} {worldLevels.beer}</Text>
            </View>
            {isLocked('beer') && <View style={styles.lockBadge}><Text style={styles.lockIcon}>🔒</Text></View>}
          </TouchableOpacity>
          <TouchableOpacity ref={whiskyRef} activeOpacity={0.85} style={styles.worldTouch} onPress={() => onWorldPress('whisky', t('worldWhisky'))}>
            {isLocked('whisky') ? (
              <>
                <GrayscaleImage source={require('../../../assets/World_button_whisky.png')} svgW={width} svgH={verticalScale(170)} style={styles.worldBtn} fid="gs_btn_whisky" ratio="none" />
                <GrayscaleImage source={require('../../../assets/mascot-whisky.png')} svgW={scale(280)} svgH={scale(280)} style={[styles.mascot, styles.mascotWhisky]} fid="gs_mascot_whisky" />
              </>
            ) : (
              <>
                <Animated.Image source={require('../../../assets/World_button_whisky.png')} style={styles.worldBtn} resizeMode="stretch" />
                <Animated.Image source={require('../../../assets/mascot-whisky.png')} style={[styles.mascot, styles.mascotWhisky]} resizeMode="contain" />
              </>
            )}
            <WorldText label={t('worldWhiskyLabel')} title={t('worldWhiskyTitle')} tagline={t('worldWhiskyTag')} locked={isLocked('whisky')} />
            <View style={[styles.drinkCounter, { bottom: verticalScale(30) }]}>
              {isUnlimited('whisky')
                ? <Text style={[styles.drinkCounterText, { fontSize: moderateScale(30, 0.3) }, isLocked('whisky') && { color: '#555' }]}>∞</Text>
                : <Text style={[styles.drinkCounterText, isLocked('whisky') && { color: '#555' }, worldDrinkCounts.whisky >= 10 && { color: '#CC4444' }]}>{Math.min(worldDrinkCounts.whisky, 10)}/10</Text>
              }
            </View>
            <View style={[styles.worldLevel, isLocked('whisky') ? { backgroundColor: 'rgba(60,60,60,0.25)', borderColor: '#555' } : { backgroundColor: 'rgba(200,169,110,0.25)', borderColor: '#C8A96E' }]}>
              <Text style={[styles.worldLevelText, { color: isLocked('whisky') ? '#555' : '#C8A96E' }]}>{t('level')} {worldLevels.whisky}</Text>
            </View>
            {isLocked('whisky') && <View style={styles.lockBadge}><Text style={styles.lockIcon}>🔒</Text></View>}
          </TouchableOpacity>
          <TouchableOpacity ref={rumRef} activeOpacity={0.85} style={styles.worldTouch} onPress={() => onWorldPress('rum', t('worldRhum'))}>
            {isLocked('rum') ? (
              <>
                <GrayscaleImage source={require('../../../assets/World_button_Rhum.png')} svgW={width} svgH={verticalScale(170)} style={styles.worldBtn} fid="gs_btn_rum" ratio="none" />
                <GrayscaleImage source={require('../../../assets/mascot-rhum.png')} svgW={scale(360)} svgH={scale(360)} style={[styles.mascot, styles.mascotRhum]} fid="gs_mascot_rum" />
              </>
            ) : (
              <>
                <Animated.Image source={require('../../../assets/World_button_Rhum.png')} style={styles.worldBtn} resizeMode="stretch" />
                <Animated.Image source={require('../../../assets/mascot-rhum.png')} style={[styles.mascot, styles.mascotRhum]} resizeMode="contain" />
              </>
            )}
            <WorldText label={t('worldRhumLabel')} title={t('worldRhumTitle')} tagline={t('worldRhumTag')} locked={isLocked('rum')} />
            <View style={[styles.drinkCounter, { bottom: verticalScale(30) }]}>
              {isUnlimited('rum')
                ? <Text style={[styles.drinkCounterText, { fontSize: moderateScale(30, 0.3) }, isLocked('rum') && { color: '#555' }]}>∞</Text>
                : <Text style={[styles.drinkCounterText, isLocked('rum') && { color: '#555' }, worldDrinkCounts.rum >= 10 && { color: '#CC4444' }]}>{Math.min(worldDrinkCounts.rum, 10)}/10</Text>
              }
            </View>
            <View style={[styles.worldLevel, isLocked('rum') ? { backgroundColor: 'rgba(60,60,60,0.25)', borderColor: '#555' } : { backgroundColor: 'rgba(244,185,66,0.25)', borderColor: '#F4B942' }]}>
              <Text style={[styles.worldLevelText, { color: isLocked('rum') ? '#555' : '#F4B942' }]}>{t('level')} {worldLevels.rum}</Text>
            </View>
            {isLocked('rum') && <View style={styles.lockBadge}><Text style={styles.lockIcon}>🔒</Text></View>}
          </TouchableOpacity>
        </View>

        {/* Settings sous la lanterne droite */}
        <View style={styles.rightButtons}>
          <TouchableOpacity onPress={() => navigation.navigate('Settings')} accessibilityRole="button" accessibilityLabel={t('settingsBtn')}>
            <Animated.Image source={require('../../../assets/Setting_button.png')} style={styles.bottomBtn} resizeMode="contain" />
          </TouchableOpacity>
        </View>

        {isCreatorAccount(user?.email) && (
          <View style={[styles.devBtns, { bottom: verticalScale(12) + insets.bottom }]}>
            <TouchableOpacity style={styles.devTourBtn} onPress={() => { setForceTour(true); setTourVisible(true); }}>
              <Text style={styles.devTourBtnText}>🔄 Tour</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.devTourBtn, { borderColor: '#FF6B6B' }]} onPress={handleResetOnboarding}>
              <Text style={[styles.devTourBtnText, { color: '#FF6B6B' }]}>Reset</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.devTourBtn} onPress={handleResetXP}>
              <Text style={styles.devTourBtnText}>XP</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.devTourBtn} onPress={handleResetBadges}>
              <Text style={styles.devTourBtnText}>Badges</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.devTourBtn} onPress={handleResetSubscription}>
              <Text style={styles.devTourBtnText}>Sub</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.devTourBtn} onPress={() => navigation.navigate('WelcomeEmail', { email: user?.email ?? '' })}>
              <Text style={styles.devTourBtnText}>Mail</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.devTourBtn} onPress={() => showBadge({ id: 'test', name: 'Premier Verre', description: 'Tu as ajouté ta première bière à ta collection !', icon: 'beer_1', xp_reward: 50 } as any)}>
              <Text style={styles.devTourBtnText}>🏆</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.devTourBtn} onPress={() => {
              setForceXpIntro(true);
              showAlert('✓', 'Ajoute une boisson (bouton "Ajouter") : le tutoriel XP s\'affichera juste après, même si tu en as déjà collecté.');
            }}>
              <Text style={styles.devTourBtnText}>🎉 XP</Text>
            </TouchableOpacity>
          </View>
        )}
      </SafeAreaView>

      {/* Modal confirmation choix de monde */}
      <Modal visible={!!confirmWorld} transparent animationType="fade" onRequestClose={() => setConfirmWorld(null)}>
        <View style={styles.confirmOverlay}>
          <View style={styles.confirmBox}>
            <View style={styles.confirmHeader}>
              <View style={styles.confirmHeaderLine} />
              <Text style={styles.confirmHeaderIcon}>
                {confirmWorld === 'beer' ? '🍺' : confirmWorld === 'whisky' ? '🥃' : '🍹'}
              </Text>
              <View style={styles.confirmHeaderLine} />
            </View>

            <Image
              source={
                confirmWorld === 'whisky' ? require('../../../assets/mascot-whisky.png')
                : confirmWorld === 'rum'  ? require('../../../assets/mascot-rhum.png')
                : require('../../../assets/mascot-beer.png')
              }
              style={[styles.confirmMascot, confirmWorld === 'whisky' && { width: scale(190), height: scale(130), marginVertical: 0 }, confirmWorld === 'rum' && { width: scale(360), height: scale(290), marginTop: verticalScale(-90), marginBottom: verticalScale(-50) }, confirmWorld === 'beer' && { width: scale(280), height: scale(210), marginTop: verticalScale(-50), marginBottom: verticalScale(-20) }]}
              resizeMode="contain"
            />

            <Text style={styles.confirmTitle}>{t('worldChoiceConfirmTitle')}</Text>
            <Text style={styles.confirmDesc}>
              {confirmWorld === 'beer' ? t('worldBeerConfirmDesc') : confirmWorld === 'whisky' ? t('worldWhiskyConfirmDesc') : t('worldRhumConfirmDesc')}
            </Text>
            <Text style={styles.confirmWarning}>
              {/* Choix du monde bonus (pickExtraMode) : contrairement au tout premier choix de
                  monde, cette modale ne précisait jusque-là jamais qu'il s'agissait d'un choix
                  définitif entre les deux mondes restants — l'utilisateur pouvait valider sans
                  réaliser qu'il tranchait entre Whisky et Rhum. Signalé le 10/09/2026. */}
              {pickExtraMode && confirmWorld
                ? t('extraWorldConfirmMsg')
                    .replace('{world}', shortWorldLabel(confirmWorld))
                    .replace('{other}', shortWorldLabel((['beer', 'whisky', 'rum'] as const).find(w => w !== confirmWorld && w !== profile?.chosen_world)!))
                : t('worldChoiceConfirmMsg')}
            </Text>

            <View style={styles.confirmBtns}>
              <TouchableOpacity style={styles.confirmCancel} onPress={() => { setConfirmWorld(null); openTourLater(100); }} disabled={confirming}>
                <Text style={styles.confirmCancelText}>{t('cancel')}</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.confirmValidate} onPress={confirmChooseWorld} disabled={confirming}>
                {confirming
                  ? <ActivityIndicator color="#0D0A05" size="small" />
                  : <Text style={styles.confirmValidateText}>{t('validateBtn')}</Text>
                }
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Modal : monde verrouillé */}
      <Modal visible={lockedModal} transparent animationType="fade" onRequestClose={() => setLockedModal(false)}>
        <View style={styles.confirmOverlay}>
          <View style={styles.confirmBox}>
            <View style={styles.confirmHeader}>
              <View style={styles.confirmHeaderLine} />
              <Text style={styles.confirmHeaderIcon}>🔒</Text>
              <View style={styles.confirmHeaderLine} />
            </View>
            <Text style={styles.confirmTitle}>{t('worldLockedTitle')}</Text>
            <Text style={styles.confirmDesc}>{t('worldLockedMsg')}</Text>
            <View style={styles.confirmBtns}>
              <TouchableOpacity style={styles.confirmCancel} onPress={() => setLockedModal(false)}>
                <Text style={styles.confirmCancelText}>{t('cancel')}</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.confirmValidate} onPress={() => { setLockedModal(false); if (profile?.subscription_plan !== 'all') setSubModal(true); }}>
                <Text style={styles.confirmValidateText}>{t('subscribeBtn')}</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Modal : abonnement */}
      <Modal visible={subModal} transparent animationType="slide" onRequestClose={() => { setSubModal(false); setSelectedPlan(null); }}>
        <View style={styles.confirmOverlay}>
          <View style={[styles.confirmBox, { paddingBottom: verticalScale(28) }]}>
            <View style={styles.confirmHeader}>
              <View style={styles.confirmHeaderLine} />
              <Text style={styles.confirmHeaderIcon}>⚜️</Text>
              <View style={styles.confirmHeaderLine} />
            </View>
            <Text style={styles.confirmTitle}>{t('upgradeAdventureTitle')}</Text>
            <Text style={[styles.confirmDesc, { marginBottom: verticalScale(16) }]}>{t('choosePremiumAccess')}</Text>

            {([
              { id: 'current', icon: '🌍', title: t('planCurrentTitle'), desc: t('planCurrentDesc') },
              { id: 'extra',   icon: '✨', title: t('planExtraTitle'),   desc: t('planExtraDesc')   },
              { id: 'all',     icon: '',   title: t('planAllTitle'),     desc: t('planAllDesc')     },
            ] as const).filter(plan => {
              const p = profile?.subscription_plan;
              if (p === 'extra') return plan.id === 'all';
              if (p === 'current') return plan.id !== 'current';
              return true;
            }).map(plan => (
              <TouchableOpacity
                key={plan.id}
                style={[styles.planCard, selectedPlan === plan.id && styles.planCardSelected]}
                onPress={() => setSelectedPlan(plan.id)}
                activeOpacity={0.8}
              >
                {plan.id === 'current' && displayWorld ? (
                  <Image
                    source={
                      displayWorld === 'whisky' ? require('../../../assets/mascot-whisky.png')
                      : displayWorld === 'rum'  ? require('../../../assets/mascot-rhum.png')
                      : require('../../../assets/mascot-beer.png')
                    }
                    style={[styles.planMascot, displayWorld === 'rum' && { transform: [{ scale: 4.8 }, { translateX: scale(2) }, { translateY: verticalScale(-2) }] }, displayWorld === 'beer' && { transform: [{ scale: 3.8 }, { translateX: scale(2) }] }, displayWorld === 'whisky' && { transform: [{ scale: 3.5 }, { translateX: scale(2) }] }]}
                    resizeMode="contain"
                  />
                ) : plan.id === 'extra' && displayWorld ? (
                  <View style={styles.planMascotPair}>
                    {(['beer', 'whisky', 'rum'] as const)
                      .filter(s => s !== displayWorld)
                      .map((s, i) => (
                        <Image
                          key={s}
                          source={
                            s === 'whisky' ? require('../../../assets/mascot-whisky.png')
                            : s === 'rum'  ? require('../../../assets/mascot-rhum.png')
                            : require('../../../assets/mascot-beer.png')
                          }
                          style={[
                            styles.planMascotSmall,
                            i === 0
                              ? { position: 'absolute', top: verticalScale(-35), left: scale(-24) }
                              : s === 'rum'
                                ? { position: 'absolute', bottom: verticalScale(-35), right: scale(-50), width: scale(90), height: scale(90) }
                                : { position: 'absolute', bottom: verticalScale(-35), right: scale(-38), width: scale(68), height: scale(68) },
                          ]}
                          resizeMode="contain"
                        />
                      ))
                    }
                  </View>
                ) : plan.id === 'all' ? (
                  // 3 mascottes transparentes (comme les 2 lignes au-dessus) plutôt que l'image
                  // composite "3 worlds.png" — celle-ci a un fond blanc plein, invisible/moche
                  // une fois rétrécie sur la carte sombre. Signalé le 10/09/2026.
                  <View style={styles.planMascotTrio}>
                    <Image source={require('../../../assets/mascot-beer.png')} style={[styles.planMascotSmall, { position: 'absolute', top: verticalScale(-28), left: scale(-22), width: scale(50), height: scale(50) }]} resizeMode="contain" />
                    <Image source={require('../../../assets/mascot-whisky.png')} style={[styles.planMascotSmall, { position: 'absolute', top: verticalScale(Platform.OS === 'android' ? -22 : -26), left: scale(Platform.OS === 'android' ? 16 : 12), width: scale(44), height: scale(44) }]} resizeMode="contain" />
                    <Image source={require('../../../assets/mascot-rhum.png')} style={[styles.planMascotSmall, { position: 'absolute', bottom: verticalScale(Platform.OS === 'android' ? -38 : -30), right: scale(Platform.OS === 'android' ? -34 : -34), width: scale(78), height: scale(78) }]} resizeMode="contain" />
                  </View>
                ) : (
                  <Text style={styles.planIcon}>{plan.icon}</Text>
                )}
                <View style={{ flex: 1, marginLeft: scale(20) }}>
                  <Text style={[styles.planTitle, selectedPlan === plan.id && { color: '#F5A623' }]}>{plan.title}</Text>
                  <Text style={styles.planDesc}>{plan.desc}</Text>
                </View>
                <View style={[styles.planPriceBadge, selectedPlan === plan.id && { borderColor: '#F5A623', backgroundColor: 'rgba(245,166,35,0.15)' }]}>
                  <Text style={[styles.planPrice, selectedPlan === plan.id && { color: '#F5A623' }]}>
                    {offering
                      ? (getPackageForPlan(plan.id, offering)?.product.priceString ?? '–')
                      : '…'}
                  </Text>
                  <Text style={styles.planPeriod}>{t('perMonth')}</Text>
                </View>
                {plan.id === 'all' && (
                  <View style={styles.bestOfferRibbon}>
                    <Text style={styles.bestOfferText}>{t('bestOffer')}</Text>
                  </View>
                )}
              </TouchableOpacity>
            ))}

            {/* Mentions obligatoires (règle App Store 3.1.2, refus du 20/09/2026) : renouvellement
                automatique + liens Conditions d'utilisation / Confidentialité, visibles AVANT de
                valider l'achat. L'EULA standard d'Apple n'a de sens que sur iOS. */}
            <View style={styles.subLegalWrap}>
              <Text style={styles.subLegalText}>
                {Platform.OS === 'ios' ? t('subRenewalNoteIos') : t('subRenewalNoteAndroid')}
              </Text>
              <View style={styles.subLegalLinks}>
                {Platform.OS === 'ios' && (
                  <>
                    <Text
                      style={styles.subLegalLink}
                      onPress={() => openLegalLink(TERMS_OF_USE_URL)}
                      accessibilityRole="link"
                    >
                      {t('termsOfUseLink')}
                    </Text>
                    <Text style={styles.subLegalText}> · </Text>
                  </>
                )}
                <Text
                  style={styles.subLegalLink}
                  onPress={() => openLegalLink(PRIVACY_POLICY_URL)}
                  accessibilityRole="link"
                >
                  {t('privacyPolicyLink')}
                </Text>
              </View>
              {legalLinkFailed && <Text style={styles.subLegalError}>{t('openLinkError')}</Text>}
            </View>

            <View style={[styles.confirmBtns, { marginTop: verticalScale(14) }]}>
              <TouchableOpacity style={styles.confirmCancel} onPress={() => { setSubModal(false); setSelectedPlan(null); }}>
                <Text style={styles.confirmCancelText}>{t('cancel')}</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.confirmValidate, (!selectedPlan || subscribing || !offering) && { opacity: 0.4 }]}
                onPress={handleSubscribe}
                disabled={!selectedPlan || subscribing || !offering}
              >
                {subscribing
                  ? <ActivityIndicator color="#0D0A05" size="small" />
                  : <Text style={styles.confirmValidateText}>{t('confirmSubscriptionBtn')}</Text>
                }
              </TouchableOpacity>
            </View>
            <TouchableOpacity onPress={handleRestorePurchases} disabled={subscribing} style={{ marginTop: verticalScale(12), alignSelf: 'center' }}>
              <Text style={{ color: '#7A6A4E', fontFamily: 'Cinzel', fontSize: moderateScale(10, 0.3), textDecorationLine: 'underline' }}>
                {t('restorePurchasesBtn')}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Modal : choix des mondes à garder après un déclassement (ex. Les 3 Mondes -> Extra/
          Current). Non annulable (pas de bouton "Annuler", onRequestClose neutralisé) : l'état
          en base (chosen_world/extra_world effacés côté serveur) exige un choix pour redevenir
          cohérent, comme le tout premier choix de monde à l'onboarding. Demandé le 11/09/2026. */}
      <Modal visible={!!pickWorldsMode} transparent animationType="fade" onRequestClose={() => {}}>
        <View style={styles.confirmOverlay}>
          <View style={styles.confirmBox}>
            <View style={styles.confirmHeader}>
              <View style={styles.confirmHeaderLine} />
              <Text style={styles.confirmHeaderIcon}>⚜️</Text>
              <View style={styles.confirmHeaderLine} />
            </View>
            <Text style={styles.confirmTitle}>{t('pickWorldsAfterDowngradeTitle')}</Text>
            <Text style={[styles.confirmDesc, { marginBottom: verticalScale(14) }]}>
              {pickWorldsMode?.needed === 2 ? t('pickTwoWorldsMsg') : t('pickOneWorldMsg')}
            </Text>

            {(['beer', 'whisky', 'rum'] as const).map(slug => {
              const selected = selectedWorldsForPick.includes(slug);
              return (
                <TouchableOpacity
                  key={slug}
                  style={[styles.planCard, selected && styles.planCardSelected]}
                  onPress={() => toggleWorldPick(slug)}
                  activeOpacity={0.8}
                >
                  <Image
                    source={
                      slug === 'whisky' ? require('../../../assets/mascot-whisky.png')
                      : slug === 'rum'  ? require('../../../assets/mascot-rhum.png')
                      : require('../../../assets/mascot-beer.png')
                    }
                    style={[styles.planMascotSmall, styles.pickWorldMascotLarge]}
                    resizeMode="contain"
                  />
                  <View style={{ flex: 1, marginLeft: scale(20) }}>
                    <Text style={[styles.planTitle, styles.pickWorldTitle, selected && { color: '#F5A623' }]}>{shortWorldLabel(slug)}</Text>
                  </View>
                  {selected && <Text style={{ color: '#F5A623', fontSize: moderateScale(16, 0.3) }}>✓</Text>}
                </TouchableOpacity>
              );
            })}

            <Text style={[styles.confirmDesc, { marginTop: verticalScale(10), textAlign: 'center' }]}>
              {selectedWorldsForPick.length}/{pickWorldsMode?.needed ?? 1}
            </Text>

            <View style={[styles.confirmBtns, { marginTop: verticalScale(16) }]}>
              <TouchableOpacity
                style={[styles.confirmValidate, { flex: 1 }, (selectedWorldsForPick.length !== (pickWorldsMode?.needed ?? -1) || confirming) && { opacity: 0.4 }]}
                onPress={confirmPickWorlds}
                disabled={selectedWorldsForPick.length !== (pickWorldsMode?.needed ?? -1) || confirming}
              >
                {confirming
                  ? <ActivityIndicator color="#0D0A05" size="small" />
                  : <Text style={styles.confirmValidateText}>{t('validateBtn')}</Text>
                }
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      <TourOverlay
        steps={tourSteps}
        visible={tourVisible}
        onFinish={finishTour}
        onSkip={handleTourSkip}
        nextLabel={t('next')}
        skipLabel={t('skip')}
        finishLabel={t('letsGo')}
        onStepChange={(step) => setIsChoiceStep(step?.key === 'choice')}
        startIndex={tourResumeIndex}
      />
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  overlay: { backgroundColor: 'rgba(5,2,0,0.32)' },
  safe: { flex: 1 },

  lantern: { position: 'absolute', width: scale(60), height: LANTERN_H, top: 0 },
  lanternLeft: { left: scale(8) },
  lanternRight: { right: scale(8) },

  topCenter: {
    position: 'absolute',
    left: scale(76),
    right: scale(76),
    alignItems: 'center',
    gap: moderateScale(3),
    paddingTop: Platform.OS === 'android' ? verticalScale(68) : verticalScale(72),
    zIndex: 10,
  },
  avatarRing: { position: 'absolute', top: Platform.OS === 'android' ? verticalScale(-6) : 0, width: scale(70), height: scale(79), alignItems: 'center', justifyContent: 'center', zIndex: 11 },
  avatarImg: { width: '100%', height: '100%' },
  avatarEmoji: { fontSize: moderateScale(20, 0.3) },
  profileName: { fontSize: moderateScale(12, 0.3), fontFamily: 'Cinzel-Bold', color: '#FFFFFF', letterSpacing: 1, textAlign: 'center' },
  levelBadge: { backgroundColor: 'rgba(245,166,35,0.2)', borderRadius: moderateScale(10), paddingHorizontal: scale(8), paddingVertical: verticalScale(2), borderWidth: 1, borderColor: '#F5A623' },
  levelBadgeText: { color: '#F5A623', fontSize: moderateScale(10, 0.3), fontFamily: 'Cinzel-Bold', letterSpacing: 1 },
  xpRow: { flexDirection: 'row', justifyContent: 'space-between', width: Platform.OS === 'android' ? scale(180) : scale(170), marginLeft: scale(-5), marginTop: Platform.OS === 'android' ? verticalScale(-6) : 0 },
  xpBarBg: { height: 2, width: Platform.OS === 'android' ? scale(90) : scale(110), backgroundColor: 'rgba(255,255,255,0.12)', borderRadius: 2, overflow: 'hidden' },
  xpBarFill: { height: '100%', backgroundColor: '#F5A623', borderRadius: 2 },
  xpText: { fontSize: moderateScale(10, 0.3), color: '#F5A623', fontFamily: 'Cinzel-Bold', letterSpacing: 1 },

  bannerContainer: { alignItems: 'center', paddingTop: verticalScale(6) },
  banner: { width: width, height: verticalScale(250) },
  bannerTagline: {
    position: 'absolute', bottom: Platform.OS === 'android' ? ANDROID_TAGLINE_BOTTOM : verticalScale(65), alignSelf: 'center',
    fontFamily: 'Cinzel-Bold', fontWeight: 'bold', fontSize: moderateScale(7, 0.3), color: '#1A0A00',
    letterSpacing: 1.5, textAlign: 'center',
  },

  centerArea: { flex: 1, justifyContent: 'flex-start', gap: moderateScale(4), overflow: 'hidden', marginTop: verticalScale(-20) },
  worldTouch: { width: width, height: verticalScale(170), overflow: 'hidden' },
  worldLevel: { position: 'absolute', bottom: verticalScale(10), alignSelf: 'center', borderWidth: 1, borderRadius: moderateScale(8), paddingHorizontal: Platform.OS === 'android' ? scale(5) : scale(8), paddingVertical: Platform.OS === 'android' ? verticalScale(1) : verticalScale(2) },
  worldLevelText: { fontSize: moderateScale(10, 0.3), fontFamily: 'Cinzel-Bold', letterSpacing: 1 },
  worldBtn: { width: '100%', height: '100%' },
  mascot: { position: 'absolute', left: scale(4), bottom: 0, width: scale(160), height: scale(165) },
  mascotBeer: { bottom: verticalScale(-62), width: scale(280), height: scale(280), left: scale(-40) },
  mascotWhisky: { left: scale(-40), bottom: verticalScale(-62), width: scale(280), height: scale(280) },
  mascotRhum: { left: scale(-90), bottom: verticalScale(-90), width: scale(360), height: scale(360) },


  rightButtons: { position: 'absolute', top: verticalScale(90), right: scale(8), alignItems: 'center', gap: moderateScale(6), zIndex: 10 },
  rightBtnWrap: { alignItems: 'center', gap: moderateScale(3) },
  rightBtnLabel: { color: '#C8A96E', fontSize: moderateScale(9, 0.3), fontWeight: '700', letterSpacing: 0.8, textAlign: 'center' },
  bottomBtn: { width: scale(52), height: scale(52) },
  devBtns: {
    position: 'absolute', bottom: verticalScale(12), left: scale(6), right: scale(6), zIndex: 20,
    flexDirection: 'row', gap: moderateScale(4), flexWrap: 'wrap',
  },
  devTourBtn: {
    backgroundColor: 'rgba(0,0,0,0.6)', borderWidth: 1, borderColor: '#C8A96E',
    borderRadius: moderateScale(6), paddingVertical: verticalScale(4), paddingHorizontal: scale(7),
  },
  devTourBtnText: { color: '#C8A96E', fontSize: moderateScale(10, 0.3), fontWeight: 'bold' },

  confirmOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.75)', alignItems: 'center', justifyContent: 'center', padding: scale(24) },
  confirmBox: { backgroundColor: '#1A0E04', borderRadius: moderateScale(16), borderWidth: 1.5, borderColor: '#C8A96E55', padding: scale(16), width: '100%', alignItems: 'center', shadowColor: '#C8A96E', shadowOffset: { width: 0, height: 0 }, shadowOpacity: 0.2, shadowRadius: 16, elevation: 12 },
  confirmHeader: { flexDirection: 'row', alignItems: 'center', gap: moderateScale(8), marginBottom: verticalScale(6), width: '100%' },
  confirmHeaderLine: { flex: 1, height: 1, backgroundColor: '#C8A96E44' },
  confirmHeaderIcon: { fontSize: moderateScale(18, 0.3) },
  confirmMascot: { width: scale(100), height: scale(100), marginVertical: verticalScale(6) },
  confirmTitle: { color: '#C8A96E', fontFamily: 'Cinzel-Bold', fontSize: moderateScale(16, 0.3), textAlign: 'center', marginBottom: verticalScale(8), letterSpacing: 1 },
  confirmDesc: { color: '#F5ECD7', fontFamily: 'Cinzel', fontSize: moderateScale(12, 0.3), textAlign: 'center', lineHeight: Platform.OS === 'android' ? verticalScale(14) : verticalScale(18), marginBottom: verticalScale(8) },
  confirmWarning: { color: '#7A6A4E', fontSize: moderateScale(11, 0.3), textAlign: 'center', lineHeight: Platform.OS === 'android' ? verticalScale(12) : verticalScale(16), marginBottom: verticalScale(14), fontStyle: 'italic' },
  subLegalWrap: { alignItems: 'center', marginTop: verticalScale(12), paddingHorizontal: scale(8) },
  subLegalText: { color: 'rgba(200,169,110,0.75)', fontFamily: 'Cinzel', fontSize: moderateScale(9, 0.3), textAlign: 'center', lineHeight: Platform.OS === 'android' ? verticalScale(12) : verticalScale(14) },
  subLegalLinks: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', marginTop: verticalScale(4) },
  subLegalLink: { color: '#C8A96E', fontFamily: 'Cinzel-Bold', fontSize: moderateScale(9, 0.3), textDecorationLine: 'underline' },
  subLegalError: { color: '#CC4444', fontFamily: 'Cinzel', fontSize: moderateScale(9, 0.3), textAlign: 'center', marginTop: verticalScale(4) },
  confirmBtns: { flexDirection: 'row', gap: moderateScale(10), width: '100%' },
  confirmCancel: { flex: 1, borderWidth: 1, borderColor: 'rgba(200,100,100,0.5)', borderRadius: moderateScale(10), padding: moderateScale(10), alignItems: 'center' },
  confirmCancelText: { color: 'rgba(200,100,100,0.8)', fontFamily: 'Cinzel-Bold', fontSize: moderateScale(12, 0.3) },
  confirmValidate: { flex: 1, backgroundColor: '#C8A96E', borderRadius: moderateScale(10), padding: moderateScale(10), alignItems: 'center', borderWidth: 1, borderColor: '#8B6914' },
  confirmValidateText: { color: '#0D0A05', fontFamily: 'Cinzel-Bold', fontSize: moderateScale(12, 0.3) },

  lockBadge: {
    position: 'absolute', top: '50%', left: '50%',
    marginTop: verticalScale(-22), marginLeft: scale(-22),
    width: scale(44), height: scale(44), borderRadius: scale(22),
    backgroundColor: 'rgba(5,2,0,0.7)', borderWidth: 1, borderColor: '#C8A96E',
    alignItems: 'center', justifyContent: 'center',
  },
  lockIcon: { fontSize: moderateScale(20, 0.3) },

  drinkCounter: {
    position: 'absolute', alignSelf: 'center', left: 0, right: 0,
    alignItems: 'center', zIndex: 2,
  },
  drinkCounterText: {
    fontFamily: 'Cinzel-Bold', fontSize: moderateScale(16, 0.3), color: '#C8A96E',
    textShadowColor: 'rgba(0,0,0,0.8)', textShadowOffset: { width: 0, height: 1 }, textShadowRadius: 3,
  },

  bestOfferRibbon: {
    position: 'absolute', top: verticalScale(-9), right: scale(12),
    backgroundColor: '#C8A96E', borderRadius: moderateScale(5),
    paddingHorizontal: scale(7), paddingVertical: verticalScale(2),
    borderWidth: 1, borderColor: '#8B6914',
  },
  bestOfferText: { color: '#0D0A05', fontFamily: 'Cinzel-Bold', fontSize: moderateScale(8, 0.3), letterSpacing: 0.5 },

  planCard: {
    flexDirection: 'row', alignItems: 'center', gap: moderateScale(10),
    backgroundColor: 'rgba(255,255,255,0.04)',
    borderWidth: 1, borderColor: 'rgba(200,169,110,0.25)',
    borderRadius: moderateScale(10), padding: moderateScale(10), marginBottom: verticalScale(14), width: '100%',
  },
  planCardSelected: {
    borderColor: '#F5A623',
    backgroundColor: 'rgba(245,166,35,0.08)',
  },
  planIcon: { fontSize: moderateScale(18, 0.3), width: scale(24), textAlign: 'center' },
  planIconImg: { width: scale(24), height: scale(24), transform: [{ scale: 2.7 }, { translateX: scale(3) }] },
  planMascot: { width: scale(24), height: scale(24), transform: [{ scale: 2.8 }] },
  planMascotPair: { width: scale(24), height: scale(24), overflow: 'visible' },
  planMascotTrio: { width: scale(24), height: scale(24), overflow: 'visible' },
  planMascotSmall: { width: scale(60), height: scale(60) },
  // marginVertical négatif : compense l'agrandissement pour ne pas agrandir la carte elle-même
  // (planCard n'a pas de hauteur fixe, elle suit sa plus grande image) — seule la mascotte
  // grossit visuellement, la carte garde la même taille qu'avant. Signalé le 12/09/2026.
  // Même valeurs sur les deux plateformes : scale()/moderateScale() sont déjà proportionnels à
  // la largeur d'écran, pas liés à l'OS — pas de raison de rendu différent entre iOS et Android
  // ici. Demandé le 12/09/2026 (l'utilisateur ne peut pas tester les abonnements sur Android,
  // donc ne peut pas vérifier lui-même, mais veut le même rendu des deux côtés).
  pickWorldMascotLarge: { width: scale(100), height: scale(100), marginVertical: -scale(20) },
  pickWorldTitle: { fontSize: moderateScale(15, 0.3) },
  planTitle: { color: '#F5ECD7', fontFamily: 'Cinzel-Bold', fontSize: moderateScale(11, 0.3), marginBottom: verticalScale(2) },
  planDesc: { color: '#7A6A4E', fontFamily: 'Cinzel', fontSize: moderateScale(9, 0.3), lineHeight: verticalScale(12) },
  planPriceBadge: {
    borderWidth: 1, borderColor: 'rgba(200,169,110,0.4)',
    borderRadius: moderateScale(6), paddingHorizontal: scale(6), paddingVertical: verticalScale(3),
    alignItems: 'center', minWidth: scale(44),
  },
  planPrice: { color: '#C8A96E', fontFamily: 'Cinzel-Bold', fontSize: moderateScale(12, 0.3) },
  planPeriod: { color: '#7A6A4E', fontFamily: 'Cinzel', fontSize: moderateScale(8, 0.3) },
});
