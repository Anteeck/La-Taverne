import React, { useEffect, useRef, useState, useMemo } from 'react';
import {
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  View,
  TextInput,
  ImageBackground,
  Image,
  Modal,
  Platform,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

const worldBackgrounds: Record<string, any> = {
  rum: require('../../../assets/Background_rhum.png'),
  whisky: require('../../../assets/Background_whisky.png'),
  beer: require('../../../assets/Background_beer.png'),
};
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RouteProp } from '@react-navigation/native';
import { supabase } from '../../lib/supabase';
import { themes, defaultTheme } from '../../themes';
import { Drink } from '../../types';
import { useAuth } from '../../contexts/AuthContext';
import { useLang } from '../../contexts/LanguageContext';
import { RootStackParamList } from '../../navigation';
import { getAvatarSource } from '../../lib/avatars';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { weeklyKey } from '../../lib/questRewards';
import { translateCountry } from '../../lib/countries';
import { translateBeerType } from '../../lib/beerTypes';
import TourOverlay, { TourStep } from '../../components/TourOverlay';
import { hasSeenTour, markTourSeen, isForceTour, setForceTour, hasSeenTourInAnyWorld } from '../../lib/tour';

type Props = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'DrinkList'>;
  route: RouteProp<RootStackParamList, 'DrinkList'>;
};

