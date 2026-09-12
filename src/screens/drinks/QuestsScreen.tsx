import React, { useEffect, useRef, useState, useMemo } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, ImageBackground,
  ScrollView, Image, ActivityIndicator, Dimensions, Platform,
} from 'react-native';
import Svg, { Image as SvgImage, Defs, Filter, FeColorMatrix } from 'react-native-svg';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RouteProp } from '@react-navigation/native';
import { RootStackParamList } from '../../navigation';
import { useLang } from '../../contexts/LanguageContext';
import { useAuth } from '../../contexts/AuthContext';
import { supabase } from '../../lib/supabase';
import { getBadgeImage } from '../../lib/badges';
import { useCountry } from '../../contexts/CountryContext';
import { getMonthlyQuests } from '../../lib/quests';
import { countForQuestDelta, getMonthlyQuestBaselineDrinks, getWeeklyQuestDrinks, DrinkDetail } from '../../lib/questRewards';
import { WeeklyCountdown, MonthlyCountdown } from '../../components/CountdownText';
import { translateCountry, normalizeCountry } from '../../lib/countries';
import { stripGenericProducerPrefix } from '../../lib/breweryDisplay';
import { useBadgeNotification } from '../../contexts/BadgeNotificationContext';
import TourOverlay, { TourStep } from '../../components/TourOverlay';
import { hasSeenTour, markTourSeen, hasSeenTourInAnyWorld, markAllWorldToursSeen } from '../../lib/tour';
import { scale, verticalScale, moderateScale } from '../../lib/responsive';

const backgrounds: Record<string, any> = {
  rum:    require('../../../assets/Background_rhum.png'),
  whisky: require('../../../assets/Background_whisky.png'),
  beer:   require('../../../assets/Background_beer.png'),
};

const { width } = Dimensions.get('window');


const PAD = scale(12);
const GAP = scale(2);
const COLS = 5;
const CARD_W = Math.floor((width - PAD * 2 - GAP * (COLS - 1)) / COLS * 0.9);
const DETAIL_SIZE = scale(140);

type BadgeInfo = {
  icon: string;
  name: string;
  description: string;
  objective: string | null;
  trigger_type?: string;
  trigger_value?: number;
  filter_country?: string | null;
};

async function fetchBadgesWithTranslations(lang: string): Promise<BadgeInfo[]> {
  const { data: badgesData } = await supabase.from('badges').select('id,icon,name,description,objective,trigger_type,trigger_value,filter_country');
  const base = badgesData ?? [];
  if (lang === 'fr' || base.length === 0) {
    return base.map((b: any) => ({ icon: b.icon, name: b.name, description: b.description, objective: b.objective, trigger_type: b.trigger_type, trigger_value: b.trigger_value, filter_country: b.filter_country ?? null }));
  }
  const ids = base.map((b: any) => b.id);
  const { data: trData } = await supabase
    .from('badge_translations')
    .select('badge_id,name,description,objective')
    .in('badge_id', ids)
    .eq('lang', lang);
  const trMap = new Map((trData ?? []).map((tr: any) => [tr.badge_id, tr]));
  return base.map((b: any) => {
    const tr = trMap.get(b.id);
    return {
      icon: b.icon,
      name: tr?.name ?? b.name,
      description: tr?.description ?? b.description,
      objective: tr?.objective ?? b.objective,
      trigger_type: b.trigger_type,
      trigger_value: b.trigger_value,
      filter_country: b.filter_country ?? null,
    };
  });
}

function chunk<T>(arr: T[], size: number): T[][] {
  const out: T[][] = [];
  for (let i = 0; i < arr.length; i += size) out.push(arr.slice(i, i + size));
  return out;
}

// t('brewery')/t('distillery') sont stockées en MAJUSCULES (pensées pour un placeholder de
// champ) — remises en casse normale pour une ligne de lecture normale, même helper que
// DrinkDetailScreen.tsx/AllDrinksScreen.tsx.
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1).toLowerCase();


// React.memo : même fix que GrayscaleImage sur WorldSelectionScreen.tsx (07/09) — sans lui,
// chaque cellule de badge grisé re-rendait son sous-arbre Svg/Filter à chaque re-render du
// parent (tap de badge, changement de filtre, rechargement on-focus), coûteux vu le nombre de
// badges non obtenus affichés. Audit performance du 10/09/2026.
const GrayscaleBadge = React.memo(function GrayscaleBadge({ uri, uid, size = CARD_W }: { uri: string; uid: string; size?: number }) {
  const filterId = `gs_${uid}`;
  return (
    <Svg width={size} height={size} style={{ overflow: 'hidden' }}>
      <Defs>
        <Filter id={filterId}>
          <FeColorMatrix type="saturate" values="0" />
        </Filter>
      </Defs>
      <SvgImage href={uri} x={0} y={0} width={size} height={size} filter={`url(#${filterId})`} preserveAspectRatio="xMidYMid meet" />
    </Svg>
  );
});

type Props = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'Quests'>;
  route: RouteProp<RootStackParamList, 'Quests'>;
};

