import React, { useEffect, useRef, useState, useMemo } from 'react';
import {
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
  ScrollView,
} from 'react-native';
import { Text } from '../../components/Text';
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
import { getWeeklyQuestDrinks, logXP, COLLECT_XP } from '../../lib/questRewards';
import { WeeklyCountdown, ParchmentText } from '../../components/CountdownText';
import { translateBeerType } from '../../lib/beerTypes';
import TourOverlay, { TourStep } from '../../components/TourOverlay';
import { hasSeenTour, markTourSeen, isForceTour, setForceTour, hasSeenTourInAnyWorld, markAllWorldToursSeen } from '../../lib/tour';
import { scale, verticalScale, moderateScale } from '../../lib/responsive';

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
  const [loadError, setLoadError] = useState(false);

  const xpLogsMountedRef = useRef(true);
  useEffect(() => { xpLogsMountedRef.current = true; return () => { xpLogsMountedRef.current = false; }; }, []);
  const profileRef = useRef<any>(null);
  const addRef = useRef<any>(null);
  const collectionRef = useRef<any>(null);
  const statsRef = useRef<any>(null);
  const questsRef = useRef<any>(null);
  const weeklyRef = useRef<any>(null);
  const helpBtnRef = useRef<any>(null);
  const xpBarRef = useRef<any>(null);
  const [tourVisible, setTourVisible] = useState(false);
  const [xpIntroVisible, setXpIntroVisible] = useState(false);
  // Un seul déclenchement par navigation vers cet écran : route.params.celebrateFirstDrink
  // reste "true" tant que la pile ne le change pas explicitement (React Navigation ne le
  // vide pas tout seul) — sans ce garde, un simple re-render redéclencherait la modale.
  const xpIntroHandledRef = useRef(false);

  useEffect(() => {
    fetchAll();
  }, []);



  useEffect(() => {
    if (!isMainWorld) return;
    let cancelled = false;
    let tourTimer: ReturnType<typeof setTimeout> | null = null;
    hasSeenTour(`drink_list_${worldSlug}`, user?.id).then(async (seen) => {
      if (cancelled) return;
      if (isForceTour()) { tourTimer = setTimeout(() => { if (!cancelled) setTourVisible(true); }, 600); return; }
      if (!seen) {
        const seenElsewhere = await hasSeenTourInAnyWorld('drink_list', user?.id, worldSlug);
        if (cancelled) return;
        if (seenElsewhere) { markTourSeen(`drink_list_${worldSlug}`, user?.id); }
        else { tourTimer = setTimeout(() => { if (!cancelled) setTourVisible(true); }, 600); }
      }
    });
    // Annule le minuteur si l'écran est quitté avant les 600ms (sinon setTourVisible(true)
    // pouvait s'exécuter sur un écran déjà démonté/backgrounded) — même fix déjà appliqué à
    // CollectionScreen/StatisticsScreen/QuestsScreen, manquant ici. Audit du 10/09/2026.
    return () => { cancelled = true; if (tourTimer) clearTimeout(tourTimer); };
  }, [isMainWorld, worldSlug, user?.id]);

  function finishTour() {
    setTourVisible(false);
    markTourSeen(`drink_list_${worldSlug}`, user?.id);
    setForceTour(false);
  }

  // Petit tutoriel "bienvenue dans le système d'XP", déclenché une seule fois dans la vie du
  // compte par CollectionScreen (route.params.celebrateFirstDrink) juste après l'animation
  // d'ajout de la toute première boisson jamais collectée par l'utilisateur.
  useEffect(() => {
    if (!route.params?.celebrateFirstDrink || xpIntroHandledRef.current) return;
    xpIntroHandledRef.current = true;
    const timer = setTimeout(() => setXpIntroVisible(true), 700);
    return () => clearTimeout(timer);
  }, [route.params?.celebrateFirstDrink]);

  function finishXpIntro() {
    setXpIntroVisible(false);
    if (user?.id) markTourSeen('xp_intro', user.id);
  }

  // useMemo : sans lui, tourSteps était un nouveau tableau à chaque rendu, ce qui redéclenchait
  // le spotlight (blanking + remesure 80ms après) du TourOverlay à chaque re-render pendant que
  // le tuto est affiché — même bug déjà corrigé sur WorldSelectionScreen.tsx, pas ici. Audit
  // performance du 10/09/2026.
  const tourSteps: TourStep[] = useMemo(() => [
    { key: 'dlAdd', ref: addRef, text: t('tourDlAdd'), tooltipPlacement: 'bottom', spotlightOffsetY: 0, tooltipY: Platform.OS === 'android' ? verticalScale(220) : undefined, textSize: Platform.OS === 'android' ? moderateScale(14, 0.3) : undefined },
    { key: 'dlCollection', ref: collectionRef, text: t('tourDlCollection'), tooltipPlacement: 'bottom', spotlightOffsetY: 0, textSize: Platform.OS === 'android' ? moderateScale(14, 0.3) : undefined },
    { key: 'dlStats', ref: statsRef, text: t('tourDlStats'), tooltipPlacement: 'bottom', noClampBottom: Platform.OS === 'android', spotlightOffsetY: Platform.OS === 'android' ? verticalScale(-33) : 0, spotlightWidthAdjust: Platform.OS === 'android' ? scale(-10) : 0, textSize: Platform.OS === 'android' ? moderateScale(14, 0.3) : undefined },
    { key: 'dlQuests', ref: questsRef, text: t('tourDlQuests'), tooltipPlacement: 'bottom', noClampBottom: Platform.OS === 'android', spotlightOffsetY: Platform.OS === 'android' ? verticalScale(-33) : 0, spotlightOffsetX: Platform.OS === 'android' ? scale(10) : 0, textSize: Platform.OS === 'android' ? moderateScale(14, 0.3) : undefined },
    ...(weeklyQuests.length > 0 ? [{ key: 'dlWeekly', ref: weeklyRef, text: t('tourDlWeekly'), tooltipPlacement: 'bottom' as const, spotlightOffsetY: 0, textSize: Platform.OS === 'android' ? moderateScale(14, 0.3) : undefined }] : []),
    { key: 'dlSwipeBack', ref: addRef, text: t('tourDlSwipeBack'), tooltipPlacement: 'center', hideSpotlight: true, swipeBackHint: true, textSize: Platform.OS === 'android' ? moderateScale(14, 0.3) : undefined },
    // Vraie dernière étape : éclaire le bouton "?" lui-même, pour que l'utilisateur sache où
    // revenir revoir ce tutoriel plus tard, une fois qu'il l'a fermé.
    { key: 'dlHelp', ref: helpBtnRef, text: t('tourDlHelp'), tooltipPlacement: 'bottom', spotlightOffsetY: 0, textSize: Platform.OS === 'android' ? moderateScale(14, 0.3) : undefined },
    // eslint-disable-next-line react-hooks/exhaustive-deps
  ], [t, weeklyQuests.length]);

  const xpIntroSteps: TourStep[] = useMemo(() => [
    {
      key: 'xpIntroWelcome',
      ref: xpBarRef,
      richText: <>{t('tourXpIntroWelcomePart1')}<Text style={{ color: '#F5A623', fontFamily: 'Cinzel-Bold' }}>+{COLLECT_XP} XP</Text>{t('tourXpIntroWelcomePart2')}</>,
      text: `${t('tourXpIntroWelcomePart1')}+${COLLECT_XP} XP${t('tourXpIntroWelcomePart2')}`,
      tooltipPlacement: 'center',
      hideSpotlight: true,
      textSize: Platform.OS === 'android' ? moderateScale(14, 0.3) : undefined,
    },
    {
      key: 'xpIntroBar',
      ref: xpBarRef,
      text: t('tourXpIntroBar'),
      tooltipPlacement: 'bottom',
      spotlightOffsetY: 0,
      spotlightPad: 10,
      textSize: Platform.OS === 'android' ? moderateScale(14, 0.3) : undefined,
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
  ], [t]);

  useEffect(() => {
    // Re-fetch only ratings on focus — la liste de boissons ne change pas
    const unsubscribe = navigation.addListener('focus', fetchRatedIds);
    return unsubscribe;
  }, [navigation]);

  async function fetchAll() {
    if (!isMainWorld) { setLoading(true); }
    setLoadError(false);
    // Compte un "jour de connexion" pour ce monde dès qu'on entre sur son écran d'accueil
    // (DrinkListScreen — zones Ajouter/Ma Collection/Stats/Quêtes), pas seulement en ouvrant
    // l'onglet "Ma Collection" — c'était trop tardif pour les badges "se connecter X jours
    // dans le monde de/du...". ignoreDuplicates : ne fait rien si déjà enregistré aujourd'hui.
    if (user) {
      const today = new Date().toISOString().split('T')[0];
      supabase.from('user_login_days').upsert(
        { user_id: user.id, login_date: today, world_slug: worldSlug },
        { onConflict: 'user_id,login_date,world_slug', ignoreDuplicates: true }
      ).select().then(({ data }: any) => {
        // ignoreDuplicates renvoie un tableau vide (sans erreur) si la ligne existait déjà
        // pour aujourd'hui — on ne log dans le journal XP que la toute première fois du
        // jour, pas à chaque réouverture de l'écran.
        if (data && data.length > 0) logXP(user.id, worldSlug, 0, 'login_day');
      }, () => {});
    }
    try {
      await Promise.all([fetchDrinks(), fetchRatedIds()]);
    } catch {
      setLoadError(true);
    } finally {
      if (!isMainWorld) setLoading(false);
    }
  }

  async function fetchDrinks() {
    // Sur les mondes principaux (beer/whisky/rum), la FlatList de cet écran ne s'affiche
    // jamais (cf. plus bas : filtered.length === 0 || worldSlug === ... saute directement à
    // la vue vide) — seul le nombre de boissons collectées de ce monde (worldCollectedCount,
    // via ratedIds.has(d.id)) est réellement utilisé. Inutile d'y rapatrier toutes les
    // colonnes (description, image...) de tout le catalogue à chaque chargement. Audit
    // performance du 10/09/2026.
    const { data, error } = await supabase
      .from('drinks')
      .select(isMainWorld ? 'id, worlds!inner(slug)' : '*, worlds!inner(slug)')
      .eq('worlds.slug', worldSlug)
      .order('name');
    if (error) throw error;
    setDrinks(data ?? []);
  }

  async function fetchRatedIds() {
    if (!user) return;
    try {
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
    } catch { /* non critique */ }
  }

  async function fetchWeeklyQuests(collectedIds: Set<string>) {
    const { data: worldData } = await supabase.from('worlds').select('id').eq('slug', worldSlug).single();
    if (!worldData?.id) return;
    const drinks = await getWeeklyQuestDrinks(worldSlug, worldData.id, user?.id, collectedIds);
    setWeeklyQuests(drinks.map(d => ({ ...d, collected: collectedIds.has(d.id) })));
  }


  const filtered = useMemo(() => {
    const term = search.toLowerCase();
    return drinks.filter((d) => {
      const matchSearch =
        !term ||
        d.name.toLowerCase().includes(term) ||
        (d.type?.toLowerCase().includes(term) ?? false) ||
        // d.type est stocké dans une langue fixe (souvent le français) mais affiché traduit
        // (translateBeerType, voir le rendu de chaque carte) — sans ce 2e test, taper le
        // libellé exactement affiché à l'écran (ex. "Dark" en anglais pour "Brune" en base)
        // ne remontait aucun résultat.
        (d.type ? translateBeerType(d.type, lang).toLowerCase().includes(term) : false) ||
        (d.brand?.toLowerCase().includes(term) ?? false);
      const matchCollection = !showCollection || ratedIds.has(d.id);
      return matchSearch && matchCollection;
    });
  }, [drinks, search, showCollection, ratedIds, lang]);

  const worldCollectedCount = useMemo(
    () => drinks.filter(d => ratedIds.has(d.id)).length,
    [drinks, ratedIds],
  );
  const _plan = profile?.subscription_plan;
  // Pas de case de secours "extra_world === worldSlug" isolée (sans vérifier _plan) : elle
  // débloquait le monde bonus en illimité même quand subscription_plan avait été effacé par
  // une resynchro ratée (ex. latence sandbox RevenueCat), tout en laissant chosen_world bloqué
  // faute d'équivalent — un monde payant restait ouvert, l'autre non, sans logique visible pour
  // l'utilisateur. Les deux mondes doivent se comporter pareil : illimité seulement si _plan le
  // confirme. Bug signalé le 08/09/2026 (capture d'écran : Bière 10/10, Rhum illimité).
  const isUnlimited =
    _plan === 'all' ||
    (_plan === 'extra' && (worldSlug === profile?.chosen_world || worldSlug === (profile as any)?.extra_world)) ||
    (_plan === 'current' && worldSlug === profile?.chosen_world) ||
    !!profile?.has_subscription;
  const isAtLimit = !isUnlimited && worldCollectedCount >= 10;

  const [cavePleineModal, setCavePleineModal] = useState(false);
  const [xpLogsVisible, setXpLogsVisible] = useState(false);
  const [xpLogs, setXpLogs] = useState<any[]>([]);
  const [xpLogsLoading, setXpLogsLoading] = useState(false);
  const [xpLogsOffline, setXpLogsOffline] = useState(false);

  async function fetchXpLogs() {
    if (!user) return;
    setXpLogsLoading(true);
    setXpLogsOffline(false);
    try {
      const { data, error } = await supabase
        .from('xp_logs')
        .select('*')
        .eq('user_id', user.id)
        .eq('world_slug', worldSlug)
        .order('created_at', { ascending: false })
        .limit(30);
      if (!xpLogsMountedRef.current) return;
      if (error) throw error;
      setXpLogs(data ?? []);
    } catch {
      if (xpLogsMountedRef.current) setXpLogsOffline(true);
    } finally {
      if (xpLogsMountedRef.current) setXpLogsLoading(false);
    }
  }

  function xpReasonLabel(reason: string): string {
    switch (reason) {
      case 'collect':        return t('xpReasonCollect');
      case 'weekly':         return t('xpReasonWeekly');
      case 'monthly_quest':  return t('xpReasonMonthlyQuest');
      case 'revoke_monthly': return t('xpReasonRevokeMonthly');
      case 'remove_collect': return t('xpReasonRemoveCollect');
      case 'login_day':      return t('xpReasonLoginDay');
      default:               return reason;
    }
  }

  function formatRelativeTime(dateStr: string): string {
    const diff = Date.now() - new Date(dateStr).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return t('timeJustNow');
    if (mins < 60) return t('timeMinutesAgo').replace('{m}', String(mins));
    const hours = Math.floor(mins / 60);
    if (hours < 24) return t('timeHoursAgo').replace('{h}', String(hours));
    const days = Math.floor(hours / 24);
    if (days === 1) return t('timeYesterday');
    return t('timeDaysAgo').replace('{d}', String(days));
  }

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
              <TouchableOpacity onPress={() => navigation.navigate('AvatarSelection')} activeOpacity={0.8} style={styles.rumAvatar} accessibilityLabel={t('changeAvatarAction')} accessibilityRole="button">
                {profile?.avatar_url && getAvatarSource(profile.avatar_url)
                  ? <Image source={getAvatarSource(profile.avatar_url)} style={styles.rumAvatarImg} />
                  : <Text style={styles.rumAvatarEmoji}>👨‍🍺</Text>
                }
              </TouchableOpacity>
              <View style={styles.rumProfileInfo}>
                <Text style={styles.rumPseudo}>{profile?.pseudo?.toUpperCase() ?? 'TAVERNIER'}</Text>
                <TouchableOpacity ref={xpBarRef} activeOpacity={0.75} onPress={() => { if (!user) return; setXpLogsVisible(true); fetchXpLogs(); }}>
                  <Text style={styles.rumLevelText}>{t('level')} {stats.level}</Text>
                  <View style={styles.rumXpBar}><View style={[styles.rumXpFill, { width: `${(stats.xp / 1000) * 100}%` as any }]} /></View>
                  <Text style={styles.rumXpText}>{stats.xp} / 1000 XP</Text>
                </TouchableOpacity>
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
        ) : loadError ? (
          <View style={styles.empty}>
            <TouchableOpacity style={[styles.emptyButton, { backgroundColor: theme.primary }]} onPress={fetchAll}>
              <Text style={styles.emptyButtonText}>{t('retryBtn')}</Text>
            </TouchableOpacity>
          </View>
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
                    {ratedIds.has(item.id) && <Text style={{ fontSize: moderateScale(14, 0.3) }}>⭐</Text>}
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
            <ParchmentText style={styles.parchmentText} />
          </View>
          <View style={[styles.buttonRhumTop, isAtLimit && { opacity: 0.4 }]} pointerEvents="none">
            <View ref={addRef} style={styles.addHighlight} />
            <Image source={require('../../../assets/Button_whisky.png')} style={styles.buttonRhumImg} resizeMode="contain" />
            <Image source={require('../../../assets/Glass_of_whisky.png')} style={styles.glassWhisky} resizeMode="contain" />
            <Text style={styles.addRhumText}>{t('addWhisky')}</Text>
          </View>
          <View style={styles.buttonRhumBottomWrap} pointerEvents="none">
            <View ref={statsRef} style={[styles.addHighlight, Platform.OS === 'android' && { top: verticalScale(78), left: 0, width: scale(200) }]} />
            <Image source={require('../../../assets/Button_whisky.png')} style={styles.buttonRhumImg} resizeMode="contain" />
            <Text style={styles.statistiqueText}>{t('statisticsBtn')}</Text>
            <Image source={require('../../../assets/Statistics.png')} style={styles.statisticsIcon} resizeMode="contain" />
            <Image source={require('../../../assets/Camenbert.png')} style={styles.camembertIcon} resizeMode="contain" />
          </View>
          <View style={styles.buttonRhumTopRight} pointerEvents="none">
            <View ref={collectionRef} style={styles.addHighlight} />
            <Image source={require('../../../assets/Button_whisky.png')} style={styles.buttonRhumImg} resizeMode="contain" />
            <Text style={styles.collectionText}>{t('myCollectionRhum')}</Text>
            <Image source={require('../../../assets/Pack_of_whisky.png')} style={styles.packWhiskyIcon} resizeMode="contain" />
          </View>
          <View style={styles.buttonRhumRightWrap} pointerEvents="none">
            <View ref={questsRef} style={[styles.addHighlight, Platform.OS === 'android' && { top: verticalScale(78), left: 0, width: scale(200) }]} />
            <Image source={require('../../../assets/Button_whisky.png')} style={styles.buttonRhumImg} resizeMode="contain" />
            <Text style={styles.questsText}>{t('questsBadges')}</Text>
            <Image source={require('../../../assets/Quests.png')} style={styles.questsIcon} resizeMode="contain" />
          </View>
          <TouchableOpacity activeOpacity={0.85} style={styles.tzBottomLeft} onPress={() => navigation.navigate('Statistics', { worldSlug })} accessibilityLabel={t('statisticsBtn')} accessibilityRole="button" />
          <TouchableOpacity activeOpacity={0.85} style={styles.tzBottomRight} onPress={() => navigation.navigate({ name: 'Quests', params: { worldSlug } } as any)} accessibilityLabel={t('questsBadges')} accessibilityRole="button" />
          <TouchableOpacity activeOpacity={0.85} style={[styles.tzTopLeft, isAtLimit && { opacity: 0.4 }]} onPress={handleAddPress} accessibilityLabel={t('addDrinkAction')} accessibilityRole="button" />
          <TouchableOpacity activeOpacity={0.85} style={styles.tzTopRight} onPress={() => navigation.navigate({ name: 'Collection', params: { worldSlug } } as any)} accessibilityLabel={t('myCollectionRhum')} accessibilityRole="button" />
          {weeklyQuests.length > 0 && (
            <View ref={weeklyRef} style={styles.weeklyWidget}>
              <View style={styles.weeklyHeader}>
                <Text style={styles.weeklyWidgetTitle}>{t('filterWeekly').toUpperCase()}</Text>
                <WeeklyCountdown style={styles.weeklyCountdown} />
              </View>
              {weeklyQuests.every(q => q.collected) && (
                <View style={styles.weeklyStamp} pointerEvents="none">
                  <Text style={styles.weeklyStampText}>{t('weeklyValidated')}</Text>
                </View>
              )}
              {weeklyQuests.map((q) => (
                <TouchableOpacity key={q.id} activeOpacity={0.85} onPress={() => navigation.navigate({ name: 'Quests', params: { worldSlug } } as any)}>
                  <ImageBackground source={require('../../../assets/page_add.png')} style={styles.weeklyCard} resizeMode="stretch" imageStyle={{ borderRadius: 6 }}>
                    <Text style={[styles.weeklyCardText, q.collected && styles.weeklyCardTextDone]} numberOfLines={1} ellipsizeMode="tail">{q.name}</Text>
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
            <ParchmentText style={styles.parchmentText} />
          </View>
          <View style={[styles.beerBtnTopLeft, isAtLimit && { opacity: 0.4 }]} pointerEvents="none">
            <View ref={addRef} style={styles.addHighlight} />
            <Image source={require('../../../assets/Button_whisky.png')} style={styles.buttonRhumImg} resizeMode="contain" />
            <Image source={require('../../../assets/Glass_beer.png')} style={styles.glassBeer} resizeMode="contain" />
            <Text style={styles.addRhumText}>{t('addBeer')}</Text>
          </View>
          <View style={styles.beerBtnBottomLeft} pointerEvents="none">
            <View ref={statsRef} style={[styles.addHighlight, Platform.OS === 'android' && { top: verticalScale(78), left: 0, width: scale(200) }]} />
            <Image source={require('../../../assets/Button_whisky.png')} style={styles.buttonRhumImg} resizeMode="contain" />
            <Text style={styles.statistiqueText}>{t('statisticsBtn')}</Text>
            <Image source={require('../../../assets/Statistics.png')} style={styles.statisticsIcon} resizeMode="contain" />
            <Image source={require('../../../assets/Camenbert.png')} style={styles.camembertIcon} resizeMode="contain" />
          </View>
          <View style={styles.beerBtnTopRight} pointerEvents="none">
            <View ref={collectionRef} style={styles.addHighlight} />
            <Image source={require('../../../assets/Button_whisky.png')} style={styles.buttonRhumImg} resizeMode="contain" />
            <Text style={styles.collectionText}>{t('myCollectionRhum')}</Text>
            <Image source={require('../../../assets/pack_of_beer.png')} style={styles.packBeerIcon} resizeMode="contain" />
          </View>
          <View style={styles.beerBtnBottomRight} pointerEvents="none">
            <View ref={questsRef} style={[styles.addHighlight, Platform.OS === 'android' && { top: verticalScale(78), left: 0, width: scale(200) }]} />
            <Image source={require('../../../assets/Button_whisky.png')} style={styles.buttonRhumImg} resizeMode="contain" />
            <Text style={styles.questsText}>{t('questsBadges')}</Text>
            <Image source={require('../../../assets/Quests.png')} style={styles.questsIcon} resizeMode="contain" />
          </View>
          <TouchableOpacity activeOpacity={0.85} style={styles.tzBottomLeft} onPress={() => navigation.navigate('Statistics', { worldSlug })} accessibilityLabel={t('statisticsBtn')} accessibilityRole="button" />
          <TouchableOpacity activeOpacity={0.85} style={styles.tzBottomRight} onPress={() => navigation.navigate({ name: 'Quests', params: { worldSlug } } as any)} accessibilityLabel={t('questsBadges')} accessibilityRole="button" />
          <TouchableOpacity activeOpacity={0.85} style={[styles.tzTopLeft, isAtLimit && { opacity: 0.4 }]} onPress={handleAddPress} accessibilityLabel={t('addDrinkAction')} accessibilityRole="button" />
          <TouchableOpacity activeOpacity={0.85} style={styles.tzTopRight} onPress={() => navigation.navigate({ name: 'Collection', params: { worldSlug } } as any)} accessibilityLabel={t('myCollectionRhum')} accessibilityRole="button" />
          {weeklyQuests.length > 0 && (
            <View ref={weeklyRef} style={styles.weeklyWidget}>
              <View style={styles.weeklyHeader}>
                <Text style={styles.weeklyWidgetTitle}>{t('filterWeekly').toUpperCase()}</Text>
                <WeeklyCountdown style={styles.weeklyCountdown} />
              </View>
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
                    <Text style={[styles.weeklyCardText, q.collected && styles.weeklyCardTextDone]} numberOfLines={1} ellipsizeMode="tail">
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
            <ParchmentText style={styles.parchmentText} />
          </View>
          <Text style={styles.worldRhumTitle}>{t('worldRhum')}</Text>
          <View style={[styles.buttonRhumTop, isAtLimit && { opacity: 0.4 }]} pointerEvents="none">
            <View ref={addRef} style={styles.addHighlight} />
            <Image source={require('../../../assets/Button_rhum.png')} style={styles.buttonRhumImg} resizeMode="contain" />
            <Image source={require('../../../assets/Glass_of_rum.png')} style={styles.glassRum} resizeMode="contain" />
            <Text style={styles.addRhumText}>{t('addRhum')}</Text>
          </View>
          <View style={styles.buttonRhumBottomWrap} pointerEvents="none">
            <View ref={statsRef} style={[styles.addHighlight, Platform.OS === 'android' && { top: verticalScale(78), left: 0, width: scale(200) }]} />
            <Image source={require('../../../assets/Button_rhum.png')} style={styles.buttonRhumImg} resizeMode="contain" />
            <Text style={styles.statistiqueText}>{t('statisticsBtn')}</Text>
            <Image source={require('../../../assets/Statistics.png')} style={styles.statisticsIcon} resizeMode="contain" />
            <Image source={require('../../../assets/Camenbert.png')} style={styles.camembertIcon} resizeMode="contain" />
          </View>
          <View style={styles.buttonRhumTopRight} pointerEvents="none">
            <View ref={collectionRef} style={styles.addHighlight} />
            <Image source={require('../../../assets/Button_rhum.png')} style={styles.buttonRhumImg} resizeMode="contain" />
            <Text style={styles.collectionText}>{t('myCollectionRhum')}</Text>
            <Image source={require('../../../assets/Pack_of_rum.png')} style={styles.packRumIcon} resizeMode="contain" />
          </View>
          <View style={styles.buttonRhumRightWrap} pointerEvents="none">
            <View ref={questsRef} style={[styles.addHighlight, Platform.OS === 'android' && { top: verticalScale(78), left: 0, width: scale(200) }]} />
            <Image source={require('../../../assets/Button_rhum.png')} style={styles.buttonRhumImg} resizeMode="contain" />
            <Text style={styles.questsText}>{t('questsBadges')}</Text>
            <Image source={require('../../../assets/Quests.png')} style={styles.questsIcon} resizeMode="contain" />
          </View>
          <TouchableOpacity activeOpacity={0.85} style={styles.tzBottomLeft} onPress={() => navigation.navigate('Statistics', { worldSlug })} accessibilityLabel={t('statisticsBtn')} accessibilityRole="button" />
          <TouchableOpacity activeOpacity={0.85} style={styles.tzBottomRight} onPress={() => navigation.navigate({ name: 'Quests', params: { worldSlug } } as any)} accessibilityLabel={t('questsBadges')} accessibilityRole="button" />
          <TouchableOpacity activeOpacity={0.85} style={[styles.tzTopLeft, isAtLimit && { opacity: 0.4 }]} onPress={handleAddPress} accessibilityLabel={t('addDrinkAction')} accessibilityRole="button" />
          <TouchableOpacity activeOpacity={0.85} style={styles.tzTopRight} onPress={() => navigation.navigate({ name: 'Collection', params: { worldSlug } } as any)} accessibilityLabel={t('myCollectionRhum')} accessibilityRole="button" />
          {weeklyQuests.length > 0 && (
            <View ref={weeklyRef} style={styles.weeklyWidget}>
              <View style={styles.weeklyHeader}>
                <Text style={styles.weeklyWidgetTitle}>{t('filterWeekly').toUpperCase()}</Text>
                <WeeklyCountdown style={styles.weeklyCountdown} />
              </View>
              {weeklyQuests.every(q => q.collected) && (
                <View style={styles.weeklyStamp} pointerEvents="none">
                  <Text style={styles.weeklyStampText}>{t('weeklyValidated')}</Text>
                </View>
              )}
              {weeklyQuests.map((q) => (
                <TouchableOpacity key={q.id} activeOpacity={0.85} onPress={() => navigation.navigate({ name: 'Quests', params: { worldSlug } } as any)}>
                  <ImageBackground source={require('../../../assets/page_add.png')} style={styles.weeklyCard} resizeMode="stretch" imageStyle={{ borderRadius: 6 }}>
                    <Text style={[styles.weeklyCardText, q.collected && styles.weeklyCardTextDone]} numberOfLines={1} ellipsizeMode="tail">{q.name}</Text>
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
          ref={helpBtnRef}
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
          onSkip={() => { setTourVisible(false); setForceTour(false); markAllWorldToursSeen(worldSlug, user?.id); }}
          nextLabel={t('next')}
          skipLabel={t('skip')}
          finishLabel={t('letsGo')}
        />
      )}
      {isMainWorld && (
        <TourOverlay
          steps={xpIntroSteps}
          visible={xpIntroVisible}
          onFinish={finishXpIntro}
          onSkip={finishXpIntro}
          nextLabel={t('next')}
          skipLabel={t('skip')}
          finishLabel={t('letsGo')}
        />
      )}

      <Modal transparent visible={xpLogsVisible} animationType="slide" onRequestClose={() => setXpLogsVisible(false)}>
        <View style={styles.cavePleineOverlay}>
          <View style={styles.xpLogsBox}>
            <Text style={styles.cavePleineTitle}>{t('xpHistoryTitle')}</Text>
            {xpLogsLoading && <ActivityIndicator color="#C9A84C" size="large" style={{ marginVertical: 24 }} />}
            {!xpLogsLoading && xpLogsOffline && (
              <View style={{ alignItems: 'center', padding: 16 }}>
                <Text style={styles.xpLogsOfflineText}>{t('noInternetMsg')}</Text>
                <TouchableOpacity onPress={fetchXpLogs} style={{ marginTop: 12, padding: 10, backgroundColor: '#C9A84C', borderRadius: 8 }}>
                  <Text style={{ color: '#0D0A05', fontWeight: 'bold' }}>{t('retryBtn')}</Text>
                </TouchableOpacity>
              </View>
            )}
            {!xpLogsLoading && !xpLogsOffline && xpLogs.length === 0 && (
              <Text style={styles.xpLogsOfflineText}>{t('noHistoryYetMsg')}</Text>
            )}
            {!xpLogsLoading && !xpLogsOffline && xpLogs.length > 0 && (
              <ScrollView style={{ maxHeight: 320 }} showsVerticalScrollIndicator={false}>
                {xpLogs.map((log) => (
                  <View key={log.id} style={styles.xpLogRow}>
                    <Text style={styles.xpLogIcon}>{log.xp_delta > 0 ? '▲' : log.xp_delta < 0 ? '▼' : '•'}</Text>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.xpLogReason}>{xpReasonLabel(log.reason)}</Text>
                      <Text style={styles.xpLogTime}>{formatRelativeTime(log.created_at)}</Text>
                    </View>
                    {log.xp_delta !== 0 && (
                      <Text style={[styles.xpLogDelta, { color: log.xp_delta > 0 ? '#4CAF50' : '#F44336' }]}>
                        {log.xp_delta > 0 ? '+' : ''}{log.xp_delta} XP
                      </Text>
                    )}
                  </View>
                ))}
              </ScrollView>
            )}
            <TouchableOpacity onPress={() => setXpLogsVisible(false)} style={{ marginTop: 16, alignSelf: 'center', padding: 10 }}>
              <Text style={{ color: '#C9A84C', fontWeight: 'bold', fontSize: moderateScale(15, 0.3) }}>{t('closeBtn')}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      <Modal transparent visible={cavePleineModal} animationType="fade" onRequestClose={() => setCavePleineModal(false)}>
        <View style={styles.cavePleineOverlay}>
          <View style={styles.cavePleineBox}>
            <View style={styles.cavePleineHeader}>
              <View style={styles.cavePleineHeaderLine} />
              <Text style={styles.cavePleineHeaderIcon}>{worldSlug === 'beer' ? '🍺' : worldSlug === 'whisky' ? '🥃' : '🍹'}</Text>
              <View style={styles.cavePleineHeaderLine} />
            </View>
            <Text style={styles.cavePleineTitre}>{t('cavePleineTitle')}</Text>
            <Text style={styles.cavePleineDesc}>{t('cavePleineMsg')}</Text>
            <View style={styles.cavePleineActions}>
              <TouchableOpacity style={styles.cavePleineCancel} onPress={() => setCavePleineModal(false)}>
                <Text style={styles.cavePleineCancelText}>{t('cancel')}</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.cavePleineSub} onPress={() => { setCavePleineModal(false); navigation.navigate('WorldSelection', { openSubscription: true, chosenWorld: (profile as any)?.chosen_world ?? worldSlug }); }}>
                <Text style={styles.cavePleineSubText}>{t('subscribeBtn')}</Text>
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
  helpBtn: { position: 'absolute', right: scale(12), width: scale(30), height: scale(30), borderRadius: scale(15), borderWidth: 1.5, alignItems: 'center', justifyContent: 'center', zIndex: 10 },
  helpBtnText: { fontSize: moderateScale(16, 0.3), fontWeight: 'bold', lineHeight: verticalScale(20) },
  rumProfile: { flexDirection: 'row', alignItems: 'center', gap: moderateScale(8), marginTop: verticalScale(4) },
  rumAvatar: { width: Platform.OS === 'android' ? scale(50) : scale(44), height: Platform.OS === 'android' ? scale(57) : scale(50), alignItems: 'center', justifyContent: 'center' },
  rumAvatarImg: { width: '100%', height: '100%' },
  rumAvatarEmoji: { fontSize: moderateScale(20, 0.3) },
  rumProfileInfo: { gap: moderateScale(2) },
  rumPseudo: { fontSize: moderateScale(12, 0.3), fontFamily: 'Cinzel-Bold', color: '#FFFFFF', letterSpacing: 1 },
  rumLevelText: { color: '#F5C518', fontSize: moderateScale(11, 0.3), fontFamily: 'Cinzel-Bold', letterSpacing: 1 },
  rumXpBar: { height: verticalScale(5), width: Platform.OS === 'android' ? scale(68) : scale(100), backgroundColor: 'rgba(255,255,255,0.12)', borderRadius: moderateScale(2), overflow: 'hidden', marginTop: Platform.OS === 'android' ? verticalScale(3) : 0 },
  rumXpFill: { height: '100%', backgroundColor: '#F5C518', borderRadius: moderateScale(2) },
  rumXpText: { fontSize: moderateScale(8, 0.3), color: 'rgba(90,202,138,0.7)', marginTop: Platform.OS === 'android' ? verticalScale(3) : 0 },
  buttonRhum: { position: 'absolute', bottom: verticalScale(20), left: scale(-3), width: scale(200), height: scale(200) },
  buttonRhumBottomWrap: { position: 'absolute', bottom: verticalScale(20), left: scale(-3), width: scale(200), height: scale(200), alignItems: 'center', justifyContent: 'center', zIndex: 1 },
  statistiqueText: { position: 'absolute', top: verticalScale(58), left: scale(18), color: '#F5ECD7', fontSize: moderateScale(15, 0.3), fontFamily: 'Cinzel-Bold', letterSpacing: 0.5 },
  statisticsIcon: { position: 'absolute', bottom: verticalScale(40), left: scale(20), width: '40%', height: '40%' },
  camembertIcon: { position: 'absolute', bottom: verticalScale(55), left: '55%', width: '40%', height: '40%' },
  mascotRum2: { position: 'absolute', bottom: verticalScale(298), left: scale(-3), width: scale(240), height: scale(240) },
  mascotWhiskySolo: { position: 'absolute', bottom: verticalScale(258), left: scale(-25), width: scale(240), height: scale(240) },
  mascotBeer: { position: 'absolute', bottom: verticalScale(216), left: scale(-73), width: scale(340), height: scale(340) },
beerBtnTopLeft: { position: 'absolute', bottom: verticalScale(140), left: scale(-3), width: scale(200), height: scale(200), zIndex: 2 },
  addHighlight: { position: 'absolute', top: verticalScale(45), left: scale(10), width: scale(180), height: verticalScale(105) },
  innerTouchZone: { position: 'absolute', top: verticalScale(36), left: 0, right: 0, height: verticalScale(120) },
  tzTopLeft: { position: 'absolute', bottom: verticalScale(184), height: verticalScale(120), left: scale(-3), width: scale(200), zIndex: 20 },
  tzBottomLeft: { position: 'absolute', bottom: verticalScale(56), height: verticalScale(128), left: scale(-3), width: scale(200), zIndex: 20 },
  tzTopRight: { position: 'absolute', bottom: verticalScale(184), height: verticalScale(120), right: scale(-3), width: scale(200), zIndex: 20 },
  tzBottomRight: { position: 'absolute', bottom: verticalScale(56), height: verticalScale(128), right: scale(-3), width: scale(200), zIndex: 20 },
  beerBtnBottomLeft: { position: 'absolute', bottom: verticalScale(20), left: scale(-3), width: scale(200), height: scale(200), alignItems: 'center', justifyContent: 'center', zIndex: 1 },
  beerBtnTopRight: { position: 'absolute', bottom: verticalScale(140), right: scale(-3), width: scale(200), height: scale(200), alignItems: 'center', justifyContent: 'center', zIndex: 2 },
  beerBtnBottomRight: { position: 'absolute', bottom: verticalScale(20), right: scale(-3), width: scale(200), height: scale(200), alignItems: 'center', justifyContent: 'center', zIndex: 1 },
  parchmentWrap: { position: 'absolute', right: 0, bottom: verticalScale(275), width: scale(205), height: verticalScale(275), transform: [{ rotate: '6deg' }], alignItems: 'center', justifyContent: 'center' },
  parchment: { position: 'absolute', width: '100%', height: '100%' },
  parchmentText: { color: '#3A1A00', fontSize: moderateScale(12, 0.3), fontFamily: 'Cinzel-Bold', textAlign: 'center', lineHeight: Platform.OS === 'android' ? verticalScale(14) : verticalScale(20), paddingHorizontal: scale(32) },
  // Retest ciblé (15/09/2026) : premier essai (26 vs 36) faussé par un réglage système "Taille
  // du texte" non par défaut sur l'appareil de test (font_scale=1.7 au lieu de 1.0) — refait ici
  // sur une base propre (font_scale=1.0 confirmé via adb) avant de conclure.
  worldRhumTitle: { position: 'absolute', bottom: verticalScale(480), right: scale(30), color: '#F5ECD7', fontSize: moderateScale(36, 0.3), fontFamily: 'Cinzel-Bold', letterSpacing: 2, textAlign: 'right', textShadowColor: '#001208', textShadowOffset: { width: 2, height: 2 }, textShadowRadius: 4 },
  buttonRhumTop: { position: 'absolute', bottom: verticalScale(140), left: scale(-3), width: scale(200), height: scale(200), zIndex: 2 },
  buttonRhumImg: { width: '100%', height: '100%' },
  glassRum: { position: 'absolute', width: '70%', height: '70%', right: scale(-20), top: '15%' },
  glassWhisky: { position: 'absolute', width: '47%', height: '47%', right: scale(-7), top: '25%' },
  glassBeer: { position: 'absolute', width: '62%', height: '62%', right: scale(-17), top: '15%' },
  addRhumText: { position: 'absolute', left: Platform.OS === 'android' ? scale(18) : scale(30), top: '37%', color: '#F5ECD7', fontSize: moderateScale(16, 0.3), fontFamily: 'Cinzel-Bold', letterSpacing: 0.5, textAlign: 'left', textShadowColor: '#000', textShadowOffset: { width: 1, height: 1 }, textShadowRadius: 2 },
  buttonRhumRight: { position: 'absolute', bottom: verticalScale(20), right: scale(-3), width: scale(200), height: scale(200) },
  buttonRhumRightWrap: { position: 'absolute', bottom: verticalScale(20), right: scale(-3), width: scale(200), height: scale(200), alignItems: 'center', justifyContent: 'center', zIndex: 1 },
  questsIcon: { position: 'absolute', right: scale(10), width: '45%', height: '45%' },
  questsText: { position: 'absolute', left: scale(23), top: '37%', color: '#F5ECD7', fontSize: moderateScale(16, 0.3), fontFamily: 'Cinzel-Bold', letterSpacing: 0.5, textShadowColor: '#000', textShadowOffset: { width: 1, height: 1 }, textShadowRadius: 2 },
  buttonRhumTopRight: { position: 'absolute', bottom: verticalScale(140), right: scale(-3), width: scale(200), height: scale(200), zIndex: 2 },
  buttonRhumTopRightWrap: { position: 'absolute', bottom: verticalScale(140), right: scale(-3), width: scale(200), height: scale(200), alignItems: 'center', justifyContent: 'center', zIndex: 2 },
  packRumIcon: { position: 'absolute', right: scale(20), top: verticalScale(70), width: '40%', height: '40%' },
  packWhiskyIcon: { position: 'absolute', right: scale(20), top: verticalScale(70), width: '36%', height: '36%' },
  packBeerIcon: { position: 'absolute', right: scale(18), width: '38%', height: '38%', transform: [{ translateY: verticalScale(6) }] },
  collectionText: { position: 'absolute', left: scale(20), top: verticalScale(58), color: '#F5ECD7', fontSize: moderateScale(15, 0.3), fontFamily: 'Cinzel-Bold', letterSpacing: 0.5, textAlign: 'center', textShadowColor: '#000', textShadowOffset: { width: 1, height: 1 }, textShadowRadius: 2 },
  safe: { flex: 1 },
  header: { padding: scale(20), paddingBottom: verticalScale(12) },
  backText: { fontSize: moderateScale(16, 0.3), marginBottom: verticalScale(12) },
  titleRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  title: { fontSize: moderateScale(22, 0.3), fontWeight: 'bold', flex: 1 },
  addButton: { borderRadius: moderateScale(20), paddingVertical: moderateScale(8), paddingHorizontal: scale(16), borderWidth: 1.5, borderColor: '#8B6914' },
  addButtonText: { color: '#0D0A05', fontWeight: 'bold', fontSize: moderateScale(14, 0.3) },
  searchRow: { paddingHorizontal: scale(20), marginBottom: verticalScale(12) },
  searchInput: { borderWidth: 1, borderRadius: moderateScale(12), padding: moderateScale(12), fontSize: moderateScale(14, 0.3) },
  tabs: { flexDirection: 'row', marginHorizontal: scale(20), marginBottom: verticalScale(12), gap: moderateScale(8) },
  tab: {
    flex: 1,
    paddingVertical: moderateScale(8),
    borderRadius: moderateScale(20),
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.08)',
  },
  tabText: { fontSize: moderateScale(13, 0.3), fontWeight: '600' },
  loader: { flex: 1 },
  list: { paddingHorizontal: scale(20), paddingBottom: verticalScale(20), gap: moderateScale(10) },
  card: {
    borderRadius: moderateScale(14),
    padding: moderateScale(16),
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  cardContent: { flex: 1 },
  cardTop: { flexDirection: 'row', alignItems: 'center', gap: moderateScale(6), marginBottom: verticalScale(4) },
  drinkName: { fontSize: moderateScale(16, 0.3), fontWeight: '600' },
  drinkMeta: { fontSize: moderateScale(13, 0.3) },
  arrow: { fontSize: moderateScale(20, 0.3), marginLeft: scale(12) },
  empty: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: scale(40), gap: moderateScale(16) },
  emptyText: { fontSize: moderateScale(15, 0.3), textAlign: 'center', lineHeight: verticalScale(22) },
  emptyButton: { borderRadius: moderateScale(12), paddingVertical: moderateScale(12), paddingHorizontal: scale(24), borderWidth: 1.5, borderColor: '#8B6914' },
  emptyButtonText: { color: '#0D0A05', fontWeight: 'bold', fontSize: moderateScale(15, 0.3) },
  weeklyWidget: {
    position: 'absolute',
    top: verticalScale(110),
    right: 0,
    width: scale(220),
    gap: moderateScale(4),
    zIndex: 10,
  },
  weeklyHeader: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: verticalScale(2),
  },
  weeklyCountdown: {
    color: '#C8A96E',
    fontSize: moderateScale(8, 0.3),
    fontFamily: 'Cinzel',
    letterSpacing: 0.5,
    marginLeft: scale(4),
  },
  weeklyWidgetTitle: {
    color: '#C8A96E',
    fontSize: moderateScale(8, 0.3),
    fontFamily: 'Cinzel',
    fontWeight: 'bold',
    letterSpacing: 1.5,
    textAlign: 'center',
  },
  weeklyCard: {
    width: scale(220),
    height: verticalScale(30),
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: scale(20),
  },
  weeklyCardText: {
    color: '#2A1200',
    fontSize: moderateScale(10, 0.3),
    fontFamily: 'Cinzel',
    fontWeight: 'bold',
    textAlign: 'center',
    lineHeight: Platform.OS === 'android' ? verticalScale(12) : verticalScale(14),
  },
  weeklyCardTextDone: {
    color: 'rgba(42,18,0,0.35)',
    textDecorationLine: 'line-through',
  },
  weeklyCardCheck: {
    position: 'absolute',
    right: scale(6),
    alignItems: 'center',
    justifyContent: 'center',
  },
  weeklyCardCheckText: { color: '#22C55E', fontSize: moderateScale(14, 0.3), fontWeight: 'bold' },
  weeklyStamp: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 20,
    transform: [{ rotate: '-25deg' }],
  },
  weeklyStampText: {
    color: '#22C55E',
    fontSize: moderateScale(20, 0.3),
    fontFamily: 'Cinzel',
    fontWeight: 'bold',
    borderWidth: 2.5,
    borderColor: '#22C55E',
    borderRadius: moderateScale(4),
    paddingHorizontal: scale(8),
    paddingVertical: verticalScale(3),
    letterSpacing: 3,
    opacity: 0.9,
  },

  cavePleineOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.75)', alignItems: 'center', justifyContent: 'center', padding: scale(24) },
  cavePleineBox: { backgroundColor: '#1A0E04', borderRadius: moderateScale(16), borderWidth: 1.5, borderColor: '#C8A96E55', padding: moderateScale(16), width: '100%', alignItems: 'center', shadowColor: '#C8A96E', shadowOffset: { width: 0, height: 0 }, shadowOpacity: 0.2, shadowRadius: 16, elevation: 12 },
  cavePleineHeader: { flexDirection: 'row', alignItems: 'center', gap: moderateScale(8), marginBottom: verticalScale(6), width: '100%' },
  cavePleineHeaderLine: { flex: 1, height: 1, backgroundColor: '#C8A96E44' },
  cavePleineHeaderIcon: { fontSize: moderateScale(18, 0.3) },
  cavePleineTitre: { color: '#C8A96E', fontFamily: 'Cinzel-Bold', fontSize: moderateScale(15, 0.3), textAlign: 'center', marginBottom: verticalScale(8), letterSpacing: 1 },
  cavePleineDesc: { color: '#F5ECD7', fontFamily: 'Cinzel', fontSize: moderateScale(11, 0.3), textAlign: 'center', lineHeight: verticalScale(17), marginBottom: verticalScale(12) },
  cavePleineActions: { flexDirection: 'row', gap: moderateScale(10), width: '100%' },
  cavePleineCancel: { flex: 1, borderWidth: 1, borderColor: 'rgba(200,100,100,0.5)', borderRadius: moderateScale(10), padding: moderateScale(10), alignItems: 'center' },
  cavePleineCancelText: { color: 'rgba(200,100,100,0.8)', fontFamily: 'Cinzel-Bold', fontSize: moderateScale(12, 0.3) },
  cavePleineSub: { flex: 1, backgroundColor: '#C8A96E', borderRadius: moderateScale(10), padding: moderateScale(10), alignItems: 'center', borderWidth: 1, borderColor: '#8B6914' },
  cavePleineSubText: { color: '#0D0A05', fontFamily: 'Cinzel-Bold', fontSize: moderateScale(12, 0.3) },
  cavePleineTitle: { color: '#C8A96E', fontFamily: 'Cinzel-Bold', fontSize: moderateScale(15, 0.3), textAlign: 'center', marginBottom: verticalScale(14), letterSpacing: 1 },
  xpLogsBox: { backgroundColor: '#1A0E04', borderRadius: moderateScale(16), borderWidth: 1.5, borderColor: '#C8A96E55', padding: scale(20), width: '100%', shadowColor: '#C8A96E', shadowOffset: { width: 0, height: 0 }, shadowOpacity: 0.2, shadowRadius: 16, elevation: 12 },
  xpLogRow: { flexDirection: 'row', alignItems: 'center', gap: moderateScale(10), paddingVertical: verticalScale(8), borderBottomWidth: 1, borderBottomColor: '#C8A96E22' },
  xpLogIcon: { fontSize: moderateScale(12, 0.3), color: '#C9A84C', width: scale(14), textAlign: 'center' },
  xpLogDelta: { fontFamily: 'Cinzel-Bold', fontSize: moderateScale(13, 0.3), minWidth: scale(60), textAlign: 'right' },
  xpLogReason: { color: '#F5ECD7', fontFamily: 'Cinzel', fontSize: moderateScale(12, 0.3) },
  xpLogTime: { color: '#8B7355', fontFamily: 'Cinzel', fontSize: moderateScale(10, 0.3), marginTop: verticalScale(2) },
  xpLogsOfflineText: { color: '#8B7355', fontFamily: 'Cinzel', fontSize: moderateScale(13, 0.3), textAlign: 'center', marginVertical: verticalScale(16) },
});