export default function DrinkListScreen({ navigation, route }: Props) {
  const { worldSlug, worldName } = route.params;
  const { user, profile } = useAuth();
  const insets = useSafeAreaInsets();
  const [stats, setStats] = useState({ level: 1, xp: 0 });
  const { t, lang } = useLang();
  const theme = themes[worldSlug] ?? defaultTheme;

  const isMainWorld = worldSlug === 'rum' || worldSlug === 'whisky' || worldSlug === 'beer';
  const [drinks, setDrinks] = useState<Drink[]>([]);
  const [ratedIds, setRatedIds] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(!isMainWorld);
  const [search, setSearch] = useState('');
  const [showCollection, setShowCollection] = useState(false);
  const [weeklyQuests, setWeeklyQuests] = useState<{ id: string; name: string; collected: boolean }[]>([]);

  const profileRef = useRef<any>(null);
  const addRef = useRef<any>(null);
  const collectionRef = useRef<any>(null);
  const statsRef = useRef<any>(null);
  const questsRef = useRef<any>(null);
  const weeklyRef = useRef<any>(null);
  const [tourVisible, setTourVisible] = useState(false);

  useEffect(() => {
    fetchAll();
  }, []);

  useEffect(() => {
    if (!isMainWorld) return;
    hasSeenTour(`drink_list_${worldSlug}`, user?.id).then(async (seen) => {
      if (isForceTour()) { setTimeout(() => setTourVisible(true), 600); return; }
      if (!seen) {
        const seenElsewhere = await hasSeenTourInAnyWorld('drink_list', user?.id, worldSlug);
        if (seenElsewhere) { markTourSeen(`drink_list_${worldSlug}`, user?.id); }
        else { setTimeout(() => setTourVisible(true), 600); }
      }
    });
  }, [isMainWorld, worldSlug, user?.id]);

  function finishTour() {
    setTourVisible(false);
    markTourSeen(`drink_list_${worldSlug}`, user?.id);
    setForceTour(false);
  }

  const tourSteps: TourStep[] = [
    { key: 'dlAdd', ref: addRef, text: t('tourDlAdd'), tooltipPlacement: 'bottom', spotlightOffsetY: Platform.OS === 'android' ? 0 : 0 },
    { key: 'dlCollection', ref: collectionRef, text: t('tourDlCollection'), tooltipPlacement: 'bottom', spotlightOffsetY: Platform.OS === 'android' ? 0 : 0 },
    { key: 'dlStats', ref: statsRef, text: t('tourDlStats'), tooltipPlacement: 'bottom', noClampBottom: Platform.OS === 'android', spotlightOffsetY: Platform.OS === 'android' ? -35 : 0, spotlightWidthAdjust: Platform.OS === 'android' ? -10 : 0 },
    { key: 'dlQuests', ref: questsRef, text: t('tourDlQuests'), tooltipPlacement: 'bottom', noClampBottom: Platform.OS === 'android', spotlightOffsetY: Platform.OS === 'android' ? -35 : 0, spotlightOffsetX: Platform.OS === 'android' ? 10 : 0 },
    ...(weeklyQuests.length > 0 ? [{ key: 'dlWeekly', ref: weeklyRef, text: t('tourDlWeekly'), tooltipPlacement: 'bottom' as const, spotlightOffsetY: Platform.OS === 'android' ? -2 : 0 }] : []),
  ];

  useEffect(() => {
    // Re-fetch only ratings on focus — la liste de boissons ne change pas
    const unsubscribe = navigation.addListener('focus', fetchRatedIds);
    return unsubscribe;
  }, [navigation]);

  async function fetchAll() {
    if (!isMainWorld) setLoading(true);
    await Promise.all([fetchDrinks(), fetchRatedIds()]);
    if (!isMainWorld) setLoading(false);
  }

  async function fetchDrinks() {
    const { data } = await supabase
      .from('drinks')
      .select('*, worlds!inner(slug)')
      .eq('worlds.slug', worldSlug)
      .order('name');
    setDrinks(data ?? []);
  }

  async function fetchRatedIds() {
    if (!user) return;
    const col = worldSlug === 'whisky' ? 'xp_whisky' : worldSlug === 'rum' ? 'xp_rum' : 'xp_beer';
    const [{ data }, { data: profileData }] = await Promise.all([
      supabase.from('user_ratings').select('drink_id').eq('user_id', user.id),
      supabase.from('profiles').select(col).eq('id', user.id).single(),
    ]);
    const ids = new Set(data?.map((r) => r.drink_id) ?? []);
    setRatedIds(ids);
    const xp = (profileData as any)?.[col] ?? 0;
    setStats({ level: 1 + Math.floor(xp / 1000), xp: xp % 1000 });
    if (worldSlug === 'beer' || worldSlug === 'whisky' || worldSlug === 'rum') fetchWeeklyQuests(ids);
  }

  async function fetchWeeklyQuests(collectedIds: Set<string>) {
    const now = new Date();
    const weekNum = Math.floor((now.getTime() - new Date(now.getFullYear(), 0, 1).getTime()) / (7 * 24 * 60 * 60 * 1000));
    const key = weeklyKey(worldSlug);
    const stored = await AsyncStorage.getItem(key);
    if (stored) {
      const parsed = JSON.parse(stored);
      if (parsed.weekNum === weekNum && parsed.drinks?.length > 0) {
        setWeeklyQuests(parsed.drinks.map((d: any) => ({ ...d, collected: collectedIds.has(d.id) })));
        return;
      }
    }
    const { data: worldData } = await supabase.from('worlds').select('id').eq('slug', worldSlug).single();
    if (!worldData?.id) return;
    const { data: allDrinks } = await supabase.from('drinks').select('id,name,brand,country').eq('world_id', worldData.id).order('id').limit(300);
    const all = allDrinks ?? [];
    const start = all.length > 0 ? (weekNum * 3) % all.length : 0;
    const drinks: { id: string; name: string; brand: string | null; country: string | null }[] = [];
    const seen = new Set<string>();
    for (let i = 0; i < all.length && drinks.length < 3; i++) {
      const d = all[(start + i) % all.length];
      if (d && !seen.has(d.id)) { seen.add(d.id); drinks.push({ id: d.id, name: d.name, brand: d.brand ?? null, country: d.country ?? null }); }
    }
    await AsyncStorage.setItem(key, JSON.stringify({ weekNum, drinks }));
    setWeeklyQuests(drinks.map(d => ({ ...d, collected: false })));
  }


  const filtered = useMemo(() => {
    const term = search.toLowerCase();
    return drinks.filter((d) => {
      const matchSearch =
        !term ||
        d.name.toLowerCase().includes(term) ||
        (d.type?.toLowerCase().includes(term) ?? false) ||
        (d.brand?.toLowerCase().includes(term) ?? false);
      const matchCollection = !showCollection || ratedIds.has(d.id);
      return matchSearch && matchCollection;
    });
  }, [drinks, search, showCollection, ratedIds]);

  const worldCollectedCount = useMemo(
    () => drinks.filter(d => ratedIds.has(d.id)).length,
    [drinks, ratedIds],
  );
  const isAtLimit = !profile?.has_subscription && (profile as any)?.extra_world !== worldSlug && worldCollectedCount >= 10;

  const [cavePleineModal, setCavePleineModal] = useState(false);

  function handleAddPress() {
    if (isAtLimit) { setCavePleineModal(true); return; }
    navigation.navigate('AddDrink', { worldSlug, worldName });
  }

  const bg = worldBackgrounds[worldSlug];

  const content = (
    <SafeAreaView style={styles.safe}>
        <View style={styles.header}>
          {worldSlug !== 'rum' && worldSlug !== 'whisky' && worldSlug !== 'beer' && (
            <TouchableOpacity onPress={() => navigation.goBack()}>
              <Text style={[styles.backText, { color: theme.text }]}>{t('back')}</Text>
            </TouchableOpacity>
          )}
          {(worldSlug === 'rum' || worldSlug === 'whisky' || worldSlug === 'beer') && (
            <View ref={profileRef} style={styles.rumProfile}>
              <TouchableOpacity onPress={() => navigation.navigate('AvatarSelection')} activeOpacity={0.8} style={styles.rumAvatar}>
                {profile?.avatar_url && getAvatarSource(profile.avatar_url)
                  ? <Image source={getAvatarSource(profile.avatar_url)} style={styles.rumAvatarImg} />
                  : <Text style={styles.rumAvatarEmoji}>👨‍🍺</Text>
                }
              </TouchableOpacity>
              <View style={styles.rumProfileInfo}>
                <Text style={styles.rumPseudo}>{profile?.pseudo?.toUpperCase() ?? 'TAVERNIER'}</Text>
                <Text style={styles.rumLevelText}>{t('level')} {stats.level}</Text>
                <View style={styles.rumXpBar}><View style={[styles.rumXpFill, { width: `${(stats.xp / 1000) * 100}%` as any }]} /></View>
                <Text style={styles.rumXpText}>{stats.xp} / 1000 XP</Text>
              </View>
            </View>
          )}
          {worldSlug !== 'rum' && worldSlug !== 'whisky' && worldSlug !== 'beer' && (
            <View style={styles.titleRow}>
              <Text style={[styles.title, { color: theme.text }]}>{worldName}</Text>
              <TouchableOpacity
                style={[styles.addButton, { backgroundColor: theme.primary }]}
                onPress={() => navigation.navigate('AddDrink', { worldSlug, worldName })}
              >
                <Text style={styles.addButtonText}>{t('addDrink')}</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>

        {worldSlug !== 'rum' && worldSlug !== 'whisky' && worldSlug !== 'beer' && (
          <View style={styles.searchRow}>
            <TextInput
              style={[styles.searchInput, { color: theme.text, backgroundColor: theme.card, borderColor: theme.secondary }]}
              placeholder={t(worldSlug === 'beer' ? 'searchBeer' : worldSlug === 'whisky' ? 'searchWhisky' : worldSlug === 'rum' ? 'searchRhum' : 'searchPlaceholder')}
              placeholderTextColor={theme.textMuted}
              value={search}
              onChangeText={setSearch}
            />
          </View>
        )}

        {worldSlug !== 'rum' && worldSlug !== 'whisky' && worldSlug !== 'beer' && (
          <View style={styles.tabs}>
            <TouchableOpacity
              style={[styles.tab, !showCollection && { backgroundColor: theme.primary }]}
              onPress={() => setShowCollection(false)}
            >
              <Text style={[styles.tabText, { color: !showCollection ? '#0D0A05' : theme.textMuted }]}>
                {t('allDrinks')} ({drinks.length})
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.tab, showCollection && { backgroundColor: theme.primary }]}
              onPress={() => setShowCollection(true)}
            >
              <Text style={[styles.tabText, { color: showCollection ? '#0D0A05' : theme.textMuted }]}>
                {t('myCollection')} ({ratedIds.size})
              </Text>
            </TouchableOpacity>
          </View>
        )}

        {loading ? (
          <ActivityIndicator color={theme.primary} size="large" style={styles.loader} />
        ) : filtered.length === 0 || worldSlug === 'rum' || worldSlug === 'whisky' || worldSlug === 'beer' ? (
          <View style={styles.empty}>
            {worldSlug !== 'rum' && worldSlug !== 'whisky' && worldSlug !== 'beer' && (
              <Text style={[styles.emptyText, { color: theme.textMuted }]}>
                {showCollection
                  ? t(worldSlug === 'beer' ? 'noCollectionBeer' : worldSlug === 'whisky' ? 'noCollectionWhisky' : worldSlug === 'rum' ? 'noCollectionRhum' : 'noCollection')
                  : search ? t('noResults')
                  : t(worldSlug === 'beer' ? 'noDrinksBeer' : worldSlug === 'whisky' ? 'noDrinksWhisky' : worldSlug === 'rum' ? 'noDrinksRhum' : 'noDrinksYet')}
              </Text>
            )}
            {!showCollection && !search && worldSlug !== 'rum' && worldSlug !== 'whisky' && worldSlug !== 'beer' && (
              <TouchableOpacity
                style={[styles.emptyButton, { backgroundColor: theme.primary }]}
                onPress={() => navigation.navigate('AddDrink', { worldSlug, worldName })}
              >
                <Text style={styles.emptyButtonText}>{t('addDrink')}</Text>
              </TouchableOpacity>
            )}
          </View>
        ) : (
          <FlatList
            data={filtered}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.list}
            showsVerticalScrollIndicator={false}
            removeClippedSubviews
            maxToRenderPerBatch={12}
            initialNumToRender={12}
            windowSize={8}
            renderItem={({ item }) => (
              <TouchableOpacity
                style={[styles.card, { backgroundColor: theme.card }]}
                onPress={() => navigation.navigate('DrinkDetail', { drinkId: item.id, worldSlug })}
                activeOpacity={0.8}
              >
                <View style={styles.cardContent}>
                  <View style={styles.cardTop}>
                    <Text style={[styles.drinkName, { color: theme.text }]}>{item.name}</Text>
                    {ratedIds.has(item.id) && <Text style={{ fontSize: 14 }}>⭐</Text>}
                  </View>
                  <Text style={[styles.drinkMeta, { color: theme.textMuted }]}>
                    {translateBeerType(item.type, lang)}
                  </Text>
                </View>
                <Text style={[styles.arrow, { color: theme.primary }]}>→</Text>
              </TouchableOpacity>
            )}
          />
        )}
      </SafeAreaView>
  );

  return bg ? (
    <ImageBackground source={bg} style={styles.container} resizeMode="cover">
      <View style={[StyleSheet.absoluteFill, { backgroundColor: worldSlug === 'whisky' ? 'rgba(15,8,2,0.35)' : worldSlug === 'beer' ? 'rgba(18,12,0,0.35)' : 'rgba(0,18,8,0.35)' }]} />
      {content}
      {worldSlug === 'whisky' && (
        <>
          <Image source={require('../../../assets/mascot_whisky2.png')} style={styles.mascotWhiskySolo} resizeMode="contain" />
          <Text style={styles.worldRhumTitle}>{t('worldWhisky')}</Text>
          <View style={styles.parchmentWrap}>
            <Image source={require('../../../assets/Parchment.png')} style={styles.parchment} resizeMode="contain" />
            <Text style={styles.parchmentText}>{t('worldWhiskyTag')}</Text>
          </View>
          <TouchableOpacity activeOpacity={0.85} style={[styles.buttonRhumTop, isAtLimit && { opacity: 0.4 }]} onPress={handleAddPress}>
            <View ref={addRef} style={styles.addHighlight} pointerEvents="none" />
            <Image source={require('../../../assets/Button_whisky.png')} style={styles.buttonRhumImg} resizeMode="contain" />
            <Image source={require('../../../assets/Glass_of_whisky.png')} style={styles.glassWhisky} resizeMode="contain" />
            <Text style={styles.addRhumText}>{t('addWhisky')}</Text>
          </TouchableOpacity>
          <TouchableOpacity activeOpacity={0.85} style={styles.buttonRhumBottomWrap} onPress={() => navigation.navigate('Statistics', { worldSlug })}>
            <View ref={statsRef} style={styles.addHighlight} pointerEvents="none" />
            <Image source={require('../../../assets/Button_whisky.png')} style={styles.buttonRhumImg} resizeMode="contain" />
            <Text style={styles.statistiqueText}>{t('statisticsBtn')}</Text>
            <Image source={require('../../../assets/Statistics.png')} style={styles.statisticsIcon} resizeMode="contain" />
            <Image source={require('../../../assets/Camenbert.png')} style={styles.camembertIcon} resizeMode="contain" />
          </TouchableOpacity>
          <TouchableOpacity activeOpacity={0.85} style={styles.buttonRhumTopRightWrap} onPress={() => navigation.navigate({ name: 'Collection', params: { worldSlug } } as any)}>
            <View ref={collectionRef} style={styles.addHighlight} pointerEvents="none" />
            <Image source={require('../../../assets/Button_whisky.png')} style={styles.buttonRhumImg} resizeMode="contain" />
            <Text style={styles.collectionText}>{t('myCollectionRhum')}</Text>
            <Image source={require('../../../assets/Pack_of_whisky.png')} style={styles.packWhiskyIcon} resizeMode="contain" />
          </TouchableOpacity>
          <TouchableOpacity activeOpacity={0.85} style={styles.buttonRhumRightWrap} onPress={() => navigation.navigate({ name: 'Quests', params: { worldSlug } } as any)}>
            <View ref={questsRef} style={styles.addHighlight} pointerEvents="none" />
            <Image source={require('../../../assets/Button_whisky.png')} style={styles.buttonRhumImg} resizeMode="contain" />
            <Text style={styles.questsText}>{t('questsBadges')}</Text>
            <Image source={require('../../../assets/Quests.png')} style={styles.questsIcon} resizeMode="contain" />
          </TouchableOpacity>
          {weeklyQuests.length > 0 && (
            <View ref={weeklyRef} style={styles.weeklyWidget}>
              <Text style={styles.weeklyWidgetTitle}>{t('filterWeekly').toUpperCase()}</Text>
              {weeklyQuests.every(q => q.collected) && (
                <View style={styles.weeklyStamp} pointerEvents="none">
                  <Text style={styles.weeklyStampText}>{t('weeklyValidated')}</Text>
                </View>
              )}
              {weeklyQuests.map((q) => (
                <TouchableOpacity key={q.id} activeOpacity={0.85} onPress={() => navigation.navigate({ name: 'Quests', params: { worldSlug } } as any)}>
                  <ImageBackground source={require('../../../assets/page_add.png')} style={styles.weeklyCard} resizeMode="stretch" imageStyle={{ borderRadius: 6 }}>
                    <Text style={[styles.weeklyCardText, q.collected && styles.weeklyCardTextDone]} numberOfLines={2}>{q.name}</Text>
                    {q.collected && <View style={styles.weeklyCardCheck}><Text style={styles.weeklyCardCheckText}>✓</Text></View>}
                  </ImageBackground>
                </TouchableOpacity>
              ))}
            </View>
          )}
        </>
      )}
      {worldSlug === 'beer' && (
        <>
          <Image source={require('../../../assets/mascott_beer2.png')} style={styles.mascotBeer} resizeMode="contain" />
          <Text style={styles.worldRhumTitle}>{t('worldBeer')}</Text>
          <View style={styles.parchmentWrap}>
            <Image source={require('../../../assets/Parchment.png')} style={styles.parchment} resizeMode="contain" />
            <Text style={styles.parchmentText}>{t('worldBeerTag')}</Text>
          </View>
          <TouchableOpacity activeOpacity={0.85} style={[styles.beerBtnTopLeft, isAtLimit && { opacity: 0.4 }]} onPress={handleAddPress}>
            <View ref={addRef} style={styles.addHighlight} pointerEvents="none" />
            <Image source={require('../../../assets/Button_whisky.png')} style={styles.buttonRhumImg} resizeMode="contain" />
            <Image source={require('../../../assets/Glass_beer.png')} style={styles.glassBeer} resizeMode="contain" />
            <Text style={styles.addRhumText}>{t('addBeer')}</Text>
          </TouchableOpacity>
          <TouchableOpacity activeOpacity={0.85} style={styles.beerBtnBottomLeft} onPress={() => navigation.navigate('Statistics', { worldSlug })}>
            <View ref={statsRef} style={[styles.addHighlight, Platform.OS === 'android' && { top: 78, left: 0, width: 200 }]} pointerEvents="none" />
            <Image source={require('../../../assets/Button_whisky.png')} style={styles.buttonRhumImg} resizeMode="contain" />
            <Text style={styles.statistiqueText}>{t('statisticsBtn')}</Text>
            <Image source={require('../../../assets/Statistics.png')} style={styles.statisticsIcon} resizeMode="contain" />
            <Image source={require('../../../assets/Camenbert.png')} style={styles.camembertIcon} resizeMode="contain" />
          </TouchableOpacity>
          <TouchableOpacity activeOpacity={0.85} style={styles.beerBtnTopRight} onPress={() => navigation.navigate({ name: 'Collection', params: { worldSlug } } as any)}>
            <View ref={collectionRef} style={styles.addHighlight} pointerEvents="none" />
            <Image source={require('../../../assets/Button_whisky.png')} style={styles.buttonRhumImg} resizeMode="contain" />
            <Text style={styles.collectionText}>{t('myCollectionRhum')}</Text>
            <Image source={require('../../../assets/pack_of_beer.png')} style={styles.packBeerIcon} resizeMode="contain" />
          </TouchableOpacity>
          <TouchableOpacity activeOpacity={0.85} style={styles.beerBtnBottomRight} onPress={() => navigation.navigate({ name: 'Quests', params: { worldSlug } } as any)}>
            <View ref={questsRef} style={[styles.addHighlight, Platform.OS === 'android' && { top: 78, left: 0, width: 200 }]} pointerEvents="none" />
            <Image source={require('../../../assets/Button_whisky.png')} style={styles.buttonRhumImg} resizeMode="contain" />
            <Text style={styles.questsText}>{t('questsBadges')}</Text>
            <Image source={require('../../../assets/Quests.png')} style={styles.questsIcon} resizeMode="contain" />
          </TouchableOpacity>
          {weeklyQuests.length > 0 && (
            <View ref={weeklyRef} style={styles.weeklyWidget}>
              <Text style={styles.weeklyWidgetTitle}>{t('filterWeekly').toUpperCase()}</Text>
              {weeklyQuests.every(q => q.collected) && (
                <View style={styles.weeklyStamp} pointerEvents="none">
                  <Text style={styles.weeklyStampText}>{t('weeklyValidated')}</Text>
                </View>
              )}
              {weeklyQuests.map((q) => (
                <TouchableOpacity
                  key={q.id}
                  activeOpacity={0.85}
                  onPress={() => navigation.navigate({ name: 'Quests', params: { worldSlug } } as any)}
                >
                  <ImageBackground
                    source={require('../../../assets/page_add.png')}
                    style={styles.weeklyCard}
                    resizeMode="stretch"
                    imageStyle={{ borderRadius: 6 }}
                  >
                    <Text style={[styles.weeklyCardText, q.collected && styles.weeklyCardTextDone]} numberOfLines={2}>
                      {q.name}
                    </Text>
                    {q.collected && (
                      <View style={styles.weeklyCardCheck}>
                        <Text style={styles.weeklyCardCheckText}>✓</Text>
                      </View>
                    )}
                  </ImageBackground>
                </TouchableOpacity>
              ))}
            </View>
          )}
        </>
      )}
      {worldSlug === 'rum' && (
        <>
          <Image source={require('../../../assets/mascot_rum2.png')} style={styles.mascotRum2} resizeMode="contain" />
          <View style={styles.parchmentWrap}>
            <Image source={require('../../../assets/Parchment.png')} style={styles.parchment} resizeMode="contain" />
            <Text style={styles.parchmentText}>{t('worldRhumTag')}</Text>
          </View>
          <Text style={styles.worldRhumTitle}>{t('worldRhum')}</Text>
          <TouchableOpacity activeOpacity={0.85} style={[styles.buttonRhumTop, isAtLimit && { opacity: 0.4 }]} onPress={handleAddPress}>
            <View ref={addRef} style={styles.addHighlight} pointerEvents="none" />
            <Image source={require('../../../assets/Button_rhum.png')} style={styles.buttonRhumImg} resizeMode="contain" />
            <Image source={require('../../../assets/Glass_of_rum.png')} style={styles.glassRum} resizeMode="contain" />
            <Text style={styles.addRhumText}>{t('addRhum')}</Text>
          </TouchableOpacity>
          <TouchableOpacity activeOpacity={0.85} style={styles.buttonRhumBottomWrap} onPress={() => navigation.navigate('Statistics', { worldSlug })}>
            <View ref={statsRef} style={styles.addHighlight} pointerEvents="none" />
            <Image source={require('../../../assets/Button_rhum.png')} style={styles.buttonRhumImg} resizeMode="contain" />
            <Text style={styles.statistiqueText}>{t('statisticsBtn')}</Text>
            <Image source={require('../../../assets/Statistics.png')} style={styles.statisticsIcon} resizeMode="contain" />
            <Image source={require('../../../assets/Camenbert.png')} style={styles.camembertIcon} resizeMode="contain" />
          </TouchableOpacity>
          <TouchableOpacity activeOpacity={0.85} style={styles.buttonRhumTopRightWrap} onPress={() => navigation.navigate({ name: 'Collection', params: { worldSlug } } as any)}>
            <View ref={collectionRef} style={styles.addHighlight} pointerEvents="none" />
            <Image source={require('../../../assets/Button_rhum.png')} style={styles.buttonRhumImg} resizeMode="contain" />
            <Text style={styles.collectionText}>{t('myCollectionRhum')}</Text>
            <Image source={require('../../../assets/Pack_of_rum.png')} style={styles.packRumIcon} resizeMode="contain" />
          </TouchableOpacity>
          <TouchableOpacity activeOpacity={0.85} style={styles.buttonRhumRightWrap} onPress={() => navigation.navigate({ name: 'Quests', params: { worldSlug } } as any)}>
            <View ref={questsRef} style={styles.addHighlight} pointerEvents="none" />
            <Image source={require('../../../assets/Button_rhum.png')} style={styles.buttonRhumImg} resizeMode="contain" />
            <Text style={styles.questsText}>{t('questsBadges')}</Text>
            <Image source={require('../../../assets/Quests.png')} style={styles.questsIcon} resizeMode="contain" />
          </TouchableOpacity>
          {weeklyQuests.length > 0 && (
            <View ref={weeklyRef} style={styles.weeklyWidget}>
              <Text style={styles.weeklyWidgetTitle}>{t('filterWeekly').toUpperCase()}</Text>
              {weeklyQuests.every(q => q.collected) && (
                <View style={styles.weeklyStamp} pointerEvents="none">
                  <Text style={styles.weeklyStampText}>{t('weeklyValidated')}</Text>
                </View>
              )}
              {weeklyQuests.map((q) => (
                <TouchableOpacity key={q.id} activeOpacity={0.85} onPress={() => navigation.navigate({ name: 'Quests', params: { worldSlug } } as any)}>
                  <ImageBackground source={require('../../../assets/page_add.png')} style={styles.weeklyCard} resizeMode="stretch" imageStyle={{ borderRadius: 6 }}>
                    <Text style={[styles.weeklyCardText, q.collected && styles.weeklyCardTextDone]} numberOfLines={2}>{q.name}</Text>
                    {q.collected && <View style={styles.weeklyCardCheck}><Text style={styles.weeklyCardCheckText}>✓</Text></View>}
                  </ImageBackground>
                </TouchableOpacity>
              ))}
            </View>
          )}
        </>
      )}
      {isMainWorld && (
        <TouchableOpacity
          onPress={() => setTourVisible(true)}
          style={[styles.helpBtn, { top: insets.top + 12, borderColor: theme.primary }]}
        >
          <Text style={[styles.helpBtnText, { color: theme.primary }]} allowFontScaling={false}>?</Text>
        </TouchableOpacity>
      )}
      {isMainWorld && (
        <TourOverlay
          steps={tourSteps}
          visible={tourVisible}
          onFinish={finishTour}
          nextLabel={t('next')}
          skipLabel={t('skip')}
          finishLabel={t('letsGo')}
        />
      )}

      <Modal transparent visible={cavePleineModal} animationType="fade" onRequestClose={() => setCavePleineModal(false)}>
        <View style={styles.cavePleineOverlay}>
          <View style={styles.cavePleineBox}>
            <View style={styles.cavePleineHeader}>
              <View style={styles.cavePleineHeaderLine} />
              <Text style={styles.cavePleineHeaderIcon}>{worldSlug === 'beer' ? '🍺' : worldSlug === 'whisky' ? '🥃' : '🍹'}</Text>
              <View style={styles.cavePleineHeaderLine} />
            </View>
            <Text style={styles.cavePleineTitre}>Cave pleine !</Text>
            <Text style={styles.cavePleineDesc}>Tu as atteint la limite de 10 boissons.{'\n'}Abonne-toi pour en collecter davantage.</Text>
            <View style={styles.cavePleineActions}>
              <TouchableOpacity style={styles.cavePleineCancel} onPress={() => setCavePleineModal(false)}>
                <Text style={styles.cavePleineCancelText}>Annuler</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.cavePleineSub} onPress={() => { setCavePleineModal(false); navigation.navigate('WorldSelection', { openSubscription: true, chosenWorld: (profile as any)?.chosen_world ?? worldSlug }); }}>
                <Text style={styles.cavePleineSubText}>S'abonner →</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </ImageBackground>
  ) : (
    <LinearGradient colors={theme.gradient} style={styles.container}>
      {content}
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  helpBtn: { position: 'absolute', right: 12, width: 30, height: 30, borderRadius: 15, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center', zIndex: 10 },
  helpBtnText: { fontSize: 16, fontWeight: 'bold', lineHeight: 20 },
  rumProfile: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 4 },
  rumAvatar: { width: Platform.OS === 'android' ? 50 : 44, height: Platform.OS === 'android' ? 57 : 50, alignItems: 'center', justifyContent: 'center' },
  rumAvatarImg: { width: '100%', height: '100%' },
  rumAvatarEmoji: { fontSize: 20 },
  rumProfileInfo: { gap: 2 },
  rumPseudo: { fontSize: Platform.OS === 'android' ? 8 : 12, fontFamily: 'Cinzel-Bold', color: '#FFFFFF', letterSpacing: 1 },
  rumLevelText: { color: '#F5C518', fontSize: Platform.OS === 'android' ? 7 : 11, fontFamily: 'Cinzel-Bold', letterSpacing: 1 },
  rumXpBar: { height: 5, width: Platform.OS === 'android' ? 68 : 100, backgroundColor: 'rgba(255,255,255,0.12)', borderRadius: 2, overflow: 'hidden' },
  rumXpFill: { height: '100%', backgroundColor: '#F5C518', borderRadius: 2 },
  rumXpText: { fontSize: 8, color: 'rgba(90,202,138,0.7)' },
  buttonRhum: { position: 'absolute', bottom: 20, left: -3, width: 200, height: 200 },
  buttonRhumBottomWrap: { position: 'absolute', bottom: 20, left: -3, width: 200, height: 200, alignItems: 'center', justifyContent: 'center', zIndex: 1 },
  statistiqueText: { position: 'absolute', top: 58, left: 18, color: '#F5ECD7', fontSize: Platform.OS === 'android' ? 11 : 15, fontFamily: 'Cinzel-Bold', letterSpacing: 0.5 },
  statisticsIcon: { position: 'absolute', bottom: 40, left: 20, width: '40%', height: '40%' },
  camembertIcon: { position: 'absolute', bottom: 55, left: '55%', width: '40%', height: '40%' },
  mascotRum2: { position: 'absolute', bottom: 298, left: -3, width: 240, height: 240 },
  mascotWhiskySolo: { position: 'absolute', bottom: 258, left: -25, width: 240, height: 240 },
  mascotBeer: { position: 'absolute', bottom: 216, left: -73, width: 340, height: 340 },
beerBtnTopLeft: { position: 'absolute', bottom: 140, left: -3, width: 200, height: 200, zIndex: 2 },
  addHighlight: { position: 'absolute', top: 45, left: 10, width: 180, height: 105 },
  beerBtnBottomLeft: { position: 'absolute', bottom: 20, left: -3, width: 200, height: 200, alignItems: 'center', justifyContent: 'center', zIndex: 1 },
  beerBtnTopRight: { position: 'absolute', bottom: 140, right: -3, width: 200, height: 200, alignItems: 'center', justifyContent: 'center', zIndex: 2 },
  beerBtnBottomRight: { position: 'absolute', bottom: 20, right: -3, width: 200, height: 200, alignItems: 'center', justifyContent: 'center', zIndex: 1 },
  parchmentWrap: { position: 'absolute', right: 0, bottom: 275, width: 200, height: 290, transform: [{ rotate: '6deg' }], alignItems: 'center', justifyContent: 'center' },
  parchment: { position: 'absolute', width: '100%', height: '100%' },
  parchmentText: { color: '#3A1A00', fontSize: Platform.OS === 'android' ? 10 : 13, fontFamily: 'Cinzel-Bold', textAlign: 'center', lineHeight: 20, paddingHorizontal: 16 },
  worldRhumTitle: { position: 'absolute', bottom: 480, right: 30, color: '#F5ECD7', fontSize: Platform.OS === 'android' ? 26 : 36, fontFamily: 'Cinzel-Bold', letterSpacing: 2, textAlign: 'right', textShadowColor: '#001208', textShadowOffset: { width: 2, height: 2 }, textShadowRadius: 4 },
  buttonRhumTop: { position: 'absolute', bottom: 140, left: -3, width: 200, height: 200, zIndex: 2 },
  buttonRhumImg: { width: '100%', height: '100%' },
  glassRum: { position: 'absolute', width: '70%', height: '70%', right: -20, top: '15%' },
  glassWhisky: { position: 'absolute', width: '47%', height: '47%', right: -7, top: '25%' },
  glassBeer: { position: 'absolute', width: '62%', height: '62%', right: -17, top: '15%' },
  addRhumText: { position: 'absolute', left: Platform.OS === 'android' ? 18 : 30, top: '37%', color: '#F5ECD7', fontSize: Platform.OS === 'android' ? 13 : 16, fontFamily: 'Cinzel-Bold', letterSpacing: 0.5, textAlign: 'left', textShadowColor: '#000', textShadowOffset: { width: 1, height: 1 }, textShadowRadius: 2 },
  buttonRhumRight: { position: 'absolute', bottom: 20, right: -3, width: 200, height: 200 },
  buttonRhumRightWrap: { position: 'absolute', bottom: 20, right: -3, width: 200, height: 200, alignItems: 'center', justifyContent: 'center', zIndex: 1 },
  questsIcon: { position: 'absolute', right: 10, width: '45%', height: '45%' },
  questsText: { position: 'absolute', left: 23, top: '37%', color: '#F5ECD7', fontSize: Platform.OS === 'android' ? 11 : 16, fontFamily: 'Cinzel-Bold', letterSpacing: 0.5, textShadowColor: '#000', textShadowOffset: { width: 1, height: 1 }, textShadowRadius: 2 },
  buttonRhumTopRight: { position: 'absolute', bottom: 140, right: -3, width: 200, height: 200, zIndex: 2 },
  buttonRhumTopRightWrap: { position: 'absolute', bottom: 140, right: -3, width: 200, height: 200, alignItems: 'center', justifyContent: 'center', zIndex: 2 },
  packRumIcon: { position: 'absolute', right: 0, width: '50%', height: '50%' },
  packWhiskyIcon: { position: 'absolute', right: 15, width: '36%', height: '36%' },
  packBeerIcon: { position: 'absolute', right: 18, width: '38%', height: '38%', transform: [{ translateY: 6 }] },
  collectionText: { position: 'absolute', left: 20, top: 58, color: '#F5ECD7', fontSize: Platform.OS === 'android' ? 11 : 15, fontFamily: 'Cinzel-Bold', letterSpacing: 0.5, textAlign: 'center', textShadowColor: '#000', textShadowOffset: { width: 1, height: 1 }, textShadowRadius: 2 },
  safe: { flex: 1 },
  header: { padding: 20, paddingBottom: 12 },
  backText: { fontSize: 16, marginBottom: 12 },
  titleRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  title: { fontSize: Platform.OS === 'android' ? 13 : 22, fontWeight: 'bold', flex: 1 },
  addButton: { borderRadius: 20, paddingVertical: 8, paddingHorizontal: 16, borderWidth: 1.5, borderColor: '#8B6914' },
  addButtonText: { color: '#0D0A05', fontWeight: 'bold', fontSize: 14 },
  searchRow: { paddingHorizontal: 20, marginBottom: 12 },
  searchInput: { borderWidth: 1, borderRadius: 12, padding: 12, fontSize: 14 },
  tabs: { flexDirection: 'row', marginHorizontal: 20, marginBottom: 12, gap: 8 },
  tab: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 20,
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.08)',
  },
  tabText: { fontSize: 13, fontWeight: '600' },
  loader: { flex: 1 },
  list: { paddingHorizontal: 20, paddingBottom: 20, gap: 10 },
  card: {
    borderRadius: 14,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  cardContent: { flex: 1 },
  cardTop: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 4 },
  drinkName: { fontSize: 16, fontWeight: '600' },
  drinkMeta: { fontSize: 13 },
  arrow: { fontSize: 20, marginLeft: 12 },
  empty: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 40, gap: 16 },
  emptyText: { fontSize: 15, textAlign: 'center', lineHeight: 22 },
  emptyButton: { borderRadius: 12, paddingVertical: 12, paddingHorizontal: 24, borderWidth: 1.5, borderColor: '#8B6914' },
  emptyButtonText: { color: '#0D0A05', fontWeight: 'bold', fontSize: 15 },
  weeklyWidget: {
    position: 'absolute',
    top: 110,
    right: 0,
    width: 220,
    gap: 4,
    zIndex: 10,
  },
  weeklyWidgetTitle: {
    color: '#C8A96E',
    fontSize: 8,
    fontFamily: 'Cinzel',
    fontWeight: 'bold',
    letterSpacing: 1.5,
    marginBottom: 2,
    textAlign: 'center',
  },
  weeklyCard: {
    width: 220,
    height: 30,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingRight: 24,
  },
  weeklyCardText: {
    color: '#2A1200',
    fontSize: 10,
    fontFamily: 'Cinzel',
    fontWeight: 'bold',
    textAlign: 'center',
    lineHeight: 14,
  },
  weeklyCardTextDone: {
    color: 'rgba(42,18,0,0.35)',
    textDecorationLine: 'line-through',
  },
  weeklyCardCheck: {
    position: 'absolute',
    right: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  weeklyCardCheckText: { color: '#22C55E', fontSize: 14, fontWeight: 'bold' },
  weeklyStamp: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 20,
    transform: [{ rotate: '-25deg' }],
  },
  weeklyStampText: {
    color: '#22C55E',
    fontSize: 28,
    fontFamily: 'Cinzel',
    fontWeight: 'bold',
    borderWidth: 3,
    borderColor: '#22C55E',
    borderRadius: 4,
    paddingHorizontal: 10,
    paddingVertical: 4,
    letterSpacing: 4,
    opacity: 0.9,
  },

  cavePleineOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.75)', alignItems: 'center', justifyContent: 'center', padding: 24 },
  cavePleineBox: { backgroundColor: '#1A0E04', borderRadius: 20, borderWidth: 1.5, borderColor: '#C8A96E55', padding: 24, width: '100%', alignItems: 'center', shadowColor: '#C8A96E', shadowOffset: { width: 0, height: 0 }, shadowOpacity: 0.2, shadowRadius: 16, elevation: 12 },
  cavePleineHeader: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 8, width: '100%' },
  cavePleineHeaderLine: { flex: 1, height: 1, backgroundColor: '#C8A96E44' },
  cavePleineHeaderIcon: { fontSize: 22 },
  cavePleineTitre: { color: '#C8A96E', fontFamily: 'Cinzel-Bold', fontSize: 18, textAlign: 'center', marginBottom: 10, letterSpacing: 1 },
  cavePleineDesc: { color: '#F5ECD7', fontFamily: 'Cinzel', fontSize: 13, textAlign: 'center', lineHeight: 20, marginBottom: 10 },
  cavePleineActions: { flexDirection: 'row', gap: 12, width: '100%' },
  cavePleineCancel: { flex: 1, borderWidth: 1, borderColor: 'rgba(200,100,100,0.5)', borderRadius: 12, padding: 14, alignItems: 'center' },
  cavePleineCancelText: { color: 'rgba(200,100,100,0.8)', fontFamily: 'Cinzel-Bold', fontSize: 14 },
  cavePleineSub: { flex: 1, backgroundColor: '#C8A96E', borderRadius: 12, padding: 14, alignItems: 'center', borderWidth: 1, borderColor: '#8B6914' },
  cavePleineSubText: { color: '#0D0A05', fontFamily: 'Cinzel-Bold', fontSize: 14 },
});
