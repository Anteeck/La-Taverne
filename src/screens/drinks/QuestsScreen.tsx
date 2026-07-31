import React, { useEffect, useRef, useState } from 'react';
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
import { getBadgeImagesByWorld, getCountryBadgesForWorld } from '../../lib/badges';
import { useCountry } from '../../contexts/CountryContext';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { getMonthlyQuests } from '../../lib/quests';
import { weeklyKey, countForQuestDelta, ensureMonthlyQuestBaseline, DrinkDetail, QuestBaseline } from '../../lib/questRewards';
import { translateCountry } from '../../lib/countries';
import { useBadgeNotification } from '../../contexts/BadgeNotificationContext';
import TourOverlay, { TourStep } from '../../components/TourOverlay';
import { hasSeenTour, markTourSeen, hasSeenTourInAnyWorld } from '../../lib/tour';

const backgrounds: Record<string, any> = {
  rum:    require('../../../assets/Background_rhum.png'),
  whisky: require('../../../assets/Background_whisky.png'),
  beer:   require('../../../assets/Background_beer.png'),
};

const { width } = Dimensions.get('window');


const PAD = 12;
const GAP = 2;
const COLS = 5;
const CARD_W = Math.floor((width - PAD * 2 - GAP * (COLS - 1)) / COLS * 0.9);
const DETAIL_SIZE = 140;

type BadgeInfo = {
  icon: string;
  name: string;
  description: string;
  objective: string | null;
  trigger_type?: string;
  trigger_value?: number;
};

async function fetchBadgesWithTranslations(lang: string): Promise<BadgeInfo[]> {
  const { data: badgesData } = await supabase.from('badges').select('id,icon,name,description,objective,trigger_type,trigger_value');
  const base = badgesData ?? [];
  if (lang === 'fr' || base.length === 0) {
    return base.map((b: any) => ({ icon: b.icon, name: b.name, description: b.description, objective: b.objective, trigger_type: b.trigger_type, trigger_value: b.trigger_value }));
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
    };
  });
}

function chunk<T>(arr: T[], size: number): T[][] {
  const out: T[][] = [];
  for (let i = 0; i < arr.length; i += size) out.push(arr.slice(i, i + size));
  return out;
}


