import React, { useEffect, useState, useMemo } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, ImageBackground,
  FlatList, TextInput, ActivityIndicator, Dimensions, Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RouteProp } from '@react-navigation/native';
import { RootStackParamList } from '../../navigation';
import { useLang } from '../../contexts/LanguageContext';
import { translateBeerType } from '../../lib/beerTypes';
import { useAuth } from '../../contexts/AuthContext';
import { supabase } from '../../lib/supabase';
import { Drink } from '../../types';

type Props = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'AllDrinks'>;
  route: RouteProp<RootStackParamList, 'AllDrinks'>;
};

const { width } = Dimensions.get('window');
const GAP = 10;
const CARD_W = (width - GAP * 3) / 2;

const GOLD = '#C8A96E';
const DARK = '#0D0A05';
const TEXT = '#F5ECD7';
const BORDER = 'rgba(200,169,110,0.25)';

const backgrounds: Record<string, any> = {
  rum: require('../../../assets/Background_rhum.png'),
  whisky: require('../../../assets/Background_whisky.png'),
  beer: require('../../../assets/Background_beer.png'),
};

export default function AllDrinksScreen({ navigation, route }: Props) {
  const { worldSlug, searchQuery } = route.params;
  const { t, lang } = useLang();
  const { user } = useAuth();

  const [drinks, setDrinks] = useState<Drink[]>([]);
  const [ratedIds, setRatedIds] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState(searchQuery ?? '');

  useEffect(() => { loadDrinks(); }, []);

  async function loadDrinks() {
    if (!user) return;
    const [drinksRes, ratedRes] = await Promise.all([
      supabase.from('drinks').select('*').eq('category', worldSlug).order('name'),
      supabase.from('user_ratings').select('drink_id').eq('user_id', user.id),
    ]);
    setDrinks(drinksRes.data ?? []);
    setRatedIds(new Set((ratedRes.data ?? []).map((r: any) => r.drink_id).filter(Boolean)));
    setLoading(false);
  }

  const filtered = useMemo(() => {
    if (!search.trim()) return drinks;
    const q = search.toLowerCase();
    return drinks.filter(d => d.name.toLowerCase().startsWith(q));
  }, [drinks, search]);

  const collectedCount = useMemo(() => drinks.filter(d => ratedIds.has(d.id)).length, [drinks, ratedIds]);

  return (
    <ImageBackground source={backgrounds[worldSlug] ?? backgrounds.beer} style={{ flex: 1 }}>
      <View style={{ flex: 1, backgroundColor: 'rgba(10,6,0,0.78)' }}>
        <SafeAreaView style={{ flex: 1 }}>
          {/* Header */}
          <View style={s.header}>
            <TouchableOpacity onPress={() => navigation.goBack()} style={s.backBtn}>
              <Text style={s.backArrow}>←</Text>
            </TouchableOpacity>
            <Text style={s.counter}>{collectedCount}/{drinks.length}</Text>
          </View>

          {/* Search */}
          <View style={s.searchRow}>
            <TextInput
              style={s.searchInput}
              placeholder={t('searchCollectionPh')}
              placeholderTextColor="rgba(245,236,215,0.35)"
              value={search}
              onChangeText={setSearch}
            />
          </View>

          {/* Grid */}
          {loading ? (
            <ActivityIndicator color={GOLD} size="large" style={{ marginTop: 40 }} />
          ) : (
            <FlatList
              data={filtered}
              keyExtractor={(item) => item.id}
              numColumns={2}
              contentContainerStyle={s.grid}
              columnWrapperStyle={s.row}
              showsVerticalScrollIndicator={false}
              removeClippedSubviews
              maxToRenderPerBatch={16}
              initialNumToRender={20}
              renderItem={({ item }) => {
                const isCollected = ratedIds.has(item.id);
                return (
                  <TouchableOpacity
                    style={[s.card, isCollected && s.cardCollected]}
                    onPress={() => navigation.navigate('DrinkDetail', { drinkId: item.id, worldSlug, viewOnly: true })}
                    activeOpacity={0.8}
                  >
                    <View style={s.cardInfo}>
                      <Text style={s.cardName} numberOfLines={2}>{item.name}</Text>
                      {item.type ? <Text style={s.cardType} numberOfLines={1}>{translateBeerType(item.type, lang)}</Text> : null}
                      {item.country ? <Text style={s.cardCountry} numberOfLines={1}>{item.country}</Text> : null}
                    </View>
                    <View style={[s.checkbox, isCollected && s.checkboxDone]}>
                      {isCollected && <Text style={s.checkmark}>✓</Text>}
                    </View>
                  </TouchableOpacity>
                );
              }}
            />
          )}
        </SafeAreaView>
      </View>
    </ImageBackground>
  );
}

const s = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingTop: 4, paddingBottom: 10 },
  backBtn: { padding: 8, marginRight: 4 },
  backArrow: { color: GOLD, fontSize: 24 },
  title: { flex: 1, color: TEXT, fontSize: 17, fontWeight: 'bold', letterSpacing: 0.5 },
  counter: { color: GOLD, fontSize: 12 },

  searchRow: { paddingHorizontal: GAP, marginBottom: 10 },
  searchInput: {
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderRadius: 10, padding: 10,
    fontSize: 13, color: TEXT,
    borderWidth: 1, borderColor: BORDER,
  },

  grid: { paddingHorizontal: GAP, paddingBottom: 24 },
  row: { gap: GAP, marginBottom: GAP },

  card: {
    width: CARD_W,
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 8,
    paddingVertical: Platform.OS === 'android' ? 5 : 12,
    paddingHorizontal: Platform.OS === 'android' ? 6 : 10,
    gap: 8,
    borderWidth: 1,
    borderColor: '#B8924A',
    minHeight: Platform.OS === 'android' ? 38 : 64,
    backgroundColor: '#E8D4A0',
  },
  cardCollected: { borderColor: '#C8A96E', borderWidth: 2 },
  cardInfo: { flex: 1 },
  cardName: { color: '#2A1A00', fontSize: Platform.OS === 'android' ? 9 : 12, fontFamily: 'Cinzel-Bold' },
  cardType: { color: '#7A4A10', fontSize: Platform.OS === 'android' ? 8 : 10, marginTop: 2 },
  cardCountry: { color: '#5A3A00', fontSize: Platform.OS === 'android' ? 8 : 10, marginTop: 2 },
  checkbox: { width: 22, height: 22, borderRadius: 4, borderWidth: 1.5, borderColor: '#B8924A', alignItems: 'center', justifyContent: 'center' },
  checkboxDone: { backgroundColor: '#3DBE6E', borderColor: '#3DBE6E' },
  checkmark: { color: '#fff', fontSize: 13, fontWeight: 'bold' },
});
