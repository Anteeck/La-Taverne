import React, { useEffect, useState, useMemo, useRef } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, ImageBackground,
  ScrollView, ActivityIndicator, Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Path, Text as SvgText } from 'react-native-svg';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RouteProp } from '@react-navigation/native';
import { RootStackParamList } from '../../navigation';
import { useAuth } from '../../contexts/AuthContext';
import { useLang } from '../../contexts/LanguageContext';
import { supabase } from '../../lib/supabase';
import { themes, defaultTheme } from '../../themes';
import { COUNTRY_FLAGS, translateCountry, normalizeCountry } from '../../lib/countries';
import TourOverlay, { TourStep } from '../../components/TourOverlay';
import { hasSeenTour, markTourSeen, hasSeenTourInAnyWorld } from '../../lib/tour';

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
  'Belgique': 'Europe de l\'Ouest', 'France': 'Europe de l\'Ouest',
  'Pays-Bas': 'Europe de l\'Ouest', 'Allemagne': 'Europe de l\'Ouest',
  'Royaume-Uni': 'Îles Britanniques', 'Irlande': 'Îles Britanniques', 'Écosse': 'Îles Britanniques',
  'États-Unis': 'Amérique', 'Canada': 'Amérique', 'Mexique': 'Amérique', 'Brésil': 'Amérique',
  'Barbade': 'Caraïbes', 'Jamaïque': 'Caraïbes', 'Cuba': 'Caraïbes',
  'Martinique': 'Caraïbes', 'Guadeloupe': 'Caraïbes',
  'Guatemala': 'Amérique Centrale', 'Panama': 'Amérique Centrale',
  'Trinité-et-Tobago': 'Caraïbes',
  'Japon': 'Asie', 'Italie': 'Europe du Sud', 'Espagne': 'Europe du Sud',
  'République Tchèque': 'Europe Centrale', 'Autriche': 'Europe Centrale',
  'Danemark': 'Europe du Nord', 'Australie': 'Océanie',
};

const REGION_ICONS: Record<string, string> = {
  'Europe de l\'Ouest': '🌍', 'Îles Britanniques': '🏴󠁧󠁢󠁳󠁣󠁴󠁿',
  'Amérique': '🌎', 'Caraïbes': '🏝️', 'Amérique Centrale': '🌴',
  'Asie': '🌏', 'Europe du Sud': '☀️',
  'Europe Centrale': '🏔️', 'Europe du Nord': '🧊', 'Océanie': '🦘',
};

const TABS = ['country', 'type', 'region'] as const;
type TabKey = typeof TABS[number];

type Props = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'Statistics'>;
  route: RouteProp<RootStackParamList, 'Statistics'>;
};
type RatingRow = { rating: number; country: string | null; type: string | null; abv: number | null };
type Stat = { label: string; count: number; pct: number; avgRating: number; icon?: string };

function polarToCartesian(cx: number, cy: number, r: number, deg: number) {
  const rad = ((deg - 90) * Math.PI) / 180;
  return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
}

function donutPath(cx: number, cy: number, R: number, r: number, start: number, end: number) {
  const s = polarToCartesian(cx, cy, R, start);
  const e = polarToCartesian(cx, cy, R, end);
  const si = polarToCartesian(cx, cy, r, start);
  const ei = polarToCartesian(cx, cy, r, end);
  const large = end - start > 180 ? 1 : 0;
  return `M ${s.x} ${s.y} A ${R} ${R} 0 ${large} 1 ${e.x} ${e.y} L ${ei.x} ${ei.y} A ${r} ${r} 0 ${large} 0 ${si.x} ${si.y} Z`;
}
function groupBy(rows: RatingRow[], key: (r: RatingRow) => string | null, icons?: Record<string, string>, unknownLabel = '?'): Stat[] {
  const map: Record<string, { count: number; sum: number }> = {};
  const total = rows.length;
  for (const r of rows) {
    const k = key(r) ?? unknownLabel;
    if (!map[k]) map[k] = { count: 0, sum: 0 };
    map[k].count++;
    map[k].sum += r.rating;
  }
  const entries = Object.entries(map).map(([label, { count, sum }]) => ({
    label, count, pct: Math.round((count / total) * 100),
    avgRating: sum / count,
    icon: icons?.[label],
  })).sort((a, b) => b.count - a.count).slice(0, 5);
  const slicedTotal = entries.reduce((s, e) => s + e.count, 0);
  return entries.map(e => ({ ...e, pct: Math.round((e.count / slicedTotal) * 100) }));
}

