import React, { useEffect, useState, useMemo, useRef } from 'react';
import {
  View, StyleSheet, TouchableOpacity, ImageBackground,
  FlatList, TextInput, ActivityIndicator,
  ScrollView, Dimensions, Animated, Image, PanResponder, Platform, Modal, BackHandler, Linking,
} from 'react-native';
import { Text } from '../../components/Text';

import { Image as ExpoImage } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import * as ImageManipulator from 'expo-image-manipulator';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RouteProp, StackActions } from '@react-navigation/native';
import { RootStackParamList } from '../../navigation';
import { useLang } from '../../contexts/LanguageContext';
import { useAuth } from '../../contexts/AuthContext';
import { supabase } from '../../lib/supabase';
import { withTimeout } from '../../lib/withTimeout';
import { wasWeeklyRewarded, clearWeeklyReward, revokeMonthlyQuestXPIfNeeded, checkAndRevokeBadges, logXP } from '../../lib/questRewards';
import TourOverlay, { TourStep } from '../../components/TourOverlay';
import { hasSeenTour, markTourSeen, hasSeenTourInAnyWorld, markAllWorldToursSeen } from '../../lib/tour';
import { translateBeerType } from '../../lib/beerTypes';
import { stripGenericProducerPrefix } from '../../lib/breweryDisplay';
import { chunk } from '../../lib/chunk';
import { COUNTRY_FLAGS, COUNTRY_NAMES, normalizeCountry, translateCountry } from '../../lib/countries';
import { scale, verticalScale, moderateScale } from '../../lib/responsive';
import { Drink } from '../../types';
import { useTaverneAlert } from '../../contexts/TaverneAlertContext';

const { width } = Dimensions.get('window');
const LEFT_W = width * 0.42;
const RIGHT_W = width - LEFT_W;

const backgrounds: Record<string, any> = {
  rum: require('../../../assets/Background_rhum.png'),
  whisky: require('../../../assets/Background_whisky.png'),
  beer: require('../../../assets/Background_beer.png'),
};
const overlays: Record<string, string> = {
  rum: 'rgba(0,18,8,0.35)',
  whisky: 'rgba(15,8,2,0.35)',
  beer: 'rgba(18,12,0,0.35)',
};

const WORLD_EMOJI:  Record<string, string> = { beer: '🍺', whisky: '🥃', rum: '🍹' };

// Le nom brut en base ("Brasserie X"/"Distillerie X") est toujours en français, jamais traduit
// — même fix que DrinkDetailScreen/QuestsScreen : préfixe traduit (t('brewery')/t('distillery'))
// + nom débarrassé du préfixe générique. Manquait sur la carte "nouvelle boisson" de cet écran,
// affichée telle quelle même en anglais. Signalé le 12/09/2026.
function cap(s: string) { return s.charAt(0).toUpperCase() + s.slice(1).toLowerCase(); }


const WORLD_PICTURES: Record<string, any> = {
  beer:   require('../../../assets/picture_beer.png'),
  whisky: require('../../../assets/picture_whisky.png'),
  rum:    require('../../../assets/picture_rum.png'),
};


type Props = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'Collection'>;
  route: RouteProp<RootStackParamList, 'Collection'>;
};

