import React, { useEffect, useState, useMemo } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, ImageBackground,
  FlatList, TextInput, ActivityIndicator, Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RouteProp } from '@react-navigation/native';
import { RootStackParamList } from '../../navigation';
import { useAuth } from '../../contexts/AuthContext';
import { useLang } from '../../contexts/LanguageContext';
import { supabase } from '../../lib/supabase';
import { Drink } from '../../types';
import { translateBeerType } from '../../lib/beerTypes';

type Props = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'BrandDrinks'>;
  route: RouteProp<RootStackParamList, 'BrandDrinks'>;
};

const { width } = Dimensions.get('window');
const GAP = 10;
const CARD_W = (width - GAP * 3) / 2;
const GOLD = '#C8A96E';
const TEXT = '#F5ECD7';
const BORDER = 'rgba(200,169,110,0.25)';

const backgrounds: Record<string, any> = {
  rum:    require('../../../assets/Background_rhum.png'),
  whisky: require('../../../assets/Background_whisky.png'),
  beer:   require('../../../assets/Background_beer.png'),
};

const WORLD_NAMES: Record<string, string> = { beer: 'Bière', whisky: 'Whisky', rum: 'Rhum' };

const BRAND_PREFIXES = [
  "brasserie d'", "brasserie l'",
  'brasserie de ', 'brasserie du ', 'brasserie des ',
  'brasserie la ', 'brasserie le ', 'brasserie les ',
  'brasserie ',
  'brewery ',
  'distillerie ',
  'distillery ',
];

function stripBrandPrefix(name: string): string {
  const lower = name.toLowerCase();
  for (const prefix of BRAND_PREFIXES) {
    if (lower.startsWith(prefix)) return name.slice(prefix.length);
  }
  return name;
}

export default function BrandDrinksScreen({ navigation, route }: Props) {
  const { worldSlug, brand, viewOnly } = route.params;
  const { user } = useAuth();
  const { lang } = useLang();

  const [drinks, setDrinks]     = useState<Drink[]>([]);
  const [ratedIds, setRatedIds] = useState<Set<string>>(new Set());
  const [loading, setLoading]   = useState(true);
  const [search, setSearch]     = useState('');

  useEffect(() => { loadDrinks(); }, []);

  async function loadDrinks() {
    if (!user) return;
    const [drinksRes, ratedRes] = await Promise.all([
      supabase
        .from('drinks')
        .select('*, worlds!inner(slug)')
        .eq('worlds.slug', worldSlug)
        .not('brand', 'is', null)
        .order('name'),
      supabase
        .from('user_ratings')
        .select('drink_id')
        .eq('user_id', user.id),
    ]);
    const all = (drinksRes.data ?? []) as Drink[];
    const q = brand.toLowerCase();
    setDrinks(all.filter(d => d.brand && stripBrandPrefix(d.brand).toLowerCase().startsWith(q)));
    setRatedIds(new Set((ratedRes.data ?? []).map((r: any) => r.drink_id).filter(Boolean)));
    setLoading(false);
  }

  const filtered = useMemo(() => {
    if (!search.trim()) return drinks;
    const q = search.toLowerCase();
    return drinks.filter(d =>
      d.name.toLowerCase().includes(q) ||
      (d.type?.toLowerCase().includes(q) ?? false)
    );
  }, [drinks, search]);

  return (
    <ImageBackground source={backgrounds[worldSlug] ?? backgrounds.beer} style={{ flex: 1 }}>
      <View style={{ flex: 1, backgroundColor: 'rgba(10,6,0,0.78)' }}>
        <SafeAreaView style={{ flex: 1 }}>

          <View style={s.header}>
            <TouchableOpacity onPress={() => navigation.goBack()} style={s.backBtn}>
              <Text style={s.backArrow}>←</Text>
            </TouchableOpacity>
            <Text style={s.title} numberOfLines={1}>✦ {brand} ✦</Text>
            <Text style={s.counter}>{filtered.length}</Text>
          </View>

          <View style={s.searchRow}>
            <TextInput
              style={s.searchInput}
              placeholder="Rechercher..."
              placeholderTextColor="rgba(245,236,215,0.35)"
              value={search}
              onChangeText={setSearch}
            />
          </View>

          {loading ? (
            <ActivityIndicator color={GOLD} size="large" style={{ marginTop: 40 }} />
          ) : filtered.length === 0 ? (
            <View style={s.empty}>
              <Text style={s.emptyText}>Aucune boisson trouvée pour cette brasserie.</Text>
            </View>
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
                    onPress={() => viewOnly
                      ? navigation.navigate('DrinkDetail', { drinkId: item.id, worldSlug, viewOnly: true })
                      : navigation.navigate('AddDrink', { worldSlug, worldName: WORLD_NAMES[worldSlug] ?? worldSlug, preSelectDrinkId: item.id })}
                    activeOpacity={0.8}
                  >
                    <View style={s.cardInfo}>
                      <Text style={s.cardName} numberOfLines={2}>{item.name}</Text>
                      {item.type    ? <Text style={s.cardType}    numberOfLines={1}>{translateBeerType(item.type, lang)}</Text>    : null}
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
  backBtn: { padding: 8 },
  backArrow: { color: GOLD, fontSize: 24 },
  title: { flex: 1, color: GOLD, fontSize: 15, fontFamily: 'Cinzel-Bold', textAlign: 'center', letterSpacing: 1 },
  counter: { color: GOLD, fontSize: 12, minWidth: 30, textAlign: 'right' },

  searchRow: { paddingHorizontal: GAP, marginBottom: 10 },
  searchInput: { backgroundColor: 'rgba(255,255,255,0.08)', borderRadius: 10, padding: 10, fontSize: 13, color: TEXT, borderWidth: 1, borderColor: BORDER },

  empty: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  emptyText: { color: 'rgba(245,236,215,0.45)', fontFamily: 'Cinzel', fontSize: 13, textAlign: 'center', paddingHorizontal: 24 },

  grid: { paddingHorizontal: GAP, paddingBottom: 24 },
  row: { gap: GAP, marginBottom: GAP },
  card: { width: CARD_W, flexDirection: 'row', alignItems: 'center', borderRadius: 8, paddingVertical: 12, paddingHorizontal: 10, gap: 8, borderWidth: 1, borderColor: '#B8924A', minHeight: 64, backgroundColor: '#E8D4A0' },
  cardCollected: { borderColor: '#C8A96E', borderWidth: 2 },
  cardInfo: { flex: 1 },
  cardName:    { color: '#2A1A00', fontSize: 12, fontFamily: 'Cinzel-Bold' },
  cardType:    { color: '#7A4A10', fontSize: 10, marginTop: 2 },
  cardCountry: { color: '#5A3A00', fontSize: 10, marginTop: 2 },
  checkbox: { width: 22, height: 22, borderRadius: 4, borderWidth: 1.5, borderColor: '#B8924A', alignItems: 'center', justifyContent: 'center' },
  checkboxDone: { backgroundColor: '#3DBE6E', borderColor: '#3DBE6E' },
  checkmark: { color: '#fff', fontSize: 13, fontWeight: 'bold' },
});