function GrayscaleBadge({ uri, uid, size = CARD_W }: { uri: string; uid: string; size?: number }) {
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
}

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
  const BADGE_IMAGES = { ...getBadgeImagesByWorld(worldSlug), ...getCountryBadgesForWorld(worldSlug, userCountry) };
  const STATIC_BADGES = Object.keys(BADGE_IMAGES);
  const BADGE_URIS: Record<string, string> = Object.fromEntries(
    Object.entries(BADGE_IMAGES).map(([k, src]) => [k, Image.resolveAssetSource(src as any)?.uri ?? ''])
  );
  const [selectedIcon, setSelectedIcon] = useState<string | null>(`badge1_${worldSlug}`);
  const [loading, setLoading] = useState(worldSlug === 'beer' || worldSlug === 'whisky' || worldSlug === 'rum');
  const [drinkDetails, setDrinkDetails] = useState<DrinkDetail[]>([]);
  const [baseline, setBaseline] = useState<QuestBaseline | null>(null);
  const [worldCounts, setWorldCounts] = useState<Record<string, number>>({ beer: 0, whisky: 0, rum: 0 });
  const [loginDaysCount, setLoginDaysCount] = useState(0);
  const [activeTab, setActiveTab] = useState(0);
  const [questFilter, setQuestFilter] = useState<'all' | 'done' | 'inProgress'>('all');
  const [timeFilter, setTimeFilter] = useState<'permanent' | 'weekly' | 'monthly'>('monthly');
  const [weeklyQuests, setWeeklyQuests] = useState<{ id: string; name: string; brand: string | null; country: string | null; collected: boolean }[]>([]);
  const hScrollRef = useRef<ScrollView>(null);
  const bg = backgrounds[worldSlug] ?? backgrounds.beer;

  const tabsRef = useRef<any>(null);
  const questFiltersRef = useRef<any>(null);
  const [tourVisible, setTourVisible] = useState(false);

  const WEEKLY_KEY = weeklyKey(worldSlug);
  const isImplemented = worldSlug === 'beer' || worldSlug === 'whisky' || worldSlug === 'rum';

  useEffect(() => {
    if (worldSlug === 'beer') loadBeerData();
    else if (worldSlug === 'whisky') loadWhiskyData();
    else if (worldSlug === 'rum') loadRumData();
    hasSeenTour(`quests_${worldSlug}`, user?.id).then(async (seen) => {
      if (!seen) {
        const seenElsewhere = await hasSeenTourInAnyWorld('quests', user?.id, worldSlug);
        if (seenElsewhere) { markTourSeen(`quests_${worldSlug}`, user?.id); }
        else { setTimeout(() => setTourVisible(true), 800); }
      }
    });
  }, [lang]);

  async function pickAndStoreWeekly(worldId: string, _collectedIds: Set<string>, weekNum: number, key: string) {
    const { data: allDrinks } = await supabase.from('drinks').select('id,name,brand,country').eq('world_id', worldId).order('id').limit(300);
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

  async function loadWeeklyForWorld(worldId: string, collectedIds: Set<string>) {
    const now = new Date();
    const weekNum = Math.floor((now.getTime() - new Date(now.getFullYear(), 0, 1).getTime()) / (7 * 24 * 60 * 60 * 1000));
    const stored = await AsyncStorage.getItem(WEEKLY_KEY);
    if (stored) {
      const parsed = JSON.parse(stored);
      if (parsed.weekNum === weekNum && parsed.drinks?.length > 0) {
        const drinks = parsed.drinks as { id: string; name: string; brand: string | null; country: string | null }[];
        setWeeklyQuests(drinks.map(d => ({ ...d, collected: collectedIds.has(d.id) })));
        return;
      }
    }
    await pickAndStoreWeekly(worldId, collectedIds, weekNum, WEEKLY_KEY);
  }

  async function fetchWorldCounts(userId: string) {
    const [{ data }, { count }] = await Promise.all([
      supabase.from('user_ratings').select('drinks!inner(worlds!inner(slug))').eq('user_id', userId),
      supabase.from('user_login_days').select('*', { count: 'exact', head: true }).eq('user_id', userId),
    ]);
    const counts: Record<string, number> = { beer: 0, whisky: 0, rum: 0 };
    (data ?? []).forEach((r: any) => {
      const slug = r.drinks?.worlds?.slug;
      if (slug) counts[slug] = (counts[slug] ?? 0) + 1;
    });
    setWorldCounts(counts);
    setLoginDaysCount(count ?? 0);
  }

  async function loadBeerData() {
    if (!user) { setLoading(false); return; }
    const [{ data: ubData }, { data: collectedData }, { data: worldData }] = await Promise.all([
      supabase.from('user_badges').select('badge:badges(icon)').eq('user_id', user.id),
      supabase.from('user_ratings').select('drink_id').eq('user_id', user.id),
      supabase.from('worlds').select('id').eq('slug', 'beer').single(),
    ]);
    const icons = new Set((ubData ?? []).map((row: any) => row.badge?.icon).filter(Boolean));
    setEarnedIcons(icons);
    setAllBadges(await fetchBadgesWithTranslations(lang));
    if (worldData?.id) {
      const { data: detailsData } = await supabase
        .from('user_ratings')
        .select('drinks!inner(world_id, country, type)')
        .eq('user_id', user.id)
        .eq('drinks.world_id', worldData.id);
      const details: DrinkDetail[] = (detailsData ?? []).map((r: any) => ({ country: r.drinks?.country ?? null, type: r.drinks?.type ?? null }));
      setDrinkDetails(details);
      const bl = await ensureMonthlyQuestBaseline(user.id, 'beer', details);
      setBaseline(bl);
      const collectedIds = new Set((collectedData ?? []).map((r: any) => r.drink_id));
      await loadWeeklyForWorld(worldData.id, collectedIds);
    }
    await fetchWorldCounts(user.id);
    setLoading(false);
  }

  async function loadRumData() {
    if (!user) { setLoading(false); return; }
    const [{ data: ubData }, { data: collectedData }, { data: worldData }] = await Promise.all([
      supabase.from('user_badges').select('badge:badges(icon)').eq('user_id', user.id),
      supabase.from('user_ratings').select('drink_id').eq('user_id', user.id),
      supabase.from('worlds').select('id').eq('slug', 'rum').single(),
    ]);
    const icons = new Set((ubData ?? []).map((row: any) => row.badge?.icon).filter(Boolean));
    setEarnedIcons(icons);
    setAllBadges(await fetchBadgesWithTranslations(lang));
    if (worldData?.id) {
      const { data: detailsData } = await supabase
        .from('user_ratings')
        .select('drinks!inner(world_id, country, type)')
        .eq('user_id', user.id)
        .eq('drinks.world_id', worldData.id);
      const details: DrinkDetail[] = (detailsData ?? []).map((r: any) => ({ country: r.drinks?.country ?? null, type: r.drinks?.type ?? null }));
      setDrinkDetails(details);
      const bl = await ensureMonthlyQuestBaseline(user.id, 'rum', details);
      setBaseline(bl);
      const collectedIds = new Set((collectedData ?? []).map((r: any) => r.drink_id));
      await loadWeeklyForWorld(worldData.id, collectedIds);
    }
    await fetchWorldCounts(user.id);
    setLoading(false);
  }

  async function loadWhiskyData() {
    if (!user) { setLoading(false); return; }
    const [{ data: ubData }, { data: collectedData }, { data: worldData }] = await Promise.all([
      supabase.from('user_badges').select('badge:badges(icon)').eq('user_id', user.id),
      supabase.from('user_ratings').select('drink_id').eq('user_id', user.id),
      supabase.from('worlds').select('id').eq('slug', 'whisky').single(),
    ]);
    const icons = new Set((ubData ?? []).map((row: any) => row.badge?.icon).filter(Boolean));
    setEarnedIcons(icons);
    setAllBadges(await fetchBadgesWithTranslations(lang));
    if (worldData?.id) {
      const { data: detailsData } = await supabase
        .from('user_ratings')
        .select('drinks!inner(world_id, country, type)')
        .eq('user_id', user.id)
        .eq('drinks.world_id', worldData.id);
      const details: DrinkDetail[] = (detailsData ?? []).map((r: any) => ({ country: r.drinks?.country ?? null, type: r.drinks?.type ?? null }));
      setDrinkDetails(details);
      const bl = await ensureMonthlyQuestBaseline(user.id, 'whisky', details);
      setBaseline(bl);
      const collectedIds = new Set((collectedData ?? []).map((r: any) => r.drink_id));
      await loadWeeklyForWorld(worldData.id, collectedIds);
    }
    await fetchWorldCounts(user.id);
    setLoading(false);
  }

  if (!isImplemented) {
    return (
      <ImageBackground source={bg} style={st.container} resizeMode="cover">
        <View style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(10,5,0,0.7)' }]} />
        <SafeAreaView style={st.centerSafe}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={st.backBtn}>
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

  const tourSteps: TourStep[] = [
    {
      key: 'qTabs',
      ref: tabsRef,
      richText: <>La page <Text style={{ fontFamily: 'Cinzel-Bold' }}>Quêtes</Text> liste tes défis à relever pour gagner de l'XP. La page <Text style={{ fontFamily: 'Cinzel-Bold' }}>Badges</Text> répertorie tes trophées débloqués !</>,
      text: 'La page Quêtes liste tes défis à relever pour gagner de l\'XP. La page Badges répertorie tes trophées débloqués !',
      tooltipPlacement: 'bottom',
    },
    {
      key: 'qFilters',
      ref: questFiltersRef,
      richText: <>Filtre tes quêtes par période (<Text style={{ fontFamily: 'Cinzel-Bold' }}>Hebdo</Text> / <Text style={{ fontFamily: 'Cinzel-Bold' }}>Mensuel</Text>) et par statut (<Text style={{ fontFamily: 'Cinzel-Bold' }}>En cours</Text> / <Text style={{ fontFamily: 'Cinzel-Bold' }}>Terminées</Text>). Chaque quête complétée te rapporte de l'XP !</>,
      text: 'Filtre tes quêtes par période (Hebdo / Mensuel) et par statut (En cours / Terminées). Chaque quête complétée te rapporte de l\'XP !',
      tooltipPlacement: 'bottom',
      spotlightHeightAdjust: -10,
    },
  ];

  return (
    <ImageBackground source={bg} style={st.container} resizeMode="cover">
      <View style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(18,10,0,0.35)' }]} />
      <SafeAreaView style={st.safe}>
        <View style={st.headerRow}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={st.backBtn}>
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
              {(['weekly', 'monthly'] as const).map(f => (
                <TouchableOpacity key={f} style={[st.questFilterBtn, timeFilter === f && st.questFilterActive]} onPress={() => setTimeFilter(prev => prev === f ? 'permanent' : f)}>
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
                  : weeklyQuests.filter(wq => {
                      if (questFilter === 'done') return wq.collected;
                      if (questFilter === 'inProgress') return !wq.collected;
                      return true;
                    }).map(wq => (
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
                        {wq.brand && <Text style={st.weeklyMeta}>{wq.brand}{wq.country ? ` · ${translateCountry(wq.country, lang)}` : ''}</Text>}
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
                  ))
              ) : (
                (() => { const now = new Date(); return getMonthlyQuests(worldSlug as any, now.getFullYear(), now.getMonth() + 1); })().filter(q => {
                  const done = countForQuestDelta(q, drinkDetails, baseline) >= q.trigger;
                  if (questFilter === 'done') return done;
                  if (questFilter === 'inProgress') return !done;
                  return true;
                }).sort((a, b) => {
                  if (questFilter !== 'all') return 0;
                  const aDone = countForQuestDelta(a, drinkDetails, baseline) >= a.trigger;
                  const bDone = countForQuestDelta(b, drinkDetails, baseline) >= b.trigger;
                  if (aDone === bDone) return 0;
                  return aDone ? 1 : -1;
                }).map(q => {
                  const qCount = countForQuestDelta(q, drinkDetails, baseline);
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
                        <Text style={[st.questDesc, done && st.questDescDone]}>{q.desc}</Text>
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
                })
              )}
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
                          case 'unique_styles':    current = new Set(drinkDetails.map(d => d.type).filter(Boolean)).size; break;
                          case 'unique_countries': current = new Set(drinkDetails.map(d => d.country).filter(Boolean)).size; break;
                          case 'home_country':     current = drinkDetails.filter(d => userCountry && d.country?.toLowerCase() === userCountry.toLowerCase()).length; break;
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
  backBtn: { paddingHorizontal: PAD, paddingTop: 8, paddingBottom: 2 },
  backText: { color: '#F5A623', fontSize: 24 },
  helpBtn: { width: 30, height: 30, borderRadius: 15, borderWidth: 1.5, borderColor: '#F5A623', alignItems: 'center', justifyContent: 'center' },
  helpBtnText: { color: '#F5A623', fontSize: 16, fontWeight: 'bold', lineHeight: 20 },
  title: {
    color: '#F5ECD7', fontSize: 20, fontFamily: 'Cinzel-Bold',
    letterSpacing: 2, textAlign: 'center', marginBottom: 8, paddingHorizontal: PAD,
  },
  tabs: {
    flexDirection: 'row',
    marginHorizontal: PAD,
    marginBottom: 8,
    borderRadius: 10,
    backgroundColor: 'rgba(30,20,8,0.6)',
    padding: 3,
  },
  tab: {
    flex: 1,
    paddingVertical: 7,
    borderRadius: 8,
    alignItems: 'center',
  },
  tabActive: {
    backgroundColor: 'rgba(245,166,35,0.2)',
  },
  tabText: {
    fontFamily: 'Cinzel',
    fontSize: 12,
    color: 'rgba(245,236,215,0.4)',
    letterSpacing: 1,
  },
  tabTextActive: {
    color: '#F5A623',
  },
  hScroll: { flex: 1 },
  page: { width, flex: 1, overflow: 'hidden' },
  subtitle: {
    color: '#F5A623', fontSize: 14, fontFamily: 'Cinzel-Bold',
    textAlign: 'center', marginBottom: 10,
  },
  soon: {
    color: 'rgba(245,236,215,0.5)', fontSize: 14, fontFamily: 'Cinzel',
    textAlign: 'center', marginTop: 40,
  },
  detailPanel: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    marginLeft: PAD,
    marginTop: 20,
    marginBottom: 10,
    backgroundColor: 'rgba(30,20,8,0.92)',
    borderRadius: 14,
    paddingVertical: 16,
    paddingLeft: 16,
    paddingRight: 24,
    borderWidth: 1,
    borderColor: 'rgba(245,166,35,0.4)',
    gap: 16,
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
    fontSize: 13,
    color: '#F5A623',
    marginBottom: 6,
  },
  detailDesc: {
    fontFamily: 'Cinzel',
    fontSize: 11,
    color: '#F5ECD7',
    lineHeight: 16,
  },
  gridWrapper: { flex: 1, position: 'relative', overflow: 'hidden', marginTop: 60 },
  badgeProgressRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  badgeProgressEmoji: { fontSize: 11, width: 16 },
  badgeProgressBar: { flex: 1, height: 5, backgroundColor: 'rgba(245,166,35,0.2)', borderRadius: 3, overflow: 'hidden' },
  badgeProgressFill: { height: 5, backgroundColor: '#F5A623', borderRadius: 3 },
  badgeProgressLabel: { fontFamily: 'Cinzel-Bold', fontSize: 9, color: '#F5A623', minWidth: 32, textAlign: 'right' },
  pageFrame: {
    ...StyleSheet.absoluteFillObject,
    overflow: 'hidden',
  },
  pageBg: {
    position: 'absolute',
    top: 250,
    left: -100,
    right: -100,
    bottom: -100,
  },
  grid: { flexGrow: 1, justifyContent: 'flex-start', paddingTop: 20 },
  row: { flexDirection: 'row', justifyContent: 'center', gap: 12, marginBottom: 10 },
  cell: { width: CARD_W, height: CARD_W, overflow: 'hidden' },
  badge: { width: CARD_W, height: CARD_W },
  badgeLabel: {
    color: '#1A0E00',
    fontSize: 8,
    fontFamily: 'Cinzel',
    fontWeight: 'bold',
    textAlign: 'center',
    marginTop: 3,
    lineHeight: 11,
  },
  questFilters: {
    flexDirection: 'row',
    marginHorizontal: PAD,
    marginBottom: 8,
    gap: 6,
  },
  questFilterBtn: {
    flex: 1,
    paddingVertical: 9,
    borderRadius: 8,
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
    fontSize: 11,
    color: 'rgba(245,236,215,0.7)',
    letterSpacing: 1,
    fontWeight: Platform.OS === 'android' ? 'normal' : 'bold',
  },
  questFilterTextActive: {
    color: '#F5A623',
  },
  weeklyLabel: {
    fontFamily: 'Cinzel',
    fontSize: 9,
    color: '#8B4513',
    fontWeight: 'bold',
    letterSpacing: 1,
    marginBottom: 4,
    textTransform: 'uppercase',
  },
  weeklyMeta: {
    fontFamily: 'Cinzel',
    fontSize: 9,
    color: '#3A2A10',
    marginBottom: 6,
    textAlign: 'center',
  },
  questList: { paddingLeft: 4, paddingRight: PAD * 3, paddingTop: 8, paddingBottom: 20, gap: 0 },
  questCard: {
    borderRadius: 10,
  },
  questInner: {
    flexDirection: 'column',
    alignItems: 'center',
    paddingHorizontal: 40,
    paddingVertical: 14,
    minHeight: 64,
    position: 'relative',
  },
  questDesc: {
    fontFamily: 'Cinzel',
    fontSize: 12,
    color: '#000000',
    fontWeight: 'bold',
    lineHeight: 17,
    textAlign: 'center',
    marginBottom: 8,
  },
  progressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    width: '100%',
  },
  progressBar: {
    flex: 1,
    height: 6,
    backgroundColor: 'rgba(0,0,0,0.15)',
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressFill: {
    height: 6,
    backgroundColor: '#8B4513',
    borderRadius: 3,
  },
  progressLabel: {
    fontFamily: 'Cinzel',
    fontSize: 9,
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
    right: -24,
    top: '50%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  xpText: {
    fontFamily: 'Cinzel',
    fontWeight: 'bold',
    fontSize: Platform.OS === 'android' ? 11 : 13,
    color: '#FFFFFF',
    lineHeight: Platform.OS === 'android' ? 13 : 15,
  },
  xpLabel: {
    fontFamily: 'Cinzel',
    fontWeight: 'bold',
    fontSize: Platform.OS === 'android' ? 8 : 9,
    color: '#FFFFFF',
    letterSpacing: 1,
  },
  weeklyStamp: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 20,
    transform: [{ translateY: -150 }],
  },
  weeklyStampText: {
    color: '#22C55E',
    fontSize: 48,
    fontFamily: 'Cinzel',
    fontWeight: 'bold',
    borderWidth: 4,
    borderColor: '#22C55E',
    borderRadius: 5,
    paddingHorizontal: 16,
    paddingVertical: 8,
    letterSpacing: 7,
    opacity: 0.9,
    transform: [{ rotate: '-20deg' }],
  },
});
