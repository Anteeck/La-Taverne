import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ScrollView, StyleSheet, View, Image, TouchableOpacity, ActivityIndicator, Platform,
} from 'react-native';
import { Text } from '../../components/Text';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useFocusEffect } from '@react-navigation/native';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';
import { useLang } from '../../contexts/LanguageContext';
import { useCountry } from '../../contexts/CountryContext';
import { RootStackParamList } from '../../navigation';
import { getBadgeImage, computeBadgeCurrent, badgeSortKey } from '../../lib/badges';
import { normalizeCountry } from '../../lib/countries';
import { scale, verticalScale, moderateScale } from '../../lib/responsive';

type Props = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'Badges'>;
};

const WORLD_FILTERS = ['all', 'beer', 'whisky', 'rum'] as const;
type WorldFilter = typeof WORLD_FILTERS[number];

// Fonction (pas un objet figé) : ces 4 libellés n'avaient jamais été traduits — WORLD_LABELS
// était un const en dehors du composant, sans accès à t(). Audit traductions du 10/09/2026.
function worldLabel(w: WorldFilter, t: (key: string) => string): string {
  switch (w) {
    case 'beer':   return t('worldFilterBeer');
    case 'whisky': return t('worldFilterWhisky');
    case 'rum':    return t('worldFilterRum');
    default:       return t('worldFilterAll');
  }
}

const WORLDS: Array<'beer' | 'whisky' | 'rum'> = ['beer', 'whisky', 'rum'];

function chunk<T>(arr: T[], size: number): T[][] {
  const result: T[][] = [];
  for (let i = 0; i < arr.length; i += size) result.push(arr.slice(i, i + size));
  return result;
}