export default function CollectionScreen({ navigation, route }: Props) {
  const { worldSlug, newDrinkId, newDrinkRating, newDrinkXp, celebrateFirstDrink } = route.params;
  const { t, lang } = useLang();
  const { user } = useAuth();
  const showAlert = useTaverneAlert();

  const [drinks, setDrinks] = useState<Drink[]>([]);
  // totalCatalogCount : dénominateur du "X / Y" — indépendant de `drinks`, qui depuis le
  // 10/09/2026 (audit performance) ne contient plus que les boissons collectées après le
  // premier focus (voir fetchDrinksTotal), donc drinks.length ne peut plus servir de total.
  const [totalCatalogCount, setTotalCatalogCount] = useState(0);
  const [ratedIds, setRatedIds] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<Drink | null>(null);
  const [translationsMap, setTranslationsMap] = useState<Record<string, string>>({});
  const [userPhotosMap, setUserPhotosMap] = useState<Record<string, string>>({});
  const [photoModalVisible, setPhotoModalVisible] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  type TavernDialogOpt = { text: string; onPress?: () => void | Promise<void>; isCancel?: boolean };
  const [tavernDialog, setTavernDialog] = useState<{ title: string; options: TavernDialogOpt[] } | null>(null);

  // tavernDialog est un calque absolu (pas une <Modal> RN) pour éviter un bug de blocage
  // caméra/galerie sur iOS — mais il perd de ce fait l'interception automatique du bouton
  // retour Android qu'onRequestClose fournirait. Sans ce guard, le retour matériel dépile tout
  // l'écran Collection au lieu de simplement fermer ce menu contextuel.
  useEffect(() => {
    if (!tavernDialog) return;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      setTavernDialog(null);
      return true;
    });
    return () => sub.remove();
  }, [tavernDialog]);

  const [overlayDrink, setOverlayDrink] = useState<Drink | null>(null);
  const glowAnim    = useRef(new Animated.Value(0)).current;
  const cardScale   = useRef(new Animated.Value(0.7)).current;
  const cardOpacity = useRef(new Animated.Value(0)).current;
  const cardMoveY   = useRef(new Animated.Value(40)).current;
  const xpOpacity     = useRef(new Animated.Value(0)).current;
  const xpScale       = useRef(new Animated.Value(0.4)).current;
  const xpTranslateY  = useRef(new Animated.Value(0)).current;
  const flatListRef = useRef<FlatList>(null);

  const navigationRef = useRef(navigation);
  const worldSlugRef = useRef(worldSlug);
  const swipePan = useRef(PanResponder.create({
    onStartShouldSetPanResponder: () => true,
    onMoveShouldSetPanResponder: (_, g) => Math.abs(g.dx) > 15 && Math.abs(g.dx) > Math.abs(g.dy),
    onPanResponderRelease: (_, g) => {
      if (g.dx < -60) navigationRef.current.navigate('AllDrinks', { worldSlug: worldSlugRef.current });
    },
  })).current;

  const hasAnimated = useRef(false);

  const filtersRef = useRef<any>(null);
  const ficheBtnRef = useRef<any>(null);
  const [tourVisible, setTourVisible] = useState(false);

  const bg = backgrounds[worldSlug] ?? backgrounds.beer;
  const overlay = overlays[worldSlug] ?? overlays.beer;
  const emoji = WORLD_EMOJI[worldSlug] ?? '🍺';


  // Le didacticiel passe en priorité sur l'animation "nouvelle boisson" : si les
  // deux se déclenchaient en même temps (1re boisson collectée pendant l'onboarding,
  // didacticiel Collection jamais vu), elles se marchaient dessus visuellement.
  // Ce flag ne s'ouvre qu'une fois qu'on sait qu'aucun didacticiel ne va s'afficher,
  // ou qu'il vient d'être terminé/passé.
  const [readyForNewDrinkAnim, setReadyForNewDrinkAnim] = useState(false);

  useEffect(() => {
    let cancelled = false;
    let tourTimer: ReturnType<typeof setTimeout> | null = null;
    fetchAll();
    hasSeenTour(`collection_${worldSlug}`, user?.id).then(async (seen) => {
      if (cancelled) return;
      if (seen) { setReadyForNewDrinkAnim(true); return; }
      const seenElsewhere = await hasSeenTourInAnyWorld('collection', user?.id, worldSlug);
      if (cancelled) return;
      if (seenElsewhere) { markTourSeen(`collection_${worldSlug}`, user?.id); setReadyForNewDrinkAnim(true); }
      else { tourTimer = setTimeout(() => { if (!cancelled) setTourVisible(true); }, 800); }
      // Si un didacticiel va s'afficher, readyForNewDrinkAnim reste false — c'est
      // onFinish/onSkip du TourOverlay qui l'ouvrira une fois le tutoriel terminé.
    });
    // Annule le minuteur d'ouverture du tutoriel si l'écran est quitté avant les 800ms
    // (sinon il pouvait tenter de s'afficher sur un écran déjà démonté).
    return () => { cancelled = true; if (tourTimer) clearTimeout(tourTimer); };
  }, []);

  useEffect(() => {
    if (loading || !newDrinkId || hasAnimated.current || !readyForNewDrinkAnim) return;
    const drink = drinks.find(d => d.id === newDrinkId);
    const collectedList = drinks.filter(d => ratedIds.has(d.id));
    const index = collectedList.findIndex(d => d.id === newDrinkId);
    if (!drink || index < 0) return;
    hasAnimated.current = true;

    // Chaîne d'environ 3.5s (carte qui apparaît/descend + glow) — sans le garde `cancelled` et
    // les setTimeout stockés ci-dessous, quitter l'écran en plein milieu (fréquent : cet écran
    // est atteint à CHAQUE ajout de boisson) laissait la chaîne continuer en arrière-plain sur
    // un composant démonté — audit fuites mémoire du 07/09/2026.
    let cancelled = false;
    const timers: ReturnType<typeof setTimeout>[] = [];
    const runLater = (fn: () => void, delay: number) => {
      const id = setTimeout(() => { if (!cancelled) fn(); }, delay);
      timers.push(id);
    };

    cardScale.setValue(0.7);
    cardOpacity.setValue(0);
    cardMoveY.setValue(40);
    setOverlayDrink(drink);
    setSelected(drink);

    // Pastille "+XP" : seule son APPARITION tourne en parallèle de la carte ci-dessous (pas
    // imbriquée dans son .start()) — sa SORTIE, elle, est déclenchée plus bas, dans le même
    // runLater que la phase 2 de la carte, pas via une chaîne de délais qui lui serait propre.
    // Un Animated.spring n'a pas de durée fixe (il se stabilise progressivement) : enchaîner la
    // sortie après lui avec un simple délai fixe la faisait dériver et partir légèrement avant
    // ou après la carte au lieu d'en même temps. Signalé le 25/09/2026.
    if (newDrinkXp && newDrinkXp > 0) {
      xpOpacity.setValue(0);
      xpScale.setValue(0.4);
      xpTranslateY.setValue(0);
      Animated.sequence([
        Animated.delay(200),
        Animated.parallel([
          Animated.timing(xpOpacity, { toValue: 1, duration: 300, useNativeDriver: true }),
          Animated.spring(xpScale,   { toValue: 1, friction: 6, tension: 90, useNativeDriver: true }),
        ]),
      ]).start();
    }

    // Phase 1 : carte apparaît grande au centre
    Animated.parallel([
      Animated.timing(cardScale,   { toValue: 1,  duration: 350, useNativeDriver: true }),
      Animated.timing(cardOpacity, { toValue: 1,  duration: 300, useNativeDriver: true }),
      Animated.timing(cardMoveY,   { toValue: 0,  duration: 350, useNativeDriver: true }),
    ]).start(() => {
      if (cancelled) return;
      // Phase 2 : tient 1s puis descend vers son emplacement
      runLater(() => {
        // Sortie de la pastille +XP déclenchée ICI, dans le même tick que celle de la carte
        // juste en dessous — c'est ce qui garantit qu'elles bougent réellement en même temps,
        // plutôt que deux .start() lancés depuis deux chronologies séparées.
        if (newDrinkXp && newDrinkXp > 0) {
          Animated.parallel([
            Animated.timing(xpOpacity,    { toValue: 0,   duration: 500, useNativeDriver: true }),
            Animated.timing(xpScale,      { toValue: 1.4, duration: 500, useNativeDriver: true }),
            Animated.timing(xpTranslateY, { toValue: -verticalScale(50), duration: 500, useNativeDriver: true }),
          ]).start();
        }
        Animated.parallel([
          Animated.timing(cardScale,   { toValue: 0.3, duration: 550, useNativeDriver: true }),
          Animated.timing(cardOpacity, { toValue: 0,   duration: 450, useNativeDriver: true }),
          Animated.timing(cardMoveY,   { toValue: 180, duration: 550, useNativeDriver: true }),
        ]).start(() => {
          if (cancelled) return;
          setOverlayDrink(null);
          // Toute première boisson jamais collectée (détecté dans AddDrinkScreen) : une fois
          // l'animation d'ajout terminée, on redirige vers l'accueil du monde pour y enchaîner
          // le petit tutoriel "bienvenue dans le système d'XP" — pas la peine d'attendre le
          // scroll + le halo ci-dessous, l'utilisateur quitte cet écran de toute façon.
          if (celebrateFirstDrink) {
            const worldName = worldSlug === 'beer' ? t('worldBeer') : worldSlug === 'whisky' ? t('worldWhisky') : t('worldRhum');
            navigation.dispatch(StackActions.replace('DrinkList', { worldSlug, worldName, celebrateFirstDrink: true, celebrateXp: newDrinkXp }));
            return;
          }
          runLater(() => {
            flatListRef.current?.scrollToIndex({ index, animated: true, viewPosition: 0.5 });
            runLater(() => {
              Animated.sequence([
                Animated.timing(glowAnim, { toValue: 1, duration: 500, useNativeDriver: true }),
                Animated.timing(glowAnim, { toValue: 0, duration: 500, useNativeDriver: true }),
                Animated.timing(glowAnim, { toValue: 1, duration: 500, useNativeDriver: true }),
                Animated.timing(glowAnim, { toValue: 0, duration: 500, useNativeDriver: true }),
                Animated.timing(glowAnim, { toValue: 1, duration: 500, useNativeDriver: true }),
                Animated.timing(glowAnim, { toValue: 0, duration: 500, useNativeDriver: true }),
              ]).start();
            }, Platform.OS === 'android' ? 800 : 350);
          }, Platform.OS === 'android' ? 400 : 100);
        });
      }, 2500);
    });

    return () => { cancelled = true; timers.forEach(clearTimeout); };
  }, [loading, readyForNewDrinkAnim]);

  useEffect(() => {
    // fetchRatedIds seul ne rafraîchissait que TES dégustations, jamais le catalogue
    // complet (drinks, dont dépend le total "X/Y découvertes") — une suppression de
    // boisson faite directement dans Supabase pendant que l'app tourne restait invisible
    // tant que l'écran n'était pas complètement remonté. fetchDrinksTotal() rafraîchit donc
    // le total du catalogue ET translationsMap à chaque focus — mais depuis l'audit
    // performance du 10/09/2026, plus question de rapatrier les 723 lignes/colonnes complètes
    // du monde bière à chaque retour sur l'écran : cet écran n'affiche jamais que les boissons
    // déjà collectées (filtered filtre toujours par ratedIds), donc seul un COUNT est demandé
    // pour le "X / Y", et les colonnes complètes + traductions ne sont rapatriées que pour les
    // boissons réellement notées (dédupliquées : plusieurs notes par boisson sont autorisées,
    // cf. feedback_collection_count_pattern).
    async function fetchDrinksTotal() {
      const { count } = await supabase
        .from('drinks')
        .select('id, worlds!inner(slug)', { count: 'exact', head: true })
        .eq('worlds.slug', worldSlug);
      setTotalCatalogCount(count ?? 0);

      if (!user) { setDrinks([]); setTranslationsMap({}); return; }
      const { data } = await supabase
        .from('user_ratings')
        .select('drink_id, drinks!inner(*, worlds!inner(slug))')
        .eq('user_id', user.id)
        .eq('drinks.worlds.slug', worldSlug);
      const seen = new Set<string>();
      const drinksData: any[] = [];
      (data ?? []).forEach((r: any) => {
        if (r.drinks && !seen.has(r.drink_id)) { seen.add(r.drink_id); drinksData.push(r.drinks); }
      });
      // Contrairement à fetchAll() (qui trie déjà via .order('name') côté Supabase), cette
      // requête part de user_ratings et n'a aucun tri — sans ce sort, la collection perdait son
      // ordre alphabétique dès le premier retour sur l'écran (cette fonction tourne à chaque
      // focus), retombant sur l'ordre brut des lignes user_ratings. Signalé le 12/09/2026.
      drinksData.sort((a, b) => a.name.localeCompare(b.name));
      setDrinks(drinksData);
      if (drinksData.length > 0) {
        const ids = drinksData.map((d: any) => d.id);
        const map: Record<string, string> = {};
        await Promise.all(chunk(ids, 150).map(async (idsChunk) => {
          const { data: trs } = await supabase
            .from('drink_translations')
            .select('drink_id, description')
            .in('drink_id', idsChunk)
            .eq('lang', lang);
          (trs ?? []).forEach((tr: any) => { map[tr.drink_id] = tr.description; });
        }));
        setTranslationsMap(map);
      } else {
        setTranslationsMap({});
      }
    }
    const unsubscribe = navigation.addListener('focus', () => { fetchRatedIds(); fetchDrinksTotal(); });
    return unsubscribe;
  }, [navigation, lang]);

  async function fetchAll() {
    setLoading(true);
    try {
    if (user) {
      const today = new Date().toISOString().split('T')[0];
      supabase.from('user_login_days').upsert(
        { user_id: user.id, login_date: today, world_slug: worldSlug },
        { onConflict: 'user_id,login_date,world_slug', ignoreDuplicates: true }
      ).then(() => {});
    }
    const [drinksRes, ratedRes] = await Promise.all([
      supabase.from('drinks').select('*, worlds!inner(slug)').eq('worlds.slug', worldSlug).order('name'),
      user ? supabase.from('user_ratings').select('drink_id, user_photo_url, drinks!inner(world_id, worlds!inner(slug))').eq('user_id', user.id).eq('drinks.worlds.slug', worldSlug) : Promise.resolve({ data: [] as any[] }),
    ]);
    const drinksData = drinksRes.data ?? [];
    setDrinks(drinksData);
    setTotalCatalogCount(drinksData.length);
    const ratingsData = ratedRes.data ?? [];
    setRatedIds(new Set(ratingsData.map((r: any) => r.drink_id).filter(Boolean)));
    const photosMap: Record<string, string> = {};
    ratingsData.forEach((r: any) => { if (r.user_photo_url) photosMap[r.drink_id] = r.user_photo_url; });
    setUserPhotosMap(photosMap);
    setLoading(false);

    // Pré-charger toutes les images en cache — non-bloquant
    const urls = drinksData.filter((d: any) => d.image_url).map((d: any) => d.image_url as string);
    if (urls.length > 0) ExpoImage.prefetch(urls);

    // Batch-fetch all translations after — non-bloquant. Découpé en lots de 150 : au-delà,
    // l'URL générée par .in() dépasse la limite du serveur et la requête entière échouait en
    // 400 (silencieusement, trs redevenant null) — jamais visible sur les mondes whisky/rhum
    // (bien plus petits), mais systématique sur bière (723 boissons). Bug trouvé le 09/09/2026.
    if (drinksData.length > 0) {
      const ids = drinksData.map((d: any) => d.id);
      const map: Record<string, string> = {};
      await Promise.all(chunk(ids, 150).map(async (idsChunk) => {
        const { data: trs } = await supabase
          .from('drink_translations')
          .select('drink_id, description')
          .in('drink_id', idsChunk)
          .eq('lang', lang);
        (trs ?? []).forEach((tr: any) => { map[tr.drink_id] = tr.description; });
      }));
      setTranslationsMap(map);
    }
    } catch {
      setLoading(false);
    }
  }

  async function fetchRatedIds() {
    if (!user) return;
    try {
      const { data } = await supabase
        .from('user_ratings')
        .select('drink_id, user_photo_url, drinks!inner(world_id, worlds!inner(slug))')
        .eq('user_id', user.id)
        .eq('drinks.worlds.slug', worldSlug);
      setRatedIds(new Set(data?.map((r: any) => r.drink_id) ?? []));
      const photosMap: Record<string, string> = {};
      (data ?? []).forEach((r: any) => { if (r.user_photo_url) photosMap[r.drink_id] = r.user_photo_url; });
      setUserPhotosMap(photosMap);
    } catch { /* non critique */ }
  }

  // TaverneAlertContext ferme la modale de confirmation AVANT que onPress ne s'exécute, donc
  // l'écran (et le long-press qui déclenche removeFromCollection) reste interactif pendant que
  // le RPC tourne encore — sans ce verrou, retaper "Retirer" relance un second appel concurrent
  // (double décrément XP), même défaut déjà corrigé une fois côté DrinkDetailScreen.handleRemoveFromCollection
  // (son commentaire explique le mécanisme). Audit du 10/09/2026.
  const removingRef = useRef(false);

  async function removeFromCollection(item: Drink) {
    showAlert(t('remove'), t('removeDrinkConfirmMsg').replace('{name}', item.name), [
      { text: t('cancel'), style: 'cancel' },
      { text: t('remove'), style: 'destructive', onPress: async () => {
        if (!user || removingRef.current) return;
        removingRef.current = true;
        try {
          const weeklyBonus = await wasWeeklyRewarded(worldSlug, item.id, user.id);
          const xpToRemove = 50 + (weeklyBonus ? 30 : 0);
          // Suppression de la note + décrément d'XP en une seule transaction serveur
          // (remove_drink_from_collection) : soit les deux réussissent, soit aucune
          // des deux n'a lieu — plus de risque d'XP fantôme si le réseau coupe entre
          // les deux étapes. withTimeout : sans borne, un réseau qui pend laissait
          // removingRef bloqué à vie (audit du 10/09/2026).
          const { error: rpcErr } = await withTimeout(supabase.rpc('remove_drink_from_collection', {
            p_drink_id: item.id,
            p_world_slug: worldSlug,
            p_xp_to_remove: xpToRemove,
          }), 15000);
          if (rpcErr) { showAlert(t('error'), t('removeGenericError')); return; }
          if (weeklyBonus) await clearWeeklyReward(worldSlug, item.id, user.id);
          logXP(user.id, worldSlug, -xpToRemove, 'remove_collect');
          try { await withTimeout(revokeMonthlyQuestXPIfNeeded(user.id, worldSlug), 15000); await withTimeout(checkAndRevokeBadges(user.id, worldSlug), 15000); } catch { /* non critique */ }
          await fetchRatedIds();
        } catch { showAlert(t('error'), t('removeGenericError')); }
        finally { removingRef.current = false; }
      }},
    ]);
  }

  function removePhoto() {
    if (!selected || !user) return;
    const drinkId = selected.id;
    showAlert(t('remove'), t('removePhotoConfirmMsg'), [
      { text: t('cancel'), style: 'cancel' },
      { text: t('remove'), style: 'destructive', onPress: async () => {
        try {
          // L'erreur n'était jusqu'ici jamais vérifiée : l'affichage local se mettait à jour
          // comme si la suppression avait réussi même si l'écriture serveur échouait (RLS,
          // requête refusée...) — la photo réapparaissait alors sans prévenir au prochain
          // chargement, sans qu'aucun signal n'ait indiqué un problème. Audit résilience
          // réseau du 07/09/2026.
          const { error } = await withTimeout(
            Promise.resolve(supabase.from('user_ratings').update({ user_photo_url: null }).eq('user_id', user.id).eq('drink_id', drinkId)),
            15000,
          );
          if (error) { showAlert(t('error'), t('removePhotoError')); return; }
          setUserPhotosMap(prev => { const next = { ...prev }; delete next[drinkId]; return next; });
        } catch { showAlert(t('error'), t('removePhotoError')); }
      }},
    ]);
  }

  function handleImagePress() {
    if (!selected || !ratedIds.has(selected.id)) return;
    const hasPhoto = !!userPhotosMap[selected.id];
    setTavernDialog({
      title: t('photoMenuTitle'),
      options: [
        ...(hasPhoto ? [{ text: t('viewPhotoOption'), onPress: () => setPhotoModalVisible(true) }] : []),
        { text: t('takePhotoOption'), onPress: takePhoto },
        { text: t('chooseGalleryOption'), onPress: pickFromGallery },
        ...(hasPhoto ? [{ text: t('deletePhotoOption'), onPress: removePhoto }] : []),
        { text: t('cancel'), isCancel: true },
      ],
    });
  }

  async function takePhoto() {
    if (!selected || !user) return;
    try {
      const { granted } = await ImagePicker.requestCameraPermissionsAsync();
      if (!granted) {
        showAlert(t('cameraPermRefusedTitle'), t('cameraPermRefusedMsg'), [
          { text: t('cancel'), style: 'cancel' },
          { text: t('settingsBtn'), onPress: () => Linking.openSettings() },
        ]);
        return;
      }
      // base64 non demandé ici : uploadPhoto() redimensionne désormais via ImageManipulator
      // à partir de l'uri et produit lui-même son propre base64 (évite un double encodage).
      const res = await ImagePicker.launchCameraAsync({ quality: 0.7 });
      if (!res.canceled) await uploadPhoto(res.assets[0]);
    } catch { showAlert(t('error'), t('cameraOpenError')); }
  }

  async function pickFromGallery() {
    if (!selected || !user) return;
    try {
      // Pas de requestMediaLibraryPermissionsAsync() préalable, et pas d'allowsEditing :
      // sur iOS, allowsEditing force l'ancien picker (plus lent à s'ouvrir) au lieu du picker
      // natif moderne. L'affichage recadre déjà automatiquement en carré (contentFit="cover").
      const res = await ImagePicker.launchImageLibraryAsync({ quality: 0.7 });
      if (!res.canceled) await uploadPhoto(res.assets[0]);
    } catch { showAlert(t('error'), t('galleryOpenError')); }
  }

  async function uploadPhoto(asset: ImagePicker.ImagePickerAsset) {
    // Garde anti-double-tap : sans elle, retaper sur l'image pendant un upload en cours
    // (menu photo non désactivé par uploadingPhoto) lance un second upload concurrent pour le
    // même drinkId — c'est l'appel qui se termine en dernier qui gagne, indépendamment de
    // l'ordre des taps. Audit résilience réseau du 07/09/2026.
    if (!selected || !user || uploadingPhoto) return;
    const drinkId = selected.id;
    setUploadingPhoto(true);
    try {
      const path = `${user.id}/${drinkId}.jpg`;
      let uploadData: Uint8Array | Blob;
      // Redimensionnement réel (pas juste `quality`, qui ne fait que compresser) : une photo
      // prise avec l'appareil photo (12+ Mpx) partait sinon en pleine résolution en base64,
      // bloquant le thread JS pendant la conversion en Uint8Array ci-dessous et alourdissant
      // l'upload pour rien — la photo n'est affichée qu'en vignette/carré dans cet écran.
      const manipulated = await ImageManipulator.manipulateAsync(
        asset.uri,
        [{ resize: { width: 1080 } }],
        { compress: 0.7, format: ImageManipulator.SaveFormat.JPEG, base64: true }
      );
      if (!manipulated.base64) {
        // Pas de base64 disponible (rare, certains appareils/photos volumineuses) :
        // on ne retombe plus sur fetch(uri).blob(), qui peut silencieusement
        // uploader un fichier de 0 octet sur RN — mieux vaut prévenir l'utilisateur
        // que sauvegarder une photo corrompue sans qu'il le sache.
        showAlert(t('error'), t('photoReadError'));
        return;
      }
      const binary = atob(manipulated.base64);
      const bytes = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
      uploadData = bytes;
      const { error } = await withTimeout(
        Promise.resolve(supabase.storage.from('User_Pictures').upload(path, uploadData, { upsert: true, contentType: 'image/jpeg' })),
        20000,
      );
      if (error) { showAlert(t('error'), t('photoUploadError') + ': ' + error.message); return; }
      const { data } = supabase.storage.from('User_Pictures').getPublicUrl(path);
      const photoUrl = data.publicUrl + '?t=' + Date.now();
      // L'erreur n'était jusqu'ici jamais vérifiée : l'affichage local se mettait à jour comme
      // si l'écriture avait réussi même en cas d'échec serveur (RLS, requête refusée...) — la
      // photo revenait silencieusement à l'ancienne au prochain chargement, sans qu'aucun
      // signal n'ait indiqué un problème (le fichier était pourtant bien uploadé dans le
      // storage, juste jamais rattaché à la note). Audit résilience réseau du 07/09/2026.
      const { error: updateError } = await withTimeout(
        Promise.resolve(supabase.from('user_ratings').update({ user_photo_url: photoUrl }).eq('user_id', user.id).eq('drink_id', drinkId)),
        15000,
      );
      if (updateError) { showAlert(t('error'), t('photoUploadError') + ': ' + updateError.message); return; }
      setUserPhotosMap(prev => ({ ...prev, [drinkId]: photoUrl }));
    } catch (e: any) {
      showAlert(t('error'), e?.name === 'TimeoutError' ? t('genericError') : (e?.message ?? t('genericError')));
    } finally {
      setUploadingPhoto(false);
    }
  }

  const typeFilters: { key: 'collected' | 'all'; label: string }[] = [
    { key: 'collected', label: t('filterCollected') },
    { key: 'all', label: t('filterToDiscover') },
  ];

  const filtered = useMemo(() => {
    return drinks.filter(d => {
      const matchSearch = !search || d.name.toLowerCase().includes(search.toLowerCase()) || (d.brand?.toLowerCase().includes(search.toLowerCase()) ?? false);
      const matchFilter = ratedIds.has(d.id);
      return matchSearch && matchFilter;
    });
  }, [drinks, search, ratedIds]);

  const collectedCount = ratedIds.size;
  const totalCount = totalCatalogCount;

  // useMemo : même fix que WorldSelectionScreen.tsx (07/09) — évite de redéclencher le
  // spotlight du TourOverlay à chaque re-render pendant que le tuto est affiché. Audit
  // performance du 10/09/2026.
  const tourSteps: TourStep[] = useMemo(() => [
    {
      key: 'colFilters',
      ref: filtersRef,
      richText: <><Text style={{ fontFamily: 'Cinzel-Bold' }}>{t('filterCollected')}</Text> {t('tourColFiltersPart1')} <Text style={{ fontFamily: 'Cinzel-Bold' }}>{t('filterToDiscover')}</Text> {t('tourColFiltersPart2')}</>,
      text: `${t('filterCollected')} ${t('tourColFiltersPart1')} ${t('filterToDiscover')} ${t('tourColFiltersPart2')}`,
      tooltipPlacement: 'bottom',
      spotlightOffsetY: 0,
      textSize: Platform.OS === 'android' ? moderateScale(14, 0.3) : undefined,
    },
    {
      // Nouvelle étape, insérée en position 2 (avant colCommunity) : explique que chaque
      // ajout d'une boisson absente du catalogue l'enrichit pour tous les utilisateurs, pas
      // seulement pour soi — même ancre factice (ficheBtnRef) + hideSpotlight que
      // colCommunity/colHoldDelete juste en dessous, purement informatif. Demandé le
      // 07/10/2026.
      key: 'colCatalogGrows',
      ref: ficheBtnRef,
      text: t('tourColCatalogGrows'),
      tooltipPlacement: 'center',
      hideSpotlight: true,
      textSize: Platform.OS === 'android' ? moderateScale(14, 0.3) : undefined,
    },
    {
      key: 'colCommunity',
      ref: ficheBtnRef,
      text: t('tourColCommunityText'),
      tooltipPlacement: 'center',
      hideSpotlight: true,
      textSize: Platform.OS === 'android' ? moderateScale(14, 0.3) : undefined,
    },
    {
      key: 'colHoldDelete',
      ref: ficheBtnRef,
      text: t('tourColHoldDelete'),
      tooltipPlacement: 'center',
      hideSpotlight: true,
      holdDeleteHint: true,
      textSize: Platform.OS === 'android' ? moderateScale(14, 0.3) : undefined,
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
  ], [t]);

  return (
    <ImageBackground source={bg} style={s.container} resizeMode="cover">
      <View style={[StyleSheet.absoluteFill, { backgroundColor: overlay }]} />
      <View style={{ position: 'absolute', top: 0, right: 0, bottom: 0, width: scale(30), zIndex: 99 }} {...swipePan.panHandlers} />
      <SafeAreaView style={s.safe}>
        <View style={s.layout}>

          {/* ── PANNEAU GAUCHE ── */}
          <View style={[s.leftPanel, { width: LEFT_W }]}>
            <View style={s.topRow}>
              <TouchableOpacity onPress={() => navigation.goBack()} style={s.backBtn} accessibilityRole="button" accessibilityLabel={t('back')}>
                <Text style={s.backText}>←</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={() => setTourVisible(true)} style={s.helpBtn}>
                <Text style={s.helpText} allowFontScaling={false}>?</Text>
              </TouchableOpacity>
            </View>
            {selected ? (
              <ScrollView showsVerticalScrollIndicator={false} style={s.leftScroll}>
                <TouchableOpacity onPress={handleImagePress} activeOpacity={ratedIds.has(selected.id) ? 0.75 : 1}>
                  {userPhotosMap[selected.id] ? (
                    <View style={s.worldPictureWrap}>
                      <ExpoImage source={{ uri: userPhotosMap[selected.id] }} style={{ width: '100%', height: '100%', borderRadius: moderateScale(8) }} contentFit="cover" />
                      {uploadingPhoto && <View style={s.photoLoadingOverlay}><ActivityIndicator color="#C8A96E" /></View>}
                      {!uploadingPhoto && ratedIds.has(selected.id) && <View style={s.photoHint}><Text style={s.photoHintText}>✎</Text></View>}
                    </View>
                  ) : (
                    <View style={s.worldPictureWrap}>
                      <ImageBackground source={WORLD_PICTURES[worldSlug] ?? WORLD_PICTURES.beer} style={{ width: '100%', height: '100%' }} resizeMode="contain" />
                      {uploadingPhoto && <View style={s.photoLoadingOverlay}><ActivityIndicator color="#C8A96E" /></View>}
                      {!uploadingPhoto && ratedIds.has(selected.id) && <View style={s.photoHint}><Text style={s.photoHintText}>+ Photo</Text></View>}
                    </View>
                  )}
                </TouchableOpacity>
                {/* Infos */}
                <View style={s.beerCard}>
                  <Text style={s.beerName}>{selected.name}</Text>
                  {!!selected.type && <View style={s.typeBadge}><Text style={s.typeBadgeText}>{translateBeerType(selected.type, lang)}</Text></View>}

                  {!!selected.country && (
                    <View style={s.infoRow}>
                      <Image source={require('../../../assets/earth.png')} style={s.infoIconImg} resizeMode="contain" />
                      <Text style={s.infoLabel} numberOfLines={1}>{t('countryLabel').charAt(0).toUpperCase() + t('countryLabel').slice(1).toLowerCase()}</Text>
                      <Text style={s.infoValue} numberOfLines={1}>{COUNTRY_FLAGS[normalizeCountry(selected.country) ?? ''] ?? '🌍'} {translateCountry(selected.country, lang)}</Text>
                    </View>
                  )}
                  {selected.abv != null && (
                    <View style={s.infoRow}>
                      <Image source={require('../../../assets/alcool.png')} style={s.infoIconImg} resizeMode="contain" />
                      <Text style={s.infoLabel} numberOfLines={1}>{t('colAlcohol')}</Text>
                      <Text style={s.infoValue}>{selected.abv_max != null ? `${selected.abv}%-${selected.abv_max}%` : `${selected.abv}%`}</Text>
                    </View>
                  )}
                  {!!(selected.brewery || selected.brand) && (
                    <View style={s.infoRow}>
                      <Image
                        source={worldSlug === 'beer' ? require('../../../assets/brewery.png') : require('../../../assets/distillery.png')}
                        style={s.infoIconImg}
                        resizeMode="contain"
                      />
                      <Text style={s.infoLabel} numberOfLines={1}>{(() => { const w = worldSlug === 'beer' ? t('brewery') : t('distillery'); return w.charAt(0).toUpperCase() + w.slice(1).toLowerCase(); })()}</Text>
                      <Text style={s.infoValue} numberOfLines={1}>{stripGenericProducerPrefix(selected.brewery || selected.brand)}</Text>
                    </View>
                  )}
                  {(translationsMap[selected.id] ?? selected.description) ? (
                    <View style={s.descBlock}>
                      <Text style={s.descLabel}>Description</Text>
                      <Text style={s.descText} numberOfLines={4}>{translationsMap[selected.id] ?? selected.description}</Text>
                    </View>
                  ) : null}

                  <TouchableOpacity ref={ficheBtnRef} style={s.ficheBtn} onPress={() => navigation.navigate('DrinkDetail', { drinkId: selected.id, worldSlug })}>
                    <Text style={s.ficheBtnText}>{t('viewFullSheet')}</Text>
                  </TouchableOpacity>
                </View>
              </ScrollView>
            ) : (
              <View style={s.leftEmpty}>
                <Text style={s.leftEmptyText}>{t('selectDrink')}</Text>
              </View>
            )}
          </View>

          {/* ── PANNEAU DROIT ── */}
          <View style={[s.rightPanel, { width: RIGHT_W }]}>
            {/* Header */}
            <Text style={s.collectionTitle} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.5}>✦ {t('myCollectionRhum')} ✦</Text>
            <View style={s.progressRow}>
              <Text style={s.progressText}>{collectedCount} / {totalCount} {t('drinksDiscovered')}</Text>
              <Text style={s.progressIcon}>{emoji}</Text>
            </View>
            <View style={s.progressBar}>
              <View style={[s.progressFill, { width: totalCount > 0 ? `${(collectedCount / totalCount) * 100}%` : '0%' }]} />
            </View>

            {/* Recherche */}
            <View style={s.searchRow}>
              <TextInput
                style={s.searchInput}
                placeholder={t('searchCollectionPh')}
                placeholderTextColor="rgba(245,236,215,0.35)"
                value={search}
                onChangeText={setSearch}
              />
            </View>

            {/* Filtres */}
            <View ref={filtersRef} style={s.filtersContent}>
              {typeFilters.map(f => (
                <TouchableOpacity
                  key={f.key}
                  style={[s.filterChip, f.key === 'collected' && s.filterChipActive]}
                  onPress={() => { if (f.key === 'all') navigation.navigate('AllDrinks', { worldSlug }); }}
                >
                  <Text style={[s.filterChipText, f.key === 'collected' && s.filterChipTextActive]}>{f.label}</Text>
                </TouchableOpacity>
              ))}
            </View>

            {/* Liste */}
            {loading ? (
              <ActivityIndicator color="#C8A96E" style={{ marginTop: verticalScale(20) }} />
            ) : (
              <FlatList
                ref={flatListRef}
                data={filtered}
                keyExtractor={(item) => item.id}
                contentContainerStyle={s.list}
                ListEmptyComponent={
                  <Text style={{ color: '#9A8060', fontFamily: 'Cinzel', fontSize: moderateScale(12, 0.3), textAlign: 'center', marginTop: verticalScale(32), paddingHorizontal: scale(16) }}>
                    {t(`noCollection${worldSlug === 'beer' ? 'Beer' : worldSlug === 'whisky' ? 'Whisky' : 'Rhum'}`)}
                  </Text>
                }
                getItemLayout={(_data, index) => {
                  const h = Platform.OS === 'android' ? verticalScale(58) : verticalScale(72);
                  const gap = moderateScale(6);
                  return { length: h, offset: (h + gap) * index, index };
                }}
                onScrollToIndexFailed={(info) => {
                  setTimeout(() => {
                    flatListRef.current?.scrollToIndex({ index: info.index, animated: true, viewPosition: 0.5 });
                  }, 300);
                }}
                showsVerticalScrollIndicator={false}
                removeClippedSubviews
                maxToRenderPerBatch={12}
                initialNumToRender={12}
                windowSize={8}
                renderItem={({ item }) => {
                  const isSelected = selected?.id === item.id;
                  const isCollected = ratedIds.has(item.id);
                  const isNew = item.id === newDrinkId;
                  return (
                    <View>
                      <TouchableOpacity
                        style={[s.beerRow, isSelected && s.beerRowSelected]}
                        onPress={() => setSelected(item)}
                        onLongPress={() => isCollected && removeFromCollection(item)}
                        activeOpacity={0.8}
                      >
                        <View style={s.rowInfo}>
                          <Text style={s.rowName} numberOfLines={1}>{item.name}</Text>
                          {!!item.type && <Text style={s.rowType} numberOfLines={1}>{translateBeerType(item.type, lang)}</Text>}
                          {!!item.country && (
                            <Text style={s.rowCountry}>{COUNTRY_FLAGS[normalizeCountry(item.country) ?? ''] ?? '🌍'} {translateCountry(item.country, lang)}</Text>
                          )}
                        </View>
                        <View style={[s.checkbox, isCollected && s.checkboxDone]}>
                          {isCollected && <Text style={s.checkmark}>✓</Text>}
                        </View>
                      </TouchableOpacity>
                      {isNew && (
                        <Animated.View
                          style={[StyleSheet.absoluteFill, s.glowOverlay, { opacity: glowAnim }]}
                          pointerEvents="none"
                        />
                      )}
                    </View>
                  );
                }}
              />
            )}
          </View>

        </View>
      </SafeAreaView>

      <TourOverlay
        steps={tourSteps}
        visible={tourVisible}
        onFinish={() => { setTourVisible(false); markTourSeen(`collection_${worldSlug}`, user?.id); setReadyForNewDrinkAnim(true); }}
        onSkip={() => { setTourVisible(false); markAllWorldToursSeen(worldSlug, user?.id); setReadyForNewDrinkAnim(true); }}
        nextLabel={t('next')}
        skipLabel={t('skip')}
        finishLabel={t('letsGo')}
      />

      {/* ── TAVERNE DIALOG ── */}
      {/* Un simple overlay positionné en absolu, pas un <Modal> RN : sur iOS, un <Modal>
          bloque l'ouverture de la caméra/galerie native juste après (vrai UIViewController
          modal en cours de fermeture). Un overlay classique n'a pas ce problème. */}
      {tavernDialog && (
        <View style={[StyleSheet.absoluteFillObject, { zIndex: 999, elevation: 999 }]}>
          <TouchableOpacity style={s.dialogOverlay} activeOpacity={1} onPress={() => setTavernDialog(null)}>
            <View style={s.dialogBox}>
              <Text style={s.dialogTitle}>{tavernDialog.title}</Text>
              {tavernDialog.options.map((opt, i) => (
                <React.Fragment key={i}>
                  <View style={s.dialogDivider} />
                  <TouchableOpacity
                    style={opt.isCancel ? s.dialogCancelBtn : s.dialogOption}
                    onPress={() => { setTavernDialog(null); setTimeout(() => opt.onPress?.(), 80); }}
                  >
                    <Text style={opt.isCancel ? s.dialogCancelText : s.dialogOptionText}>{opt.text}</Text>
                  </TouchableOpacity>
                </React.Fragment>
              ))}
            </View>
          </TouchableOpacity>
        </View>
      )}

      {/* ── MODAL PHOTO FULLSCREEN ── */}
      <Modal visible={photoModalVisible} transparent animationType="fade" onRequestClose={() => setPhotoModalVisible(false)}>
        <View style={s.photoModal}>
          <TouchableOpacity style={s.photoModalClose} onPress={() => setPhotoModalVisible(false)} accessibilityRole="button" accessibilityLabel={t('closeAction')}>
            <Text style={s.photoModalCloseText}>✕</Text>
          </TouchableOpacity>
          {selected && userPhotosMap[selected.id] && (
            <ExpoImage source={{ uri: userPhotosMap[selected.id] }} style={s.photoModalImage} contentFit="contain" />
          )}
        </View>
      </Modal>

      {/* ── OVERLAY FLY-IN ── */}
      {overlayDrink && (
        <View style={[StyleSheet.absoluteFill, s.overlayWrapper]} pointerEvents="none">
          {/* Ancre non animée : la pastille +XP ci-dessous est positionnée par rapport à ELLE,
              pas à la carte — sans ça, en tant qu'enfant de la carte, elle héritait aussi de son
              scale/translateY de phase 2 et semblait "suivre" la carte vers le bas au lieu
              d'avoir sa propre sortie. Signalé le 25/09/2026. */}
          <View style={s.overlayAnchor}>
          <Animated.View style={[
            s.overlayCard,
            {
              opacity: cardOpacity,
              transform: [{ scale: cardScale }, { translateY: cardMoveY }],
            },
          ]}>
            {newDrinkRating != null && newDrinkRating > 0 && (
              <View style={s.overlayRatingBox}>
                <Text style={s.overlayRatingVal}>
                  {newDrinkRating % 1 === 0 ? newDrinkRating.toFixed(0) : newDrinkRating}<Text style={s.overlayRatingStar}>★</Text>
                </Text>
              </View>
            )}
            <View style={s.overlayInfo}>
              <Text style={s.overlayName} numberOfLines={2} ellipsizeMode="tail">{overlayDrink.name}</Text>
              {!!overlayDrink.type    && <Text style={s.overlayType} numberOfLines={1}>{translateBeerType(overlayDrink.type, lang)}</Text>}
              {!!(overlayDrink.brewery || overlayDrink.brand) && (
                <Text style={s.overlayBrand} numberOfLines={1}>
                  {cap(t(worldSlug === 'beer' ? 'brewery' : 'distillery'))} {stripGenericProducerPrefix(overlayDrink.brewery || overlayDrink.brand)}
                </Text>
              )}
              {!!overlayDrink.country && (
                <Text style={s.overlayCountry} numberOfLines={1} ellipsizeMode="tail">
                  {COUNTRY_FLAGS[normalizeCountry(overlayDrink.country) ?? ''] ?? '🌍'} {translateCountry(overlayDrink.country, lang)}
                </Text>
              )}
            </View>
            {overlayDrink.image_url
              ? <ExpoImage source={{ uri: overlayDrink.image_url }} style={s.overlayImg} contentFit="contain" />
              : <View style={s.overlayImgPlaceholder} />
            }
            <View style={s.overlayCheck}>
              <Text style={s.overlayCheckMark}>✓</Text>
            </View>
          </Animated.View>
          {!!newDrinkXp && newDrinkXp > 0 && (
            <Animated.View
              style={[
                s.overlayXpBadge,
                { opacity: xpOpacity, transform: [{ scale: xpScale }, { translateY: xpTranslateY }] },
              ]}
            >
              <Text style={s.overlayXpText}>+{newDrinkXp} XP</Text>
            </Animated.View>
          )}
          </View>
        </View>
      )}
    </ImageBackground>
  );
}

