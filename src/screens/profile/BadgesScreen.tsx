import React, { useCallback, useEffect, useState } from 'react';
import {
  Text, ScrollView, StyleSheet, View, Image, TouchableOpacity,
} from 'react-native';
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
import { getBadgeImage } from '../../lib/badges';

type Props = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'Badges'>;
};

const WORLD_FILTERS = ['all', 'beer', 'whisky', 'rum'] as const;
type WorldFilter = typeof WORLD_FILTERS[number];

const WORLD_LABELS: Record<WorldFilter, string> = {
  all: 'Tous', beer: 'Bière', whisky: 'Whisky', rum: 'Rhum',
};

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
  const [filter, setFilter] = useState<WorldFilter>('all');

  useFocusEffect(
    useCallback(() => {
      if (profile) fetchBadges();
    }, [profile, lang, country])
  );

  async function fetchBadges() {
    if (!profile) return;

    const stored = await AsyncStorage.getItem('app_country');
    const userCountry = profile.country ?? country ?? stored ?? null;

    const { data: badgeData } = await supabase
      .from('badges')
      .select('*')
      .order('trigger_value', { ascending: true });

    const visible = (badgeData ?? []).filter(
      (b: any) => !b.filter_country || b.filter_country === userCountry
    );
    setAllBadges(visible);

    // Badges déjà gagnés
    const { data: earnedData } = await supabase
      .from('user_badges')
      .select('badge_id, earned_at')
      .eq('user_id', profile.id);

    const ids = new Set<string>((earnedData ?? []).map((r: any) => r.badge_id));
    const dates: Record<string, string> = {};
    for (const r of earnedData ?? []) dates[r.badge_id] = r.earned_at;
    setEarnedIds(ids);
    setEarnedAt(dates);

    // Traductions si besoin
    if (lang !== 'fr' && badgeData && badgeData.length > 0) {
      const ids2 = badgeData.map((b: any) => b.id);
      const { data: trData } = await supabase
        .from('badge_translations')
        .select('badge_id,name')
        .in('badge_id', ids2)
        .eq('lang', lang);
      const names: Record<string, string> = {};
      for (const tr of trData ?? []) names[(tr as any).badge_id] = (tr as any).name;
      setBadgeNames(names);
    } else {
      setBadgeNames({});
    }
  }

  const filtered = filter === 'all'
    ? allBadges
    : allBadges.filter((b) => b.icon?.includes(`_${filter}`));

  const earnedCount = filtered.filter((b) => earnedIds.has(b.id)).length;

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
          <Text style={styles.badgeGoal}>{badge.trigger_value} requis</Text>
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
          <Text style={styles.sectionHeader}>{WORLD_LABELS[world]}</Text>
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
                {WORLD_LABELS[w]}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={styles.count}>
          {earnedCount} / {filtered.length} {filtered.length === 1 ? 'badge' : 'badges'}
        </Text>

        {filtered.length === 0 ? (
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
  back: { color: '#C8A96E', fontSize: 16, marginBottom: 12 },
  title: { fontSize: 26, fontWeight: 'bold', color: '#C8A96E' },

  filters: {
    flexDirection: 'row',
    gap: 10,
    paddingHorizontal: 20,
    marginBottom: 12,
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
  filterText: { fontSize: 13, fontWeight: '600', color: '#7A6A4E' },
  filterTextActive: { color: '#C8A96E' },

  count: {
    color: '#7A6A4E',
    fontSize: 13,
    textAlign: 'center',
    marginBottom: 12,
  },

  empty: {
    color: '#7A6A4E',
    textAlign: 'center',
    paddingHorizontal: 40,
    fontSize: 14,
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
    fontSize: 15,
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
  badgeImg: { width: 64, height: 64, marginBottom: 8 },
  badgeImgLocked: { opacity: 0.2 },
  badgeEmoji: { fontSize: 36, marginBottom: 8 },
  lockIcon: { position: 'absolute', fontSize: 18, bottom: 4 },

  badgeName: { fontSize: 11, color: '#C8A96E', textAlign: 'center', marginBottom: 4 },
  badgeNameLocked: { color: '#4A3A20' },
  badgeDate: { fontSize: 9, color: '#5A4A2E', textAlign: 'center' },
  badgeGoal: { fontSize: 9, color: '#3A2A10', textAlign: 'center' },
});
