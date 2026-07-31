import React, { useEffect, useState, useMemo, useRef } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, ImageBackground,
  FlatList, TextInput, ActivityIndicator, Alert,
  ScrollView, Dimensions, Animated, Image, PanResponder, Platform,
} from 'react-native';

import { Image as ExpoImage } from 'expo-image';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RouteProp } from '@react-navigation/native';
import { RootStackParamList } from '../../navigation';
import { useLang } from '../../contexts/LanguageContext';
import { useAuth } from '../../contexts/AuthContext';
import { supabase } from '../../lib/supabase';
import { removeWeeklyReward, xpCol, revokeMonthlyQuestXPIfNeeded } from '../../lib/questRewards';
import TourOverlay, { TourStep } from '../../components/TourOverlay';
import { hasSeenTour, markTourSeen, hasSeenTourInAnyWorld } from '../../lib/tour';
import { translateBeerType } from '../../lib/beerTypes';
import { Drink } from '../../types';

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

const COUNTRY_FLAGS: Record<string, string> = {
  // FR names
  'Belgique': '🇧🇪', 'France': '🇫🇷', 'Irlande': '🇮🇪', 'Allemagne': '🇩🇪',
  'Royaume-Uni': '🇬🇧', 'Pays-Bas': '🇳🇱', 'Pays-Bas (Origin)': '🇳🇱',
  'États-Unis': '🇺🇸', 'État-Unis': '🇺🇸', 'Mexique': '🇲🇽', 'Canada': '🇨🇦',
  'Écosse': '🏴󠁧󠁢󠁳󠁣󠁴󠁿', 'Angleterre': '🏴󠁧󠁢󠁥󠁮󠁧󠁿', 'Pays de Galles': '🏴󠁧󠁢󠁷󠁬󠁳󠁿',
  'Japon': '🇯🇵', 'Italie': '🇮🇹', 'Espagne': '🇪🇸', 'Portugal': '🇵🇹',
  'Danemark': '🇩🇰', 'Suède': '🇸🇪', 'Norvège': '🇳🇴', 'Finlande': '🇫🇮',
  'Pologne': '🇵🇱', 'Autriche': '🇦🇹', 'Suisse': '🇨🇭', 'Grèce': '🇬🇷',
  'République Tchèque': '🇨🇿', 'Hongrie': '🇭🇺', 'Roumanie': '🇷🇴',
  'Russie': '🇷🇺', 'Chine': '🇨🇳', 'Corée du Sud': '🇰🇷', 'Inde': '🇮🇳',
  'Thaïlande': '🇹🇭', 'Taïwan': '🇹🇼', 'Philippines': '🇵🇭', 'Vietnam': '🇻🇳',
  'Australie': '🇦🇺', 'Nouvelle-Zélande': '🇳🇿', 'Afrique du Sud': '🇿🇦',
  'Maroc': '🇲🇦', 'Israël': '🇮🇱', 'Brésil': '🇧🇷', 'Argentine': '🇦🇷',
  'Colombie': '🇨🇴', 'Pérou': '🇵🇪', 'Chili': '🇨🇱', 'Uruguay': '🇺🇾',
  'Cuba': '🇨🇺', 'Jamaïque': '🇯🇲', 'Venezuela': '🇻🇪', 'Martinique': '🇲🇶',
  'Guadeloupe': '🇬🇵', 'Barbade': '🇧🇧', 'Guatemala': '🇬🇹', 'Panama': '🇵🇦',
  'Nicaragua': '🇳🇮', 'République Dominicaine': '🇩🇴', 'Haïti': '🇭🇹',
  'Porto Rico': '🇵🇷', 'Trinité-et-Tobago': '🇹🇹', 'Guyana': '🇬🇾',
  // EN names (as stored in DB)
  'Belgium': '🇧🇪', 'Germany': '🇩🇪', 'Netherlands': '🇳🇱', 'United Kingdom': '🇬🇧',
  'United States': '🇺🇸', 'USA': '🇺🇸', 'US': '🇺🇸', 'England': '🏴󠁧󠁢󠁥󠁮󠁧󠁿',
  'Scotland': '🏴󠁧󠁢󠁳󠁣󠁴󠁿', 'Wales': '🏴󠁧󠁢󠁷󠁬󠁳󠁿', 'Ireland': '🇮🇪',
  'Japan': '🇯🇵', 'Italy': '🇮🇹', 'Spain': '🇪🇸', 'Denmark': '🇩🇰',
  'Sweden': '🇸🇪', 'Norway': '🇳🇴', 'Finland': '🇫🇮', 'Poland': '🇵🇱',
  'Austria': '🇦🇹', 'Switzerland': '🇨🇭', 'Greece': '🇬🇷', 'Czech Republic': '🇨🇿',
  'Czechia': '🇨🇿', 'Hungary': '🇭🇺', 'Romania': '🇷🇴', 'Russia': '🇷🇺',
  'China': '🇨🇳', 'South Korea': '🇰🇷', 'India': '🇮🇳', 'Thailand': '🇹🇭',
  'Taiwan': '🇹🇼', 'Australia': '🇦🇺', 'New Zealand': '🇳🇿', 'South Africa': '🇿🇦',
  'Brazil': '🇧🇷', 'Mexico': '🇲🇽', 'Canada': '🇨🇦', 'Jamaica': '🇯🇲',
  'Barbados': '🇧🇧', 'Cuba': '🇨🇺', 'Dominican Republic': '🇩🇴', 'Haiti': '🇭🇹',
  'Puerto Rico': '🇵🇷', 'Trinidad and Tobago': '🇹🇹', 'Panama': '🇵🇦',
  'Nicaragua': '🇳🇮', 'Guatemala': '🇬🇹', 'Venezuela': '🇻🇪', 'Colombia': '🇨🇴',
  'Peru': '🇵🇪', 'Chile': '🇨🇱', 'Argentina': '🇦🇷', 'Guyana': '🇬🇾',
};

