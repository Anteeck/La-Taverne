import React, { useState, useRef, useEffect, useCallback, useMemo } from 'react';
import {
  Text, TextInput, TouchableOpacity, StyleSheet,
  ScrollView, Alert, ActivityIndicator, View,
  ImageBackground, Modal, FlatList, Image, Keyboard,
  KeyboardAvoidingView, Platform, Dimensions, InputAccessoryView,
} from 'react-native';
import { Image as ExpoImage } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RouteProp, StackActions, useFocusEffect } from '@react-navigation/native';
import { supabase } from '../../lib/supabase';
import { themes, defaultTheme } from '../../themes';
import { useAuth } from '../../contexts/AuthContext';
import { useLang } from '../../contexts/LanguageContext';
import { RootStackParamList } from '../../navigation';
import { Badge } from '../../types';
import { checkAndAwardQuests, checkAndAwardMonthlyQuests } from '../../lib/questRewards';
import { translateBeerType } from '../../lib/beerTypes';
import { translateCountry } from '../../lib/countries';
import { useBadgeNotification } from '../../contexts/BadgeNotificationContext';
import TourOverlay, { TourStep } from '../../components/TourOverlay';
import { hasSeenTour, markTourSeen, hasSeenTourInAnyWorld } from '../../lib/tour';

type Props = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'AddDrink'>;
  route: RouteProp<RootStackParamList, 'AddDrink'>;
};

const stylesByWorld: Record<string, string[]> = {
  beer: ['Blonde', 'Ambrée', 'Brune', 'Blanche / Witbier', 'IPA', 'Double IPA', 'Stout', 'Porter', 'Lager', 'Pilsner', 'Trappiste', 'Saison', 'Kriek', 'Gueuze', 'Barleywine'],
  whisky: ['Single Malt', 'Blended', 'Bourbon', 'Rye', 'Tennessee', 'Irish', 'Japonais', 'Single Grain'],
  rum: ['Blanc', 'Ambré', 'Vieux', 'Agricole', 'Épicé', 'Arrangé', 'Dark', 'Overproof'],
};

const countries = ['Belgique', 'France', 'Allemagne', 'Royaume-Uni', 'Irlande', 'Pays-Bas', 'États-Unis', 'Italie', 'Espagne', 'République Tchèque', 'Autriche', 'Danemark', 'Japon', 'Canada', 'Mexique', 'Brésil', 'Australie'];

const BG_IMAGES: Record<string, any> = {
  beer: require('../../../assets/Background_beer.png'),
  whisky: require('../../../assets/Background_whisky.png'),
  rum: require('../../../assets/Background_rhum.png'),
};

const WORLD_EMOJI: Record<string, string> = { beer: '🍺', whisky: '🥃', rum: '🍹' }

const WORLD_FALLBACK_IMG: Record<string, any> = {
  beer:   require('../../../assets/picture_beer.png'),
  whisky: require('../../../assets/picture_whisky.png'),
  rum:    require('../../../assets/picture_rum.png'),
};

const WORLD_ICONS: Record<string, { name: any; brand: any; style: any }> = {
  beer:   { name: require('../../../assets/name_of_beer.png'),   brand: require('../../../assets/brewery.png'),    style: require('../../../assets/houblon.png') },
  whisky: { name: require('../../../assets/name_of_whisky.png'), brand: require('../../../assets/distillery.png'), style: require('../../../assets/type_whisky.png') },
  rum:    { name: require('../../../assets/icon_rum.png'),        brand: require('../../../assets/distillery.png'), style: require('../../../assets/type_whisky.png') },
};;

function ScanImage({ uri, worldSlug }: { uri: string | null; worldSlug: string }) {
  const [failed, setFailed] = useState(false);
  useEffect(() => { setFailed(false); }, [uri]);

  if (!uri || failed) {
    return (
      <View style={{ width: '100%', height: 180, marginBottom: 12, alignItems: 'center', justifyContent: 'center' }}>
        <Image
          source={WORLD_FALLBACK_IMG[worldSlug] ?? WORLD_FALLBACK_IMG.beer}
          style={{ width: '100%', height: 180 }}
          resizeMode="contain"
        />
      </View>
    );
  }

  return (
    <View style={{ width: '100%', height: 180, marginBottom: 12, alignItems: 'center', justifyContent: 'center' }}>
      <ExpoImage
        source={{ uri }}
        style={{ width: '100%', height: 180, borderRadius: 8 }}
        contentFit="contain"
        cachePolicy="memory-disk"
        transition={150}
        onError={() => setFailed(true)}
      />
    </View>
  );
}