export default function BadgesScreen({ navigation }: Props) {
  const { profile } = useAuth();
  const { t, lang } = useLang();
  const { country } = useCountry();
  const [allBadges, setAllBadges] = useState<any[]>([]);
  const [earnedIds, setEarnedIds] = useState<Set<string>>(new Set());
  const [earnedAt, setEarnedAt] = useState<Record<string, string>>({});
  const [badgeNames, setBadgeNames] = useState<Record<string, string>>({});
  // Pour afficher une progression sur les badges non obtenus (trouvé manquant par l'audit du
  // 05/09/2026, contrairement à QuestsScreen.tsx qui l'affiche déjà) — une entrée par monde,
  // jamais mélangées entre elles (un badge appartient à un seul monde, cf. computeBadgeCurrent).
  const [drinksByWorld, setDrinksByWorld] = useState<Record<string, { country: string | null; style_category: string | null }[]>>({ beer: [], whisky: [], rum: [] });
  const [worldCounts, setWorldCounts] = useState<Record<string, number>>({ beer: 0, whisky: 0, rum: 0 });
  const [loginDaysByWorld, setLoginDaysByWorld] = useState<Record<string, number>>({ beer: 0, whisky: 0, rum: 0 });
  const [filter, setFilter] = useState<WorldFilter>('all');
  const [loadError, setLoadError] = useState(false);
  const [loading, setLoading] = useState(true);
  // Incrémenté à chaque appel de fetchBadges : un focus rapide de l'écran ou un changement
  // de lang/country pendant qu'une requête est en vol peuvent en relancer une nouvelle avant
  // que la précédente n'ait fini — sans ce jeton, la plus lente à répondre pouvait écraser
  // l'état avec des données obsolètes même lancée avant un appel plus récent.
  const fetchTokenRef = useRef(0);
  // isMounted : fetchTokenRef protège contre un appel plus ANCIEN qui écraserait un appel plus
  // récent, mais rien ne l'incrémente au démontage — un unique fetchBadges() encore en attente
  // réseau au moment de quitter l'écran continuait de setState après coup. Audit du 10/09/2026.
  const isMounted = useRef(true);
  useEffect(() => { return () => { isMounted.current = false; }; }, []);

  useFocusEffect(
    useCallback(() => {
      if (profile) fetchBadges();
    }, [profile, lang, country])
  );

  async function fetchBadges() {
    if (!profile) return;
    const myToken = ++fetchTokenRef.current;
    setLoadError(false);
    setLoading(true);
    try {
      const stored = await AsyncStorage.getItem('app_country');
      const userCountry = profile.country ?? country ?? stored ?? null;

      const [{ data: badgeData, error: e1 }, { data: earnedData, error: e2 }] = await Promise.all([
        supabase.from('badges').select('*'),
        supabase.from('user_badges').select('badge_id, earned_at').eq('user_id', profile.id),
      ]);
      if (fetchTokenRef.current !== myToken || !isMounted.current) return;
      if (e1 || e2) { setLoadError(true); return; }

      // badgeSortKey (pas .order('trigger_value')) : sans .order() explicite, Postgres renvoie
      // les lignes dans un ordre physique quasi aléatoire, et trier par trigger_value mélangeait
      // les badges de types différents (ex. anniversaire à trigger_value=1 toujours en tête).
      // L'ordre voulu est numérique sur l'icône (badge1, badge2, ... badge12, badge_all en
      // dernier) — signalé le 13/09/2026.
      const visible = (badgeData ?? [])
        .filter((b: any) => !b.filter_country || b.restrict_to_own_country === false || normalizeCountry(b.filter_country) === normalizeCountry(userCountry))
        .sort((a: any, b: any) => badgeSortKey(a.icon) - badgeSortKey(b.icon));
      setAllBadges(visible);

      const ids = new Set<string>((earnedData ?? []).map((r: any) => r.badge_id));
      const dates: Record<string, string> = {};
      for (const r of earnedData ?? []) dates[r.badge_id] = r.earned_at;
      setEarnedIds(ids);
      setEarnedAt(dates);

      // Données de progression pour les badges non obtenus — un seul aller-retour réseau
      // pour les 3 mondes plutôt qu'un par badge (jusqu'à ~30 badges).
      try {
        const [{ data: worldsData }, { data: ratingsData }, { data: loginData }] = await Promise.all([
          supabase.from('worlds').select('id,slug'),
          supabase.from('user_ratings').select('drink_id, drinks!inner(world_id, country, style_category)').eq('user_id', profile.id),
          supabase.from('user_login_days').select('world_slug').eq('user_id', profile.id),
        ]);
        if (fetchTokenRef.current !== myToken || !isMounted.current) return;
        const worldIdToSlug: Record<string, string> = {};
        (worldsData ?? []).forEach((w: any) => { worldIdToSlug[w.id] = w.slug; });

        const byWorld: Record<string, { country: string | null; style_category: string | null }[]> = { beer: [], whisky: [], rum: [] };
        const counts: Record<string, number> = { beer: 0, whisky: 0, rum: 0 };
        const seenDrinks = new Set<string>();
        (ratingsData ?? []).forEach((r: any) => {
          if (!r.drink_id || seenDrinks.has(r.drink_id)) return;
          seenDrinks.add(r.drink_id);
          const slug = worldIdToSlug[r.drinks?.world_id];
          if (slug && byWorld[slug]) {
            byWorld[slug].push({ country: r.drinks?.country ?? null, style_category: r.drinks?.style_category ?? null });
            counts[slug]++;
          }
        });
        setDrinksByWorld(byWorld);
        setWorldCounts(counts);

        const loginCounts: Record<string, number> = { beer: 0, whisky: 0, rum: 0 };
        (loginData ?? []).forEach((r: any) => { if (loginCounts[r.world_slug] !== undefined) loginCounts[r.world_slug]++; });
        setLoginDaysByWorld(loginCounts);
      } catch { /* pas de progression affichée si ça échoue, pas bloquant pour le reste */ }

      if (lang !== 'fr' && badgeData && badgeData.length > 0) {
        const ids2 = badgeData.map((b: any) => b.id);
        const { data: trData } = await supabase.from('badge_translations').select('badge_id,name').in('badge_id', ids2).eq('lang', lang);
        if (fetchTokenRef.current !== myToken || !isMounted.current) return;
        const names: Record<string, string> = {};
        for (const tr of trData ?? []) names[(tr as any).badge_id] = (tr as any).name;
        setBadgeNames(names);
      } else {
        setBadgeNames({});
      }
    } catch {
      if (fetchTokenRef.current === myToken && isMounted.current) setLoadError(true);
    } finally {
      if (fetchTokenRef.current === myToken && isMounted.current) setLoading(false);
    }
  }

  const filtered = filter === 'all'
    ? allBadges
    : allBadges.filter((b) => b.icon?.includes(`_${filter}`));

  const earnedCount = filtered.filter((b) => earnedIds.has(b.id)).length;
  const userCountryForProgress = profile?.country ?? country ?? null;

  // Le monde d'un badge se déduit de son icône (même convention que le filtre par monde
  // ci-dessus, `.includes()` pour matcher aussi les badges pays comme "badge11_beer_belge").
  function worldOfIcon(icon: string): 'beer' | 'whisky' | 'rum' | null {
    if (icon.includes('_whisky')) return 'whisky';
    if (icon.includes('_rum')) return 'rum';
    if (icon.includes('_beer')) return 'beer';
    return null;
  }

  function renderBadgeItem(badge: any) {
    const img = getBadgeImage(badge.icon);
    const name = badgeNames[badge.id] ?? badge.name;
    const isEarned = earnedIds.has(badge.id);
    const date = earnedAt[badge.id]
      ? new Date(earnedAt[badge.id]).toLocaleDateString(lang, { day: '2-digit', month: 'short', year: 'numeric' })
      : null;

    return (
      <View key={badge.id} style={[styles.badgeItem, !isEarned && styles.badgeItemLocked]}>
        <View style={!isEarned ? styles.imgWrapLocked : undefined}>
          {img
            ? <Image source={img} style={[styles.badgeImg, !isEarned && styles.badgeImgLocked]} resizeMode="contain" />
            : <Text style={[styles.badgeEmoji, !isEarned && { opacity: 0.3 }]}>{badge.icon}</Text>
          }
          {!isEarned && <Text style={styles.lockIcon}>🔒</Text>}
        </View>
        <Text style={[styles.badgeName, !isEarned && styles.badgeNameLocked]} numberOfLines={2}>{name}</Text>
        {isEarned && date && <Text style={styles.badgeDate}>{date}</Text>}
        {!isEarned && (
          <>
            <Text style={styles.badgeGoal}>{badge.trigger_value} requis</Text>
            {(() => {
              // Trouvé manquant par l'audit du 05/09/2026 : contrairement à QuestsScreen.tsx,
              // aucune progression n'était affichée ici pour les badges non obtenus — on ne
              // voyait que l'objectif final, jamais où on en est réellement.
              if (!badge.trigger_type || !badge.trigger_value) return null;
              const world = worldOfIcon(badge.icon ?? '');
              if (!world) return null;
              const total = badge.trigger_value;
              let current: number;
              if (badge.trigger_type === 'all_worlds_ratings') {
                // Une seule barre agrégée (espace de tuile trop réduit pour 3 mini-barres,
                // contrairement au panneau détaillé de QuestsScreen.tsx) : le monde le moins
                // avancé, celui qui bloque réellement l'obtention du badge.
                current = Math.min(worldCounts.beer ?? 0, worldCounts.whisky ?? 0, worldCounts.rum ?? 0);
              } else {
                current = computeBadgeCurrent(badge.trigger_type, drinksByWorld[world] ?? [], {
                  userCountry: userCountryForProgress,
                  filterCountry: badge.filter_country ?? null,
                  loginDaysCount: loginDaysByWorld[world] ?? 0,
                });
              }
              const pct = Math.min(current / total, 1) * 100;
              return (
                <View style={styles.badgeProgressBar}>
                  <View style={[styles.badgeProgressFill, { width: `${pct}%` as any }]} />
                </View>
              );
            })()}
          </>
        )}
      </View>
    );
  }

  function renderGrid(items: any[]) {
    return chunk(items, 3).map((row, i) => (
      <View key={i} style={styles.row}>
        {row.map(renderBadgeItem)}
        {row.length < 3 && Array.from({ length: 3 - row.length }).map((_, j) => (
          <View key={`empty-${j}`} style={styles.badgeItemEmpty} />
        ))}
      </View>
    ));
  }

  function renderGrouped() {
    const sections = WORLDS.filter((world) =>
      allBadges.some((b) => b.icon?.includes(`_${world}`))
    );
    return sections.map((world, idx) => {
      const worldBadges = allBadges.filter((b) => b.icon?.includes(`_${world}`));
      return (
        <View key={world}>
          {idx > 0 && <View style={styles.divider} />}
          <Text style={styles.sectionHeader}>{worldLabel(world, t)}</Text>
          {renderGrid(worldBadges)}
        </View>
      );
    });
  }

  return (
    <LinearGradient colors={['#1A0E05', '#0D0A05']} style={styles.container}>
      <SafeAreaView style={styles.safe}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <Text style={styles.back}>{t('back')}</Text>
          </TouchableOpacity>
          <Text style={styles.title}>{t('myBadges')}</Text>
        </View>

        <View style={styles.filters}>
          {WORLD_FILTERS.map((w) => (
            <TouchableOpacity
              key={w}
              style={[styles.filterChip, filter === w && styles.filterChipActive]}
              onPress={() => setFilter(w)}
              activeOpacity={0.7}
            >
              <Text style={[styles.filterText, filter === w && styles.filterTextActive]}>
                {worldLabel(w, t)}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={styles.count}>
          {earnedCount} / {filtered.length} {filtered.length === 1 ? 'badge' : 'badges'}
        </Text>

        {loadError ? (
          <TouchableOpacity onPress={fetchBadges} style={styles.retryBtn}>
            <Text style={styles.retryText}>{t('retryBtn')}</Text>
          </TouchableOpacity>
        ) : loading ? (
          <ActivityIndicator color="#C8A96E" style={{ marginTop: 32 }} />
        ) : filtered.length === 0 ? (
          <Text style={styles.empty}>{t('noBadges')}</Text>
        ) : (
          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.grid}>
            {filter === 'all' ? renderGrouped() : renderGrid(filtered)}
          </ScrollView>
        )}
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  safe: { flex: 1 },
  header: { padding: 20, paddingBottom: 8 },
  back: { color: '#C8A96E', fontSize: moderateScale(16, 0.3), marginBottom: 12 },
  title: { fontSize: moderateScale(26, 0.3), fontWeight: 'bold', color: '#C8A96E' },

  filters: {
    flexDirection: 'row',
    gap: moderateScale(10),
    paddingHorizontal: scale(20),
    marginBottom: verticalScale(12),
  },
  filterChip: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#3A2A10',
    alignItems: 'center',
    backgroundColor: '#1E1408',
  },
  filterChipActive: {
    borderColor: '#C8A96E',
    backgroundColor: '#2A1A08',
  },
  filterText: { fontSize: moderateScale(13, 0.3), fontWeight: '600', color: '#7A6A4E' },
  filterTextActive: { color: '#C8A96E' },

  count: {
    color: '#7A6A4E',
    fontSize: moderateScale(13, 0.3),
    textAlign: 'center',
    marginBottom: 12,
  },

  empty: {
    color: '#7A6A4E',
    textAlign: 'center',
    paddingHorizontal: 40,
    fontSize: moderateScale(14, 0.3),
    lineHeight: 20,
    marginTop: 40,
  },

  grid: { paddingHorizontal: 14, paddingBottom: 30 },

  divider: {
    height: 1,
    backgroundColor: '#3A2A10',
    width: '70%',
    alignSelf: 'center',
    marginVertical: 16,
  },

  sectionHeader: {
    color: '#C8A96E',
    fontSize: moderateScale(15, 0.3),
    fontWeight: '700',
    letterSpacing: 1,
    marginTop: 18,
    marginBottom: 8,
    paddingHorizontal: 6,
  },

  row: { flexDirection: 'row' },

  badgeItem: {
    flex: 1,
    margin: 6,
    backgroundColor: '#1E1408',
    borderRadius: 12,
    padding: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#3A2A10',
  },
  badgeItemLocked: {
    backgroundColor: '#110B04',
    borderColor: '#251A0A',
  },
  badgeItemEmpty: { flex: 1, margin: 6 },

  imgWrapLocked: { position: 'relative', alignItems: 'center', justifyContent: 'center' },
  badgeImg: { width: scale(64), height: scale(64), marginBottom: verticalScale(8) },
  badgeImgLocked: { opacity: 0.2 },
  badgeEmoji: { fontSize: moderateScale(36, 0.3), marginBottom: 8 },
  lockIcon: { position: 'absolute', fontSize: moderateScale(18, 0.3), bottom: verticalScale(4) },

  badgeName: { fontSize: moderateScale(11, 0.3), color: '#C8A96E', textAlign: 'center', marginBottom: 4 },
  badgeNameLocked: { color: '#4A3A20' },
  badgeDate: { fontSize: moderateScale(9, 0.3), color: '#5A4A2E', textAlign: 'center' },
  badgeGoal: { fontSize: moderateScale(9, 0.3), color: '#3A2A10', textAlign: 'center' },
  badgeProgressBar: { width: '80%', height: 4, borderRadius: 2, backgroundColor: '#2A1A08', overflow: 'hidden', marginTop: 3 },
  badgeProgressFill: { height: '100%', backgroundColor: '#C8A96E', borderRadius: 2 },
  retryBtn: { alignSelf: 'center', marginTop: verticalScale(40), paddingVertical: moderateScale(12), paddingHorizontal: moderateScale(32), borderRadius: moderateScale(10), backgroundColor: '#C8A96E' },
  retryText: { color: '#1A0E05', fontSize: moderateScale(15, 0.3), fontWeight: 'bold' },
});