const COUNTRY_NAMES: Record<string, Partial<Record<string, string>>> = {
  'Belgique':    { en:'Belgium',        es:'Bélgica',        de:'Belgien',       it:'Belgio',         nl:'België',         pl:'Belgia',     sv:'Belgien',    da:'Belgien',   fi:'Belgia',      no:'Belgia',       cs:'Belgie',            hu:'Belgium',           ro:'Belgia',       ru:'Бельгия' },
  'France':      { en:'France',         es:'Francia',        de:'Frankreich',    it:'Francia',        nl:'Frankrijk',      pl:'Francja',    sv:'Frankrike',  da:'Frankrig',  fi:'Ranska',      no:'Frankrike',    cs:'Francie',           hu:'Franciaország',     ro:'Franța',       ru:'Франция' },
  'Irlande':     { en:'Ireland',        es:'Irlanda',        de:'Irland',        it:'Irlanda',        nl:'Ierland',        pl:'Irlandia',   sv:'Irland',     da:'Irland',    fi:'Irlanti',     no:'Irland',       cs:'Irsko',             hu:'Írország',          ro:'Irlanda',      ru:'Ирландия' },
  'Allemagne':   { en:'Germany',        es:'Alemania',       de:'Deutschland',   it:'Germania',       nl:'Duitsland',      pl:'Niemcy',     sv:'Tyskland',   da:'Tyskland',  fi:'Saksa',       no:'Tyskland',     cs:'Německo',           hu:'Németország',       ro:'Germania',     ru:'Германия' },
  'Royaume-Uni': { en:'United Kingdom', es:'Reino Unido',    de:'Vereinigtes Königreich', it:'Regno Unito', nl:'Verenigd Koninkrijk', pl:'Wielka Brytania', sv:'Storbritannien', da:'Storbritannien', fi:'Yhdistynyt kuningaskunta', no:'Storbritannia', cs:'Spojené království', hu:'Egyesült Királyság', ro:'Regatul Unit', ru:'Великобритания' },
  'Pays-Bas':    { en:'Netherlands',    es:'Países Bajos',   de:'Niederlande',   it:'Paesi Bassi',    nl:'Nederland',      pl:'Holandia',   sv:'Nederländerna', da:'Holland', fi:'Alankomaat', no:'Nederland',    cs:'Nizozemsko',        hu:'Hollandia',         ro:'Olanda',       ru:'Нидерланды' },
  'États-Unis':  { en:'United States',  es:'Estados Unidos', de:'Vereinigte Staaten', it:'Stati Uniti', nl:'Verenigde Staten', pl:'Stany Zjednoczone', sv:'USA',      da:'USA',       fi:'Yhdysvallat', no:'USA',          cs:'Spojené státy',     hu:'Egyesült Államok',  ro:'Statele Unite', ru:'США' },
  'Mexique':     { en:'Mexico',         es:'México',         de:'Mexiko',        it:'Messico',        nl:'Mexico',         pl:'Meksyk',     sv:'Mexiko',     da:'Mexico',    fi:'Meksiko',     no:'Mexico',       cs:'Mexiko',            hu:'Mexikó',            ro:'Mexic',        ru:'Мексика' },
  'Écosse':      { en:'Scotland',       es:'Escocia',        de:'Schottland',    it:'Scozia',         nl:'Schotland',      pl:'Szkocja',    sv:'Skottland',  da:'Skotland',  fi:'Skotlanti',   no:'Skottland',    cs:'Skotsko',           hu:'Skócia',            ro:'Scoția',       ru:'Шотландия' },
  'Japon':       { en:'Japan',          es:'Japón',          de:'Japan',         it:'Giappone',       nl:'Japan',          pl:'Japonia',    sv:'Japan',      da:'Japan',     fi:'Japani',      no:'Japan',        cs:'Japonsko',          hu:'Japán',             ro:'Japonia',      ru:'Япония' },
  'Italie':      { en:'Italy',          es:'Italia',         de:'Italien',       it:'Italia',         nl:'Italië',         pl:'Włochy',     sv:'Italien',    da:'Italien',   fi:'Italia',      no:'Italia',       cs:'Itálie',            hu:'Olaszország',       ro:'Italia',       ru:'Италия' },
  'Espagne':     { en:'Spain',          es:'España',         de:'Spanien',       it:'Spagna',         nl:'Spanje',         pl:'Hiszpania',  sv:'Spanien',    da:'Spanien',   fi:'Espanja',     no:'Spania',       cs:'Španělsko',         hu:'Spanyolország',     ro:'Spania',       ru:'Испания' },
  'Cuba':        { en:'Cuba',           es:'Cuba',           de:'Kuba',          it:'Cuba',           nl:'Cuba',           pl:'Kuba',       sv:'Kuba',       da:'Cuba',      fi:'Kuuba',       no:'Cuba',         cs:'Kuba',              hu:'Kuba',              ro:'Cuba',         ru:'Куба' },
  'Jamaïque':    { en:'Jamaica',        es:'Jamaica',        de:'Jamaika',       it:'Giamaica',       nl:'Jamaica',        pl:'Jamajka',    sv:'Jamaica',    da:'Jamaica',   fi:'Jamaika',     no:'Jamaica',      cs:'Jamajka',           hu:'Jamaica',           ro:'Jamaica',      ru:'Ямайка' },
  'Venezuela':   { en:'Venezuela',      es:'Venezuela',      de:'Venezuela',     it:'Venezuela',      nl:'Venezuela',      pl:'Wenezuela',  sv:'Venezuela',  da:'Venezuela', fi:'Venezuela',   no:'Venezuela',    cs:'Venezuela',         hu:'Venezuela',         ro:'Venezuela',    ru:'Венесуэла' },
  'Martinique':  { en:'Martinique',     es:'Martinica',      de:'Martinique',    it:'Martinica',      nl:'Martinique',     pl:'Martynika',  sv:'Martinique', da:'Martinique',fi:'Martinique',  no:'Martinique',   cs:'Martinik',          hu:'Martinique',        ro:'Martinica',    ru:'Мартиника' },
  'Barbade':     { en:'Barbados',       es:'Barbados',       de:'Barbados',      it:'Barbados',       nl:'Barbados',       pl:'Barbados',   sv:'Barbados',   da:'Barbados',  fi:'Barbados',    no:'Barbados',     cs:'Barbados',          hu:'Barbados',          ro:'Barbados',     ru:'Барбадос' },
  'Guatemala':   { en:'Guatemala',      es:'Guatemala',      de:'Guatemala',     it:'Guatemala',      nl:'Guatemala',      pl:'Gwatemala',  sv:'Guatemala',  da:'Guatemala', fi:'Guatemala',   no:'Guatemala',    cs:'Guatemala',         hu:'Guatemala',         ro:'Guatemala',    ru:'Гватемала' },
};