function DonutChart({ data, size = 170, colors, centerColor, centerTextColor, translateLabel }: {
  data: Stat[]; size?: number; colors: string[]; centerColor: string; centerTextColor: string;
  translateLabel?: (s: string) => string;
}) {
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);

  useEffect(() => { setSelectedIdx(null); }, [data]);

  const cx = size / 2, cy = size / 2, R = size / 2 - 6, r = R * 0.58;
  const availDeg = 359.99;
  const totalPct = data.reduce((s, d) => s + d.pct, 0) || 100;

  let cursor = 0;
  const segments = data.map((seg, i) => {
    const sweep = (seg.pct / totalPct) * availDeg;
    const start = cursor;
    const end = cursor + sweep;
    const path = donutPath(cx, cy, R, r, start, end);
    cursor += sweep;
    return { path, seg, i, start, end };
  });

  function handlePress(e: any) {
    const { locationX, locationY } = e.nativeEvent;
    const dx = locationX - cx;
    const dy = locationY - cy;
    const dist = Math.sqrt(dx * dx + dy * dy);
    if (dist < r || dist > R + 6) return;
    let deg = Math.atan2(dy, dx) * 180 / Math.PI + 90;
    if (deg < 0) deg += 360;
    const tapped = segments.find(s => deg >= s.start && deg < s.end);
    if (tapped) setSelectedIdx(tapped.i === selectedIdx ? null : tapped.i);
  }

  const displaySeg = segments[selectedIdx ?? 0]?.seg;
  const label = displaySeg ? (() => {
    const l = translateLabel ? translateLabel(displaySeg.label) : displaySeg.label;
    return l.length > 12 ? l.slice(0, 12) + '…' : l;
  })() : '';

  return (
    <View
      style={{ width: size, height: size }}
      onStartShouldSetResponder={() => true}
      onResponderGrant={handlePress}
    >
      <Svg width={size} height={size} style={{ position: 'absolute' }} pointerEvents="none">
        {segments.map(({ path, seg, i }) => (
          <Path
            key={seg.label}
            d={path}
            fill={colors[i % colors.length]}
            opacity={selectedIdx === null || selectedIdx === i ? 1 : 0.45}
          />
        ))}
      </Svg>
      {displaySeg && (
        <View style={{ position: 'absolute', width: size, height: size, alignItems: 'center', justifyContent: 'center', transform: [{ translateX: 2 }] }}>
          <Text style={{ color: selectedIdx !== null ? colors[selectedIdx % colors.length] : centerColor, fontSize: 16, fontWeight: 'bold' }}>{displaySeg.pct}%</Text>
          <Text style={{ color: centerTextColor, fontSize: 8, marginTop: 2 }}>{label}</Text>
        </View>
      )}
    </View>
  );
}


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
  const [activeTab, setActiveTab] = useState<TabKey>('country');
  const [rows, setRows] = useState<RatingRow[]>([]);
  const [topMode, setTopMode] = useState<'best' | 'worst'>('best');
  const [tourVisible, setTourVisible] = useState(false);

  const tabsRef = useRef<any>(null);
  const chartRef = useRef<any>(null);
  const topSectionRef = useRef<any>(null);

  useEffect(() => {
    fetchData();
    hasSeenTour(`statistics_${worldSlug}`, user?.id).then(async (seen) => {
      if (!seen) {
        const seenElsewhere = await hasSeenTourInAnyWorld('statistics', user?.id, worldSlug);
        if (seenElsewhere) { markTourSeen(`statistics_${worldSlug}`, user?.id); }
        else { setTimeout(() => setTourVisible(true), 800); }
      }
    });
  }, []);

  async function fetchData() {
    if (!user) return;
    setLoading(true);
    const { data: world } = await supabase.from('worlds').select('id').eq('slug', worldSlug).single();
    if (!world) { setLoading(false); return; }

    const { data: ratings } = await supabase
      .from('user_ratings')
      .select('rating, drinks(country, type, abv, world_id)')
      .eq('user_id', user.id);

    const filtered = (ratings ?? [])
      .filter((r: any) => r.drinks?.world_id === world.id)
      .map((r: any) => ({
        rating: r.rating,
        country: normalizeCountry(r.drinks?.country ?? null),
        type: r.drinks?.type ?? null,
        abv: r.drinks?.abv ?? null,
      }));

    setRows(filtered);
    setLoading(false);
  }


  const stats = useMemo((): Stat[] => {
    if (rows.length === 0) return [];
    const unk = t('statsUnknown');
    switch (activeTab) {
      case 'country': return groupBy(rows, r => r.country, COUNTRY_FLAGS, unk);
      case 'type':    return groupBy(rows, r => r.type, undefined, unk);
      case 'region':  return groupBy(rows, r => r.country ? (REGION_MAP[r.country] ?? unk) : null, REGION_ICONS, unk);
      default: return [];
    }
  }, [rows, activeTab, t]);

  const topStats = useMemo((): Stat[] => {
    if (rows.length === 0) return [];
    const unk = t('statsUnknown');
    let keyFn: (r: RatingRow) => string | null;
    let icons: Record<string, string> | undefined;
    switch (activeTab) {
      case 'country': keyFn = r => r.country; icons = COUNTRY_FLAGS; break;
      case 'type':    keyFn = r => r.type; break;
      case 'region':  keyFn = r => r.country ? (REGION_MAP[r.country] ?? unk) : null; icons = REGION_ICONS; break;
      default: return [];
    }
    const map: Record<string, { count: number; sum: number }> = {};
    for (const r of rows) {
      const k = keyFn(r) ?? unk;
      if (!map[k]) map[k] = { count: 0, sum: 0 };
      map[k].count++;
      map[k].sum += r.rating;
    }
    const total = rows.length;
    const entries: Stat[] = Object.entries(map).map(([label, { count, sum }]) => ({
      label, count,
      pct: Math.round((count / total) * 100),
      avgRating: sum / count,
      icon: icons?.[label],
    }));
    return entries.sort((a, b) => topMode === 'best' ? b.avgRating - a.avgRating : a.avgRating - b.avgRating).slice(0, 5);
  }, [rows, activeTab, topMode, t]);

  const maxAvg = topStats.reduce((m, s) => Math.max(m, s.avgRating), 0.1);

  function rowIcon(item: Stat): string {
    if (activeTab === 'country') return COUNTRY_FLAGS[item.label] ?? '🌍';
    return item.icon ?? '•';
  }

  const tabLabel = (k: TabKey) => k === 'country' ? t('statsByCountry') : k === 'type' ? t('statsByType') : t('statsByRegion');

  const tourSteps: TourStep[] = [
    {
      key: 'statsTabs',
      ref: tabsRef,
      richText: <>Filtre tes statistiques par <Text style={{ fontFamily: 'Cinzel-Bold' }}>Pays</Text>, <Text style={{ fontFamily: 'Cinzel-Bold' }}>Type</Text> ou <Text style={{ fontFamily: 'Cinzel-Bold' }}>Région</Text> grâce à ces onglets !</>,
      text: 'Filtre tes statistiques par Pays, Type ou Région grâce à ces onglets !',
      tooltipPlacement: 'bottom',
    },
    {
      key: 'statsChart',
      ref: chartRef,
      text: 'Ce graphique montre la répartition de tes dégustations. Appuie sur une portion pour voir le détail !',
      tooltipPlacement: 'auto',
    },
    {
      key: 'statsTopFlop',
      ref: topSectionRef,
      richText: <>Un <Text style={{ fontFamily: 'Cinzel-Bold' }}>Top 5</Text> des <Text style={{ fontFamily: 'Cinzel-Bold' }}>Meilleurs</Text> et <Text style={{ fontFamily: 'Cinzel-Bold' }}>Pires</Text> pays, types ou régions de bières dégustées selon tes notes. Bascule entre les deux vues grâce au sélecteur !</>,
      text: 'Un Top 5 des Meilleurs et Pires pays, types ou régions de bières dégustées selon tes notes. Bascule entre les deux vues grâce au sélecteur !',
      tooltipPlacement: 'top',
    },
  ];

  return (
    <ImageBackground source={bg} style={st.container} resizeMode="cover">
      <View style={[StyleSheet.absoluteFill, { backgroundColor: `${theme.background}DD` }]} />
      <SafeAreaView style={st.safe}>
        <ScrollView contentContainerStyle={st.scroll} showsVerticalScrollIndicator={false}>

          <View style={st.headerRow}>
            <TouchableOpacity onPress={() => navigation.goBack()} style={st.backBtn}>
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
                onPress={() => setActiveTab(tab)}
              >
                <Text style={[st.tabText, { color: activeTab === tab ? theme.primary : theme.textMuted }]}>
                  {tabLabel(tab)}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {loading ? (
            <ActivityIndicator color={theme.primary} style={{ marginTop: 40 }} />
          ) : stats.length === 0 ? (
            <Text style={[st.empty, { color: theme.textMuted }]}>{t('statsEmpty')}</Text>
          ) : (
            <>
              {/* Donut + légende */}
              <View ref={chartRef} style={[st.card, { backgroundColor: card, borderColor: border }]}>
                <View style={st.chartRow}>
                  <DonutChart
                    data={stats}
                    size={170}
                    colors={colors}
                    centerColor={theme.primary}
                    centerTextColor={theme.text}
                    translateLabel={activeTab === 'country' ? (s) => translateCountry(s, lang) : undefined}
                  />
                  <View style={st.legend}>
                    {stats.map((item, i) => (
                      <View key={item.label} style={st.legendRow}>
                        <View style={[st.legendDot, { backgroundColor: colors[i % colors.length] }]} />
                        <Text style={[st.legendLabel, { color: theme.text }]} numberOfLines={1}>{activeTab === 'country' ? translateCountry(item.label, lang) : item.label}</Text>
                        <Text style={[st.legendPct, { color: colors[i % colors.length] }]}>{item.pct}%</Text>
                      </View>
                    ))}
                  </View>
                </View>
              </View>

              {/* Top par note */}
              <View ref={topSectionRef} style={st.sectionHeader}>
                <Text style={[st.sectionTitle, { color: theme.primary }]}>
                  {topMode === 'best' ? '⭐ Top' : '💀 Flop'} {tabLabel(activeTab)}
                </Text>
                <View style={[st.toggleRow, { borderColor: border }]}>
                  <TouchableOpacity
                    style={[st.toggleBtn, topMode === 'best' && { backgroundColor: theme.primary }]}
                    onPress={() => setTopMode('best')}
                  >
                    <Text style={[st.toggleText, { color: topMode === 'best' ? theme.background : theme.textMuted }]}>Meilleurs</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[st.toggleBtn, topMode === 'worst' && { backgroundColor: '#9B2226' }]}
                    onPress={() => setTopMode('worst')}
                  >
                    <Text style={[st.toggleText, { color: topMode === 'worst' ? '#fff' : theme.textMuted }]}>Pires</Text>
                  </TouchableOpacity>
                </View>
              </View>
              <View style={[st.card, { backgroundColor: card, borderColor: border }]}>
                {topStats.map((item, i) => (
                  <View key={item.label} style={[st.topRow, i < topStats.length - 1 && { borderBottomWidth: 1, borderBottomColor: border }]}>
                    <View style={st.topRowHeader}>
                      <Text style={st.topFlag}>{rowIcon(item)}</Text>
                      <Text style={[st.topName, { color: theme.text }]} numberOfLines={1}>{activeTab === 'country' ? translateCountry(item.label, lang) : item.label}</Text>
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
                  </View>
                ))}
              </View>
            </>
          )}
        </ScrollView>
      </SafeAreaView>

      <TourOverlay
        steps={tourSteps}
        visible={tourVisible}
        onFinish={() => { setTourVisible(false); markTourSeen(`statistics_${worldSlug}`, user?.id); }}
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
  backText: { fontSize: 22 },
  helpBtn: { width: 30, height: 30, borderRadius: 15, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center' },
  helpBtnText: { fontSize: 16, fontWeight: 'bold', lineHeight: 20 },
  title: { fontSize: 22, fontFamily: 'Cinzel-Bold', textAlign: 'center', letterSpacing: 2, marginBottom: 2 },
  subtitle: { fontSize: 13, fontFamily: 'Cinzel', textAlign: 'center', marginBottom: 14 },
  empty: { fontSize: 13, textAlign: 'center', marginTop: 40, fontStyle: 'italic' },

  tabsRow: { flexDirection: 'row', borderBottomWidth: 1, marginBottom: 16 },
  tab: { flex: 1, alignItems: 'center', paddingVertical: 10, borderBottomWidth: 3, borderBottomColor: 'transparent' },
  tabText: { fontSize: 12, fontFamily: 'Cinzel', fontWeight: '600' },

  card: { borderRadius: 14, borderWidth: 1, padding: 16, marginBottom: 16 },
  chartRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  legend: { flex: 1, gap: 10 },
  legendRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  legendDot: { width: 10, height: 10, borderRadius: 5 },
  legendLabel: { flex: 1, fontSize: 11 },
  legendPct: { fontSize: 12, fontWeight: 'bold', minWidth: 36, textAlign: 'right' },

  sectionHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 },
  sectionTitle: { fontFamily: 'Cinzel-Bold', fontSize: Platform.OS === 'android' ? 11 : 14 },
  toggleRow: { flexDirection: 'row', borderWidth: 1, borderRadius: 20, overflow: 'hidden' },
  toggleBtn: { paddingHorizontal: 12, paddingVertical: 5 },
  toggleText: { fontSize: Platform.OS === 'android' ? 9 : 11, fontFamily: 'Cinzel', fontWeight: '600' },
  topRow: { flexDirection: 'column', gap: 6, paddingVertical: 10 },
  topRowHeader: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  topFlag: { fontSize: Platform.OS === 'android' ? 12 : 20, width: Platform.OS === 'android' ? 20 : 30 },
  topName: { flex: 1, fontSize: Platform.OS === 'android' ? 9 : 14 },
  barTrack: { height: 8, borderRadius: 4, overflow: 'hidden' },
  barFill: { height: '100%', borderRadius: 4 },
  topCount: { fontSize: Platform.OS === 'android' ? 9 : 14, fontWeight: 'bold', textAlign: 'right' },
});
