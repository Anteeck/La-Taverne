import React, { useEffect, useState, useMemo, useRef, useCallback } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, ImageBackground,
  ScrollView, ActivityIndicator, Platform, PanResponder, TextInput,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RouteProp, useFocusEffect } from '@react-navigation/native';
import { RootStackParamList } from '../../navigation';
import { useAuth } from '../../contexts/AuthContext';
import { useLang } from '../../contexts/LanguageContext';
import { supabase } from '../../lib/supabase';
import { themes, defaultTheme } from '../../themes';
import { COUNTRY_FLAGS, translateCountry, normalizeCountry } from '../../lib/countries';
import { stripGenericProducerPrefix } from '../../lib/breweryDisplay';
import { chunk } from '../../lib/chunk';
import TourOverlay, { TourStep } from '../../components/TourOverlay';
import { hasSeenTour, markTourSeen, hasSeenTourInAnyWorld, markAllWorldToursSeen } from '../../lib/tour';
import { scale, verticalScale, moderateScale } from '../../lib/responsive';

const backgrounds: Record<string, any> = {
  rum: require('../../../assets/Background_rhum.png'),
  whisky: require('../../../assets/Background_whisky.png'),
  beer: require('../../../assets/Background_beer.png'),
};

const WORLD_COLORS: Record<string, string[]> = {
  beer:   ['#F5A623', '#C8860A', '#4A7C59', '#E85D04', '#9B2226', '#606C38'],
  whisky: ['#C8A96E', '#8B4513', '#D4A94E', '#5C3A1E', '#A67C52', '#3E1F00'],
  rum:    ['#F4B942', '#E8751A', '#1A6B8A', '#3DBE6E', '#C85A3E', '#2D6A4F'],
};


const REGION_MAP: Record<string, string> = {
  // Europe
  'Belgique': 'Europe', 'France': 'Europe',
  'Pays-Bas': 'Europe', 'Allemagne': 'Europe', 'Suisse': 'Europe',
  'Royaume-Uni': 'Europe', 'Irlande': 'Europe', 'Écosse': 'Europe',
  'Angleterre': 'Europe', 'Pays de Galles': 'Europe',
  'Italie': 'Europe', 'Espagne': 'Europe', 'Portugal': 'Europe', 'Grèce': 'Europe',
  'République Tchèque': 'Europe', 'Autriche': 'Europe',
  'Hongrie': 'Europe', 'Pologne': 'Europe', 'Roumanie': 'Europe',
  'Danemark': 'Europe', 'Suède': 'Europe', 'Norvège': 'Europe', 'Finlande': 'Europe',
  'Russie': 'Europe', 'Russia': 'Europe',
  // Amérique
  'États-Unis': 'Amérique', 'Canada': 'Amérique', 'Mexique': 'Amérique',
  'Guatemala': 'Amérique', 'Panama': 'Amérique', 'Nicaragua': 'Amérique',
  'Barbade': 'Amérique', 'Jamaïque': 'Amérique', 'Cuba': 'Amérique',
  'Martinique': 'Amérique', 'Guadeloupe': 'Amérique', 'Trinité-et-Tobago': 'Amérique',
  'Porto Rico': 'Amérique', 'République Dominicaine': 'Amérique', 'Haïti': 'Amérique',
  'Brésil': 'Amérique', 'Venezuela': 'Amérique', 'Colombie': 'Amérique',
  'Argentine': 'Amérique', 'Pérou': 'Amérique', 'Chili': 'Amérique',
  'Uruguay': 'Amérique', 'Guyana': 'Amérique', 'Guyane': 'Amérique',
  // Asie
  'Japon': 'Asie', 'Chine': 'Asie', 'Corée du Sud': 'Asie', 'Inde': 'Asie',
  'Thaïlande': 'Asie', 'Taïwan': 'Asie', 'Philippines': 'Asie', 'Vietnam': 'Asie',
  'Israël': 'Asie', 'Israel': 'Asie',
  // Océanie
  'Australie': 'Océanie', 'Nouvelle-Zélande': 'Océanie',
  // Afrique
  'Afrique du Sud': 'Afrique', 'Maroc': 'Afrique',
  // Manquaient jusqu'au 05/09/2026 : valeurs canoniques légitimes de country (COUNTRY_NAMES/
  // COUNTRY_FLAGS les connaissent bien) mais absentes d'ici — un rhum d'origine réunionnaise ou
  // un blend multi-îles était silencieusement exclu du total région (voir fullList ci-dessous).
  'La Réunion': 'Afrique',
  'Barbade / Jamaïque / Trinidad': 'Amérique',
  // Alias anglais (l'IA peut retourner des noms en anglais)
  'Belgium': 'Europe', 'Germany': 'Europe',
  'Netherlands': 'Europe', 'Switzerland': 'Europe',
  'United Kingdom': 'Europe', 'England': 'Europe',
  'Scotland': 'Europe', 'Wales': 'Europe', 'Ireland': 'Europe',
  'Italy': 'Europe', 'Spain': 'Europe', 'Greece': 'Europe',
  'Czech Republic': 'Europe', 'Czechia': 'Europe',
  'Austria': 'Europe', 'Hungary': 'Europe', 'Poland': 'Europe', 'Romania': 'Europe',
  'Denmark': 'Europe', 'Sweden': 'Europe', 'Norway': 'Europe', 'Finland': 'Europe',
  'United States': 'Amérique', 'USA': 'Amérique', 'US': 'Amérique', 'Mexico': 'Amérique',
  'Barbados': 'Amérique', 'Jamaica': 'Amérique',
  'Dominican Republic': 'Amérique', 'Haiti': 'Amérique', 'Puerto Rico': 'Amérique',
  'Trinidad and Tobago': 'Amérique',
  'Brazil': 'Amérique', 'Colombia': 'Amérique',
  'Argentina': 'Amérique', 'Peru': 'Amérique', 'Chile': 'Amérique',
  'Japan': 'Asie', 'China': 'Asie', 'South Korea': 'Asie', 'India': 'Asie',
  'Thailand': 'Asie', 'Taiwan': 'Asie',
  'Australia': 'Océanie', 'New Zealand': 'Océanie',
  'South Africa': 'Afrique', 'Morocco': 'Afrique',
  // Variantes DB (typos ou alias)
  'État-Unis': 'Amérique', 'Pays-Bas (Origin)': 'Europe',
};