function normalizeForComparison(name: string): string {
  return name
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[\u2018\u2019\u02bc'`]/g, '')
    .replace(/-+/g, ' ')
    .replace(/\btripel\b/g, 'triple')
    .replace(/\btripple\b/g, 'triple')
    .replace(/\bdubbel\b/g, 'double')
    .replace(/\s+/g, ' ')
    .trim();
}

export default function AddDrinkScreen({ navigation, route }: Props) {
  const { worldSlug, worldName, preSelectDrinkId } = route.params;
  const { user } = useAuth();
  const { t, lang } = useLang();
  const { showBadge } = useBadgeNotification();
  const theme = themes[worldSlug] ?? defaultTheme;
  const s = useMemo(() => buildStyles(theme), [worldSlug]);

  const [name, setName] = useState('');
  const [brand, setBrand] = useState('');
  const [type, setType] = useState('');
  const [barcode, setBarcode] = useState('');
  const [country, setCountry] = useState('');
  const [abv, setAbv] = useState('');
  const [abvOperator, setAbvOperator] = useState<'<' | '>' | null>(null);
  const [saving, setSaving] = useState(false);
  const [suggestions, setSuggestions] = useState<any[]>([]);
  const [noResults, setNoResults] = useState(false);
  const [aiSearching, setAiSearching] = useState(false);
  const [aiSuggestions, setAiSuggestions] = useState<any[]>([]);
  const [brandSuggestions, setBrandSuggestions] = useState<string[]>([]);
  const [selectedDrink, setSelectedDrink] = useState<any | null>(null);
  const [styleModalVisible, setStyleModalVisible] = useState(false);
  const [countryModalVisible, setCountryModalVisible] = useState(false);
  const [scannerVisible, setScannerVisible] = useState(false);
  const [scanned, setScanned] = useState(false);
  const scannedRef = useRef(false);
  const [foundBeer, setFoundBeer] = useState<any>(null);
  const [confirmVisible, setConfirmVisible] = useState(false);
  const [fromBarcode, setFromBarcode] = useState(false);
  const [confirmStep, setConfirmStep] = useState<'confirm' | 'rate' | 'already' | 'allCollected'>('confirm');
  const [allCollectedDrinkName, setAllCollectedDrinkName] = useState('');
  const [wasAlreadyCollected, setWasAlreadyCollected] = useState(false);
  const [addMode, setAddMode] = useState<'search' | 'manual'>('search');
  const [scanRating, setScanRating] = useState(0);
  const STAR_SLOT = 52; // 44px star + 8px gap
  const starsContainerLeft = useRef(0);
  const starsViewRef = useRef<View>(null);
  const ratingFromX = (x: number) => {
    const slot = Math.floor(Math.max(0, x) / STAR_SLOT);
    const posInStar = Math.max(0, x - slot * STAR_SLOT);
    const fraction = Math.min(1, posInStar / 40);
    const raw = Math.min(5, slot + fraction);
    return Math.round(raw * 10) / 10;
  };
  const [scanComment, setScanComment] = useState('');
  const [scanFormat, setScanFormat] = useState<'bottle' | 'can' | 'draft' | null>(null);
  const [scanAge, setScanAge] = useState('');
  const [existingRatingId, setExistingRatingId] = useState<string | null>(null);
  const [originalRating, setOriginalRating] = useState(0);
  const [originalComment, setOriginalComment] = useState('');
  const [scanImageUrl, setScanImageUrl] = useState<string | null>(null);
  const [userPhoto, setUserPhoto] = useState<string | null>(null);
  const [userPhotoBase64, setUserPhotoBase64] = useState<string | null>(null);
  const [collecting, setCollecting] = useState(false);
  const [permission, requestPermission] = useCameraPermissions();
  const scrollRef = useRef<ScrollView>(null);
  const welcomeRef = useRef<any>(null);
  const nameFieldRef = useRef<any>(null);
  const aiBtnRef = useRef<any>(null);
  const scanRef = useRef<any>(null);
  const submitRef = useRef<any>(null);
  const modeToggleRef = useRef<any>(null);
  const [tourVisible, setTourVisible] = useState(false);
  const [activeTourStep, setActiveTourStep] = useState<string | null>(null);

  useEffect(() => {
    hasSeenTour(`add_drink_${worldSlug}`, user?.id).then(async (seen) => {
      if (!seen) {
        const seenElsewhere = await hasSeenTourInAnyWorld('add_drink', user?.id, worldSlug);
        if (seenElsewhere) { markTourSeen(`add_drink_${worldSlug}`, user?.id); }
        else { setTimeout(() => setTourVisible(true), 700); }
      }
    });
  }, [user?.id, worldSlug]);

  useFocusEffect(useCallback(() => {
    setName('');
    setBrand('');
    setType('');
    setBarcode('');
    setCountry('');
    setAbv('');
    setAbvOperator(null);
    setSelectedDrink(null);
    setSuggestions([]);
    setBrandSuggestions([]);
    setNoResults(false);
    setAiSuggestions([]);
    setFoundBeer(null);
    setConfirmVisible(false);
    setScanRating(0);
    setScanComment('');
    setScanFormat(null);
    setScanAge('');
    setExistingRatingId(null);
    setOriginalRating(0);
    setOriginalComment('');
    setScanImageUrl(null);
    setUserPhoto(null);
    setUserPhotoBase64(null);
    setFromBarcode(false);
    scannedRef.current = false;
  }, []));

  const tourDrink  = worldSlug === 'whisky' ? 'whisky' : worldSlug === 'rum' ? 'rhum' : 'bière';
  const tourGender = worldSlug === 'beer' ? 'ta' : 'ton';
  const tourProd   = worldSlug === 'beer' ? 'brasserie' : 'distillerie';
  const tourSteps: TourStep[] = [
    { key: 'adWelcome', ref: welcomeRef, text: `Super ! Tu as ${tourGender} première saveur ? Je t'explique comment ajouter ${tourGender} premier${worldSlug === 'beer' ? 'e' : ''} ${tourDrink} !`, tooltipPlacement: 'center', hideSpotlight: true },
    { key: 'adScan', ref: scanRef, text: `Scanne le code-barres de ${tourGender} ${tourDrink} pour ${worldSlug === 'beer' ? 'la' : 'le'} retrouver instantanément dans La Taverne.`, tooltipY: 360, spotlightOffsetY: Platform.OS === 'android' ? 15 : 0, spotlightHeightAdjust: Platform.OS === 'android' ? -14 : 0, textSize: Platform.OS === 'android' ? 10 : undefined },
    { key: 'adMode', ref: modeToggleRef, text: `Choisis ton mode : Ajouter pour trouver ta bière dans notre Taverne. Rechercher pour découvrir toutes les informations sur nos bières.`, richText: <>Choisis ton mode : <Text style={{ fontFamily: 'Cinzel-Bold' }}>Ajouter</Text> pour trouver ta bière dans notre Taverne. <Text style={{ fontFamily: 'Cinzel-Bold' }}>Rechercher</Text> pour découvrir toutes les informations sur nos bières.</>, tooltipY: Platform.OS === 'android' ? 60 : 400, spotlightOffsetY: Platform.OS === 'android' ? 0 : 0 },
    { key: 'adName', ref: nameFieldRef, text: `En mode Ajouter, tape le nom de ${tourGender} ${tourDrink}. Les suggestions apparaissent au fur et à mesure. Dès que tu sélectionnes une ${tourDrink}, tous les autres champs se remplissent automatiquement !`, richText: <>En mode <Text style={{ fontFamily: 'Cinzel-Bold' }}>Ajouter</Text>, tape le nom de {tourGender} {tourDrink}. Les suggestions apparaissent au fur et à mesure. Dès que tu sélectionnes une {tourDrink}, tous les autres champs se remplissent automatiquement !</>, tooltipY: Platform.OS === 'android' ? 100 : 130, spotlightOffsetY: Platform.OS === 'android' ? 2 : 0 },
    { key: 'adAI', ref: aiBtnRef, text: t('adAITour'), tooltipY: Platform.OS === 'android' ? 55 : 70, spotlightOffsetY: Platform.OS === 'android' ? 0 : 0, textSize: Platform.OS === 'android' ? 10 : undefined },
    { key: 'adSubmit', ref: submitRef, text: `En mode Rechercher, tu peux filtrer par nom, ${tourProd}, style, pays ou degré d'alcool grâce à ces champs !`, richText: <>En mode <Text style={{ fontFamily: 'Cinzel-Bold' }}>Rechercher</Text>, tu peux filtrer par nom, {tourProd}, style, pays ou degré d'alcool grâce à ces champs !</>, tooltipY: 110 },
  ];

  useEffect(() => {
    if (!preSelectDrinkId || !user) return;
    autoSelectDrink(preSelectDrinkId);
  }, [preSelectDrinkId]);

  async function autoSelectDrink(drinkId: string) {
    const [{ data: drink }, { data: existing }] = await Promise.all([
      supabase.from('drinks').select('*').eq('id', drinkId).single(),
      supabase.from('user_ratings').select('id, rating, comment, user_photo_url')
        .eq('user_id', user!.id).eq('drink_id', drinkId)
        .order('created_at', { ascending: false }).limit(1).maybeSingle(),
    ]);
    if (!drink) return;
    setExistingRatingId(existing?.id ?? null);
    setSelectedDrink(drink);
    setFoundBeer(drink);
    setScanImageUrl(drink.image_url || null);
    setScanRating(existing?.rating ?? 0);
    setScanComment(existing?.comment ?? '');
    setOriginalRating(existing?.rating ?? 0);
    setOriginalComment(existing?.comment ?? '');
    setUserPhoto(existing?.user_photo_url ?? null);
    setWasAlreadyCollected(!!existing);
    setConfirmStep(existing ? 'already' : 'confirm');
    setConfirmVisible(true);
  }

  async function openScanner() {
    if (!permission?.granted) {
      const { granted } = await requestPermission();
      if (!granted) {
        Alert.alert(t('cameraPermDenied'), t('cameraPermMsg'));
        return;
      }
    }
    scannedRef.current = false;
    setScanned(false);
    setScannerVisible(true);
  }

  const handleBarCodeScanned = useCallback(async ({ data }: { data: string }) => {
    if (scannedRef.current) return;
    scannedRef.current = true;
    setScanned(true);
    setScannerVisible(false);
    setCollecting(true);

    try {
      const url = `https://world.openfoodfacts.org/api/v2/product/${data}?fields=product_name,product_name_fr,brands,image_front_display_url,image_url`;
      const res = await fetch(url, { headers: { 'User-Agent': 'LaTaverne/1.0' } });
      const json = res.ok ? await res.json() : { status: 0 };

      if (json.status !== 1 || !json.product) {
        Alert.alert(emoji, t('unknownBarcodeMsg'), [
          { text: 'OK', onPress: () => { scannedRef.current = false; setScanned(false); } }
        ]);
        return;
      }

      const p = json.product;
      const offName = (p.product_name_fr || p.product_name || '').toLowerCase().trim();
      const offImage = p.image_front_display_url || p.image_url || null;
      const offWords = offName.split(/\s+/).filter((w: string) => w.length > 2);

      const { data: world } = await supabase.from('worlds').select('id').eq('slug', worldSlug).single();
      const { data: allDrinks } = await supabase.from('drinks').select('*').eq('world_id', world?.id);

      const match = (allDrinks ?? [])
        .map((d: any) => {
          const dbName = (d.search_name || d.name || '').toLowerCase();
          const dbWords = dbName.split(/\s+/).filter((w: string) => w.length > 2);
          const commonWords = dbWords.filter((w: string) => offWords.includes(w));
          const extraWords = dbWords.length - commonWords.length;
          const score = commonWords.length - extraWords * 0.5;
          return { d, score, commonWords: commonWords.length, dbName };
        })
        .filter(({ commonWords, dbName }) => commonWords >= 2 || offName.includes(dbName))
        .sort((a, b) => b.score - a.score)[0]?.d ?? null;

      if (!match) {
        Alert.alert(emoji, t('notInTaverneAlert'), [
          { text: 'OK', onPress: () => { scannedRef.current = false; setScanned(false); } }
        ]);
        return;
      }

      const { data: existing } = await supabase
        .from('user_ratings').select('id, rating, comment')
        .eq('user_id', user?.id).eq('drink_id', match.id)
        .order('created_at', { ascending: false }).limit(1).maybeSingle();
      setFoundBeer(match);
      setScanImageUrl(offImage || match.image_url || null);
      setScanRating(existing?.rating ?? 0);
      setScanComment(existing?.comment ?? '');
      setExistingRatingId(existing?.id ?? null);
      setOriginalRating(existing?.rating ?? 0);
      setOriginalComment(existing?.comment ?? '');
      setWasAlreadyCollected(!!existing);
      setConfirmStep(existing ? 'already' : 'confirm');
      setFromBarcode(true);
      setConfirmVisible(true);

    } catch (e: any) {
      Alert.alert(t('error'), e?.message ?? t('genericError'));
      scannedRef.current = false;
      setScanned(false);
    } finally {
      setCollecting(false);
    }
  }, [scanned]);

  async function pickUserPhoto() {
    const { granted } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    const camGranted = (await ImagePicker.requestCameraPermissionsAsync()).granted;
    if (!granted && !camGranted) { Alert.alert(t('cameraPermDenied'), t('permMediaMsg')); return; }

    Alert.alert(t('photoPickTitle'), t('photoPickMsg'), [
      { text: t('takePhoto'), onPress: async () => {
        const res = await ImagePicker.launchCameraAsync({ quality: 0.7, allowsEditing: true, aspect: [1, 1], base64: true });
        if (!res.canceled) { setUserPhoto(res.assets[0].uri); setUserPhotoBase64(res.assets[0].base64 ?? null); }
      }},
      { text: t('chooseGallery'), onPress: async () => {
        const res = await ImagePicker.launchImageLibraryAsync({ quality: 0.7, allowsEditing: true, aspect: [1, 1], base64: true });
        if (!res.canceled) { setUserPhoto(res.assets[0].uri); setUserPhotoBase64(res.assets[0].base64 ?? null); }
      }},
      { text: t('cancel'), style: 'cancel' },
    ]);
  }

  async function uploadUserPhoto(drinkId: string): Promise<string | null> {
    if (!userPhoto || !user) return null;
    // Already a remote URL (existing photo not changed)
    if (userPhoto.startsWith('http')) return userPhoto;
    try {
      const path = `${user.id}/${drinkId}.jpg`;
      let uploadData: Uint8Array | Blob;

      if (userPhotoBase64) {
        // Base64 → Uint8Array : fiable sur React Native
        const binary = atob(userPhotoBase64);
        const bytes = new Uint8Array(binary.length);
        for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
        uploadData = bytes;
      } else {
        const response = await fetch(userPhoto);
        uploadData = await response.blob();
      }

      const { error } = await supabase.storage.from('User_Pictures').upload(path, uploadData, { upsert: true, contentType: 'image/jpeg' });
      if (error) { Alert.alert(t('photoPickTitle'), t('photoUploadError') + ': ' + error.message); return null; }
      const { data } = supabase.storage.from('User_Pictures').getPublicUrl(path);
      return data.publicUrl;
    } catch (e: any) {
      Alert.alert(t('photoPickTitle'), t('error') + ': ' + (e?.message ?? t('genericError')));
      return null;
    }
  }

  async function handleCollect() {
    if (!user || !foundBeer) return;
    if (scanRating === 0) { Alert.alert(t('ratingRequired'), t('ratingRequiredMsg')); return; }
    if (worldSlug === 'beer' && !scanFormat) { Alert.alert(t('formatRequired'), t('formatRequiredMsg')); return; }
    setCollecting(true);

    const drinkId = foundBeer.id;
    const photoUrl = await uploadUserPhoto(drinkId);

    const payload: any = { rating: scanRating, comment: scanComment.trim() || null, format: scanFormat, drink_age: scanAge.trim() || null, updated_at: new Date().toISOString() };
    if (photoUrl) payload.user_photo_url = photoUrl;

    const { error } = await supabase
      .from('user_ratings')
      .upsert(
        { user_id: user.id, drink_id: drinkId, ...payload, ...(existingRatingId ? { id: existingRatingId } : {}) },
        { onConflict: 'user_id,drink_id' }
      );
    if (error) { Alert.alert(t('error'), error.message); setCollecting(false); return; }
    await checkAndAwardQuests(user.id, worldSlug, drinkId, !wasAlreadyCollected);
    await checkAndAwardMonthlyQuests(user.id, worldSlug);
    const earnedBadge = await checkAndAwardBadges();
    setCollecting(false);
    setConfirmVisible(false);
    setFoundBeer(null);
    setScanImageUrl(null);
    setScanAge('');
    setUserPhoto(null);
    setUserPhotoBase64(null);
    setExistingRatingId(null);
    if (earnedBadge) showBadge(earnedBadge);
    navigation.dispatch(StackActions.replace('Collection', { worldSlug, newDrinkId: drinkId, newDrinkRating: scanRating }));
  }


  async function checkAndAwardBadges(): Promise<Badge | null> {
    if (!user) return null;

    const { data: worldData } = await supabase.from('worlds').select('id').eq('slug', worldSlug).single();
    if (!worldData) return null;

    const [
      { data: worldRatings },
      { data: allWorldsData },
      { data: badges },
      { data: earnedBadges },
      { data: profile },
      { count: loginDaysCount },
    ] = await Promise.all([
      supabase.from('user_ratings').select('drinks!inner(world_id, type, country)')
        .eq('user_id', user.id).eq('drinks.world_id', worldData.id),
      supabase.from('user_ratings').select('drinks(world_id)').eq('user_id', user.id),
      supabase.from('badges').select('*'),
      supabase.from('user_badges').select('badge_id').eq('user_id', user.id),
      supabase.from('profiles').select('birth_date, country').eq('id', user.id).single(),
      supabase.from('user_login_days').select('*', { count: 'exact', head: true }).eq('user_id', user.id),
    ]);

    const earnedIds = new Set(earnedBadges?.map((b) => b.badge_id) ?? []);
    const rc = worldRatings?.length ?? 0;
    const uniqueWorlds = new Set((allWorldsData ?? []).map((r: any) => r.drinks?.world_id).filter(Boolean)).size;
    const uniqueStyles = new Set((worldRatings ?? []).map((r: any) => r.drinks?.type).filter(Boolean)).size;
    const uniqueCountries = new Set((worldRatings ?? []).map((r: any) => r.drinks?.country).filter(Boolean)).size;
    const loginDays = loginDaysCount ?? 0;
    const birthDate: string | null = (profile as any)?.birth_date ?? null;
    const isBirthday = (() => {
      if (!birthDate) return false;
      const today = new Date();
      const birth = new Date(birthDate);
      return today.getMonth() === birth.getMonth() && today.getDate() === birth.getDate();
    })();

    const worldBadges = (badges ?? []).filter((b: any) => {
      if (worldSlug === 'rum')    return b.icon.endsWith('_rum');
      if (worldSlug === 'whisky') return b.icon.endsWith('_whisky');
      return b.icon.includes('_beer');
    });

    for (const badge of worldBadges) {
      if (earnedIds.has(badge.id)) continue;
      let earned = false;
      switch (badge.trigger_type) {
        case 'ratings_given':      earned = rc >= badge.trigger_value; break;
        case 'worlds_explored':    earned = uniqueWorlds >= badge.trigger_value; break;
        case 'unique_styles':      earned = uniqueStyles >= badge.trigger_value; break;
        case 'unique_countries':   earned = uniqueCountries >= badge.trigger_value; break;
        case 'home_country': {
          const filterCountry: string | null = (badge as any).filter_country ?? null;
          const userCountry: string | null = (profile as any)?.country ?? null;
          const targetCountry = filterCountry ?? userCountry;
          if (!targetCountry) break;
          if (filterCountry && (!userCountry || userCountry.toLowerCase() !== filterCountry.toLowerCase())) break;
          const countryCount = (worldRatings ?? []).filter((r: any) =>
            r.drinks?.country?.toLowerCase() === targetCountry.toLowerCase()
          ).length;
          earned = countryCount >= badge.trigger_value;
          break;
        }
        case 'all_worlds_ratings': {
          const wCounts = new Map<string, number>();
          (allWorldsData ?? []).forEach((r: any) => { const wid = r.drinks?.world_id; if (wid) wCounts.set(wid, (wCounts.get(wid) ?? 0) + 1); });
          earned = wCounts.size >= 3 && [...wCounts.values()].every(v => v >= badge.trigger_value);
          break;
        }
        case 'birthday':           earned = isBirthday; break;
        case 'app_visits':         earned = loginDays >= badge.trigger_value; break;
      }
      if (earned) {
        await supabase.from('user_badges').insert({ user_id: user.id, badge_id: badge.id });
        return badge;
      }
    }
    return null;
  }

  async function searchBeers(text: string) {
    setName(text);
    setSelectedDrink(null);
    setNoResults(false);
    if (!text.trim()) { setSuggestions([]); return; }
    const { data: world } = await supabase.from('worlds').select('id').eq('slug', worldSlug).single();
    if (!world) return;
    const { data } = await supabase.from('drinks').select('*')
      .eq('world_id', world.id)
      .ilike('name', `${text.trim()}%`)
      .limit(5);
    setSuggestions(data ?? []);
    setNoResults((data ?? []).length === 0);
  }

  async function searchBrands(text: string) {
    setBrand(text);
    if (text.trim().length < 2) { setBrandSuggestions([]); return; }
    const { data: world } = await supabase.from('worlds').select('id').eq('slug', worldSlug).single();
    if (!world) return;
    const { data } = await supabase.from('drinks').select('brand')
      .eq('world_id', world.id)
      .ilike('brand', `%${text.trim()}%`)
      .not('brand', 'is', null)
      .limit(20);
    const unique = [...new Set((data ?? []).map((d: any) => d.brand).filter(Boolean))].slice(0, 6) as string[];
    setBrandSuggestions(unique);
  }

  async function searchWithGemini() {
    const drinkName = name.trim();
    if (!drinkName) return;
    setAiSearching(true);
    setAiSuggestions([]);
    setSuggestions([]);
    setNoResults(false);
    try {
      const { data: world } = await supabase.from('worlds').select('id').eq('slug', worldSlug).single();

      // Récupère uniquement les variétés déjà dans la COLLECTION de l'utilisateur
      const { data: userRatings } = user
        ? await supabase.from('user_ratings').select('drink_id').eq('user_id', user.id)
        : { data: [] };
      const userDrinkIds = (userRatings ?? []).map((r: any) => r.drink_id as string);
      const { data: existingDrinks } = world && userDrinkIds.length > 0
        ? await supabase.from('drinks').select('name').in('id', userDrinkIds).eq('world_id', world.id).ilike('name', `%${drinkName}%`)
        : { data: [] };
      const existingNames: string[] = (existingDrinks ?? []).map((d: any) => d.name as string);

      const geminiKey = process.env.EXPO_PUBLIC_GEMINI_API_KEY;
      if (!geminiKey) { Alert.alert('IA', 'Clé API Gemini manquante dans .env'); return; }
      const worldLabel = worldSlug === 'beer' ? 'beer' : worldSlug === 'whisky' ? 'whisky' : 'rum';

      const prompt = `You are a ${worldLabel} expert. List ALL known varieties of "${drinkName}" that exist (official site, Untappd, RateBeer, Wikipedia, etc.).

Return a JSON object with a "beers" array. Each item must have:
- name: full official name
- aliases: array of alternative names ([] if none)
- brand: commercial brand name (marketing/commercial name, e.g. "Tongerlo", "Leffe")
- brewery: the REAL company that PHYSICALLY brews or distills it — NOT the brand, abbey, or marketing owner. Research carefully:
  * Tongerlo → "Brouwerij Haacht" (brewed by Haacht, NOT "Brasserie Tongerlo")
  * Leffe → "Anheuser-Busch InBev" (NOT "Abbaye de Leffe")
  * Chimay → "Brasserie de Chimay" (Trappist, brewed on site)
  * Delirium → "Huyghe Brewery"
  Use the actual brewing company name, not the abbey, brand, or importer.
- country: country of origin
- type: beer/whisky/rum style
- abv: alcohol percentage as a number
- description: aromatic description in max 20 words, written in ${lang} language

Max 8 varieties. Return {"beers":[]} if the brand does not exist.`;

      const geminiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.6-flash:generateContent?key=${geminiKey}`;
      const geminiBody = JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: {
          temperature: 0.2,
          maxOutputTokens: 4096,
          responseMimeType: 'application/json',
          responseSchema: {
            type: 'object',
            properties: {
              beers: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    name:        { type: 'string' },
                    aliases:     { type: 'array', items: { type: 'string' } },
                    brand:       { type: 'string' },
                    brewery:     { type: 'string' },
                    country:     { type: 'string' },
                    type:        { type: 'string' },
                    abv:         { type: 'number' },
                    description: { type: 'string' },
                  },
                },
              },
            },
          },
        },
      });

      let res: Response | null = null;
      let json: any = null;
      for (let attempt = 0; attempt < 3; attempt++) {
        if (attempt > 0) await new Promise(r => setTimeout(r, attempt * 2000));
        res = await fetch(geminiUrl, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: geminiBody });
        json = await res.json();
        if (res.status !== 503) break;
      }

      if (!res!.ok || json?.error) {
        const status = res!.status;
        if (status === 503) {
          Alert.alert(t('error'), t('aiOverloadError'));
        } else {
          Alert.alert('IA erreur', `HTTP ${status}\n${json?.error?.message ?? JSON.stringify(json).slice(0, 200)}`);
        }
        return;
      }
      const parts: any[] = json?.candidates?.[0]?.content?.parts ?? [];
      const raw = parts.map((p: any) => p.text ?? '').filter(Boolean).join('\n');
      if (!raw) {
        Alert.alert('IA', `Pas de réponse (HTTP ${res!.status})\ncandidates: ${json?.candidates?.length ?? 0}, parts: ${parts.length}`);
        return;
      }
      // Strip markdown code fences the model sometimes adds despite instructions
      const cleaned = raw.replace(/```json\s*/gi, '').replace(/```\s*/g, '').trim();
      let parsed: any;
      try {
        parsed = JSON.parse(cleaned);
      } catch {
        const start = cleaned.indexOf('{');
        const end = cleaned.lastIndexOf('}');
        const jsonStr = start !== -1 && end > start ? cleaned.slice(start, end + 1) : null;
        if (!jsonStr) {
          Alert.alert('IA', t('aiResponseError')); return;
        }
        try {
          parsed = JSON.parse(jsonStr);
        } catch {
          Alert.alert('IA', t('aiResponseError')); return;
        }
      }

      const aiBeers: any[] = parsed.beers ?? [];
      if (aiBeers.length === 0) {
        Alert.alert('IA', `"${drinkName}" ${t('aiNotFoundMsg')}`);
        return;
      }

      // Filtre code (filet de sécurité en plus du prompt)
      const existingNormalized = new Set(existingNames.map(normalizeForComparison));

      const beers = aiBeers.filter((b: any) => {
        const allNames = [b.name as string, ...((b.aliases as string[]) ?? [])];
        return !allNames.some(n => existingNormalized.has(normalizeForComparison(n)));
      });

      if (beers.length === 0) {
        setAllCollectedDrinkName(drinkName); setConfirmStep('allCollected'); setConfirmVisible(true);
        return;
      }
      setAiSuggestions(beers);
      Keyboard.dismiss();
      setTimeout(() => scrollRef.current?.scrollTo({ y: 260, animated: true }), 200);
    } catch (e: any) {
      Alert.alert(t('error'), e?.message ?? t('aiContactError'));
    } finally {
      setAiSearching(false);
    }
  }

  async function selectAiSuggestion(beer: any) {
    setAiSuggestions([]);
    setNoResults(false);
    const { data: world } = await supabase.from('worlds').select('id').eq('slug', worldSlug).single();
    if (!world) return;

    // Vérifie si la bière existe déjà avec comparaison normalisée (triple=tripel, etc.)
    const brandSearch = (beer.brand as string | null) || (beer.name as string).split(' ')[0];
    const { data: candidates } = await supabase.from('drinks')
      .select('*').eq('world_id', world.id).ilike('name', `%${brandSearch}%`).limit(50);
    const allNames = [beer.name as string, ...((beer.aliases as string[]) ?? [])];
    const existingDrink = (candidates ?? []).find(
      (c: any) => allNames.some(n => normalizeForComparison(n) === normalizeForComparison(c.name as string))
    );
    let drinkRecord = existingDrink ?? null;
    if (!drinkRecord) {
      const searchName = (beer.name as string).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
      const { data: inserted, error: insertErr } = await supabase.from('drinks').insert({
        world_id: world.id, name: beer.name, brand: beer.brand || null,
        brewery: beer.brewery || null,
        country: beer.country || null, type: beer.type || null,
        abv: beer.abv || null, description: beer.description ? beer.description.split(/\s+/).slice(0, 30).join(' ') : null,
        search_name: searchName, category: worldSlug,
      }).select().single();
      if (insertErr) { Alert.alert(t('error'), insertErr.message); return; }
      drinkRecord = inserted;
    }
    setFoundBeer(drinkRecord);
    setScanImageUrl(null); setScanRating(0); setScanComment('');
    setExistingRatingId(null); setOriginalRating(0); setOriginalComment('');
    setWasAlreadyCollected(false); setConfirmStep('confirm'); setConfirmVisible(true);
  }

  function selectSuggestion(drink: any) {
    if (addMode === 'manual') {
      navigation.navigate('DrinkDetail', { drinkId: drink.id, worldSlug });
      return;
    }
    setSelectedDrink(drink);
    setNoResults(false);
    setName(drink.name);
    setBrand(drink.brand ?? '');
    setType(drink.type ?? '');
    setCountry(drink.country ?? '');
    setAbv(drink.abv ? String(drink.abv) : '');
    setSuggestions([]);
    setBrandSuggestions([]);
  }

  function handleManualSearch() {
    if (abv.trim() && !isNaN(parseFloat(abv))) {
      navigation.navigate('AbvDrinks', { worldSlug, operator: abvOperator ?? '=', value: parseFloat(abv), viewOnly: true });
    } else if (type) {
      navigation.navigate('StyleDrinks', { worldSlug, styleType: type, viewOnly: true });
    } else if (country) {
      navigation.navigate('CountryDrinks', { worldSlug, country, viewOnly: true });
    } else if (brand.trim()) {
      navigation.navigate('BrandDrinks', { worldSlug, brand: brand.trim(), viewOnly: true });
    } else {
      navigation.navigate('AllDrinks', { worldSlug, searchQuery: name.trim() });
    }
  }

  async function handleSubmit() {
    if (!selectedDrink) {
      Alert.alert(emoji, t('drinkNotFoundAlert'));
      return;
    }
    if (!user) return;
    setSaving(true);

    const { data: existing } = await supabase
      .from('user_ratings').select('id, rating, comment, user_photo_url')
      .eq('user_id', user.id).eq('drink_id', selectedDrink.id)
      .order('created_at', { ascending: false }).limit(1).maybeSingle();
    setExistingRatingId(existing?.id ?? null);

    setFoundBeer(selectedDrink);
    setScanImageUrl(selectedDrink.image_url || null);
    setScanRating(existing?.rating ?? 0);
    setScanComment(existing?.comment ?? '');
    setOriginalRating(existing?.rating ?? 0);
    setOriginalComment(existing?.comment ?? '');
    setUserPhoto(existing?.user_photo_url ?? null);
    setWasAlreadyCollected(!!existing);
    setConfirmStep(existing ? 'already' : 'confirm');
    setConfirmVisible(true);
    setSaving(false);
  }

  // ── Interface unifiée ────────────────────────────────────────────────────
  const emoji = WORLD_EMOJI[worldSlug] ?? '🍺';
  const icons = WORLD_ICONS[worldSlug] ?? WORLD_ICONS.beer;
  const nameFieldKey = worldSlug === 'beer' ? t('beerNameField') : worldSlug === 'whisky' ? t('whiskyNameField') : t('rhumNameField');
  const brandLabel = worldSlug === 'beer' ? t('brewery') : t('distillery');
  const namePh = t(worldSlug === 'beer' ? 'namePlaceholderBeer' : worldSlug === 'whisky' ? 'namePlaceholderWhisky' : 'namePlaceholderRhum');
  const brandPh = t(worldSlug === 'beer' ? 'brandPlaceholderBeer' : worldSlug === 'whisky' ? 'brandPlaceholderWhisky' : 'brandPlaceholderRhum');
  const notInTaverneMsg = worldSlug === 'beer' ? t('notInTaverneBeer') : worldSlug === 'whisky' ? t('notInTaverneWhisky') : t('notInTaverneRhum');
  const submitLabel = worldSlug === 'beer' ? t('submitBeer') : worldSlug === 'whisky' ? t('submitWhisky') : t('submitRhum');
  const bgImg = BG_IMAGES[worldSlug] ?? BG_IMAGES.beer;

  return (
      <ImageBackground source={bgImg} style={s.container} resizeMode="cover">
        <View style={[StyleSheet.absoluteFill, { backgroundColor: theme.background + 'D0' }]} />
        <KeyboardAvoidingView style={s.safe} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <SafeAreaView style={s.safe}>
          <ScrollView ref={scrollRef} contentContainerStyle={s.scroll} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false} keyboardDismissMode="on-drag">

            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <TouchableOpacity onPress={() => navigation.goBack()} style={s.backBtn}>
                <Text style={s.backText} allowFontScaling={false}>{t('back')}</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={() => setTourVisible(true)} style={s.helpBtn}>
                <Text style={s.helpBtnText}>?</Text>
              </TouchableOpacity>
            </View>

            <View ref={welcomeRef} style={{ height: 1 }} />

            {/* Section scan + conseil */}
            <View style={s.topSection}>
              <TouchableOpacity ref={scanRef} style={s.scanWrap} activeOpacity={0.8} onPress={openScanner}>
                <Image source={worldSlug === 'rum' ? require('../../../assets/scan_rum.png') : require('../../../assets/scan_picture.png')} style={s.scanImg} resizeMode="contain" />
                <Text style={s.cameraLabel} numberOfLines={1} adjustsFontSizeToFit>{t('scanLabel')}</Text>
              </TouchableOpacity>

              <View style={s.conseil}>
                <Image source={require('../../../assets/page_add.png')} style={s.conseilBg} resizeMode="stretch" />
                <Text style={s.conseilTitle}>{t('tavernTip')}</Text>
                <Text style={s.conseilText}>{t('tavernTipText')}</Text>
              </View>
            </View>


            {/* Bouton Recherche IA */}
            <TouchableOpacity
              ref={aiBtnRef}
              style={[s.aiStandaloneBtn, (addMode === 'manual' || !name.trim() || aiSearching) && s.aiStandaloneBtnDisabled]}
              onPress={searchWithGemini}
              disabled={addMode === 'manual' || aiSearching || !name.trim()}
              activeOpacity={0.8}
            >
              <Text style={s.aiStandaloneBtnText}>{t('searchWithAI')}</Text>
            </TouchableOpacity>

            <View ref={modeToggleRef} style={s.modeToggle}>
              <TouchableOpacity style={[s.modeBtn, addMode === 'search' && s.modeBtnActive]} onPress={() => { setAddMode('search'); setName(''); setBrand(''); setType(''); setCountry(''); setAbv(''); setAbvOperator(null); setSuggestions([]); setBrandSuggestions([]); setSelectedDrink(null); setNoResults(false); }} activeOpacity={0.8}>
                <Text style={[s.modeBtnText, addMode === 'search' && s.modeBtnTextActive]}>Ajouter</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[s.modeBtn, addMode === 'manual' && s.modeBtnActive]} onPress={() => { setAddMode('manual'); setAbvOperator(null); }} activeOpacity={0.8}>
                <Text style={[s.modeBtnText, addMode === 'manual' && s.modeBtnTextActive]}>Rechercher</Text>
              </TouchableOpacity>
            </View>

            <View style={s.fieldsBackground}>
              <View style={s.fields}>

                {addMode === 'search' && suggestions.length > 0 && aiSuggestions.length === 0 && (
                  <View style={s.suggestionsBox}>
                    {suggestions.map(s2 => (
                      <TouchableOpacity key={s2.id} style={s.suggestionItem} onPress={() => selectSuggestion(s2)}>
                        <Text style={s.suggestionName}>{s2.name}</Text>
                        {s2.brand ? <Text style={s.suggestionMeta}>{s2.brand}{s2.type ? ` · ${s2.type}` : ''}</Text> : null}
                      </TouchableOpacity>
                    ))}
                  </View>
                )}
                {addMode === 'search' && noResults && aiSuggestions.length === 0 && (
                  <View style={s.noResultsBox}>
                    <Text style={s.noResultsText}>{emoji}  {notInTaverneMsg}</Text>
                    <TouchableOpacity style={s.aiBtn} onPress={searchWithGemini} disabled={aiSearching} activeOpacity={0.8}>
                      {aiSearching
                        ? <ActivityIndicator color="#fff" size="small" />
                        : <Text style={s.aiBtnText}>{t('searchWithAI')}</Text>
                      }
                    </TouchableOpacity>
                  </View>
                )}
                {addMode === 'search' && aiSuggestions.length > 0 && (
                  <View style={s.suggestionsBox}>
                    <Text style={[s.suggestionMeta, { padding: 10, paddingBottom: 4 }]}>🤖 Résultats IA — choisissez une variété :</Text>
                    {aiSuggestions.map((b, i) => (
                      <TouchableOpacity key={i} style={s.suggestionItem} onPress={() => selectAiSuggestion(b)}>
                        <Text style={s.suggestionName}>{b.name}</Text>
                        <Text style={s.suggestionMeta}>{b.brand}{b.type ? ` · ${b.type}` : ''}{b.abv ? ` · ${b.abv}%` : ''}</Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                )}
                <View ref={submitRef}>
                <View ref={nameFieldRef} style={s.field}>
                  <Image source={icons.name} style={[s.fieldIconImg, worldSlug === 'rum' && { width: 52, height: 52, marginLeft: -8 }]} resizeMode="contain" />
                  <View style={s.fieldContent}>
                    <Text style={s.fieldLabel}>{nameFieldKey}</Text>
                    <TextInput style={s.fieldInput} placeholder={namePh} placeholderTextColor={theme.textMuted} value={name} onChangeText={searchBeers} inputAccessoryViewID="blank-accessory" maxLength={20} />
                  </View>
                </View>

                <View style={s.divider} />

                <View style={{ opacity: activeTourStep === 'adSubmit' ? 1 : (addMode === 'search' && !selectedDrink ? 0.35 : 1) }} pointerEvents={addMode === 'search' ? 'none' : 'auto'}>
                <View style={s.field}>
                  <Image source={icons.brand} style={s.fieldIconImg} resizeMode="contain" />
                  <View style={s.fieldContent}>
                    <Text style={s.fieldLabel}>{brandLabel}</Text>
                    <TextInput style={s.fieldInput} placeholder={brandPh} placeholderTextColor={theme.textMuted} value={brand} onChangeText={searchBrands} inputAccessoryViewID="blank-accessory" />
                  </View>
                </View>
                {addMode === 'search' && brandSuggestions.length > 0 && (
                  <View style={s.suggestionsBox}>
                    {brandSuggestions.map((b) => (
                      <TouchableOpacity key={b} style={s.suggestionItem} onPress={() => { setBrandSuggestions([]); navigation.navigate('BrandDrinks', { worldSlug, brand: b }); }}>
                        <Text style={s.suggestionName}>{b}</Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                )}

                <View style={s.divider} />

                <TouchableOpacity style={s.field} onPress={() => setStyleModalVisible(true)} activeOpacity={0.8}>
                  {worldSlug === 'beer' ? (
                    <View style={s.fieldIconImg}>
                      <Image source={icons.style} style={{ width: 64, height: 64, position: 'absolute', top: -13, left: -13 }} resizeMode="contain" />
                    </View>
                  ) : (
                    <Image source={icons.style} style={s.fieldIconImg} resizeMode="contain" />
                  )}
                  <View style={s.fieldContent}>
                    <Text style={s.fieldLabel}>{t('styleLabel')}</Text>
                    <Text style={type ? s.fieldValue : s.fieldPlaceholder}>{type || t('selectStyle')}</Text>
                  </View>
                  <Text style={s.chevron}>∨</Text>
                </TouchableOpacity>

                <View style={s.divider} />

                <TouchableOpacity style={s.field} onPress={() => setCountryModalVisible(true)} activeOpacity={0.8}>
                  <Image source={require('../../../assets/earth.png')} style={s.fieldIconImg} resizeMode="contain" />
                  <View style={s.fieldContent}>
                    <Text style={s.fieldLabel}>{t('countryLabel')}</Text>
                    <Text style={country ? s.fieldValue : s.fieldPlaceholder}>{country || t('selectCountry')}</Text>
                  </View>
                  <Text style={s.chevron}>∨</Text>
                </TouchableOpacity>

                <View style={s.divider} />

                <View style={s.field}>
                  <Image source={require('../../../assets/alcool.png')} style={s.fieldIconImg} resizeMode="contain" />
                  <View style={s.fieldContent}>
                    <Text style={s.fieldLabel}>{t('alcoholDegree')}</Text>
                    <TextInput
                      style={s.fieldInput}
                      placeholder="Ex : 8.5"
                      placeholderTextColor={theme.textMuted}
                      value={abv}
                      onChangeText={setAbv}
                      keyboardType={Platform.OS === 'android' ? 'number-pad' : 'decimal-pad'}
                      inputAccessoryViewID={Platform.OS === 'ios' ? "abv-accessory" : undefined}
                      autoCorrect={false}
                      autoComplete="off"
                    />
                  </View>
                  <Text style={s.unit}>% vol.</Text>
                  {Platform.OS === 'android' && (
                    <View style={{ alignItems: 'center', gap: 4 }}>
                      <View style={{ flexDirection: 'row', gap: 6 }}>
                        <TouchableOpacity
                          style={[s.abvAccessoryBtn, abvOperator === '<' && s.abvAccessoryBtnActive]}
                          onPress={() => setAbvOperator(op => op === '<' ? null : '<')}
                        >
                          <Text style={[s.abvAccessoryBtnText, abvOperator === '<' && s.abvAccessoryBtnTextActive]}>{'<'}</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                          style={[s.abvAccessoryBtn, abvOperator === '>' && s.abvAccessoryBtnActive]}
                          onPress={() => setAbvOperator(op => op === '>' ? null : '>')}
                        >
                          <Text style={[s.abvAccessoryBtnText, abvOperator === '>' && s.abvAccessoryBtnTextActive]}>{'>'}</Text>
                        </TouchableOpacity>
                      </View>
                      {abv.trim() !== '' && !isNaN(parseFloat(abv)) && (
                        <TouchableOpacity
                          style={s.abvAccessorySearch}
                          onPress={() => navigation.navigate('AbvDrinks', { worldSlug, operator: abvOperator ?? '=', value: parseFloat(abv), viewOnly: addMode === 'manual' })}
                        >
                          <Text style={s.abvAccessorySearchText}>{abvOperator ? `${abvOperator} ` : ''}{abv}%</Text>
                        </TouchableOpacity>
                      )}
                    </View>
                  )}
                </View>
                </View>{/* end fieldsGroupRef */}
                </View>{/* end submitRef */}

              </View>
            </View>

            {/* Bouton recherche → ouvre la liste filtrée */}
            <TouchableOpacity style={s.submitBtn} onPress={() => addMode === 'manual' ? handleManualSearch() : (selectedDrink ? handleSubmit() : navigation.navigate('AllDrinks', { worldSlug }))} activeOpacity={0.85}>
              <Text style={s.submitPlus}>🔍</Text>
              <Text style={s.submitText}>{submitLabel}</Text>
            </TouchableOpacity>

          </ScrollView>
        </SafeAreaView>
        </KeyboardAvoidingView>

        {/* Modal Scanner */}
        <Modal visible={scannerVisible} animationType="slide" onRequestClose={() => setScannerVisible(false)}>
          <View style={s.scannerContainer}>
            <CameraView
              style={StyleSheet.absoluteFillObject}
              facing="back"
              onBarcodeScanned={handleBarCodeScanned}
              barcodeScannerSettings={{ barcodeTypes: ['ean13', 'ean8', 'upc_a', 'upc_e', 'code128', 'code39'] }}
            />
            <View style={s.scannerOverlay}>
              <View style={s.scannerFrame} />
              {collecting
                ? <ActivityIndicator color={theme.primary} size="large" style={{ marginTop: 24 }} />
                : <Text style={s.scannerHint}>{t('scannerHint')}</Text>
              }
            </View>
            <TouchableOpacity style={s.scannerClose} onPress={() => setScannerVisible(false)}>
              <Text style={s.scannerCloseText}>✕ {t('cancel')}</Text>
            </TouchableOpacity>
          </View>
        </Modal>

        {/* Modal Confirmation bière scannée */}
        <Modal visible={confirmVisible} transparent animationType="slide" onRequestClose={() => {
          if (confirmStep === 'confirm') {
            setConfirmVisible(false); setFoundBeer(null); setScanImageUrl(null);
            if (!fromBarcode) {
              setName(''); setBrand(''); setType(''); setBarcode(''); setCountry('');
              setAbv(''); setAbvOperator(null); setSelectedDrink(null);
              setSuggestions([]); setBrandSuggestions([]); setNoResults(false);
              setUserPhoto(null); setUserPhotoBase64(null);
            }
          }
        }}>
          <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
          <View style={s.modal}>
            {confirmStep === 'confirm' && (
              <TouchableOpacity style={StyleSheet.absoluteFill} onPress={() => {
                setConfirmVisible(false); setFoundBeer(null); setScanImageUrl(null);
                if (!fromBarcode) {
                  setName(''); setBrand(''); setType(''); setBarcode(''); setCountry('');
                  setAbv(''); setAbvOperator(null); setSelectedDrink(null);
                  setSuggestions([]); setBrandSuggestions([]); setNoResults(false);
                  setUserPhoto(null); setUserPhotoBase64(null);
                }
              }} />
            )}
            <View style={s.confirmBox}>

              {confirmStep === 'allCollected' ? (
                <>
                  <Text style={s.alreadyEmoji}>🔍</Text>
                  <Text style={s.confirmQuestion}>{t('aiAllCollectedTitle')}</Text>
                  <Text style={s.confirmName}>{allCollectedDrinkName}</Text>
                  <Text style={s.alreadyMsg}>{t('aiAllCollectedMsg')}</Text>
                  <View style={s.confirmBtns}>
                    <TouchableOpacity style={[s.confirmYes, { flex: 1 }]} onPress={() => { setConfirmVisible(false); setAllCollectedDrinkName(''); setConfirmStep('confirm'); }}>
                      <Text style={s.confirmYesText}>{t('closeBtn')}</Text>
                    </TouchableOpacity>
                  </View>
                </>
              ) : confirmStep === 'already' ? (
                <>
                  <Text style={s.alreadyEmoji}>{emoji}</Text>
                  <Text style={s.confirmQuestion}>{t('alreadyInCollection')}</Text>
                  <Text style={s.confirmName}>{foundBeer?.name}</Text>
                  <Text style={s.alreadyMsg}>{t('alreadyCollectionMsg')}</Text>
                  <View style={s.starsRow}>
                    {[1,2,3,4,5].map((star) => (
                      <Text key={star} style={[s.star, { color: star <= (scanRating ?? 0) ? theme.primary : `${theme.primary}40` }]}>★</Text>
                    ))}
                  </View>
                  <View style={s.confirmBtns}>
                    <TouchableOpacity style={s.confirmNo} onPress={() => { setConfirmVisible(false); setFoundBeer(null); setScanImageUrl(null); }}>
                      <Text style={s.confirmNoText}>{t('closeBtn')}</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={s.confirmYes} onPress={() => setConfirmStep('rate')}>
                      <Text style={s.confirmYesText}>{t('editBtn')}</Text>
                    </TouchableOpacity>
                  </View>
                </>
              ) : confirmStep === 'confirm' ? (
                <ScrollView showsVerticalScrollIndicator={false}>
                  <Text style={s.confirmQuestion}>{t('isThisRight')}</Text>
                  {foundBeer && (
                    <>
                      <ScanImage uri={scanImageUrl} worldSlug={worldSlug} />
                      <Text style={s.confirmName}>{foundBeer.name}</Text>
                      {foundBeer.brand ? (
                        <View style={s.confirmMetaRow}>
                          <Image source={WORLD_ICONS[worldSlug]?.brand ?? require('../../../assets/brewery.png')} style={s.confirmMetaIcon} resizeMode="contain" />
                          <Text style={s.confirmMeta}>{foundBeer.brand}</Text>
                        </View>
                      ) : null}
                      {foundBeer.country ? (
                        <View style={s.confirmMetaRow}>
                          <Image source={require('../../../assets/earth.png')} style={s.confirmMetaIcon} resizeMode="contain" />
                          <Text style={s.confirmMeta}>{foundBeer.country}</Text>
                        </View>
                      ) : null}
                      {foundBeer.abv ? (
                        <View style={s.confirmMetaRow}>
                          <Image source={require('../../../assets/alcool.png')} style={s.confirmMetaIcon} resizeMode="contain" />
                          <Text style={s.confirmMeta}>{foundBeer.abv}% vol.</Text>
                        </View>
                      ) : null}
                      {foundBeer.quantity ? <Text style={s.confirmMeta}>📦  {foundBeer.quantity}</Text> : null}
                      {foundBeer.packaging ? <Text style={s.confirmMeta}>♻️  {foundBeer.packaging}</Text> : null}
                      {foundBeer.description ? (
                        <>
                          <Text style={[s.confirmMeta, { marginTop: 10, color: theme.primary }]}>{t('ingredients')}</Text>
                          <Text style={s.confirmDesc}>{foundBeer.description}</Text>
                        </>
                      ) : null}
                    </>
                  )}
                  <View style={s.confirmBtns}>
                    <TouchableOpacity style={s.confirmNo} onPress={() => {
                      setConfirmVisible(false); setFoundBeer(null); setScanImageUrl(null);
                      if (fromBarcode) {
                        scannedRef.current = false; setScanned(false); setScannerVisible(true);
                      } else {
                        setName(''); setBrand(''); setType(''); setBarcode(''); setCountry('');
                        setAbv(''); setAbvOperator(null); setSelectedDrink(null);
                        setSuggestions([]); setBrandSuggestions([]); setNoResults(false);
                        setUserPhoto(null); setUserPhotoBase64(null);
                      }
                    }}>
                      <Text style={s.confirmNoText}>{fromBarcode ? t('noRescan') : t('cancel')}</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={s.confirmYes} onPress={() => setConfirmStep('rate')}>
                      <Text style={s.confirmYesText}>{t('yesThisOne')}</Text>
                    </TouchableOpacity>
                  </View>
                </ScrollView>
              ) : (
                <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
                  <Text style={s.confirmQuestion}>{t('rateDrink')}</Text>
                  <Text style={s.confirmName}>{foundBeer?.name}</Text>

                  {worldSlug === 'beer' && (
                    <View style={s.formatRow}>
                      {(['bottle', 'can', 'draft'] as const).map((fmt) => (
                        <TouchableOpacity
                          key={fmt}
                          style={[s.formatChip, scanFormat === fmt && s.formatChipActive]}
                          onPress={() => setScanFormat(scanFormat === fmt ? null : fmt)}
                        >
                          <Text style={[s.formatChipText, scanFormat === fmt && s.formatChipTextActive]}>
                            {scanFormat === fmt ? '✓ ' : ''}{fmt === 'bottle' ? t('formatBottle') : fmt === 'can' ? t('formatCan') : t('formatDraft')}
                          </Text>
                        </TouchableOpacity>
                      ))}
                    </View>
                  )}

                  {(worldSlug === 'whisky' || worldSlug === 'rum') && (
                    <View style={s.ageRow}>
                      <Text style={s.ageLabel}>{t('drinkAgeLabel')}</Text>
                      <TextInput
                        style={s.ageInput}
                        placeholder={t('drinkAgePh')}
                        placeholderTextColor={theme.textMuted}
                        value={scanAge}
                        onChangeText={setScanAge}
                        keyboardType="numeric"
                        maxLength={3}
                        inputAccessoryViewID="blank-accessory"
                      />
                    </View>
                  )}

                  {/* Photo personnelle */}
                  <TouchableOpacity style={s.photoBtn} onPress={pickUserPhoto} activeOpacity={0.8}>
                    {userPhoto ? (
                      <Image source={{ uri: userPhoto }} style={s.photoPreview} />
                    ) : (
                      <View style={s.photoPlaceholder}>
                        <Text style={s.photoIcon}>📷</Text>
                        <Text style={s.photoLabel}>Ajouter une photo</Text>
                      </View>
                    )}
                  </TouchableOpacity>

                  <View style={s.starsRow}>
                    <View
                      ref={starsViewRef}
                      style={{ flexDirection: 'row', gap: 8, alignItems: 'center', transform: Platform.OS === 'android' ? [{ translateY: -20 }] : [] }}
                      onLayout={() => {
                        starsViewRef.current?.measure((_x, _y, _w, _h, pageX) => {
                          starsContainerLeft.current = pageX;
                        });
                      }}
                      onStartShouldSetResponder={() => true}
                      onMoveShouldSetResponder={() => true}
                      onResponderTerminationRequest={() => false}
                      onResponderGrant={(e) => setScanRating(ratingFromX(e.nativeEvent.pageX - starsContainerLeft.current))}
                      onResponderMove={(e) => setScanRating(ratingFromX(e.nativeEvent.pageX - starsContainerLeft.current))}
                    >
                      {[1,2,3,4,5].map((star) => {
                        const fillW = scanRating >= star ? 44 : scanRating > star - 1 ? Math.round((scanRating - (star - 1)) * 44) : 0;
                        return (
                          <View key={star} style={{ width: 44, height: 44, overflow: 'visible' }}>
                            <Text style={[s.star, { color: `${theme.primary}40`, position: 'absolute' }]}>★</Text>
                            {fillW > 0 && (
                              <View style={{ width: fillW, overflow: 'hidden', position: 'absolute' }}>
                                <Text style={[s.star, { color: theme.primary }]}>★</Text>
                              </View>
                            )}
                          </View>
                        );
                      })}
                    </View>
                    <TextInput
                      style={s.ratingInput}
                      value={scanRating > 0 ? String(scanRating) : ''}
                      onChangeText={(txt) => {
                        const cleaned = txt.replace(',', '.');
                        const num = parseFloat(cleaned);
                        if (cleaned === '' || cleaned === '.') { setScanRating(0); return; }
                        if (!isNaN(num) && num >= 0 && num <= 5) setScanRating(Math.round(num * 10) / 10);
                      }}
                      keyboardType={Platform.OS === 'android' ? 'number-pad' : 'decimal-pad'}
                      placeholder="0"
                      placeholderTextColor={`${theme.primary}40`}
                      maxLength={3}
                    />
                  </View>

                  <TextInput
                    style={s.commentInput}
                    placeholder={t('commentOptionalPh')}
                    placeholderTextColor={theme.textMuted}
                    value={scanComment}
                    onChangeText={setScanComment}
                    multiline
                    numberOfLines={3}
                    inputAccessoryViewID="blank-accessory"
                  />

                  <View style={s.confirmBtns}>
                    <TouchableOpacity style={s.confirmNo} onPress={() => { if (wasAlreadyCollected) { setScanRating(originalRating); setScanComment(originalComment); } setConfirmStep(wasAlreadyCollected ? 'already' : 'confirm'); }}>
                      <Text style={s.confirmNoText}>{t('back')}</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={s.confirmYes} onPress={handleCollect} disabled={collecting}>
                      {collecting ? <ActivityIndicator color="#fff" /> : <Text style={s.confirmYesText}>{wasAlreadyCollected ? t('editBtn') : t('validateBtn')}</Text>}
                    </TouchableOpacity>
                  </View>
                </ScrollView>
              )}

            </View>
          </View>
          </KeyboardAvoidingView>
        </Modal>

        {/* Modal Style */}
        <Modal visible={styleModalVisible} transparent animationType="slide">
          <View style={s.modal}>
            <TouchableOpacity style={StyleSheet.absoluteFill} onPress={() => setStyleModalVisible(false)} />
            <View style={s.modalBox}>
              <Text style={s.modalTitle}>{t('styleLabel')}</Text>
              <FlatList data={stylesByWorld[worldSlug] ?? []} keyExtractor={(_item, i) => i.toString()} renderItem={({ item }) => (
                <TouchableOpacity style={s.modalItem} onPress={() => { setStyleModalVisible(false); navigation.navigate('StyleDrinks', { worldSlug, styleType: item, viewOnly: addMode === 'manual' }); }}>
                  <Text style={s.modalItemText}>{translateBeerType(item, lang)}</Text>
                </TouchableOpacity>
              )} />
              <TouchableOpacity style={s.modalCancel} onPress={() => setStyleModalVisible(false)}>
                <Text style={s.modalCancelText}>{t('cancel')}</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>

        {/* Modal Pays */}
        <Modal visible={countryModalVisible} transparent animationType="slide">
          <View style={s.modal}>
            <TouchableOpacity style={StyleSheet.absoluteFill} onPress={() => setCountryModalVisible(false)} />
            <View style={s.modalBox}>
              <Text style={s.modalTitle}>{t('countryLabel')}</Text>
              <FlatList data={countries} keyExtractor={(item, i) => i.toString()} renderItem={({ item }) => (
                <TouchableOpacity style={s.modalItem} onPress={() => { setCountryModalVisible(false); navigation.navigate('CountryDrinks', { worldSlug, country: item, viewOnly: addMode === 'manual' }); }}>
                  <Text style={s.modalItemText}>{translateCountry(item, lang)}</Text>
                </TouchableOpacity>
              )} />
              <TouchableOpacity style={s.modalCancel} onPress={() => setCountryModalVisible(false)}>
                <Text style={s.modalCancelText}>{t('cancel')}</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>

        <TourOverlay
          steps={tourSteps}
          visible={tourVisible}
          onFinish={() => { setTourVisible(false); setActiveTourStep(null); markTourSeen(`add_drink_${worldSlug}`, user?.id); }}
          nextLabel={t('next')}
          skipLabel={t('skip')}
          finishLabel={t('letsGo')}
          onStepChange={(step) => setActiveTourStep(step?.key ?? null)}
        />

        {/* Modal recherche IA */}
        <Modal visible={aiSearching} transparent animationType="fade" onRequestClose={() => {}}>
          <View style={s.aiLoadingOverlay}>
            <View style={s.aiLoadingBox}>
              <Image
                source={
                  worldSlug === 'whisky' ? require('../../../assets/mascot-whisky.png')
                  : worldSlug === 'rum'  ? require('../../../assets/mascot-rhum.png')
                  : require('../../../assets/mascot-beer.png')
                }
                style={s.aiLoadingMascot}
                resizeMode="contain"
              />
              <Text style={s.aiLoadingText}>
                {t('aiSearching')}
              </Text>
              <ActivityIndicator color={theme.primary} size="small" style={{ marginTop: 6 }} />
            </View>
          </View>
        </Modal>

        {Platform.OS === 'ios' && (
          <InputAccessoryView nativeID="blank-accessory">
            <View style={{ height: 0 }} />
          </InputAccessoryView>
        )}

        {Platform.OS === 'ios' && (
          <InputAccessoryView nativeID="abv-accessory">
            <View style={s.abvAccessory}>
              <TouchableOpacity
                style={[s.abvAccessoryBtn, abvOperator === '<' && s.abvAccessoryBtnActive]}
                onPress={() => setAbvOperator(op => op === '<' ? null : '<')}
              >
                <Text style={[s.abvAccessoryBtnText, abvOperator === '<' && s.abvAccessoryBtnTextActive]}>{'<'}</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[s.abvAccessoryBtn, abvOperator === '>' && s.abvAccessoryBtnActive]}
                onPress={() => setAbvOperator(op => op === '>' ? null : '>')}
              >
                <Text style={[s.abvAccessoryBtnText, abvOperator === '>' && s.abvAccessoryBtnTextActive]}>{'>'}</Text>
              </TouchableOpacity>
              {abv.trim() !== '' && !isNaN(parseFloat(abv)) && (
                <TouchableOpacity
                  style={s.abvAccessorySearch}
                  onPress={() => navigation.navigate('AbvDrinks', { worldSlug, operator: abvOperator ?? '=', value: parseFloat(abv), viewOnly: addMode === 'manual' })}
                >
                  <Text style={s.abvAccessorySearchText}>{abvOperator ? `${abvOperator} ` : ''}{abv}%</Text>
                </TouchableOpacity>
              )}
            </View>
          </InputAccessoryView>
        )}

      </ImageBackground>
    );
}

function buildStyles(theme: any) {
  const GOLD     = theme.primary;
  const GOLD_DIM = theme.textMuted;
  const TEXT     = theme.text;
  const CARD_BG  = theme.card + 'EE';
  const BORDER   = theme.secondary + '55';

  return StyleSheet.create({
  container: { flex: 1 },
  safe: { flex: 1 },
  scroll: { padding: 20, paddingTop: Platform.OS === 'android' ? 36 : 0, paddingBottom: 50 },
  backBtn: { marginBottom: 6 },
  modeToggle: { flexDirection: 'row', marginHorizontal: 14, marginBottom: 10, backgroundColor: '#1A0E04', borderRadius: 20, borderWidth: 1, borderColor: BORDER, padding: 3 },
  modeBtn: { flex: 1, paddingVertical: 7, alignItems: 'center', borderRadius: 18 },
  modeBtnActive: { backgroundColor: GOLD },
  modeBtnText: { color: GOLD_DIM, fontSize: 12, fontFamily: 'Cinzel-Bold', letterSpacing: 1 },
  modeBtnTextActive: { color: '#0D0A05' },
  backText: { color: GOLD, fontSize: Platform.OS === 'android' ? 17 : 15, fontFamily: 'Cinzel' },
  helpBtn: { width: 30, height: 30, borderRadius: 15, borderWidth: 1.5, borderColor: GOLD, alignItems: 'center', justifyContent: 'center', marginBottom: 6 },
  helpBtnText: { color: GOLD, fontSize: 16, fontWeight: 'bold', lineHeight: 20 },

  topSection: { flexDirection: 'row', gap: 12, marginBottom: 16 },
  scanWrap: { width: 140, alignItems: 'center', justifyContent: 'center', gap: 8 },
  scanImg: { width: 140, height: 160, transform: [{ translateY: 14 }, { scale: 1.3 }] },
  cameraLabel: { color: GOLD, fontSize: Platform.OS === 'android' ? 9 : 11, fontFamily: 'Cinzel-Bold', textAlign: 'center', letterSpacing: 1 },
  cameraSub: { color: GOLD_DIM, fontSize: 11, textAlign: 'center', lineHeight: 16 },
  conseil: { flex: 1, height: 140, padding: 14, paddingTop: 26, paddingLeft: 9, marginTop: 6, marginLeft: 12 },
  conseilBg: { position: 'absolute', top: 6, left: -20, width: '130%', height: 185 },
  conseilTitle: { color: '#1A0E00', fontSize: Platform.OS === 'android' ? 10 : 12, fontFamily: 'Cinzel-Bold', marginBottom: 8 },
  conseilText: { color: '#1A0E00', fontSize: Platform.OS === 'android' ? 10 : 12, lineHeight: Platform.OS === 'android' ? 15 : 18 },

  separator: { flexDirection: 'row', alignItems: 'center', marginVertical: 16, gap: 8 },
  sepLine: { flex: 1, height: 1, backgroundColor: BORDER },
  hopIcon: { width: 24, height: 24 },
  sepOU: { color: TEXT, fontSize: 14, fontFamily: 'Cinzel', letterSpacing: 2 },

  manualBtn: { backgroundColor: CARD_BG, borderWidth: 1, borderColor: GOLD, borderRadius: 10, padding: 14, alignItems: 'center', marginBottom: 20 },
  manualBtnText: { color: TEXT, fontFamily: 'Cinzel-Bold', fontSize: 14, letterSpacing: 2 },

  fieldsBackground: { borderRadius: 12, marginBottom: 4 },
  fields: { padding: 4 },
  field: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 14, paddingVertical: 8, gap: 12 },
  fieldMultiline: { alignItems: 'flex-start' },
  fieldIconImg: { width: 38, height: 38 },
  fieldContent: { flex: 1 },
  fieldLabel: { color: GOLD, fontSize: Platform.OS === 'android' ? 9 : 12, fontFamily: 'Cinzel-Bold', letterSpacing: 1, marginBottom: 3 },
  fieldInput: { color: TEXT, fontSize: Platform.OS === 'android' ? 11 : 14, padding: 0, minHeight: Platform.OS === 'android' ? 22 : 26 },
  fieldTextarea: { minHeight: 60, textAlignVertical: 'top' },
  fieldValue: { color: TEXT, fontSize: 14 },
  fieldPlaceholder: { color: GOLD_DIM, fontSize: 14 },
  chevron: { color: GOLD_DIM, fontSize: 18 },
  unit: { color: GOLD_DIM, fontSize: 13, fontFamily: 'Cinzel' },
  abvAccessory: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: '#1A0E04', borderTopWidth: 1, borderColor: 'rgba(200,169,110,0.3)', paddingHorizontal: 16, paddingVertical: 8 },
  abvAccessoryBtn: { width: 44, height: 36, borderRadius: 8, borderWidth: 1, borderColor: GOLD, backgroundColor: 'rgba(200,169,110,0.12)', alignItems: 'center', justifyContent: 'center' },
  abvAccessoryBtnActive: { backgroundColor: GOLD },
  abvAccessoryBtnText: { color: GOLD, fontSize: 18, fontWeight: 'bold' },
  abvAccessoryBtnTextActive: { color: '#0D0A05' },
  abvAccessorySearch: { flex: 1, alignItems: 'center', justifyContent: 'center', height: 36, minWidth: 80, paddingHorizontal: 16, borderRadius: 8, backgroundColor: GOLD },
  abvAccessorySearchText: { color: '#0D0A05', fontSize: 14, fontFamily: 'Cinzel-Bold' },
  optional: { color: GOLD_DIM, fontSize: 10, fontWeight: 'normal' },
  divider: { height: 1, backgroundColor: BORDER, marginHorizontal: 14 },
  suggestionsBox: { marginHorizontal: 14, marginBottom: 2, backgroundColor: '#1A0E04', borderWidth: 1, borderColor: BORDER, borderRadius: 8, overflow: 'hidden' },
  suggestionItem: { paddingHorizontal: 14, paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: BORDER },
  suggestionName: { color: TEXT, fontSize: 14, fontFamily: 'Cinzel-Bold' },
  suggestionMeta: { color: GOLD_DIM, fontSize: 11, marginTop: 2 },
  noResultsBox: { marginHorizontal: 14, marginTop: 6, padding: 12, borderWidth: 1, borderColor: BORDER, borderRadius: 8, backgroundColor: 'rgba(255,255,255,0.04)', gap: 10 },
  aiBtn: { backgroundColor: '#4A6FA5', borderRadius: 8, paddingVertical: 10, paddingHorizontal: 14, alignItems: 'center' },
  aiBtnText: { color: '#fff', fontSize: 13, fontFamily: 'Cinzel-Bold' },
  noResultsText: { color: GOLD_DIM, fontSize: 13, textAlign: 'center' },
  aiStandaloneBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: '#4A6FA5', borderRadius: 10, paddingVertical: 12, paddingHorizontal: 20, marginBottom: 12, borderWidth: 1.5, borderColor: '#6B8FC7' },
  aiStandaloneBtnDisabled: { opacity: 0.45 },
  aiStandaloneBtnText: { color: '#fff', fontSize: Platform.OS === 'android' ? 11 : 14, fontFamily: 'Cinzel-Bold', letterSpacing: 1 },
  aiLoadingOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.55)', alignItems: 'center', justifyContent: 'center' },
  aiLoadingBox: { backgroundColor: '#1A0E04', borderRadius: 20, padding: 28, alignItems: 'center', borderWidth: 1.5, borderColor: GOLD + '60', minWidth: 220, shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.5, shadowRadius: 12, elevation: 10 },
  aiLoadingMascot: { width: 120, height: 120, marginBottom: 12 },
  aiLoadingText: { color: GOLD, fontFamily: 'Cinzel-Bold', fontSize: 15, textAlign: 'center', letterSpacing: 0.5 },

  submitBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: GOLD, borderRadius: 12, padding: Platform.OS === 'android' ? 12 : 18, marginTop: 12, gap: 10, borderWidth: 1.5, borderColor: '#8B6914' },
  submitPlus: { color: '#0D0A05', fontSize: Platform.OS === 'android' ? 16 : 22, fontWeight: 'bold' },
  submitText: { color: '#0D0A05', fontFamily: 'Cinzel-Bold', fontSize: Platform.OS === 'android' ? 12 : 16, letterSpacing: 2 },

  modal: { flex: 1, backgroundColor: 'rgba(0,0,0,0.7)', justifyContent: 'flex-end' },
  modalBox: { backgroundColor: '#1A0E04', borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: 20, maxHeight: '60%', borderTopWidth: 1, borderColor: BORDER },
  modalTitle: { color: GOLD, fontFamily: 'Cinzel-Bold', fontSize: 16, marginBottom: 16, textAlign: 'center', letterSpacing: 1 },
  modalItem: { paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: BORDER },
  modalItemText: { color: TEXT, fontSize: 15 },
  modalItemActive: { color: GOLD, fontWeight: 'bold' },
  modalCancel: { marginTop: 16, alignItems: 'center', padding: 14 },
  modalCancelText: { color: GOLD_DIM, fontSize: 14 },
  modalClearText: { color: 'rgba(200,100,100,0.7)', fontSize: 13, fontStyle: 'italic' },
  confirmBox: { backgroundColor: '#1A0E04', borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24, borderTopWidth: 1, borderColor: BORDER },
  confirmQuestion: { color: GOLD, fontFamily: 'Cinzel-Bold', fontSize: 18, textAlign: 'center', marginBottom: 12 },
  confirmImg: { width: '100%', height: 180, marginBottom: 12, borderRadius: 8 },
  confirmName: { color: TEXT, fontFamily: 'Cinzel-Bold', fontSize: 20, textAlign: 'center', marginBottom: 16 },
  confirmMetaRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 6 },
  confirmMetaIcon: { width: 28, height: 28, opacity: 0.85 },
  confirmMeta: { color: GOLD_DIM, fontSize: 14, flex: 1 },
  confirmDesc: { color: 'rgba(245,236,215,0.6)', fontSize: 13, lineHeight: 20, marginTop: 12, fontStyle: 'italic' },
  alreadyEmoji: { fontSize: 48, textAlign: 'center', marginBottom: 8 },
  alreadyMsg: { color: GOLD_DIM, fontSize: 13, textAlign: 'center', lineHeight: 20, marginVertical: 12 },
  formatRow: { flexDirection: 'row', gap: 8, justifyContent: 'center', flexWrap: 'wrap', marginTop: 16, marginBottom: 4, paddingHorizontal: 12 },
  ageRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, marginTop: 14, marginBottom: 2 },
  ageLabel: { color: GOLD, fontSize: 13, fontFamily: 'Cinzel-Bold' },
  ageInput: { borderWidth: 1.5, borderColor: GOLD + '60', borderRadius: 8, paddingVertical: 5, paddingHorizontal: 12, color: TEXT, fontSize: 14, minWidth: 80, textAlign: 'center' },
  formatChip: { borderWidth: 1.5, borderColor: theme.primary + '60', borderRadius: 20, paddingVertical: Platform.OS === 'android' ? 4 : 6, paddingHorizontal: Platform.OS === 'android' ? 10 : 14 },
  formatChipActive: { borderColor: theme.primary },
  formatChipText: { color: theme.primary, fontSize: Platform.OS === 'android' ? 11 : 13, fontWeight: '600' },
  formatChipTextActive: { color: theme.primary },
  starsRow: { flexDirection: 'row', gap: 12, justifyContent: 'center', alignItems: 'center', marginTop: 16, marginBottom: 16, overflow: 'visible' },
  star: { fontSize: 40 },
  ratingInput: { width: 52, height: 48, borderWidth: 1.5, borderColor: BORDER, borderRadius: 10, textAlign: 'center', textAlignVertical: 'center', fontSize: 18, fontWeight: 'bold', color: TEXT, backgroundColor: 'rgba(255,255,255,0.06)', marginLeft: Platform.OS === 'android' ? 8 : 0, marginTop: Platform.OS === 'android' ? 6 : 0, paddingVertical: 0 },
  commentInput: { borderWidth: 1, borderColor: BORDER, borderRadius: 10, padding: 12, color: TEXT, fontSize: 14, minHeight: 80, textAlignVertical: 'top', marginBottom: 8 },
  photoBtn: { marginBottom: 12, marginTop: Platform.OS === 'android' ? 16 : 0 },
  photoPreview: { width: '100%', height: 160, borderRadius: 10, resizeMode: 'cover' },
  photoPlaceholder: { width: '100%', height: 80, borderRadius: 10, borderWidth: 1.5, borderColor: BORDER, borderStyle: 'dashed', alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: 8 },
  photoIcon: { fontSize: 20 },
  photoLabel: { color: GOLD, fontSize: 13, fontFamily: 'Cinzel' },
  confirmBtns: { flexDirection: 'row', gap: 12, marginTop: 16 },
  confirmNo: { flex: Platform.OS === 'android' ? 0.6 : 1, borderWidth: 1, borderColor: 'rgba(200,100,100,0.6)', borderRadius: 12, padding: Platform.OS === 'android' ? 10 : 14, alignItems: 'center', justifyContent: 'center' },
  confirmNoText: { color: 'rgba(200,100,100,0.8)', fontWeight: 'bold', fontSize: Platform.OS === 'android' ? 12 : 14 },
  confirmYes: { flex: 1, backgroundColor: '#3DBE6E', borderRadius: 12, padding: 14, alignItems: 'center' },
  confirmYesText: { color: '#fff', fontWeight: 'bold', fontSize: 14 },
  scannerContainer: { flex: 1, backgroundColor: '#000' },
  scannerOverlay: { ...StyleSheet.absoluteFillObject, alignItems: 'center', justifyContent: 'center' },
  scannerFrame: { width: 260, height: 160, borderWidth: 2, borderColor: GOLD, borderRadius: 12, backgroundColor: 'transparent' },
  scannerHint: { color: '#fff', fontSize: 14, marginTop: 24, textAlign: 'center', fontFamily: 'Cinzel' },
  scannerClose: { position: 'absolute', bottom: 60, alignSelf: 'center', backgroundColor: 'rgba(0,0,0,0.7)', borderWidth: 1, borderColor: GOLD, borderRadius: 30, paddingVertical: 12, paddingHorizontal: 32 },
  scannerCloseText: { color: GOLD, fontSize: 16, fontFamily: 'Cinzel-Bold' },

  genericTitle: { fontSize: 26, fontWeight: 'bold', marginBottom: 4 },
  worldLabel: { fontSize: 14, fontWeight: '600', marginBottom: 20 },
  genericCard: { borderRadius: 16, padding: 20 },
  genericLabel: { fontSize: 14, fontWeight: '600', marginBottom: 8, marginTop: 16 },
  genericInput: { borderWidth: 1, borderRadius: 10, padding: 12, fontSize: 15 },
  genericSubmit: { borderRadius: 12, padding: 16, alignItems: 'center', marginTop: 24 },
  chip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20, borderWidth: 1, marginRight: 8 },
  chipText: { fontSize: 13, fontWeight: '500' },
  });
}