const GOLD = '#C8A96E';
const GOLD_DIM = 'rgba(200,169,110,0.5)';
const TEXT = '#F5ECD7';
const DARK = '#1A0E04';
const BORDER = 'rgba(200,169,110,0.2)';

const s = StyleSheet.create({
  container: { flex: 1 },
  safe: { flex: 1 },
  layout: { flex: 1, flexDirection: 'row' },

  // Gauche
  leftPanel: { borderRightWidth: 1, borderColor: BORDER, backgroundColor: 'rgba(10, 5, 0, 0.55)' },
  leftScroll: { flex: 1 },
  leftEmpty: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingLeft: scale(7) },
  leftEmptyText: { color: GOLD_DIM, fontFamily: 'Cinzel', fontSize: moderateScale(12, 0.3) },
  topRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  backBtn: { padding: moderateScale(12) },
  backText: { color: GOLD, fontSize: moderateScale(20, 0.3) },
  helpBtn: { width: scale(30), height: scale(30), borderRadius: scale(15), borderWidth: 1.5, borderColor: GOLD, alignItems: 'center', justifyContent: 'center', marginRight: scale(8) },
  helpText: { color: GOLD, fontSize: moderateScale(16, 0.3), fontWeight: 'bold', lineHeight: verticalScale(20) },
  worldPictureWrap: { width: LEFT_W, height: verticalScale(280), marginTop: 0 },
  worldPictureRibbon: {
    position: 'absolute',
    bottom: verticalScale(100),
    left: scale(8),
    right: scale(8),
    alignItems: 'center',
  },
  worldPictureRibbonText: { color: '#1A0800', fontFamily: 'Cinzel-Bold', fontSize: moderateScale(10, 0.3), textAlign: 'center', letterSpacing: 0.5 },

  beerImgWrap: { alignItems: 'center', paddingTop: verticalScale(4), paddingBottom: verticalScale(8), backgroundColor: 'rgba(245,225,160,0.08)' },
  beerImg: { width: LEFT_W - scale(16), height: verticalScale(160) },
  beerImgPlaceholder: { fontSize: moderateScale(60, 0.3), textAlign: 'center' },

  beerCard: { backgroundColor: 'rgba(245,225,160,0.1)', padding: moderateScale(10), borderTopWidth: 1, borderColor: BORDER, marginTop: 0 },
  beerName: { color: TEXT, fontFamily: 'Cinzel-Bold', fontSize: moderateScale(13, 0.3), textAlign: 'center', marginBottom: verticalScale(6) },
  typeBadge: { backgroundColor: GOLD, borderRadius: moderateScale(10), alignSelf: 'center', paddingHorizontal: scale(10), paddingVertical: verticalScale(2), marginBottom: verticalScale(8) },
  typeBadgeText: { color: DARK, fontSize: moderateScale(10, 0.3), fontWeight: 'bold' },
  infoRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: verticalScale(4), borderBottomWidth: 1, borderColor: BORDER, gap: moderateScale(4) },
  infoIconImg: { width: scale(16), height: scale(16) },
  infoLabel: { color: GOLD_DIM, fontSize: moderateScale(10, 0.3), flex: 1 },
  infoValue: { color: TEXT, fontSize: moderateScale(10, 0.3), fontWeight: '600', textAlign: 'right', flex: 1.5 },
  descBlock: { marginTop: verticalScale(8) },
  descLabel: { color: GOLD_DIM, fontSize: moderateScale(10, 0.3), marginBottom: verticalScale(4) },
  descText: { color: 'rgba(245,236,215,0.7)', fontSize: moderateScale(10, 0.3), lineHeight: verticalScale(15) },
  ficheBtn: { marginTop: verticalScale(10), borderWidth: 1, borderColor: GOLD, borderRadius: moderateScale(8), padding: moderateScale(8), alignItems: 'center', backgroundColor: GOLD },
  ficheBtnText: { color: '#0D0A05', fontSize: moderateScale(10, 0.3), fontFamily: 'Cinzel-Bold' },

  // Droite
  rightPanel: { flex: 1 },
  collectionTitle: { color: GOLD, fontFamily: 'Cinzel-Bold', fontSize: moderateScale(14, 0.3), textAlign: 'center', paddingTop: verticalScale(10), letterSpacing: 1, width: '100%' },
  progressRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: scale(10), marginTop: verticalScale(4) },
  progressText: { color: TEXT, fontSize: moderateScale(10, 0.3) },
  progressIcon: { fontSize: moderateScale(14, 0.3) },
  progressBar: { height: verticalScale(5), backgroundColor: 'rgba(255,255,255,0.15)', marginHorizontal: scale(10), borderRadius: moderateScale(3), overflow: 'hidden', marginBottom: verticalScale(6) },
  progressFill: { height: '100%', backgroundColor: GOLD, borderRadius: moderateScale(3) },

  searchRow: { paddingHorizontal: scale(8), marginBottom: verticalScale(6) },
  searchInput: { backgroundColor: 'rgba(255,255,255,0.08)', borderRadius: moderateScale(8), padding: moderateScale(7), fontSize: moderateScale(12, 0.3), color: TEXT, borderWidth: 1, borderColor: BORDER },

  filtersContent: { flexDirection: 'row', paddingHorizontal: scale(6), paddingVertical: verticalScale(4), marginBottom: verticalScale(6), justifyContent: 'space-between' },
  filterChip: { width: (RIGHT_W - scale(24)) / 2, alignItems: 'center', paddingVertical: moderateScale(6), borderRadius: moderateScale(12), borderWidth: 1, borderColor: BORDER, backgroundColor: 'rgba(255,255,255,0.05)' },
  filterChipActive: { backgroundColor: GOLD, borderColor: GOLD },
  filterChipText: { color: GOLD_DIM, fontSize: moderateScale(9, 0.3) },
  filterChipTextActive: { color: DARK, fontWeight: 'bold' },

  list: { paddingHorizontal: scale(8), paddingBottom: verticalScale(20), gap: moderateScale(6) },
  beerRow: { flexDirection: 'row', alignItems: 'center', borderRadius: moderateScale(8), paddingVertical: Platform.OS === 'android' ? moderateScale(5) : moderateScale(12), paddingHorizontal: Platform.OS === 'android' ? moderateScale(6) : moderateScale(10), gap: moderateScale(8), borderWidth: 1, borderColor: '#B8924A', overflow: 'hidden', minHeight: Platform.OS === 'android' ? verticalScale(38) : verticalScale(64), backgroundColor: '#E8D4A0' },
  glowOverlay: { borderRadius: moderateScale(8), borderWidth: 3, borderColor: '#3DBE6E', backgroundColor: 'rgba(61,190,110,0.15)' },
  beerRowSelected: { borderColor: GOLD, borderWidth: 2 },
  rowImg: { width: scale(36), height: scale(48), borderRadius: moderateScale(4) },
  rowImgPlaceholder: { width: scale(36), height: scale(48), alignItems: 'center', justifyContent: 'center' },
  rowInfo: { flex: 1 },
  rowName: { color: '#2A1A00', fontSize: moderateScale(12, 0.3), fontFamily: 'Cinzel-Bold' },
  rowType: { color: '#7A4A10', fontSize: moderateScale(10, 0.3), marginTop: verticalScale(2) },
  rowCountry: { color: '#5A3A00', fontSize: moderateScale(10, 0.3), marginTop: verticalScale(2) },
  checkbox: { width: scale(22), height: scale(22), borderRadius: moderateScale(4), borderWidth: 1.5, borderColor: BORDER, alignItems: 'center', justifyContent: 'center' },
  checkboxDone: { backgroundColor: '#3DBE6E', borderColor: '#3DBE6E' },
  checkmark: { color: '#fff', fontSize: moderateScale(13, 0.3), fontWeight: 'bold' },

  // Overlay fly-in
  overlayWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(5,2,0,0.6)',
    zIndex: 200,
  },
  // Enveloppe non animée de la carte : donne à la pastille +XP un repère fixe à côté d'elle
  // (voir le commentaire sur l'usage plus haut dans le JSX).
  overlayAnchor: { alignItems: 'center' },
  overlayCard: {
    flexDirection: 'row',
    alignItems: 'center',
    width: width - scale(32),
    borderRadius: moderateScale(8),
    paddingVertical: Platform.OS === 'android' ? moderateScale(5) : moderateScale(12),
    paddingHorizontal: Platform.OS === 'android' ? moderateScale(6) : moderateScale(10),
    gap: moderateScale(8),
    borderWidth: 2.5,
    borderColor: '#3DBE6E',
    backgroundColor: '#E8D4A0',
    // minHeight seul (pas de maxHeight sur Android) : la carte doit pouvoir grandir pour
    // contenir nom (jusqu'à 2 lignes) + style + brasserie + pays sans rien couper — une
    // maxHeight trop serrée écrasait le nom pendant que le reste du texte restait visible,
    // donnant l'impression que seul le style s'affichait à la place du nom.
    minHeight: Platform.OS === 'android' ? verticalScale(80) : verticalScale(64),
    maxHeight: Platform.OS === 'android' ? undefined : verticalScale(100),
    shadowColor: '#3DBE6E',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 18,
    elevation: 20,
  },
  overlayRatingBox: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: moderateScale(6), paddingHorizontal: moderateScale(6), borderRadius: moderateScale(3), borderWidth: 1.5, borderColor: '#C8A96E', backgroundColor: 'rgba(200,169,110,0.12)', marginLeft: Platform.OS === 'ios' ? scale(16) : scale(6), gap: moderateScale(2) },
  overlayRatingVal: { color: '#1A0A00', fontSize: moderateScale(16, 0.3), fontWeight: 'bold' },
  overlayRatingStar: { color: '#1A0A00', fontSize: moderateScale(13, 0.3) },
  overlayImg: { width: scale(70), height: scale(80), borderRadius: moderateScale(8) },
  overlayImgPlaceholder: { width: scale(70), height: scale(80) },
  overlayInfo: { flex: 1, marginLeft: scale(14), minWidth: 0 },
  // Le nom doit rester visuellement plus grand que le style/la brasserie en dessous —
  // c'était l'inverse sur Android (11 < 12 pour overlayType), ce qui, combiné à la carte
  // trop basse ci-dessus, donnait l'impression que le style s'affichait à la place du nom.
  overlayName: { color: '#2A1A00', fontSize: moderateScale(14, 0.3), fontFamily: 'Cinzel-Bold', flexShrink: 1 },
  overlayType: { color: '#7A4A10', fontSize: moderateScale(12, 0.3), marginTop: verticalScale(4) },
  overlayBrand: { color: '#5A3A00', fontSize: moderateScale(11, 0.3), marginTop: verticalScale(2) },
  overlayCountry: { color: '#5A3A00', fontSize: moderateScale(11, 0.3), marginTop: verticalScale(2) },
  overlayCheck: { width: scale(32), height: scale(32), borderRadius: moderateScale(6), backgroundColor: '#3DBE6E', alignItems: 'center', justifyContent: 'center' },
  overlayCheckMark: { color: '#fff', fontSize: moderateScale(18, 0.3), fontWeight: 'bold' },
  // Pastille "+XP" : centrée au-dessus de la carte, hors de son flux (position absolute), donc
  // ne pousse jamais son contenu quelle que soit la largeur du texte (ex. "+80 XP").
  overlayXpBadge: {
    position: 'absolute', top: verticalScale(-52), alignSelf: 'center', left: 0, right: 0,
    alignItems: 'center',
  },
  overlayXpText: {
    color: '#F5A623', fontFamily: 'Cinzel-Bold', fontSize: moderateScale(20, 0.3),
    textShadowColor: 'rgba(0,0,0,0.6)', textShadowOffset: { width: 0, height: 1 }, textShadowRadius: 4,
    letterSpacing: 1,
  },

  photoHint: { position: 'absolute', bottom: scale(8), right: scale(8), backgroundColor: 'rgba(0,0,0,0.55)', borderRadius: moderateScale(12), paddingHorizontal: scale(8), paddingVertical: verticalScale(4) },
  photoHintText: { color: '#C8A96E', fontSize: moderateScale(11, 0.3) },
  photoLoadingOverlay: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0,0,0,0.45)', alignItems: 'center', justifyContent: 'center', borderRadius: moderateScale(8) },

  dialogOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.65)', alignItems: 'center', justifyContent: 'center' },
  dialogBox: {
    width: scale(252),
    backgroundColor: '#150A02',
    borderRadius: moderateScale(16),
    borderWidth: 1.5,
    borderColor: '#C8A96E',
    overflow: 'hidden',
    shadowColor: '#C8A96E',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.25,
    shadowRadius: 14,
    elevation: 12,
  },
  dialogTitle: { color: '#C8A96E', fontFamily: 'Cinzel-Bold', fontSize: moderateScale(11, 0.3), textAlign: 'center', paddingVertical: moderateScale(12), letterSpacing: 2 },
  dialogDivider: { height: StyleSheet.hairlineWidth, backgroundColor: 'rgba(200,169,110,0.3)' },
  dialogOption: { paddingVertical: moderateScale(15), width: '100%', alignItems: 'center', justifyContent: 'center' },
  dialogOptionText: { color: '#F5ECD7', fontFamily: 'Cinzel', fontSize: moderateScale(13, 0.3), textAlign: 'center' },
  dialogCancelBtn: { paddingVertical: moderateScale(14), width: '100%', alignItems: 'center', justifyContent: 'center' },
  dialogCancelText: { color: 'rgba(200,169,110,0.45)', fontFamily: 'Cinzel', fontSize: moderateScale(12, 0.3), textAlign: 'center' },

  photoModal: { flex: 1, backgroundColor: 'rgba(0,0,0,0.95)', alignItems: 'center', justifyContent: 'center' },
  photoModalClose: { position: 'absolute', top: verticalScale(50), right: scale(20), zIndex: 10, padding: moderateScale(10), backgroundColor: 'rgba(200,169,110,0.2)', borderRadius: moderateScale(20), borderWidth: 1, borderColor: '#C8A96E' },
  photoModalCloseText: { color: '#C8A96E', fontSize: moderateScale(20, 0.3), fontWeight: 'bold' },
  photoModalImage: { width: width * 0.9, height: width * 0.9 },
});