export default function QuestsScreen({ navigation, route }: Props) {
  const { worldSlug } = route.params;
  const { t, lang } = useLang();
  const { user, profile } = useAuth();
  const { country } = useCountry();
  const { earnedIconKeys: earnedIcons, setEarnedIconKeys: setEarnedIcons } = useBadgeNotification();
  const [allBadges, setAllBadges] = useState<BadgeInfo[]>([]);
  const userCountry = profile?.country ?? country;
  // Dérivé de allBadges (base Supabase), pas d'une liste codée en dur dans badges.ts : un
  // badge ajouté/renommé en base apparaissait avant ici SEULEMENT s'il était répliqué
  // manuellement dans badges.ts (sinon invisible sur cet écran tout en apparaissant bien
  // dans BadgesScreen.tsx, qui lui interroge déjà la DB directement) — trouvé par l'audit du
  // 05/09/2026. `.includes()` (pas `.endsWith()`) pour matcher aussi les badges pays comme
  // "badge11_beer_belge", même convention que BadgesScreen.tsx.
  // b.icon?. : une ligne badges avec icon null/undefined (donnée corrompue, migration
  // partielle) plantait ce render sur tous les rendus suivants faute de garde — audit du
  // 10/09/2026.
  // useMemo : ce bloc (filter + 2x Object.fromEntries + un appel au pont natif
  // Image.resolveAssetSource par badge) tournait à chaque rendu, y compris sur des re-renders
  // sans rapport (tap de badge, toggle de filtre) — audit performance du 10/09/2026.
  const { worldBadgeInfos, BADGE_IMAGES, BADGE_URIS } = useMemo(() => {
    const infos = allBadges.filter(b =>
      b.icon?.includes(`_${worldSlug}`) &&
      (!b.filter_country || normalizeCountry(b.filter_country) === normalizeCountry(userCountry))
    );
    const images: Record<string, any> = Object.fromEntries(infos.map(b => [b.icon, getBadgeImage(b.icon)]));
    const uris: Record<string, string> = Object.fromEntries(
      Object.entries(images).map(([k, src]) => [k, Image.resolveAssetSource(src as any)?.uri ?? ''])
    );
    return { worldBadgeInfos: infos, BADGE_IMAGES: images, BADGE_URIS: uris };
  }, [allBadges, worldSlug, userCountry]);
  const STATIC_BADGES = worldBadgeInfos.map(b => b.icon);
  const [selectedIcon, setSelectedIcon] = useState<string | null>(`badge1_${worldSlug}`);
  const [loading, setLoading] = useState(worldSlug === 'beer' || worldSlug === 'whisky' || worldSlug === 'rum');
  const [loadError, setLoadError] = useState(false);
  const [drinkDetails, setDrinkDetails] = useState<DrinkDetail[]>([]);
  const [baselineDrinks, setBaselineDrinks] = useState<DrinkDetail[] | null>(null);
  const [worldCounts, setWorldCounts] = useState<Record<string, number>>({ beer: 0, whisky: 0, rum: 0 });
  const [loginDaysCount, setLoginDaysCount] = useState(0);
  const [activeTab, setActiveTab] = useState(0);
  const [questFilter, setQuestFilter] = useState<'all' | 'done' | 'inProgress'>('all');
  const [timeFilter, setTimeFilter] = useState<'permanent' | 'weekly' | 'monthly'>('monthly');
  const [weeklyQuests, setWeeklyQuests] = useState<{ id: string; name: string; brand: string | null; brewery: string | null; country: string | null; collected: boolean }[]>([]);
  const hScrollRef = useRef<ScrollView>(null);
  const bg = backgrounds[worldSlug] ?? backgrounds.beer;

  const tabsRef = useRef<any>(null);
  const questFiltersRef = useRef<any>(null);
  const [tourVisible, setTourVisible] = useState(false);
  // Incrémenté à chaque appel de loadBeerData/loadRumData/loadWhiskyData : un changement de
  // langue ([lang] dans l'effet ci-dessous) et un focus rapide de l'écran peuvent tous deux
  // relancer le chargement — sans ce jeton, un appel plus lent à finir peut écraser l'état
  // avec des données obsolètes même s'il a été lancé avant un appel plus récent.
  const loadTokenRef = useRef(0);

  const isImplemented = worldSlug === 'beer' || worldSlug === 'whisky' || worldSlug === 'rum';


  useEffect(() => {
    let cancelled = false;
    let tourTimer: ReturnType<typeof setTimeout> | null = null;
    if (worldSlug === 'beer') loadBeerData();
    else if (worldSlug === 'whisky') loadWhiskyData();
    else if (worldSlug === 'rum') loadRumData();
    hasSeenTour(`quests_${worldSlug}`, user?.id).then(async (seen) => {
      if (cancelled || seen) return;
      const seenElsewhere = await hasSeenTourInAnyWorld('quests', user?.id, worldSlug);
      if (cancelled) return;
      if (seenElsewhere) { markTourSeen(`quests_${worldSlug}`, user?.id); }
      else { tourTimer = setTimeout(() => { if (!cancelled) setTourVisible(true); }, 800); }
    });
    // Annule le minuteur d'ouverture du tutoriel si l'écran est quitté avant les 800ms
    // (sinon il pouvait tenter de s'afficher sur un écran déjà démonté).
    return () => { cancelled = true; if (tourTimer) clearTimeout(tourTimer); };
  }, [lang]);

  const reloadRef = useRef<() => void>(() => {});
  reloadRef.current = () => {
    if (worldSlug === 'beer') loadBeerData();
    else if (worldSlug === 'whisky') loadWhiskyData();
    else if (worldSlug === 'rum') loadRumData();
  };
  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => reloadRef.current());
    return unsubscribe;
  }, [navigation]);

  async function loadWeeklyForWorld(worldId: string, collectedIds: Set<string>, myToken: number) {
    const drinks = await getWeeklyQuestDrinks(worldSlug, worldId, user?.id, collectedIds);
    if (loadTokenRef.current !== myToken) return;
    setWeeklyQuests(drinks.map(d => ({ ...d, collected: collectedIds.has(d.id) })));
  }

  // Pure : dérive à la fois collectedIds (ce monde) et worldCounts (les 3 mondes) d'un seul
  // jeu de lignes user_ratings — avant l'audit performance du 10/09/2026, loadXData()
  // interrogeait user_ratings deux fois par chargement (une fois "brut" pour collectedIds,
  // une fois jointe aux mondes pour les compteurs) ; désormais un seul aller-retour sert les
  // deux besoins.
  function computeDistinctPerWorld(ratingsData: any[]): Record<string, Set<string>> {
    const distinctPerWorld: Record<string, Set<string>> = { beer: new Set(), whisky: new Set(), rum: new Set() };
    (ratingsData ?? []).forEach((r: any) => {
      const slug = r.drinks?.worlds?.slug;
      if (slug && r.drink_id) distinctPerWorld[slug]?.add(r.drink_id);
    });
    return distinctPerWorld;
  }

  async function loadBeerData() {
    if (!user) { setLoading(false); return; }
    const myToken = ++loadTokenRef.current;
    try {
      const [{ data: ubData }, { data: ratingsData }, { data: worldData, error: worldErr }, { count: loginCount }] = await Promise.all([
        supabase.from('user_badges').select('badge:badges(icon)').eq('user_id', user.id),
        supabase.from('user_ratings').select('drink_id, drinks!inner(worlds!inner(slug))').eq('user_id', user.id),
        supabase.from('worlds').select('id').eq('slug', 'beer').single(),
        supabase.from('user_login_days').select('*', { count: 'exact', head: true }).eq('user_id', user.id).eq('world_slug', worldSlug),
      ]);
      // Sans ce contrôle, une erreur ici (réseau, RLS) passait inaperçue : worldData?.id
      // ci-dessous était simplement faux, et l'écran finissait de charger normalement mais
      // vide (aucun badge, aucune progression), sans jamais afficher l'état d'erreur/Réessayer.
      if (worldErr || !worldData) throw worldErr ?? new Error('world_not_found');
      const icons = new Set((ubData ?? []).map((row: any) => row.badge?.icon).filter(Boolean));
      const badges = await fetchBadgesWithTranslations(lang);
      if (loadTokenRef.current !== myToken) return;
      setEarnedIcons(icons);
      setAllBadges(badges);
      const distinctPerWorld = computeDistinctPerWorld(ratingsData ?? []);
      setWorldCounts({ beer: distinctPerWorld.beer.size, whisky: distinctPerWorld.whisky.size, rum: distinctPerWorld.rum.size });
      setLoginDaysCount(loginCount ?? 0);
      if (worldData?.id) {
        const { data: detailsData } = await supabase
          .from('user_ratings')
          .select('drink_id, drinks!inner(world_id, country, type, style_category)')
          .eq('user_id', user.id)
          .eq('drinks.world_id', worldData.id);
        const seen = new Set<string>();
        const details: DrinkDetail[] = (detailsData ?? []).filter((r: any) => {
          if (!r.drink_id || seen.has(r.drink_id)) return false;
          seen.add(r.drink_id);
          return true;
        }).map((r: any) => ({ country: r.drinks?.country ?? null, type: r.drinks?.type ?? null, styleCategory: r.drinks?.style_category ?? null }));
        const bl = await getMonthlyQuestBaselineDrinks(user.id, 'beer', worldData.id);
        if (loadTokenRef.current !== myToken) return;
        setDrinkDetails(details);
        setBaselineDrinks(bl);
        await loadWeeklyForWorld(worldData.id, distinctPerWorld.beer, myToken);
      }
    } catch {
      if (loadTokenRef.current === myToken) setLoadError(true);
    } finally {
      if (loadTokenRef.current === myToken) setLoading(false);
    }
  }

  async function loadRumData() {
    if (!user) { setLoading(false); return; }
    const myToken = ++loadTokenRef.current;
    try {
      const [{ data: ubData }, { data: ratingsData }, { data: worldData, error: worldErr }, { count: loginCount }] = await Promise.all([
        supabase.from('user_badges').select('badge:badges(icon)').eq('user_id', user.id),
        supabase.from('user_ratings').select('drink_id, drinks!inner(worlds!inner(slug))').eq('user_id', user.id),
        supabase.from('worlds').select('id').eq('slug', 'rum').single(),
        supabase.from('user_login_days').select('*', { count: 'exact', head: true }).eq('user_id', user.id).eq('world_slug', worldSlug),
      ]);
      if (worldErr || !worldData) throw worldErr ?? new Error('world_not_found');
      const icons = new Set((ubData ?? []).map((row: any) => row.badge?.icon).filter(Boolean));
      const badges = await fetchBadgesWithTranslations(lang);
      if (loadTokenRef.current !== myToken) return;
      setEarnedIcons(icons);
      setAllBadges(badges);
      const distinctPerWorld = computeDistinctPerWorld(ratingsData ?? []);
      setWorldCounts({ beer: distinctPerWorld.beer.size, whisky: distinctPerWorld.whisky.size, rum: distinctPerWorld.rum.size });
      setLoginDaysCount(loginCount ?? 0);
      if (worldData?.id) {
        const { data: detailsData } = await supabase
          .from('user_ratings')
          .select('drink_id, drinks!inner(world_id, country, type, style_category)')
          .eq('user_id', user.id)
          .eq('drinks.world_id', worldData.id);
        const seen = new Set<string>();
        const details: DrinkDetail[] = (detailsData ?? []).filter((r: any) => {
          if (!r.drink_id || seen.has(r.drink_id)) return false;
          seen.add(r.drink_id);
          return true;
        }).map((r: any) => ({ country: r.drinks?.country ?? null, type: r.drinks?.type ?? null, styleCategory: r.drinks?.style_category ?? null }));
        const bl = await getMonthlyQuestBaselineDrinks(user.id, 'rum', worldData.id);
        if (loadTokenRef.current !== myToken) return;
        setDrinkDetails(details);
        setBaselineDrinks(bl);
        await loadWeeklyForWorld(worldData.id, distinctPerWorld.rum, myToken);
      }
    } catch {
      if (loadTokenRef.current === myToken) setLoadError(true);
    } finally {
      if (loadTokenRef.current === myToken) setLoading(false);
    }
  }

  async function loadWhiskyData() {
    if (!user) { setLoading(false); return; }
    const myToken = ++loadTokenRef.current;
    try {
      const [{ data: ubData }, { data: ratingsData }, { data: worldData, error: worldErr }, { count: loginCount }] = await Promise.all([
        supabase.from('user_badges').select('badge:badges(icon)').eq('user_id', user.id),
        supabase.from('user_ratings').select('drink_id, drinks!inner(worlds!inner(slug))').eq('user_id', user.id),
        supabase.from('worlds').select('id').eq('slug', 'whisky').single(),
        supabase.from('user_login_days').select('*', { count: 'exact', head: true }).eq('user_id', user.id).eq('world_slug', worldSlug),
      ]);
      if (worldErr || !worldData) throw worldErr ?? new Error('world_not_found');
      const icons = new Set((ubData ?? []).map((row: any) => row.badge?.icon).filter(Boolean));
      const badges = await fetchBadgesWithTranslations(lang);
      if (loadTokenRef.current !== myToken) return;
      setEarnedIcons(icons);
      setAllBadges(badges);
      const distinctPerWorld = computeDistinctPerWorld(ratingsData ?? []);
      setWorldCounts({ beer: distinctPerWorld.beer.size, whisky: distinctPerWorld.whisky.size, rum: distinctPerWorld.rum.size });
      setLoginDaysCount(loginCount ?? 0);
      if (worldData?.id) {
        const { data: detailsData } = await supabase
          .from('user_ratings')
          .select('drink_id, drinks!inner(world_id, country, type, style_category)')
          .eq('user_id', user.id)
          .eq('drinks.world_id', worldData.id);
        const seen = new Set<string>();
        const details: DrinkDetail[] = (detailsData ?? []).filter((r: any) => {
          if (!r.drink_id || seen.has(r.drink_id)) return false;
          seen.add(r.drink_id);
          return true;
        }).map((r: any) => ({ country: r.drinks?.country ?? null, type: r.drinks?.type ?? null, styleCategory: r.drinks?.style_category ?? null }));
        const bl = await getMonthlyQuestBaselineDrinks(user.id, 'whisky', worldData.id);
        if (loadTokenRef.current !== myToken) return;
        setDrinkDetails(details);
        setBaselineDrinks(bl);
        await loadWeeklyForWorld(worldData.id, distinctPerWorld.whisky, myToken);
      }
    } catch {
      if (loadTokenRef.current === myToken) setLoadError(true);
    } finally {
      if (loadTokenRef.current === myToken) setLoading(false);
    }
  }

  if (!isImplemented) {
    return (
      <ImageBackground source={bg} style={st.container} resizeMode="cover">
        <View style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(10,5,0,0.7)' }]} />
        <SafeAreaView style={st.centerSafe}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={st.backBtn} accessibilityRole="button" accessibilityLabel={t('back')}>
            <Text style={st.backText}>←</Text>
          </TouchableOpacity>
          <Text style={st.title}>{t('questsBadges').replace('\n', ' ')}</Text>
          <Text style={st.soon}>{t('comingSoon')}</Text>
        </SafeAreaView>
      </ImageBackground>
    );
  }

  const earnedCount = STATIC_BADGES.filter((k: string) => earnedIcons.has(k)).length;
  const selectedEarned = selectedIcon ? earnedIcons.has(selectedIcon) : false;

  function handleBadgePress(key: string) {
    setSelectedIcon(key);
  }

  function goToTab(index: number) {
    hScrollRef.current?.scrollTo({ x: index * width, animated: true });
    setActiveTab(index);
  }

  // useMemo : même fix que WorldSelectionScreen.tsx (07/09) — évite de redéclencher le
  // spotlight du TourOverlay à chaque re-render (notamment le rechargement on-focus de cet
  // écran) pendant que le tuto est affiché. Audit performance du 10/09/2026.
  const tourSteps: TourStep[] = useMemo(() => [
    {
      key: 'qTabs',
      ref: tabsRef,
      richText: <>{t('tourQuestsPart1')} <Text style={{ fontFamily: 'Cinzel-Bold' }}>{t('questsWord')}</Text> {t('tourQuestsPart2')} <Text style={{ fontFamily: 'Cinzel-Bold' }}>{t('badgesWord')}</Text> {t('tourQuestsPart3')}</>,
      text: `${t('tourQuestsPart1')} ${t('questsWord')} ${t('tourQuestsPart2')} ${t('badgesWord')} ${t('tourQuestsPart3')}`,
      tooltipPlacement: 'bottom',
      spotlightOffsetY: Platform.OS === 'android' ? verticalScale(45) : 0,
      textSize: Platform.OS === 'android' ? moderateScale(10, 0.3) : undefined,
    },
    {
      key: 'qFilters',
      ref: questFiltersRef,
      richText: <>{t('tourQuestsFilterPart1')}<Text style={{ fontFamily: 'Cinzel-Bold' }}>{t('weeklyWord')}</Text> / <Text style={{ fontFamily: 'Cinzel-Bold' }}>{t('monthlyWord')}</Text>{t('tourQuestsFilterMid')}<Text style={{ fontFamily: 'Cinzel-Bold' }}>{t('inProgressWord')}</Text> / <Text style={{ fontFamily: 'Cinzel-Bold' }}>{t('doneWord')}</Text>{t('tourQuestsFilterEnd')}</>,
      text: `${t('tourQuestsFilterPart1')}${t('weeklyWord')} / ${t('monthlyWord')}${t('tourQuestsFilterMid')}${t('inProgressWord')} / ${t('doneWord')}${t('tourQuestsFilterEnd')}`,
      tooltipPlacement: 'bottom',
      spotlightHeightAdjust: Platform.OS === 'android' ? verticalScale(-5) : verticalScale(-10),
      spotlightOffsetY: 0,
      textSize: Platform.OS === 'android' ? moderateScale(10, 0.3) : undefined,
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
  ], [t]);

  return (
    <ImageBackground source={bg} style={st.container} resizeMode="cover">
      <View style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(18,10,0,0.35)' }]} />
      <SafeAreaView style={st.safe}>
        <View style={st.headerRow}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={st.backBtn} accessibilityRole="button" accessibilityLabel={t('back')}>
            <Text style={st.backText}>←</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => setTourVisible(true)} style={st.helpBtn}>
            <Text style={st.helpBtnText} allowFontScaling={false}>?</Text>
          </TouchableOpacity>
        </View>
        <Text style={st.title}>{t('questsBadges').replace('\n', ' ')}</Text>

        {/* Tab indicators */}
        <View ref={tabsRef} style={st.tabs}>
          <TouchableOpacity onPress={() => goToTab(0)} style={[st.tab, activeTab === 0 && st.tabActive]}>
            <Text style={[st.tabText, activeTab === 0 && st.tabTextActive]}>{t('questsTabLabel')}</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => goToTab(1)} style={[st.tab, activeTab === 1 && st.tabActive]}>
            <Text style={[st.tabText, activeTab === 1 && st.tabTextActive]}>{t('badges')}</Text>
          </TouchableOpacity>
        </View>

        <ScrollView
          ref={hScrollRef}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          style={st.hScroll}
          onMomentumScrollEnd={e => setActiveTab(Math.round(e.nativeEvent.contentOffset.x / width))}
          scrollEventThrottle={16}
        >
          {/* Page 1 : Quêtes */}
          <View style={st.page}>
            <View ref={questFiltersRef}>
            <View style={st.questFilters}>
              {/* Toujours sélectionner f (jamais de bascule vers un 3e état "permanent" au
                  retap) : ce 3e état n'a aucune donnée associée dans quests.ts et faisait
                  retomber silencieusement l'écran sur les quêtes mensuelles sans qu'aucun
                  des deux boutons n'apparaisse actif. */}
              {(['weekly', 'monthly'] as const).map(f => (
                <TouchableOpacity key={f} style={[st.questFilterBtn, timeFilter === f && st.questFilterActive]} onPress={() => setTimeFilter(f)}>
                  <Text style={[st.questFilterText, timeFilter === f && st.questFilterTextActive]}>
                    {f === 'weekly' ? t('filterWeekly') : t('filterMonthly')}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
            <View style={st.questFilters}>
              {(['all', 'inProgress', 'done'] as const).map(f => (
                <TouchableOpacity key={f} style={[st.questFilterBtn, questFilter === f && st.questFilterActive]} onPress={() => setQuestFilter(f)}>
                  <Text style={[st.questFilterText, questFilter === f && st.questFilterTextActive]}>
                    {f === 'all' ? t('questFilterAll') : f === 'inProgress' ? t('filterInProgress') : t('filterDone')}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
            </View>{/* end questFiltersRef */}
            <View style={{ flex: 1, position: 'relative' }}>
              {timeFilter === 'weekly' && weeklyQuests.length > 0 && weeklyQuests.every(q => q.collected) && (
                <View style={st.weeklyStamp} pointerEvents="none">
                  <Text style={st.weeklyStampText}>{t('weeklyValidated')}</Text>
                </View>
              )}
            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={st.questList}>
              {timeFilter === 'weekly' ? (
                weeklyQuests.length === 0
                  ? <Text style={st.soon}>{worldSlug === 'whisky' ? t('weeklyAllCollectedWhisky') : worldSlug === 'rum' ? t('weeklyAllCollectedRum') : t('weeklyAllCollectedBeer')}</Text>
                  : (() => {
                      const filteredWeekly = weeklyQuests.filter(wq => {
                        if (questFilter === 'done') return wq.collected;
                        if (questFilter === 'inProgress') return !wq.collected;
                        return true;
                      });
                      // Sans ce cas, choisir "Terminées"/"En cours" alors qu'aucune quête
                      // hebdo ne correspond laissait l'écran vide sans aucune explication —
                      // seul WeeklyCountdown restait visible, donnant l'impression d'un bug.
                      if (filteredWeekly.length === 0) {
                        return <Text style={st.soon}>{t('questFilterEmpty')}</Text>;
                      }
                      return <>
                      {filteredWeekly.map(wq => (
                      <ImageBackground
                        key={wq.id}
                        source={require('../../../assets/page_add.png')}
                        style={[st.questCard, wq.collected && st.questCardDone]}
                        resizeMode="stretch"
                        imageStyle={{ borderRadius: 10 }}
                      >
                        <View style={[st.questInner, wq.collected && st.questInnerDone]}>
                          <Text style={st.weeklyLabel}>{worldSlug === 'whisky' ? t('weeklyOfWeekWhisky') : worldSlug === 'rum' ? t('weeklyOfWeekRum') : t('weeklyOfWeekBeer')}</Text>
                          <Text style={[st.questDesc, wq.collected && st.questDescDone]}>{wq.name}</Text>
                          {(wq.brewery || wq.brand) && (
                            <Text style={st.weeklyMeta}>
                              {/* Nom brut en base ("Brasserie X" en français), jamais traduit ni
                                  nettoyé ici contrairement à DrinkDetailScreen.tsx/AllDrinksScreen.tsx
                                  — même fix : préfixe traduit + nom débarrassé du "Brasserie"/
                                  "Distillerie" français déjà présent dedans. Signalé le 11/09/2026. */}
                              {cap(t(worldSlug === 'beer' ? 'brewery' : 'distillery'))} {stripGenericProducerPrefix(wq.brewery || wq.brand)}
                              {wq.country ? ` · ${translateCountry(wq.country, lang)}` : ''}
                            </Text>
                          )}
                          <View style={st.progressRow}>
                            <View style={st.progressBar}>
                              <View style={[st.progressFill, { width: wq.collected ? '100%' : '0%' }]} />
                            </View>
                            <Text style={st.progressLabel}>{wq.collected ? '1' : '0'}/1</Text>
                          </View>
                          <View style={st.xpBadge}>
                            <Text style={st.xpText}>+30</Text>
                            <Text style={st.xpLabel}>XP</Text>
                          </View>
                        </View>
                      </ImageBackground>
                      ))}
                      <WeeklyCountdown style={st.weeklyCountdown} />
                    </>;
                    })()
              ) : (() => {
                  const now = new Date();
                  const filteredMonthly = getMonthlyQuests(worldSlug as any, now.getFullYear(), now.getMonth() + 1, user?.id).filter(q => {
                    const done = countForQuestDelta(q, drinkDetails, baselineDrinks) >= q.trigger;
                    if (questFilter === 'done') return done;
                    if (questFilter === 'inProgress') return !done;
                    return true;
                  }).sort((a, b) => {
                    if (questFilter !== 'all') return 0;
                    const aDone = countForQuestDelta(a, drinkDetails, baselineDrinks) >= a.trigger;
                    const bDone = countForQuestDelta(b, drinkDetails, baselineDrinks) >= b.trigger;
                    if (aDone === bDone) return 0;
                    return aDone ? 1 : -1;
                  });
                  return (
                <>
                  {/* Sans ce cas, choisir "Terminées"/"En cours" alors qu'aucune quête mensuelle
                      ne correspond laissait l'écran vide sans aucune explication (seul
                      MonthlyCountdown restait visible), contrairement à la section hebdo qui,
                      elle, avait déjà un message dédié pour son propre cas "tout collecté". */}
                  {filteredMonthly.length === 0 && (
                    <Text style={st.soon}>{t('questFilterEmpty')}</Text>
                  )}
                  {filteredMonthly.map(q => {
                    const qCount = countForQuestDelta(q, drinkDetails, baselineDrinks);
                    const done = qCount >= q.trigger;
                    return (
                      <ImageBackground
                        key={q.id}
                        source={require('../../../assets/page_add.png')}
                        style={[st.questCard, done && st.questCardDone]}
                        resizeMode="stretch"
                        imageStyle={{ borderRadius: 10 }}
                      >
                        <View style={[st.questInner, done && st.questInnerDone]}>
                          <Text style={[st.questDesc, done && st.questDescDone]}>{t(q.descKey as any)}</Text>
                          <View style={st.progressRow}>
                            <View style={st.progressBar}>
                              <View style={[st.progressFill, { width: `${Math.min(qCount / q.trigger, 1) * 100}%` }]} />
                            </View>
                            <Text style={st.progressLabel}>{Math.min(qCount, q.trigger)}/{q.trigger}</Text>
                          </View>
                          <View style={st.xpBadge}>
                            <Text style={st.xpText}>+{q.xp}</Text>
                            <Text style={st.xpLabel}>XP</Text>
                          </View>
                        </View>
                      </ImageBackground>
                    );
                  })}
                  <MonthlyCountdown style={st.monthlyCountdown} />
                </>
                  );
              })()}
            </ScrollView>
            </View>
          </View>

          {/* Page 2 : Badges */}
          <View style={st.page}>
            <Image source={require('../../../assets/page_add.png')} style={st.pageBg} resizeMode="stretch" />
            <Text style={st.subtitle}>{earnedCount} / {STATIC_BADGES.length}</Text>

            {selectedIcon && (() => {
              const info = allBadges.find(b => b.icon === selectedIcon);
              return (
                <View style={st.detailPanel}>
                  {selectedEarned
                    ? <Image source={BADGE_IMAGES[selectedIcon]} style={st.detailImg} resizeMode="contain" />
                    : <GrayscaleBadge uri={BADGE_URIS[selectedIcon]} uid={`detail_${selectedIcon}`} size={DETAIL_SIZE} />
                  }
                  {info && (
                    <View style={st.detailInfo}>
                      <Text style={st.detailName}>{info.name}</Text>
                      <Text style={st.detailDesc}>
                        {selectedEarned ? info.description : (info.objective ?? info.description)}
                      </Text>
                      {!selectedEarned && (() => {
                        if (!info.trigger_type || !info.trigger_value) return null;
                        const total = info.trigger_value;

                        if (info.trigger_type === 'all_worlds_ratings') {
                          return (
                            <View style={{ marginTop: 8, gap: 5 }}>
                              {([['beer','🍺'],['whisky','🥃'],['rum','🍹']] as const).map(([slug, emoji]) => {
                                const cur = Math.min(worldCounts[slug] ?? 0, total);
                                return (
                                  <View key={slug} style={st.badgeProgressRow}>
                                    <Text style={st.badgeProgressEmoji}>{emoji}</Text>
                                    <View style={st.badgeProgressBar}>
                                      <View style={[st.badgeProgressFill, { width: `${(cur / total) * 100}%` as any }]} />
                                    </View>
                                    <Text style={st.badgeProgressLabel}>{cur}/{total}</Text>
                                  </View>
                                );
                              })}
                            </View>
                          );
                        }

                        let current = 0;
                        switch (info.trigger_type) {
                          case 'ratings_given':    current = drinkDetails.length; break;
                          case 'unique_styles':    current = new Set(drinkDetails.map(d => d.styleCategory).filter(Boolean)).size; break;
                          case 'unique_countries': current = new Set(drinkDetails.map(d => normalizeCountry(d.country)).filter(Boolean)).size; break;
                          case 'home_country': {
                            const badgeCountry = normalizeCountry(info.filter_country ?? userCountry);
                            current = badgeCountry
                              ? drinkDetails.filter(d => normalizeCountry(d.country) === badgeCountry).length
                              : 0;
                            break;
                          }
                          case 'app_visits':       current = loginDaysCount; break;
                        }
                        const pct = Math.min(current / total, 1) * 100;
                        return (
                          <View style={st.badgeProgressRow}>
                            <View style={st.badgeProgressBar}>
                              <View style={[st.badgeProgressFill, { width: `${pct}%` as any }]} />
                            </View>
                            <Text style={st.badgeProgressLabel}>{Math.min(current, total)}/{total}</Text>
                          </View>
                        );
                      })()}
                    </View>
                  )}
                </View>
              );
            })()}

            {loading ? (
              <ActivityIndicator color="#F5A623" size="large" style={{ marginTop: 40 }} />
            ) : loadError ? (
              <View style={{ alignItems: 'center', marginTop: 40, gap: 12 }}>
                <Text style={{ color: '#9A8060', fontSize: 14, textAlign: 'center' }}>{t('dataLoadError')}</Text>
                <TouchableOpacity
                  onPress={() => {
                    setLoadError(false);
                    if (worldSlug === 'beer') loadBeerData();
                    else if (worldSlug === 'rum') loadRumData();
                    else if (worldSlug === 'whisky') loadWhiskyData();
                  }}
                  style={{ backgroundColor: '#F5A623', borderRadius: 10, paddingVertical: 13, paddingHorizontal: 32 }}
                >
                  <Text style={{ color: '#1A0E05', fontSize: 15, fontWeight: 'bold' }}>{t('retryBtn')}</Text>
                </TouchableOpacity>
              </View>
            ) : (
              <View style={st.gridWrapper}>
                <View style={st.pageFrame}>
                  <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={st.grid}>
                    {chunk(STATIC_BADGES, COLS).map((row: string[], ri) => (
                      <View key={ri} style={st.row}>
                        {row.map((key: string) => {
                          const earned = earnedIcons.has(key);
                          return (
                            <TouchableOpacity
                              key={key}
                              style={st.cell}
                              onPress={() => handleBadgePress(key)}
                              activeOpacity={0.75}
                            >
                              {earned
                                ? <Image source={BADGE_IMAGES[key]} style={st.badge} resizeMode="contain" />
                                : <GrayscaleBadge uri={BADGE_URIS[key]} uid={key} />
                              }
                            </TouchableOpacity>
                          );
                        })}
                        {row.length < COLS && Array.from({ length: COLS - row.length }).map((_, i) => (
                          <View key={`e${i}`} style={st.cell} />
                        ))}
                      </View>
                    ))}
                  </ScrollView>
                </View>
              </View>
            )}
          </View>
        </ScrollView>
      </SafeAreaView>

      <TourOverlay
        steps={tourSteps}
        visible={tourVisible}
        onFinish={() => { setTourVisible(false); markTourSeen(`quests_${worldSlug}`, user?.id); }}
        onSkip={() => { setTourVisible(false); markAllWorldToursSeen(worldSlug, user?.id); }}
        nextLabel={t('next')}
        skipLabel={t('skip')}
        finishLabel={t('letsGo')}
      />
    </ImageBackground>
  );
}

const st = StyleSheet.create({
  container: { flex: 1 },
  safe: { flex: 1 },
  centerSafe: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  headerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingRight: PAD },
  backBtn: { paddingHorizontal: PAD, paddingTop: verticalScale(8), paddingBottom: verticalScale(2) },
  backText: { color: '#F5A623', fontSize: Platform.OS === 'android' ? moderateScale(19, 0.3) : moderateScale(24, 0.3) },
  helpBtn: { width: scale(30), height: scale(30), borderRadius: scale(15), borderWidth: 1.5, borderColor: '#F5A623', alignItems: 'center', justifyContent: 'center' },
  helpBtnText: { color: '#F5A623', fontSize: Platform.OS === 'android' ? moderateScale(13, 0.3) : moderateScale(16, 0.3), fontWeight: 'bold', lineHeight: verticalScale(20) },
  title: {
    color: '#F5ECD7', fontSize: Platform.OS === 'android' ? moderateScale(15, 0.3) : moderateScale(20, 0.3), fontFamily: 'Cinzel-Bold',
    letterSpacing: 2, textAlign: 'center', marginBottom: verticalScale(8), paddingHorizontal: PAD,
  },
  tabs: {
    flexDirection: 'row',
    marginHorizontal: PAD,
    marginBottom: verticalScale(8),
    borderRadius: moderateScale(10),
    backgroundColor: 'rgba(30,20,8,0.6)',
    padding: moderateScale(3),
  },
  tab: {
    flex: 1,
    paddingVertical: moderateScale(7),
    borderRadius: moderateScale(8),
    alignItems: 'center',
  },
  tabActive: {
    backgroundColor: 'rgba(245,166,35,0.2)',
  },
  tabText: {
    fontFamily: 'Cinzel',
    fontSize: Platform.OS === 'android' ? moderateScale(10, 0.3) : moderateScale(12, 0.3),
    color: 'rgba(245,236,215,0.4)',
    letterSpacing: 1,
  },
  tabTextActive: {
    color: '#F5A623',
  },
  hScroll: { flex: 1 },
  page: { width, flex: 1, overflow: 'hidden' },
  subtitle: {
    color: '#F5A623', fontSize: Platform.OS === 'android' ? moderateScale(11, 0.3) : moderateScale(14, 0.3), fontFamily: 'Cinzel-Bold',
    textAlign: 'center', marginBottom: verticalScale(10),
  },
  soon: {
    color: 'rgba(245,236,215,0.5)', fontSize: Platform.OS === 'android' ? moderateScale(11, 0.3) : moderateScale(14, 0.3), fontFamily: 'Cinzel',
    textAlign: 'center', marginTop: verticalScale(40),
  },
  detailPanel: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    marginLeft: PAD,
    marginTop: verticalScale(20),
    marginBottom: verticalScale(10),
    backgroundColor: 'rgba(30,20,8,0.92)',
    borderRadius: moderateScale(14),
    paddingVertical: moderateScale(16),
    paddingLeft: scale(16),
    paddingRight: scale(24),
    borderWidth: 1,
    borderColor: 'rgba(245,166,35,0.4)',
    gap: moderateScale(16),
  },
  detailImg: {
    width: DETAIL_SIZE,
    height: DETAIL_SIZE,
  },
  detailInfo: {
    flex: 1,
    justifyContent: 'center',
  },
  detailName: {
    fontFamily: 'Cinzel',
    fontWeight: 'bold',
    fontSize: Platform.OS === 'android' ? moderateScale(11, 0.3) : moderateScale(13, 0.3),
    color: '#F5A623',
    marginBottom: verticalScale(6),
  },
  detailDesc: {
    fontFamily: 'Cinzel',
    fontSize: Platform.OS === 'android' ? moderateScale(9, 0.3) : moderateScale(11, 0.3),
    color: '#F5ECD7',
    lineHeight: verticalScale(16),
  },
  gridWrapper: { flex: 1, position: 'relative', overflow: 'hidden', marginTop: verticalScale(60) },
  badgeProgressRow: { flexDirection: 'row', alignItems: 'center', gap: moderateScale(6) },
  badgeProgressEmoji: { fontSize: Platform.OS === 'android' ? moderateScale(9, 0.3) : moderateScale(11, 0.3), width: scale(16) },
  badgeProgressBar: { flex: 1, height: verticalScale(5), backgroundColor: 'rgba(245,166,35,0.2)', borderRadius: moderateScale(3), overflow: 'hidden' },
  badgeProgressFill: { height: verticalScale(5), backgroundColor: '#F5A623', borderRadius: moderateScale(3) },
  badgeProgressLabel: { fontFamily: 'Cinzel-Bold', fontSize: Platform.OS === 'android' ? moderateScale(8, 0.3) : moderateScale(9, 0.3), color: '#F5A623', minWidth: scale(32), textAlign: 'right' },
  pageFrame: {
    ...StyleSheet.absoluteFillObject,
    overflow: 'hidden',
  },
  pageBg: {
    position: 'absolute',
    top: verticalScale(250),
    left: scale(-100),
    right: scale(-100),
    bottom: verticalScale(-100),
  },
  grid: { flexGrow: 1, justifyContent: 'flex-start', paddingTop: verticalScale(20) },
  row: { flexDirection: 'row', justifyContent: 'center', gap: moderateScale(12), marginBottom: verticalScale(10) },
  cell: { width: CARD_W, height: CARD_W, overflow: 'hidden' },
  badge: { width: CARD_W, height: CARD_W },
  badgeLabel: {
    color: '#1A0E00',
    fontSize: moderateScale(8, 0.3),
    fontFamily: 'Cinzel',
    fontWeight: 'bold',
    textAlign: 'center',
    marginTop: verticalScale(3),
    lineHeight: verticalScale(11),
  },
  questFilters: {
    flexDirection: 'row',
    marginHorizontal: PAD,
    marginBottom: verticalScale(8),
    gap: moderateScale(6),
  },
  questFilterBtn: {
    flex: 1,
    paddingVertical: moderateScale(9),
    borderRadius: moderateScale(8),
    alignItems: 'center',
    backgroundColor: 'rgba(20,12,4,0.85)',
    borderWidth: 1,
    borderColor: 'rgba(245,166,35,0.4)',
  },
  questFilterActive: {
    backgroundColor: 'rgba(245,166,35,0.3)',
    borderColor: '#F5A623',
  },
  questFilterText: {
    fontFamily: Platform.OS === 'android' ? 'Cinzel-Bold' : 'Cinzel',
    fontSize: Platform.OS === 'android' ? moderateScale(9, 0.3) : moderateScale(11, 0.3),
    color: 'rgba(245,236,215,0.7)',
    letterSpacing: 1,
    fontWeight: Platform.OS === 'android' ? 'normal' : 'bold',
  },
  questFilterTextActive: {
    color: '#F5A623',
  },
  weeklyCountdown: {
    color: '#C8A96E',
    fontSize: Platform.OS === 'android' ? moderateScale(11, 0.3) : moderateScale(14, 0.3),
    fontFamily: 'Cinzel',
    fontWeight: 'bold',
    textAlign: 'center',
    letterSpacing: 1.5,
    marginTop: verticalScale(16),
    opacity: 0.9,
  },
  monthlyCountdown: {
    color: '#C8A96E',
    fontSize: Platform.OS === 'android' ? moderateScale(11, 0.3) : moderateScale(14, 0.3),
    fontFamily: 'Cinzel',
    fontWeight: 'bold',
    textAlign: 'center',
    letterSpacing: 1.5,
    marginTop: verticalScale(16),
    opacity: 0.9,
  },
  weeklyLabel: {
    fontFamily: 'Cinzel',
    fontSize: moderateScale(9, 0.3),
    color: '#8B4513',
    fontWeight: 'bold',
    letterSpacing: 1,
    marginBottom: verticalScale(4),
    textTransform: 'uppercase',
  },
  weeklyMeta: {
    fontFamily: 'Cinzel',
    fontSize: moderateScale(9, 0.3),
    color: '#3A2A10',
    marginBottom: verticalScale(6),
    textAlign: 'center',
  },
  questList: { paddingLeft: scale(4), paddingRight: PAD * 3, paddingTop: verticalScale(8), paddingBottom: verticalScale(20), gap: 0 },
  questCard: {
    borderRadius: moderateScale(10),
  },
  questInner: {
    flexDirection: 'column',
    alignItems: 'center',
    paddingHorizontal: scale(40),
    paddingVertical: moderateScale(14),
    minHeight: verticalScale(64),
    position: 'relative',
  },
  questDesc: {
    fontFamily: 'Cinzel',
    fontSize: Platform.OS === 'android' ? moderateScale(10, 0.3) : moderateScale(12, 0.3),
    color: '#000000',
    fontWeight: 'bold',
    lineHeight: verticalScale(17),
    textAlign: 'center',
    marginBottom: verticalScale(8),
  },
  progressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: moderateScale(6),
    width: '100%',
  },
  progressBar: {
    flex: 1,
    height: verticalScale(6),
    backgroundColor: 'rgba(0,0,0,0.15)',
    borderRadius: moderateScale(3),
    overflow: 'hidden',
  },
  progressFill: {
    height: verticalScale(6),
    backgroundColor: '#8B4513',
    borderRadius: moderateScale(3),
  },
  progressLabel: {
    fontFamily: 'Cinzel',
    fontSize: moderateScale(9, 0.3),
    color: '#3A2A10',
    fontWeight: 'bold',
  },
  questDescDone: {
    textDecorationLine: 'line-through',
    color: '#444',
  },
  questCardDone: {},
  questInnerDone: { opacity: 0.45 },
  xpBadge: {
    position: 'absolute',
    right: scale(-24),
    top: '50%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  xpText: {
    fontFamily: 'Cinzel',
    fontWeight: 'bold',
    fontSize: Platform.OS === 'android' ? moderateScale(10, 0.3) : moderateScale(13, 0.3),
    color: '#FFFFFF',
    lineHeight: Platform.OS === 'android' ? verticalScale(12) : verticalScale(15),
  },
  xpLabel: {
    fontFamily: 'Cinzel',
    fontWeight: 'bold',
    fontSize: Platform.OS === 'android' ? moderateScale(8, 0.3) : moderateScale(9, 0.3),
    color: '#FFFFFF',
    letterSpacing: 1,
  },
  weeklyStamp: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 20,
    transform: [{ translateY: verticalScale(-150) }],
  },
  weeklyStampText: {
    color: '#22C55E',
    fontSize: Platform.OS === 'android' ? moderateScale(36, 0.3) : moderateScale(48, 0.3),
    fontFamily: 'Cinzel',
    fontWeight: 'bold',
    borderWidth: 4,
    borderColor: '#22C55E',
    borderRadius: moderateScale(5),
    paddingHorizontal: scale(16),
    paddingVertical: verticalScale(8),
    letterSpacing: 7,
    opacity: 0.9,
    transform: [{ rotate: '-20deg' }],
  },
});