const WORLD_EMOJI:  Record<string, string> = { beer: '🍺', whisky: '🥃', rum: '🍹' };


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
  const { worldSlug, newDrinkId, newDrinkRating } = route.params;
  const { t, lang } = useLang();
  const { user } = useAuth();

  const [drinks, setDrinks] = useState<Drink[]>([]);
  const [ratedIds, setRatedIds] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [activeFilter, setActiveFilter] = useState<'collected'>('collected');
  const [selected, setSelected] = useState<Drink | null>(null);
  const [translationsMap, setTranslationsMap] = useState<Record<string, string>>({});
  const [userPhotosMap, setUserPhotosMap] = useState<Record<string, string>>({});

  const [overlayDrink, setOverlayDrink] = useState<Drink | null>(null);
  const glowAnim    = useRef(new Animated.Value(0)).current;
  const cardScale   = useRef(new Animated.Value(0.7)).current;
  const cardOpacity = useRef(new Animated.Value(0)).current;
  const cardMoveY   = useRef(new Animated.Value(40)).current;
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


  useEffect(() => {
    fetchAll();
    hasSeenTour(`collection_${worldSlug}`, user?.id).then(async (seen) => {
      if (!seen) {
        const seenElsewhere = await hasSeenTourInAnyWorld('collection', user?.id, worldSlug);
        if (seenElsewhere) { markTourSeen(`collection_${worldSlug}`, user?.id); }
        else { setTimeout(() => setTourVisible(true), 800); }
      }
    });
  }, []);

  useEffect(() => {
    if (loading || !newDrinkId || hasAnimated.current) return;
    const drink = drinks.find(d => d.id === newDrinkId);
    const collectedList = drinks.filter(d => ratedIds.has(d.id));
    const index = collectedList.findIndex(d => d.id === newDrinkId);
    if (!drink || index < 0) return;
    hasAnimated.current = true;

    cardScale.setValue(0.7);
    cardOpacity.setValue(0);
    cardMoveY.setValue(40);
    setOverlayDrink(drink);
    setSelected(drink);

    // Phase 1 : carte apparaît grande au centre
    Animated.parallel([
      Animated.timing(cardScale,   { toValue: 1,  duration: 350, useNativeDriver: true }),
      Animated.timing(cardOpacity, { toValue: 1,  duration: 300, useNativeDriver: true }),
      Animated.timing(cardMoveY,   { toValue: 0,  duration: 350, useNativeDriver: true }),
    ]).start(() => {
      // Phase 2 : tient 1s puis descend vers son emplacement
      setTimeout(() => {
        Animated.parallel([
          Animated.timing(cardScale,   { toValue: 0.3, duration: 550, useNativeDriver: true }),
          Animated.timing(cardOpacity, { toValue: 0,   duration: 450, useNativeDriver: true }),
          Animated.timing(cardMoveY,   { toValue: 180, duration: 550, useNativeDriver: true }),
        ]).start(() => {
          setOverlayDrink(null);
          setTimeout(() => {
            flatListRef.current?.scrollToIndex({ index, animated: true, viewPosition: 0.5 });
            setTimeout(() => {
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
  }, [loading]);

  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', fetchRatedIds);
    return unsubscribe;
  }, [navigation]);

  async function fetchAll() {
    setLoading(true);
    const [drinksRes, ratedRes] = await Promise.all([
      supabase.from('drinks').select('*, worlds!inner(slug)').eq('worlds.slug', worldSlug).order('name'),
      user ? supabase.from('user_ratings').select('drink_id, user_photo_url, drinks!inner(world_id, worlds!inner(slug))').eq('user_id', user.id).eq('drinks.worlds.slug', worldSlug) : Promise.resolve({ data: [] as any[] }),
    ]);
    const drinksData = drinksRes.data ?? [];
    setDrinks(drinksData);
    const ratingsData = ratedRes.data ?? [];
    setRatedIds(new Set(ratingsData.map((r: any) => r.drink_id).filter(Boolean)));
    const photosMap: Record<string, string> = {};
    ratingsData.forEach((r: any) => { if (r.user_photo_url) photosMap[r.drink_id] = r.user_photo_url; });
    setUserPhotosMap(photosMap);
    setLoading(false);

    // Pré-charger toutes les images en cache — non-bloquant
    const urls = drinksData.filter((d: any) => d.image_url).map((d: any) => d.image_url as string);
    if (urls.length > 0) ExpoImage.prefetch(urls);

    // Batch-fetch all translations after — non-bloquant
    if (drinksData.length > 0) {
      const ids = drinksData.map((d: any) => d.id);
      const { data: trs } = await supabase
        .from('drink_translations')
        .select('drink_id, description')
        .in('drink_id', ids)
        .eq('lang', lang);
      const map: Record<string, string> = {};
      (trs ?? []).forEach((tr: any) => { map[tr.drink_id] = tr.description; });
      setTranslationsMap(map);
    }
  }

  async function fetchRatedIds() {
    if (!user) return;
    const { data } = await supabase
      .from('user_ratings')
      .select('drink_id, user_photo_url, drinks!inner(world_id, worlds!inner(slug))')
      .eq('user_id', user.id)
      .eq('drinks.worlds.slug', worldSlug);
    setRatedIds(new Set(data?.map((r: any) => r.drink_id) ?? []));
    const photosMap: Record<string, string> = {};
    (data ?? []).forEach((r: any) => { if (r.user_photo_url) photosMap[r.drink_id] = r.user_photo_url; });
    setUserPhotosMap(photosMap);
  }

  async function removeFromCollection(item: Drink) {
    Alert.alert(t('remove'), `${t('removeFromCollection').replace('?', '')} "${item.name}" ?`, [
      { text: t('cancel'), style: 'cancel' },
      { text: t('remove'), style: 'destructive', onPress: async () => {
        await supabase.from('user_ratings').delete().eq('user_id', user!.id).eq('drink_id', item.id);
        const [wasWeeklyRewarded] = await Promise.all([
          removeWeeklyReward(worldSlug, item.id),
          revokeMonthlyQuestXPIfNeeded(user!.id, worldSlug),
        ]);
        const col = xpCol(worldSlug);
        const { data: profile } = await supabase.from('profiles').select(col).eq('id', user!.id).single();
        if (profile) {
          const xpToRemove = 50 + (wasWeeklyRewarded ? 30 : 0);
          await supabase.from('profiles').update({ [col]: Math.max(0, ((profile as any)[col] ?? 0) - xpToRemove) }).eq('id', user!.id);
        }
        fetchRatedIds();
      }},
    ]);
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
  }, [drinks, search, activeFilter, ratedIds]);

  const collectedCount = ratedIds.size;
  const totalCount = drinks.length;

  const tourSteps: TourStep[] = [
    {
      key: 'colFilters',
      ref: filtersRef,
      richText: <><Text style={{ fontFamily: 'Cinzel-Bold' }}>Collectées</Text> regroupe les boissons que tu as goûtées. <Text style={{ fontFamily: 'Cinzel-Bold' }}>À Découvrir</Text> liste toutes celles qui n'attendent que toi !</>,
      text: 'Collectées regroupe les boissons que tu as goûtées. À Découvrir liste toutes celles qui n\'attendent que toi !',
      tooltipPlacement: 'bottom',
    },
    {
      key: 'colCommunity',
      ref: ficheBtnRef,
      text: 'Appuie sur une boisson pour voir sa fiche complète et découvrir la note globale attribuée par la communauté !',
      tooltipPlacement: 'center',
      hideSpotlight: true,
    },
  ];

  return (
    <ImageBackground source={bg} style={s.container} resizeMode="cover">
      <View style={[StyleSheet.absoluteFill, { backgroundColor: overlay }]} />
      <View style={{ position: 'absolute', top: 0, right: 0, bottom: 0, width: 30, zIndex: 99 }} {...swipePan.panHandlers} />
      <SafeAreaView style={s.safe}>
        <View style={s.layout}>

          {/* ── PANNEAU GAUCHE ── */}
          <View style={[s.leftPanel, { width: LEFT_W }]}>
            <View style={s.topRow}>
              <TouchableOpacity onPress={() => navigation.goBack()} style={s.backBtn}>
                <Text style={s.backText}>←</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={() => setTourVisible(true)} style={s.helpBtn}>
                <Text style={s.helpText} allowFontScaling={false}>?</Text>
              </TouchableOpacity>
            </View>
            {selected ? (
              <ScrollView showsVerticalScrollIndicator={false} style={s.leftScroll}>
                {userPhotosMap[selected.id] ? (
                  <View style={s.worldPictureWrap}>
                    <ExpoImage source={{ uri: userPhotosMap[selected.id] }} style={{ width: '100%', height: '100%', borderRadius: 8 }} contentFit="cover" />
                  </View>
                ) : (
                  <ImageBackground source={WORLD_PICTURES[worldSlug] ?? WORLD_PICTURES.beer} style={s.worldPictureWrap} resizeMode="contain" />
                )}
                {/* Infos */}
                <View style={s.beerCard}>
                  <Text style={s.beerName}>{selected.name}</Text>
                  {!!selected.type && <View style={s.typeBadge}><Text style={s.typeBadgeText}>{translateBeerType(selected.type, lang)}</Text></View>}

                  {!!selected.country && (
                    <View style={s.infoRow}>
                      <Image source={require('../../../assets/earth.png')} style={s.infoIconImg} resizeMode="contain" />
                      <Text style={s.infoLabel}>{t('countryLabel').charAt(0).toUpperCase() + t('countryLabel').slice(1).toLowerCase()}</Text>
                      <Text style={s.infoValue}>{COUNTRY_FLAGS[selected.country] ?? ''} {COUNTRY_NAMES[selected.country]?.[lang] ?? selected.country}</Text>
                    </View>
                  )}
                  {selected.abv != null && (
                    <View style={s.infoRow}>
                      <Image source={require('../../../assets/alcool.png')} style={s.infoIconImg} resizeMode="contain" />
                      <Text style={s.infoLabel}>{t('colAlcohol')}</Text>
                      <Text style={s.infoValue}>{selected.abv}%</Text>
                    </View>
                  )}
                  {!!(selected.brewery || selected.brand) && (
                    <View style={s.infoRow}>
                      <Image
                        source={worldSlug === 'beer' ? require('../../../assets/brewery.png') : require('../../../assets/distillery.png')}
                        style={s.infoIconImg}
                        resizeMode="contain"
                      />
                      <Text style={s.infoLabel}>{(() => { const w = worldSlug === 'beer' ? t('brewery') : t('distillery'); return w.charAt(0).toUpperCase() + w.slice(1).toLowerCase(); })()}</Text>
                      <Text style={s.infoValue} numberOfLines={1}>{selected.brewery || selected.brand}</Text>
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
                  style={[s.filterChip, activeFilter === f.key && s.filterChipActive]}
                  onPress={() => {
                    if (f.key === 'all') {
                      navigation.navigate('AllDrinks', { worldSlug });
                    } else {
                      setActiveFilter(f.key);
                    }
                  }}
                >
                  <Text style={[s.filterChipText, activeFilter === f.key && s.filterChipTextActive]}>{f.label}</Text>
                </TouchableOpacity>
              ))}
            </View>

            {/* Liste */}
            {loading ? (
              <ActivityIndicator color="#C8A96E" style={{ marginTop: 20 }} />
            ) : (
              <FlatList
                ref={flatListRef}
                data={filtered}
                keyExtractor={(item) => item.id}
                contentContainerStyle={s.list}
                getItemLayout={(_data, index) => {
                  const h = Platform.OS === 'android' ? 58 : 72;
                  const gap = 6;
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
                    <TouchableOpacity
                      style={[s.beerRow, isSelected && s.beerRowSelected]}
                      onPress={() => setSelected(item)}
                      onLongPress={() => isCollected && removeFromCollection(item)}
                      activeOpacity={0.8}
                    >
                      {isNew && (
                        <Animated.View
                          style={[StyleSheet.absoluteFill, s.glowOverlay, { opacity: glowAnim }]}
                          pointerEvents="none"
                        />
                      )}
                      <View style={s.rowInfo}>
                        <Text style={s.rowName} numberOfLines={1}>{item.name}</Text>
                        {!!item.type && <Text style={s.rowType} numberOfLines={1}>{translateBeerType(item.type, lang)}</Text>}
                        {!!item.country && (
                          <Text style={s.rowCountry}>{COUNTRY_FLAGS[item.country] ?? '🌍'} {COUNTRY_NAMES[item.country]?.[lang] ?? item.country}</Text>
                        )}
                      </View>
                      <View style={[s.checkbox, isCollected && s.checkboxDone]}>
                        {isCollected && <Text style={s.checkmark}>✓</Text>}
                      </View>
                    </TouchableOpacity>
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
        onFinish={() => { setTourVisible(false); markTourSeen(`collection_${worldSlug}`, user?.id); }}
        nextLabel={t('next')}
        skipLabel={t('skip')}
        finishLabel={t('letsGo')}
      />

      {/* ── OVERLAY FLY-IN ── */}
      {overlayDrink && (
        <View style={[StyleSheet.absoluteFill, s.overlayWrapper]} pointerEvents="none">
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
              {!!overlayDrink.brand   && <Text style={s.overlayBrand} numberOfLines={1}>{overlayDrink.brand}</Text>}
              {!!overlayDrink.country && (
                <Text style={s.overlayCountry}>
                  {COUNTRY_FLAGS[overlayDrink.country] ?? '🌍'} {COUNTRY_NAMES[overlayDrink.country]?.[lang] ?? overlayDrink.country}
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
  leftEmpty: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  leftEmptyText: { color: GOLD_DIM, fontFamily: 'Cinzel', fontSize: 12 },
  topRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  backBtn: { padding: 12 },
  backText: { color: GOLD, fontSize: 20 },
  helpBtn: { width: 30, height: 30, borderRadius: 15, borderWidth: 1.5, borderColor: GOLD, alignItems: 'center', justifyContent: 'center', marginRight: 8 },
  helpText: { color: GOLD, fontSize: 16, fontWeight: 'bold', lineHeight: 20 },
  worldPictureWrap: { width: LEFT_W, height: 280, marginTop: 0 },
  worldPictureRibbon: {
    position: 'absolute',
    bottom: 100,
    left: 8,
    right: 8,
    alignItems: 'center',
  },
  worldPictureRibbonText: { color: '#1A0800', fontFamily: 'Cinzel-Bold', fontSize: 10, textAlign: 'center', letterSpacing: 0.5 },

  beerImgWrap: { alignItems: 'center', paddingTop: 4, paddingBottom: 8, backgroundColor: 'rgba(245,225,160,0.08)' },
  beerImg: { width: LEFT_W - 16, height: 160 },
  beerImgPlaceholder: { fontSize: 60, textAlign: 'center' },

  beerCard: { backgroundColor: 'rgba(245,225,160,0.1)', padding: 10, borderTopWidth: 1, borderColor: BORDER, marginTop: 0 },
  beerName: { color: TEXT, fontFamily: 'Cinzel-Bold', fontSize: 13, textAlign: 'center', marginBottom: 6 },
  typeBadge: { backgroundColor: GOLD, borderRadius: 10, alignSelf: 'center', paddingHorizontal: 10, paddingVertical: 2, marginBottom: 8 },
  typeBadgeText: { color: DARK, fontSize: 10, fontWeight: 'bold' },
  infoRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 4, borderBottomWidth: 1, borderColor: BORDER, gap: 4 },
  infoIconImg: { width: 16, height: 16 },
  infoLabel: { color: GOLD_DIM, fontSize: 10, flex: 1 },
  infoValue: { color: TEXT, fontSize: 10, fontWeight: '600', textAlign: 'right', flex: 1.5 },
  descBlock: { marginTop: 8 },
  descLabel: { color: GOLD_DIM, fontSize: 10, marginBottom: 4 },
  descText: { color: 'rgba(245,236,215,0.7)', fontSize: 10, lineHeight: 15 },
  ficheBtn: { marginTop: 10, borderWidth: 1, borderColor: GOLD, borderRadius: 8, padding: 8, alignItems: 'center' },
  ficheBtnText: { color: GOLD, fontSize: 10, fontFamily: 'Cinzel-Bold' },

  // Droite
  rightPanel: { flex: 1 },
  collectionTitle: { color: GOLD, fontFamily: 'Cinzel-Bold', fontSize: 14, textAlign: 'center', paddingTop: 10, letterSpacing: 1, width: '100%' },
  progressRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 10, marginTop: 4 },
  progressText: { color: TEXT, fontSize: 10 },
  progressIcon: { fontSize: 14 },
  progressBar: { height: 5, backgroundColor: 'rgba(255,255,255,0.15)', marginHorizontal: 10, borderRadius: 3, overflow: 'hidden', marginBottom: 6 },
  progressFill: { height: '100%', backgroundColor: GOLD, borderRadius: 3 },

  searchRow: { paddingHorizontal: 8, marginBottom: 6 },
  searchInput: { backgroundColor: 'rgba(255,255,255,0.08)', borderRadius: 8, padding: 7, fontSize: 12, color: TEXT, borderWidth: 1, borderColor: BORDER },

  filtersContent: { flexDirection: 'row', paddingHorizontal: 6, paddingVertical: 4, marginBottom: 6, justifyContent: 'space-between' },
  filterChip: { width: (RIGHT_W - 24) / 2, alignItems: 'center', paddingVertical: 6, borderRadius: 12, borderWidth: 1, borderColor: BORDER, backgroundColor: 'rgba(255,255,255,0.05)' },
  filterChipActive: { backgroundColor: GOLD, borderColor: GOLD },
  filterChipText: { color: GOLD_DIM, fontSize: 9 },
  filterChipTextActive: { color: DARK, fontWeight: 'bold' },

  list: { paddingHorizontal: 8, paddingBottom: 20, gap: 6 },
  beerRow: { flexDirection: 'row', alignItems: 'center', borderRadius: 8, paddingVertical: Platform.OS === 'android' ? 5 : 12, paddingHorizontal: Platform.OS === 'android' ? 6 : 10, gap: 8, borderWidth: 1, borderColor: '#B8924A', overflow: 'hidden', minHeight: Platform.OS === 'android' ? 38 : 64, backgroundColor: '#E8D4A0' },
  glowOverlay: { borderRadius: 8, borderWidth: 3, borderColor: '#3DBE6E', backgroundColor: 'rgba(61,190,110,0.15)' },
  beerRowSelected: { borderColor: GOLD, borderWidth: 2 },
  rowImg: { width: 36, height: 48, borderRadius: 4 },
  rowImgPlaceholder: { width: 36, height: 48, alignItems: 'center', justifyContent: 'center' },
  rowInfo: { flex: 1 },
  rowName: { color: '#2A1A00', fontSize: Platform.OS === 'android' ? 9 : 12, fontFamily: 'Cinzel-Bold' },
  rowType: { color: '#7A4A10', fontSize: Platform.OS === 'android' ? 8 : 10, marginTop: 2 },
  rowCountry: { color: '#5A3A00', fontSize: Platform.OS === 'android' ? 8 : 10, marginTop: 2 },
  checkbox: { width: 22, height: 22, borderRadius: 4, borderWidth: 1.5, borderColor: BORDER, alignItems: 'center', justifyContent: 'center' },
  checkboxDone: { backgroundColor: '#3DBE6E', borderColor: '#3DBE6E' },
  checkmark: { color: '#fff', fontSize: 13, fontWeight: 'bold' },

  // Overlay fly-in
  overlayWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(5,2,0,0.6)',
    zIndex: 200,
  },
  overlayCard: {
    flexDirection: 'row',
    alignItems: 'center',
    width: width - 32,
    borderRadius: 8,
    paddingVertical: Platform.OS === 'android' ? 5 : 12,
    paddingHorizontal: Platform.OS === 'android' ? 6 : 10,
    gap: 8,
    borderWidth: 2.5,
    borderColor: '#3DBE6E',
    backgroundColor: '#E8D4A0',
    minHeight: Platform.OS === 'android' ? 38 : 64,
    maxHeight: Platform.OS === 'android' ? 80 : 100,
    shadowColor: '#3DBE6E',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 18,
    elevation: 20,
  },
  overlayRatingBox: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 6, paddingHorizontal: 6, borderRadius: 3, borderWidth: 1.5, borderColor: '#C8A96E', backgroundColor: 'rgba(200,169,110,0.12)', marginLeft: Platform.OS === 'ios' ? 16 : 6, gap: 2 },
  overlayRatingVal: { color: '#1A0A00', fontSize: 16, fontWeight: 'bold' },
  overlayRatingStar: { color: '#1A0A00', fontSize: 13 },
  overlayImg: { width: 70, height: 80, borderRadius: 8 },
  overlayImgPlaceholder: { width: 70, height: 80 },
  overlayInfo: { flex: 1, marginLeft: 14, minWidth: 0 },
  overlayName: { color: '#2A1A00', fontSize: Platform.OS === 'android' ? 11 : 14, fontFamily: 'Cinzel-Bold', flexShrink: 1 },
  overlayType: { color: '#7A4A10', fontSize: 12, marginTop: 4 },
  overlayBrand: { color: '#5A3A00', fontSize: 11, marginTop: 2 },
  overlayCountry: { color: '#5A3A00', fontSize: 11, marginTop: 2 },
  overlayCheck: { width: 32, height: 32, borderRadius: 6, backgroundColor: '#3DBE6E', alignItems: 'center', justifyContent: 'center' },
  overlayCheckMark: { color: '#fff', fontSize: 18, fontWeight: 'bold' },
});