const ALL_CONTINENTS = ['Europe', 'Amérique', 'Asie', 'Océanie', 'Afrique'];

// REGION_MAP (ci-dessus) sert à la fois de clé de regroupement interne ET, jusqu'ici, de texte
// affiché tel quel — les 5 continents restaient donc toujours en français même en anglais. Cette
// fonction ne change QUE l'affichage (translateCountry(item.label, lang) suit le même principe
// pour l'onglet pays) : les clés internes (REGION_MAP, selectedLabel, filtres) restent en
// français, seule la Text affichée passe par ici. Signalé le 10/09/2026.
const REGION_TRANSLATION_KEYS: Record<string, string> = {
  'Europe': 'regionEurope',
  'Amérique': 'regionAmerica',
  'Asie': 'regionAsia',
  'Océanie': 'regionOceania',
  'Afrique': 'regionAfrica',
};
function translateRegionLabel(label: string, t: (key: string) => string): string {
  const key = REGION_TRANSLATION_KEYS[label];
  return key ? t(key) : label;
}

const TABS = ['country', 'region'] as const;
type TabKey = typeof TABS[number];

type Props = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'Statistics'>;
  route: RouteProp<RootStackParamList, 'Statistics'>;
};
type RatingRow = { drinkId?: string; name?: string; brand?: string | null; brewery?: string | null; rating: number; country: string | null; type: string | null; abv: number | null };
type Stat = { label: string; count: number; pct: number; completionPct?: number; avgRating: number; icon?: string };

export default function StatisticsScreen({ navigation, route }: Props) {
  const { worldSlug } = route.params;
  const { user } = useAuth();
  const { t, lang } = useLang();
  const theme = themes[worldSlug] ?? defaultTheme;
  const colors = WORLD_COLORS[worldSlug] ?? WORLD_COLORS.beer;
  const bg = backgrounds[worldSlug] ?? backgrounds.beer;

  const border = `${theme.secondary}55`;
  const card = `${theme.background}CC`;

  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [activeTab, setActiveTab] = useState<TabKey>('country');
  const [rows, setRows] = useState<RatingRow[]>([]);
  const [totalsByCountry, setTotalsByCountry] = useState<Record<string, number>>({});
  const [topMode, setTopMode] = useState<'best' | 'worst'>('best');
  const [tourVisible, setTourVisible] = useState(false);
  const [viewMode, setViewMode] = useState<'me' | 'world'>('me');
  const [worldRows, setWorldRows] = useState<RatingRow[]>([]);
  const [worldLoaded, setWorldLoaded] = useState(false);
  const [worldLoading, setWorldLoading] = useState(false);
  const [worldLoadError, setWorldLoadError] = useState(false);
  const worldIdRef = useRef<string | null>(null);
  // Incrémenté à chaque appel de fetchData : si l'utilisateur navigue vite (quitte/revient
  // sur cet écran, useFocusEffect relance fetchData à chaque focus), plusieurs appels peuvent
  // se chevaucher — sans ce jeton, le plus lent à finir écrase l'état avec des données
  // potentiellement obsolètes même s'il a été lancé avant un appel plus récent.
  const fetchTokenRef = useRef(0);
  const [selectedLabel, setSelectedLabel] = useState<string | null>(null);
  const [typeSearch, setTypeSearch] = useState('');
  const [drillViewMode, setDrillViewMode] = useState<'me' | 'world'>('me');
  const [drillTopMode, setDrillTopMode] = useState<'best' | 'worst'>('best');
  const drillDismissRef = useRef<() => void>(() => {});
  drillDismissRef.current = () => { setSelectedLabel(null); setTypeSearch(''); };
  const drillSwipeStartX = useRef<number>(0);

  useEffect(() => {
    navigation.setOptions({ gestureEnabled: selectedLabel === null });
  }, [selectedLabel, navigation]);

  useEffect(() => {
    if (!selectedLabel) return;
    const unsubscribe = navigation.addListener('beforeRemove', (e: any) => {
      e.preventDefault();
      setSelectedLabel(null);
      setTypeSearch('');
    });
    return unsubscribe;
  }, [navigation, selectedLabel]);
  const drillPanResponder = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (_, gs) => drillSwipeStartX.current < 60 && gs.dx > 20 && Math.abs(gs.dy) < 40,
      onPanResponderRelease: (_, gs) => {
        if (gs.dx > 60 && Math.abs(gs.dy) < 120) drillDismissRef.current();
      },
    })
  ).current;

  const tabsRef = useRef<any>(null);
  const chartRef = useRef<any>(null);
  const topSectionRef = useRef<any>(null);

  useFocusEffect(useCallback(() => {
    fetchData();
  }, []));

  useEffect(() => {
    let cancelled = false;
    let tourTimer: ReturnType<typeof setTimeout> | null = null;
    hasSeenTour(`statistics_${worldSlug}`, user?.id).then(async (seen) => {
      if (cancelled || seen) return;
      const seenElsewhere = await hasSeenTourInAnyWorld('statistics', user?.id, worldSlug);
      if (cancelled) return;
      if (seenElsewhere) { markTourSeen(`statistics_${worldSlug}`, user?.id); }
      else { tourTimer = setTimeout(() => { if (!cancelled) setTourVisible(true); }, 800); }
    });
    // Annule le minuteur d'ouverture du tutoriel si l'écran est quitté avant les 800ms
    // (sinon il pouvait tenter de s'afficher sur un écran déjà démonté).
    return () => { cancelled = true; if (tourTimer) clearTimeout(tourTimer); };
  }, []);

  async function fetchData() {
    if (!user) return;
    const myToken = ++fetchTokenRef.current;
    setLoading(true);
    try {
      const { data: world, error: worldErr } = await supabase.from('worlds').select('id').eq('slug', worldSlug).single();
      // Avant, une erreur ici (réseau, RLS) était ignorée : world valait juste null et la
      // fonction s'arrêtait en silence (loading remis à false) sans jamais afficher l'état
      // d'erreur — l'écran restait vide sans spinner ni message, comme si tout allait bien.
      if (worldErr || !world) throw worldErr ?? new Error('world_not_found');
      worldIdRef.current = world.id;

      // Filtré côté serveur (drinks!inner + .eq('drinks.world_id', ...)) plutôt que de
      // rapatrier toutes les notes de l'utilisateur (tous mondes confondus) pour les écarter
      // ensuite côté client. Audit performance du 10/09/2026.
      const { data: ratings } = await supabase
        .from('user_ratings')
        .select('drink_id, rating, drinks!inner(name, brand, brewery, country, type, abv, world_id)')
        .eq('user_id', user.id)
        .eq('drinks.world_id', world.id);

      const drinkMap = new Map<string, { ratings: number[]; name: string; brand: string | null; brewery: string | null; country: string | null; type: string | null; abv: number | null }>();
      (ratings ?? [])
        .filter((r: any) => r.drink_id)
        .forEach((r: any) => {
          const ex = drinkMap.get(r.drink_id);
          if (ex) { ex.ratings.push(r.rating); }
          else { drinkMap.set(r.drink_id, { ratings: [r.rating], name: r.drinks?.name ?? '', brand: r.drinks?.brand ?? null, brewery: r.drinks?.brewery ?? null, country: normalizeCountry(r.drinks?.country ?? null), type: r.drinks?.type ?? null, abv: r.drinks?.abv ?? null }); }
        });
      const filtered = Array.from(drinkMap.entries()).map(([id, d]) => ({
        drinkId: id,
        name: d.name,
        brand: d.brand,
        brewery: d.brewery,
        rating: d.ratings.reduce((s, r) => s + r, 0) / d.ratings.length,
        country: d.country,
        type: d.type,
        abv: d.abv,
      }));

      if (fetchTokenRef.current !== myToken) return;
      setRows(filtered);

      const { data: allDrinks } = await supabase
        .from('drinks')
        .select('country')
        .eq('world_id', world.id);

      const totCountry: Record<string, number> = {};
      (allDrinks ?? []).forEach((d: any) => {
        const c = normalizeCountry(d.country) ?? '?';
        totCountry[c] = (totCountry[c] ?? 0) + 1;
      });
      if (fetchTokenRef.current !== myToken) return;
      setTotalsByCountry(totCountry);
    } catch {
      if (fetchTokenRef.current === myToken) setLoadError(true);
    } finally {
      if (fetchTokenRef.current !== myToken) return;
      setLoading(false);
    }
  }


  async function fetchWorldData() {
    setWorldLoading(true);
    setWorldLoadError(false);
    try {
      // worldIdRef n'est renseigné que par fetchData() (chargement principal) : si
      // l'utilisateur tape "Monde" avant qu'il ait fini (connexion lente), le ref est
      // encore vide. Avant, ça rendait ce bouton silencieusement cassé (aucun spinner,
      // aucune erreur) jusqu'au prochain focus de l'écran — on va chercher l'id du
      // monde nous-mêmes plutôt que de dépendre d'un autre appel déjà terminé.
      let wId = worldIdRef.current;
      if (!wId) {
        const { data: world } = await supabase.from('worlds').select('id').eq('slug', worldSlug).single();
        if (!world) { setWorldLoadError(true); return; }
        wId = world.id;
        worldIdRef.current = wId;
      }
      const { data } = await supabase.rpc('get_world_drink_stats', { p_world_id: wId });
      const rowsData = data ?? [];
      // get_world_drink_stats() ne renvoie pas `brewery` (fonction Postgres existante,
      // signature non modifiée ici) — requête complémentaire pour l'ajouter, alignée sur
      // fetchData() qui privilégie déjà brewery sur brand pour "qui produit vraiment" la
      // boisson. Audit correspondance brasserie/distillerie du 08/09/2026.
      const drinkIds = rowsData.map((d: any) => d.drink_id).filter(Boolean);
      const breweryById = new Map<string, string | null>();
      // Découpé en lots de 150 comme CollectionScreen : au-delà, l'URL générée par .in()
      // dépasse la limite du serveur et la requête entière échoue en 400. Bug trouvé le
      // 09/09/2026 sur le même pattern (723 boissons dans le monde bière).
      if (drinkIds.length > 0) {
        await Promise.all(chunk(drinkIds, 150).map(async (idsChunk) => {
          const { data: breweryRows } = await supabase.from('drinks').select('id, brewery').in('id', idsChunk);
          (breweryRows ?? []).forEach((r: any) => breweryById.set(r.id, r.brewery ?? null));
        }));
      }
      const filtered = rowsData.map((d: any) => ({
        drinkId: d.drink_id,
        name: d.name ?? '',
        brand: d.brand ?? null,
        brewery: breweryById.get(d.drink_id) ?? null,
        rating: d.avg_rating,
        country: normalizeCountry(d.country),
        type: d.type,
        abv: d.abv,
      }));
      setWorldRows(filtered);
      setWorldLoaded(true);
    } catch {
      setWorldLoadError(true);
    } finally {
      setWorldLoading(false);
    }
  }

  const topStats = useMemo((): Stat[] => {
    const activeRows = viewMode === 'world' ? worldRows : rows;
    if (activeRows.length === 0) return [];
    const unk = t('statsUnknown');
    let keyFn: (r: RatingRow) => string | null;
    let icons: Record<string, string> | undefined;
    switch (activeTab) {
      case 'country': keyFn = r => r.country; icons = COUNTRY_FLAGS; break;
      case 'region':  keyFn = r => (r.country && REGION_MAP[r.country]) ? REGION_MAP[r.country]! : null; break;
      default: return [];
    }
    const map: Record<string, { count: number; sum: number }> = {};
    for (const r of activeRows) {
      const k = keyFn(r) ?? unk;
      if (!map[k]) map[k] = { count: 0, sum: 0 };
      map[k].count++;
      map[k].sum += r.rating;
    }
    const total = (viewMode === 'world' ? worldRows : rows).length;
    const entries: Stat[] = Object.entries(map).map(([label, { count, sum }]) => ({
      label, count,
      pct: Math.round((count / total) * 100),
      avgRating: sum / count,
      icon: icons?.[label],
    }));
    return entries.sort((a, b) => topMode === 'best' ? b.avgRating - a.avgRating : a.avgRating - b.avgRating).slice(0, 5);
  }, [rows, worldRows, viewMode, activeTab, topMode, t]);

  const drillDrinks = useMemo((): RatingRow[] => {
    if (!selectedLabel) return [];
    const unk = t('statsUnknown');
    const source = drillViewMode === 'world' ? worldRows : rows;
    let filtered: RatingRow[];
    switch (activeTab) {
      case 'country': filtered = source.filter(r => (r.country ?? unk) === selectedLabel); break;
      case 'region':  filtered = source.filter(r => {
        const reg = r.country ? (REGION_MAP[r.country] ?? unk) : unk;
        return reg === selectedLabel;
      }); break;
      default: filtered = [];
    }
    return [...filtered].sort((a, b) => {
      const ratingDiff = drillTopMode === 'best' ? b.rating - a.rating : a.rating - b.rating;
      if (ratingDiff !== 0) return ratingDiff;
      const na = a.name ?? '', nb = b.name ?? '';
      return drillTopMode === 'best' ? na.localeCompare(nb) : nb.localeCompare(na);
    });
  }, [selectedLabel, drillViewMode, drillTopMode, rows, worldRows, activeTab, t]);

  const maxAvg = topStats.reduce((m, s) => Math.max(m, s.avgRating), 0.1);

  const fullList = useMemo(() => {
    if (rows.length === 0) return [];
    const unk = t('statsUnknown');
    const map: Record<string, number> = {};
    let totalsMap: Record<string, number> = {};
    let iconMap: Record<string, string> | undefined;
    switch (activeTab) {
      case 'country':
        totalsMap = totalsByCountry;
        iconMap = COUNTRY_FLAGS;
        for (const r of rows) { const k = r.country ?? unk; map[k] = (map[k] ?? 0) + 1; }
        break;
      case 'region': {
        const regionTotals: Record<string, number> = {};
        Object.entries(totalsByCountry).forEach(([c, n]) => {
          const reg = REGION_MAP[c];
          if (reg) { regionTotals[reg] = (regionTotals[reg] ?? 0) + n; }
        });
        totalsMap = regionTotals;
        // Un pays non mappé dans REGION_MAP tombe désormais sous "unk" (comme topStats un peu
        // plus haut) au lieu d'être silencieusement exclu du total — sinon le total région
        // affiché ici pouvait être inférieur au vrai total de boissons notées, sans qu'aucune
        // ligne "?" n'explique l'écart (contrairement au Top/Flop qui, lui, l'incluait déjà).
        for (const r of rows) {
          const k = r.country ? (REGION_MAP[r.country] ?? unk) : unk;
          map[k] = (map[k] ?? 0) + 1;
        }
        for (const reg of ALL_CONTINENTS) { if (!(reg in map)) map[reg] = 0; }
        break;
      }
    }
    return Object.entries(map)
      .map(([label, count]) => {
        const total = Math.max(totalsMap[label] ?? count, count);
        return { label, count, total, pct: total > 0 ? Math.round((count / total) * 100) : 0, icon: iconMap?.[label] };
      })
      .sort((a, b) => b.count - a.count);
  }, [rows, activeTab, totalsByCountry, t]);

  function rowIcon(item: Stat): string {
    if (activeTab === 'country') return COUNTRY_FLAGS[item.label] ?? '🌍';
    return item.icon ?? '•';
  }

  const tabLabel = (k: TabKey) => k === 'country' ? t('statsByCountry') : t('statsByRegion');

  // useMemo : même fix que WorldSelectionScreen.tsx (07/09) — évite de redéclencher le
  // spotlight du TourOverlay à chaque re-render (rechargement on-focus, toggle meilleur/pire)
  // pendant que le tuto est affiché. Audit performance du 10/09/2026.
  const tourSteps: TourStep[] = useMemo(() => [
    {
      key: 'statsTabs',
      ref: tabsRef,
      richText: <>{t('tourStatsFilterPart1')} <Text style={{ fontFamily: 'Cinzel-Bold' }}>{t('countryWord')}</Text> {t('tourStatsFilterPart2')} <Text style={{ fontFamily: 'Cinzel-Bold' }}>{t('continentWord')}</Text> {t('tourStatsFilterPart3')}</>,
      text: `${t('tourStatsFilterPart1')} ${t('countryWord')} ${t('tourStatsFilterPart2')} ${t('continentWord')} ${t('tourStatsFilterPart3')}`,
      tooltipPlacement: 'bottom',
      spotlightOffsetY: 0,
      textSize: Platform.OS === 'android' ? moderateScale(10, 0.3) : undefined,
    },
    {
      key: 'statsChart',
      ref: chartRef,
      text: t('tourStatsListText'),
      tooltipPlacement: 'auto',
      spotlightOffsetY: Platform.OS === 'android' ? 0 : 0,
      textSize: Platform.OS === 'android' ? moderateScale(10, 0.3) : moderateScale(13, 0.3),
    },
    {
      key: 'statsTopFlop',
      ref: topSectionRef,
      richText: <>{t('tourStatsTop5Part1')} <Text style={{ fontFamily: 'Cinzel-Bold' }}>{t('top5Word')}</Text> {t('tourStatsTop5Part2')} <Text style={{ fontFamily: 'Cinzel-Bold' }}>{t('bestToggleLabel')}</Text> {t('tourStatsTop5Part3')} <Text style={{ fontFamily: 'Cinzel-Bold' }}>{t('worstToggleLabel')}</Text> {t('tourStatsTop5Part4')}</>,
      text: `${t('tourStatsTop5Part1')} ${t('top5Word')} ${t('tourStatsTop5Part2')} ${t('bestToggleLabel')} ${t('tourStatsTop5Part3')} ${t('worstToggleLabel')} ${t('tourStatsTop5Part4')}`,
      tooltipPlacement: 'top',
      tooltipY: Platform.OS === 'android' ? 120 : undefined,
      spotlightOffsetY: 0,
      textSize: Platform.OS === 'android' ? moderateScale(10, 0.3) : undefined,
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
  ], [t]);

  return (
    <ImageBackground source={bg} style={st.container} resizeMode="cover">
      <View style={[StyleSheet.absoluteFill, { backgroundColor: `${theme.background}DD` }]} />
      <SafeAreaView style={st.safe}>
        <ScrollView contentContainerStyle={st.scroll} showsVerticalScrollIndicator={false}>

          <View style={st.headerRow}>
            <TouchableOpacity onPress={() => navigation.goBack()} style={st.backBtn} accessibilityRole="button" accessibilityLabel={t('back')}>
              <Text style={[st.backText, { color: theme.primary }]}>←</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => setTourVisible(true)} style={[st.helpBtn, { borderColor: theme.primary }]}>
              <Text style={[st.helpBtnText, { color: theme.primary }]} allowFontScaling={false}>?</Text>
            </TouchableOpacity>
          </View>

          <Text style={[st.title, { color: theme.text }]}>{t('statisticsBtn')}</Text>
          <Text style={[st.subtitle, { color: theme.primary }]}>
            {rows.length} {t('ratingsCount')}
          </Text>

          {/* Tabs */}
          <View ref={tabsRef} style={[st.tabsRow, { borderBottomColor: border }]}>
            {TABS.map(tab => (
              <TouchableOpacity
                key={tab}
                style={[st.tab, activeTab === tab && { borderBottomColor: theme.primary }]}
                onPress={() => { setActiveTab(tab); setTypeSearch(''); }}
              >
                <Text style={[st.tabText, { color: activeTab === tab ? theme.primary : theme.textMuted }]}>
                  {tabLabel(tab)}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {loading ? (
            <ActivityIndicator color={theme.primary} style={{ marginTop: 40 }} />
          ) : loadError ? (
            <View style={{ alignItems: 'center', marginTop: 40, gap: 12 }}>
              <Text style={{ color: theme.textMuted, fontSize: 14, textAlign: 'center' }}>{t('statsLoadError')}</Text>
              <TouchableOpacity onPress={() => { setLoadError(false); fetchData(); }} style={{ backgroundColor: theme.secondary, borderRadius: 10, paddingVertical: 13, paddingHorizontal: 32 }}>
                <Text style={{ color: '#1A0E05', fontSize: 15, fontWeight: 'bold' }}>{t('retryBtn')}</Text>
              </TouchableOpacity>
            </View>
          ) : rows.length === 0 ? (
            <Text style={[st.empty, { color: theme.textMuted }]}>{t('statsEmpty')}</Text>
          ) : (
            <>
              {/* Liste pays / région */}
              <View ref={chartRef} style={[st.card, { backgroundColor: card, borderColor: border }]}>
                {activeTab === 'country' && (
                  <TextInput
                    style={[st.searchInput, { color: theme.text, borderColor: border }]}
                    placeholder={t('searchCountryPh')}
                    placeholderTextColor={theme.textMuted}
                    value={typeSearch}
                    onChangeText={setTypeSearch}
                    autoCorrect={false}
                  />
                )}
                <ScrollView
                  style={{ maxHeight: 220 }}
                  showsVerticalScrollIndicator={true}
                  nestedScrollEnabled={true}
                >
                  {fullList
                    .filter(item => {
                      if (!typeSearch) return true;
                      if (activeTab === 'country') return translateCountry(item.label, lang).toLowerCase().includes(typeSearch.toLowerCase());
                      return true;
                    })
                    .map((item, i, arr) => {
                      const displayLabel = activeTab === 'country' ? translateCountry(item.label, lang) : translateRegionLabel(item.label, t);
                      const icon = activeTab === 'country' ? (COUNTRY_FLAGS[item.label] ?? '🌍') : (item.icon ?? '•');
                      return (
                        <TouchableOpacity
                          key={item.label}
                          style={[st.listRow, i < arr.length - 1 && { borderBottomWidth: 1, borderBottomColor: border }]}
                          onPress={() => { setSelectedLabel(item.label); setDrillViewMode('me'); setDrillTopMode('best'); }}
                          activeOpacity={0.7}
                        >
                          {activeTab !== 'region' && <Text style={st.listFlag}>{icon}</Text>}
                          <Text style={[st.listName, { color: theme.text }]} numberOfLines={1}>{displayLabel}</Text>
                          <Text style={[st.listCount, { color: theme.primary }]}>{item.count} / {item.total}</Text>
                          <Text style={[st.listPct, { color: theme.textMuted }]}>{item.pct}%</Text>
                        </TouchableOpacity>
                      );
                    })}
                </ScrollView>
              </View>

              {/* Top par note */}
              <View ref={topSectionRef} style={st.sectionHeader}>
                <View style={[st.toggleRow, { borderColor: border }]}>
                  <TouchableOpacity
                    style={[st.toggleBtn, viewMode === 'me' && { backgroundColor: theme.primary }]}
                    onPress={() => setViewMode('me')}
                  >
                    <Text style={[st.toggleText, { color: viewMode === 'me' ? theme.background : theme.textMuted }]}>{t('meToggleLabel')}</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[st.toggleBtn, viewMode === 'world' && { backgroundColor: theme.primary }]}
                    onPress={() => { setViewMode('world'); if (!worldLoaded) fetchWorldData(); }}
                  >
                    <Text style={[st.toggleText, { color: viewMode === 'world' ? theme.background : theme.textMuted }]}>{t('worldToggleLabel')}</Text>
                  </TouchableOpacity>
                </View>
                <View style={{ position: 'absolute', left: 0, right: 0, transform: [{ translateX: scale(-10) }] }} pointerEvents="none">
                  <Text style={[st.sectionTitle, { color: theme.primary, textAlign: 'center', fontSize: Platform.OS === 'android' ? moderateScale(9, 0.3) : moderateScale(12, 0.3) }]}>
                    {topMode === 'best' ? t('topLabel') : t('flopLabel')} {tabLabel(activeTab)}
                  </Text>
                </View>
                <View style={[st.toggleRow, { borderColor: border, marginLeft: 'auto' }]}>
                  <TouchableOpacity
                    style={[st.toggleBtn, topMode === 'best' && { backgroundColor: theme.primary }]}
                    onPress={() => setTopMode('best')}
                  >
                    <Text style={[st.toggleText, { color: topMode === 'best' ? theme.background : theme.textMuted }]}>{t('bestToggleLabel')}</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[st.toggleBtn, topMode === 'worst' && { backgroundColor: '#9B2226' }]}
                    onPress={() => setTopMode('worst')}
                  >
                    <Text style={[st.toggleText, { color: topMode === 'worst' ? '#fff' : theme.textMuted }]}>{t('worstToggleLabel')}</Text>
                  </TouchableOpacity>
                </View>
              </View>
              {worldLoading && <ActivityIndicator color={theme.primary} style={{ marginBottom: 8 }} />}
              {worldLoadError && !worldLoading && (
                <Text style={{ color: theme.textMuted, fontSize: 12, textAlign: 'center', marginBottom: 8 }}>{t('worldStatsLoadError')} <Text style={{ color: theme.primary }} onPress={() => { setWorldLoadError(false); fetchWorldData(); }}>{t('retryBtn')}</Text></Text>
              )}
              <View style={[st.card, { backgroundColor: card, borderColor: border }]}>
                {topStats.map((item, i) => (
                  <TouchableOpacity
                    key={item.label}
                    style={[st.topRow, i < topStats.length - 1 && { borderBottomWidth: 1, borderBottomColor: border }]}
                    onPress={() => { setSelectedLabel(item.label); setDrillViewMode(viewMode); setDrillTopMode(topMode); }}
                    activeOpacity={0.7}
                  >
                    <View style={st.topRowHeader}>
                      {activeTab !== 'region' && <Text style={st.topFlag}>{rowIcon(item)}</Text>}
                      <Text style={[st.topName, { color: theme.text }]} numberOfLines={1}>{activeTab === 'country' ? translateCountry(item.label, lang) : translateRegionLabel(item.label, t)}</Text>
                      <Text style={[st.topCount, { color: colors[i % colors.length] }]}>
                        ({item.count}) {item.avgRating.toFixed(1)}★
                      </Text>
                    </View>
                    <View style={[st.barTrack, { backgroundColor: `${theme.secondary}22` }]}>
                      <View style={[st.barFill, {
                        width: `${(item.avgRating / maxAvg) * 100}%` as any,
                        backgroundColor: colors[i % colors.length],
                      }]} />
                    </View>
                  </TouchableOpacity>
                ))}
              </View>
            </>
          )}
        </ScrollView>
      </SafeAreaView>

      {selectedLabel !== null && (
        <View
          style={[StyleSheet.absoluteFill, { backgroundColor: `${theme.background}F0`, zIndex: 20 }]}
          {...drillPanResponder.panHandlers}
          onTouchStart={(e) => { drillSwipeStartX.current = e.nativeEvent.locationX; }}
        >
          <SafeAreaView style={{ flex: 1 }}>
            {/* Header */}
            <View style={[st.headerRow, { paddingHorizontal: 16, paddingTop: 8 }]}>
              {/* setTypeSearch('') aussi ici : sans ça, fermer via ce bouton (au lieu du swipe
                  ou du retour matériel, qui réinitialisent déjà les deux) laissait la recherche
                  précédente dans le champ à la prochaine ouverture du panneau. */}
              <TouchableOpacity onPress={() => { setSelectedLabel(null); setTypeSearch(''); }} style={st.backBtn} accessibilityRole="button" accessibilityLabel={t('back')}>
                <Text style={[st.backText, { color: theme.primary }]}>←</Text>
              </TouchableOpacity>
              <Text style={[st.sectionTitle, { color: theme.primary, flex: 1, textAlign: 'center', fontSize: Platform.OS === 'android' ? moderateScale(12, 0.3) : moderateScale(15, 0.3) }]} numberOfLines={1}>
                {activeTab === 'country' ? `${COUNTRY_FLAGS[selectedLabel] ?? '🌍'} ` : ''}
                {activeTab === 'country' ? translateCountry(selectedLabel, lang) : translateRegionLabel(selectedLabel, t)}
              </Text>
              <View style={{ width: 30 }} />
            </View>
            {/* Toggles */}
            <View style={[st.sectionHeader, { paddingHorizontal: 16, marginBottom: 12 }]}>
              <View style={[st.toggleRow, { borderColor: border }]}>
                <TouchableOpacity
                  style={[st.toggleBtn, drillViewMode === 'me' && { backgroundColor: theme.primary }]}
                  onPress={() => setDrillViewMode('me')}
                >
                  <Text style={[st.toggleText, { color: drillViewMode === 'me' ? theme.background : theme.textMuted }]}>{t('meToggleLabel')}</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[st.toggleBtn, drillViewMode === 'world' && { backgroundColor: theme.primary }]}
                  onPress={() => { setDrillViewMode('world'); if (!worldLoaded) fetchWorldData(); }}
                >
                  <Text style={[st.toggleText, { color: drillViewMode === 'world' ? theme.background : theme.textMuted }]}>{t('worldToggleLabel')}</Text>
                </TouchableOpacity>
              </View>
              <View style={[st.toggleRow, { borderColor: border, marginLeft: 'auto' }]}>
                <TouchableOpacity
                  style={[st.toggleBtn, drillTopMode === 'best' && { backgroundColor: theme.primary }]}
                  onPress={() => setDrillTopMode('best')}
                >
                  <Text style={[st.toggleText, { color: drillTopMode === 'best' ? theme.background : theme.textMuted }]}>{t('bestToggleLabel')}</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[st.toggleBtn, drillTopMode === 'worst' && { backgroundColor: '#9B2226' }]}
                  onPress={() => setDrillTopMode('worst')}
                >
                  <Text style={[st.toggleText, { color: drillTopMode === 'worst' ? '#fff' : theme.textMuted }]}>{t('worstToggleLabel')}</Text>
                </TouchableOpacity>
              </View>
            </View>
            {/* Liste */}
            {drillViewMode === 'world' && worldLoading ? (
              <ActivityIndicator color={theme.primary} style={{ marginTop: 40 }} />
            ) : drillDrinks.length === 0 ? (
              <Text style={[st.empty, { color: theme.textMuted }]}>{t('noRatingMsg')}</Text>
            ) : (
              <ScrollView contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 40 }} showsVerticalScrollIndicator={false}>
                <View style={[st.card, { backgroundColor: card, borderColor: border }]}>
                  {drillDrinks.map((item, i) => (
                    <View key={item.drinkId ?? `${item.name}-${i}`} style={[{ paddingVertical: i < 3 ? 14 : 10, flexDirection: 'row', alignItems: 'center', gap: 8 }, i < drillDrinks.length - 1 && { borderBottomWidth: 1, borderBottomColor: border }]}>
                      <Text style={{ fontSize: Platform.OS === 'android' ? moderateScale(10, 0.3) : moderateScale(13, 0.3), fontFamily: 'Cinzel-Bold', color: theme.primary, minWidth: 28 }}>{i + 1}#</Text>
                      {i < 3 ? (
                        <View style={{ flex: 1, alignItems: 'center' }}>
                          <Text style={{ fontSize: Platform.OS === 'android' ? moderateScale(i === 0 ? 16 : 13, 0.3) : moderateScale(i === 0 ? 20 : 16, 0.3), fontFamily: 'Cinzel-Bold', color: theme.text, textAlign: 'center' }} numberOfLines={1}>{item.name}</Text>
                          {(item.brewery || item.brand) ? <Text style={{ fontSize: Platform.OS === 'android' ? moderateScale(7, 0.3) : moderateScale(9, 0.3), color: theme.textMuted, marginTop: 3, textAlign: 'center' }} numberOfLines={1}>{stripGenericProducerPrefix(item.brewery || item.brand)}</Text> : null}
                        </View>
                      ) : (
                        <>
                          <Text style={[st.topName, { color: theme.text, flex: 1 }]} numberOfLines={1}>{item.name}</Text>
                          {(item.brewery || item.brand) ? <Text style={{ fontSize: Platform.OS === 'android' ? moderateScale(7, 0.3) : moderateScale(9, 0.3), color: theme.textMuted, flexShrink: 1 }} numberOfLines={1}>{stripGenericProducerPrefix(item.brewery || item.brand)}</Text> : null}
                        </>
                      )}
                      <Text style={[st.topCount, { color: theme.text }]}>{item.rating.toFixed(1)}★</Text>
                    </View>
                  ))}
                </View>
              </ScrollView>
            )}
          </SafeAreaView>
        </View>
      )}

      <TourOverlay
        steps={tourSteps}
        visible={tourVisible}
        onFinish={() => { setTourVisible(false); markTourSeen(`statistics_${worldSlug}`, user?.id); }}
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
  scroll: { padding: 16, paddingBottom: 40 },
  headerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 },
  backBtn: { padding: 4 },
  backText: { fontSize: Platform.OS === 'android' ? moderateScale(18, 0.3) : moderateScale(22, 0.3) },
  helpBtn: { width: scale(30), height: scale(30), borderRadius: scale(15), borderWidth: 1.5, alignItems: 'center', justifyContent: 'center' },
  helpBtnText: { fontSize: Platform.OS === 'android' ? moderateScale(13, 0.3) : moderateScale(16, 0.3), fontWeight: 'bold', lineHeight: 20 },
  title: { fontSize: Platform.OS === 'android' ? moderateScale(16, 0.3) : moderateScale(22, 0.3), fontFamily: 'Cinzel-Bold', textAlign: 'center', letterSpacing: 2, marginBottom: 2 },
  subtitle: { fontSize: Platform.OS === 'android' ? moderateScale(10, 0.3) : moderateScale(13, 0.3), fontFamily: 'Cinzel', textAlign: 'center', marginBottom: 14 },
  empty: { fontSize: Platform.OS === 'android' ? moderateScale(10, 0.3) : moderateScale(13, 0.3), textAlign: 'center', marginTop: 40, fontStyle: 'italic' },

  tabsRow: { flexDirection: 'row', borderBottomWidth: 1, marginBottom: 16 },
  tab: { flex: 1, alignItems: 'center', paddingVertical: 10, borderBottomWidth: 3, borderBottomColor: 'transparent' },
  tabText: { fontSize: Platform.OS === 'android' ? moderateScale(10, 0.3) : moderateScale(12, 0.3), fontFamily: 'Cinzel', fontWeight: '600' },

  card: { borderRadius: 14, borderWidth: 1, padding: 16, marginBottom: 16 },
  listRow: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 10 },
  listFlag: { fontSize: Platform.OS === 'android' ? moderateScale(11, 0.3) : moderateScale(18, 0.3), width: Platform.OS === 'android' ? scale(18) : scale(28) },
  listName: { flex: 1, fontSize: Platform.OS === 'android' ? moderateScale(9, 0.3) : moderateScale(11, 0.3), fontFamily: 'Cinzel' },
  listCount: { fontSize: Platform.OS === 'android' ? moderateScale(9, 0.3) : moderateScale(11, 0.3), fontFamily: 'Cinzel-Bold' },
  listPct: { fontSize: moderateScale(8, 0.3), minWidth: 34, textAlign: 'right' },
  searchInput: { borderWidth: 1, borderRadius: 8, paddingHorizontal: 10, paddingVertical: 4, fontSize: Platform.OS === 'android' ? moderateScale(9, 0.3) : moderateScale(11, 0.3), fontFamily: 'Cinzel', marginBottom: 10 },

  sectionHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 },
  sectionTitle: { fontFamily: 'Cinzel-Bold', fontSize: Platform.OS === 'android' ? moderateScale(10, 0.3) : moderateScale(14, 0.3) },
  toggleRow: { flexDirection: 'row', borderWidth: 1, borderRadius: 20, overflow: 'hidden' },
  toggleBtn: { paddingHorizontal: 8, paddingVertical: 3 },
  toggleText: { fontSize: Platform.OS === 'android' ? moderateScale(8, 0.3) : moderateScale(10, 0.3), fontFamily: 'Cinzel', fontWeight: Platform.OS === 'android' ? '700' : '600' },
  topRow: { flexDirection: 'column', gap: 6, paddingVertical: 10 },
  topRowHeader: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  topFlag: { fontSize: Platform.OS === 'android' ? moderateScale(10, 0.3) : moderateScale(20, 0.3), width: Platform.OS === 'android' ? scale(16) : scale(30) },
  topName: { flex: 1, fontSize: Platform.OS === 'android' ? moderateScale(8, 0.3) : moderateScale(11, 0.3) },
  barTrack: { height: 5, borderRadius: 3, overflow: 'hidden' },
  barFill: { height: '100%', borderRadius: 3 },
  topCount: { fontSize: Platform.OS === 'android' ? moderateScale(8, 0.3) : moderateScale(14, 0.3), fontWeight: 'bold', textAlign: 'right' },
});
