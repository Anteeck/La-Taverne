import React, { useEffect, useState, useMemo } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, ImageBackground,
  FlatList, TextInput, ActivityIndicator, Dimensions, Platform, Modal,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RouteProp } from '@react-navigation/native';
import { RootStackParamList } from '../../navigation';
import { useLang } from '../../contexts/LanguageContext';
import { translateBeerType } from '../../lib/beerTypes';
import { stripGenericProducerPrefix } from '../../lib/breweryDisplay';
import { COUNTRY_FLAGS, COUNTRY_NAMES, normalizeCountry, translateCountry } from '../../lib/countries';
import { useAuth } from '../../contexts/AuthContext';
import { supabase } from '../../lib/supabase';
import { Drink } from '../../types';
import { scale, verticalScale, moderateScale } from '../../lib/responsive';

type Props = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'AllDrinks'>;
  route: RouteProp<RootStackParamList, 'AllDrinks'>;
};

const { width } = Dimensions.get('window');
const GAP = 10;
const CARD_W = (width - scale(GAP) * 3) / 2;

const GOLD = '#C8A96E';
const DARK = '#0D0A05';
const TEXT = '#F5ECD7';
const BORDER = 'rgba(200,169,110,0.25)';

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1).toLowerCase();

const stylesByWorld: Record<string, string[]> = {
  beer: ['Blonde', 'Ambrée', 'Brune', 'Blanche / Witbier', 'IPA', 'Double IPA', 'Stout', 'Porter', 'Lager', 'Pilsner', 'Trappiste', 'Saison', 'Kriek', 'Gueuze', 'Barleywine', 'Fruitée', 'Sans Alcool'],
  whisky: ['Single Malt', 'Blended', 'Bourbon', 'Rye', 'Tennessee', 'Irish', 'Japonais', 'Single Grain'],
  rum: ['Blanc', 'Ambré', 'Vieux', 'Agricole', 'Épicé', 'Arrangé', 'Dark', 'Overproof'],
};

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
  const [loadError, setLoadError] = useState(false);
  const [search, setSearch] = useState(searchQuery ?? '');
  const [filterModalVisible, setFilterModalVisible] = useState(false);
  const [filterBreweryModalVisible, setFilterBreweryModalVisible] = useState(false);
  const [filterStyleModalVisible, setFilterStyleModalVisible] = useState(false);
  const [filterCountryModalVisible, setFilterCountryModalVisible] = useState(false);
  const [filterBrewery, setFilterBrewery] = useState('');
  const [filterCountry, setFilterCountry] = useState('');
  const [filterStyle, setFilterStyle] = useState('');
  const [filterAbv, setFilterAbv] = useState('');
  const [filterAbvOperator, setFilterAbvOperator] = useState<'<' | '>' | null>(null);

  useEffect(() => { loadDrinks(); }, []);

  async function loadDrinks() {
    if (!user) { setLoading(false); return; }
    setLoadError(false);
    setLoading(true);
    try {
      const [drinksRes, ratedRes] = await Promise.all([
        supabase.from('drinks').select('*, worlds!inner(slug)').eq('worlds.slug', worldSlug).order('name'),
        supabase.from('user_ratings').select('drink_id').eq('user_id', user.id),
      ]);
      if (drinksRes.error || ratedRes.error) { setLoadError(true); return; }
      setDrinks(drinksRes.data ?? []);
      setRatedIds(new Set((ratedRes.data ?? []).map((r: any) => r.drink_id).filter(Boolean)));
    } catch { setLoadError(true); }
    finally { setLoading(false); }
  }

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return drinks.filter(d => {
      const matchSearch = !q || d.name.toLowerCase().includes(q);
      const matchBrewery = !filterBrewery.trim() || (d.brewery || d.brand || '').toLowerCase().includes(filterBrewery.trim().toLowerCase());
      // filterCountry vient des clés canoniques FR de COUNTRY_NAMES, mais d.country peut
      // être stocké en anglais en base — sans normalizeCountry(), choisir "Belgique" pouvait
      // silencieusement exclure des boissons enregistrées avec country="Belgium".
      const matchCountry = !filterCountry || normalizeCountry(d.country) === normalizeCountry(filterCountry);
      // style_category est une étiquette dédiée au filtre (choisie par l'IA parmi la liste
      // fixe ci-dessus), séparée de "type" qui reste le style précis affiché sur la fiche —
      // comparer "type" en texte libre au mot du filtre ne matchait presque jamais (ex.
      // "Belgian Dark Strong Ale" ne contient pas "Brune").
      const matchStyle = !filterStyle || d.style_category === filterStyle;
      const matchAbv = !filterAbv.trim() || (() => {
        if (d.abv == null) return false;
        // Le clavier "decimal-pad" affiche une virgule en français : sans ce remplacement
        // (déjà fait ailleurs, ex. AddDrinkScreen.tsx/DrinkDetailScreen.tsx StarRow),
        // parseFloat("5,5") tronque silencieusement à la virgule et renvoie 5.
        const val = parseFloat(filterAbv.trim().replace(',', '.'));
        if (isNaN(val)) return true;
        if (filterAbvOperator === '<') return d.abv < val;
        if (filterAbvOperator === '>') return d.abv > val;
        return d.abv === val;
      })();
      return matchSearch && matchBrewery && matchCountry && matchStyle && matchAbv;
    });
  }, [drinks, search, filterBrewery, filterCountry, filterStyle, filterAbv, filterAbvOperator]);

  const collectedCount = useMemo(() => drinks.filter(d => ratedIds.has(d.id)).length, [drinks, ratedIds]);

  const breweryOptions = useMemo(() => {
    // Affichage sans le préfixe générique ("Brasserie X" -> "X") — le filtrage (matchBrewery
    // ci-dessus) continue de comparer à la valeur brute en base, donc une recherche par sous-
    // chaîne sur le nom affiché matche toujours (ex. "Dubuisson" est déjà inclus dans "Brasserie
    // Dubuisson"). Audit du 08/09/2026.
    const names = drinks.map(d => stripGenericProducerPrefix(d.brewery || d.brand).trim()).filter(Boolean);
    return Array.from(new Set(names)).sort((a, b) => a.localeCompare(b));
  }, [drinks]);

  return (
    <ImageBackground source={backgrounds[worldSlug] ?? backgrounds.beer} style={{ flex: 1 }}>
      <View style={{ flex: 1, backgroundColor: 'rgba(10,6,0,0.78)' }}>
        <SafeAreaView style={{ flex: 1 }}>
          {/* Header */}
          <View style={s.header}>
            <TouchableOpacity onPress={() => navigation.goBack()} style={s.backBtn} accessibilityRole="button" accessibilityLabel={t('back')}>
              <Text style={s.backArrow}>←</Text>
            </TouchableOpacity>
            <Text style={s.counter}>{collectedCount}/{drinks.length}</Text>
          </View>

          {/* Search */}
          <View style={s.searchRow}>
            <TextInput
              style={[s.searchInput, { flex: 1 }]}
              placeholder={t('searchCollectionPh')}
              placeholderTextColor="rgba(245,236,215,0.35)"
              value={search}
              onChangeText={setSearch}
            />
            <TouchableOpacity
              style={[s.filterBtn, !!(filterBrewery.trim() || filterCountry || filterStyle || filterAbv.trim()) && s.filterBtnActive]}
              onPress={() => setFilterModalVisible(true)}
              accessibilityRole="button"
              accessibilityLabel={t('filterTitle')}
            >
              <Text style={s.filterBtnText}>☰</Text>
            </TouchableOpacity>
          </View>

          {/* Grid */}
          {loading ? (
            <ActivityIndicator color={GOLD} size="large" style={{ marginTop: verticalScale(40) }} />
          ) : loadError ? (
            <View style={{ alignItems: 'center', marginTop: verticalScale(40), gap: moderateScale(12) }}>
              <Text style={{ color: '#9A8060', fontSize: moderateScale(14, 0.3), textAlign: 'center' }}>{t('networkErrorMsg')}</Text>
              <TouchableOpacity onPress={loadDrinks} style={{ backgroundColor: GOLD, borderRadius: moderateScale(10), paddingVertical: moderateScale(12), paddingHorizontal: scale(32) }}>
                <Text style={{ color: '#1A0E05', fontSize: moderateScale(15, 0.3), fontWeight: 'bold' }}>{t('retryBtn')}</Text>
              </TouchableOpacity>
            </View>
          ) : filtered.length === 0 ? (
            <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: scale(24) }}>
              <Text style={{ color: 'rgba(245,236,215,0.45)', fontFamily: 'Cinzel', fontSize: moderateScale(13, 0.3), textAlign: 'center' }}>
                {t('noDrinksMatchCriteria')}
              </Text>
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
                    onPress={() => navigation.navigate('DrinkDetail', { drinkId: item.id, worldSlug, viewOnly: true })}
                    activeOpacity={0.8}
                  >
                    <View style={s.cardInfo}>
                      <Text style={s.cardName} numberOfLines={2}>{item.name}</Text>
                      {item.type ? <Text style={s.cardType} numberOfLines={1}>{translateBeerType(item.type, lang)}</Text> : null}
                      {item.style_category ? (
                        <View style={s.cardCategoryTag}>
                          <Text style={s.cardCategoryTagText} numberOfLines={1}>{translateBeerType(item.style_category, lang)}</Text>
                        </View>
                      ) : null}
                      {item.country ? <Text style={s.cardCountry} numberOfLines={1}>{translateCountry(item.country, lang)}</Text> : null}
                      {item.abv != null ? <Text style={[s.cardAbv, !!filterAbv.trim() && s.cardAbvHighlight]} numberOfLines={1}>{item.abv}%</Text> : null}
                    </View>
                    <View style={[s.checkbox, isCollected && s.checkboxDone]}>
                      {isCollected && <Text style={s.checkmark}>✓</Text>}
                    </View>
                  </TouchableOpacity>
                );
              }}
            />
          )}

          {/* ── MODAL FILTRES ── */}
          <Modal visible={filterModalVisible} transparent animationType="slide" onRequestClose={() => setFilterModalVisible(false)}>
            <View style={s.dialogOverlay}>
              <TouchableOpacity style={StyleSheet.absoluteFill} onPress={() => setFilterModalVisible(false)} />
              <View style={s.filterModalBox}>
                <Text style={[s.dialogTitle, s.filterTitleText]}>{t('filterTitle')}</Text>

                <TouchableOpacity style={s.filterFieldInput} onPress={() => { setFilterModalVisible(false); setFilterBreweryModalVisible(true); }}>
                  <Text style={filterBrewery ? s.filterFieldValue : s.filterFieldPlaceholder}>{filterBrewery || cap(worldSlug === 'beer' ? t('brewery') : t('distillery'))}</Text>
                </TouchableOpacity>

                <TouchableOpacity style={s.filterFieldInput} onPress={() => { setFilterModalVisible(false); setFilterStyleModalVisible(true); }}>
                  <Text style={filterStyle ? s.filterFieldValue : s.filterFieldPlaceholder}>{filterStyle || cap(t('styleLabel'))}</Text>
                </TouchableOpacity>

                <TouchableOpacity style={s.filterFieldInput} onPress={() => { setFilterModalVisible(false); setFilterCountryModalVisible(true); }}>
                  <Text style={filterCountry ? s.filterFieldValue : s.filterFieldPlaceholder}>{filterCountry ? `${COUNTRY_FLAGS[filterCountry] ?? ''} ${filterCountry}` : cap(t('countryLabel'))}</Text>
                </TouchableOpacity>

                <View style={s.filterAbvRow}>
                  <TextInput
                    style={[s.filterFieldInput, { flex: 1, marginTop: 0 }]}
                    placeholder={cap(t('alcoholDegree'))}
                    placeholderTextColor="rgba(245,236,215,0.35)"
                    value={filterAbv}
                    onChangeText={setFilterAbv}
                    keyboardType={Platform.OS === 'android' ? 'number-pad' : 'decimal-pad'}
                  />
                  <TouchableOpacity
                    style={[s.filterAbvOpBtn, filterAbvOperator === '<' && s.filterAbvOpBtnActive]}
                    onPress={() => setFilterAbvOperator(op => op === '<' ? null : '<')}
                  >
                    <Text style={[s.filterAbvOpBtnText, filterAbvOperator === '<' && s.filterAbvOpBtnTextActive]}>{'<'}</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[s.filterAbvOpBtn, filterAbvOperator === '>' && s.filterAbvOpBtnActive]}
                    onPress={() => setFilterAbvOperator(op => op === '>' ? null : '>')}
                  >
                    <Text style={[s.filterAbvOpBtnText, filterAbvOperator === '>' && s.filterAbvOpBtnTextActive]}>{'>'}</Text>
                  </TouchableOpacity>
                </View>

                <View style={s.filterActionsRow}>
                  <TouchableOpacity style={s.filterResetBtn} onPress={() => { setFilterBrewery(''); setFilterCountry(''); setFilterStyle(''); setFilterAbv(''); setFilterAbvOperator(null); }}>
                    <Text style={s.filterResetBtnText}>{t('reset')}</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={s.filterApplyBtn} onPress={() => setFilterModalVisible(false)}>
                    <Text style={s.filterApplyBtnText}>{t('apply')}</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          </Modal>

          {/* ── MODAL FILTRE BRASSERIE/DISTILLERIE ── */}
          <Modal visible={filterBreweryModalVisible} transparent animationType="slide" onRequestClose={() => { setFilterBreweryModalVisible(false); setFilterModalVisible(true); }}>
            <View style={s.dialogOverlay}>
              <TouchableOpacity style={StyleSheet.absoluteFill} onPress={() => { setFilterBreweryModalVisible(false); setFilterModalVisible(true); }} />
              <View style={s.filterModalBox}>
                <Text style={s.dialogTitle}>{cap(worldSlug === 'beer' ? t('brewery') : t('distillery'))}</Text>
                <FlatList data={breweryOptions} keyExtractor={(item) => item} renderItem={({ item }) => (
                  <TouchableOpacity style={s.dialogOption} onPress={() => { setFilterBrewery(item); setFilterBreweryModalVisible(false); }}>
                    <Text style={s.dialogOptionText}>{item}</Text>
                  </TouchableOpacity>
                )} />
                <TouchableOpacity style={s.dialogCancelBtn} onPress={() => { setFilterBreweryModalVisible(false); setFilterModalVisible(true); }}>
                  <Text style={s.dialogCancelText}>{t('cancel')}</Text>
                </TouchableOpacity>
              </View>
            </View>
          </Modal>

          {/* ── MODAL FILTRE STYLE ── */}
          <Modal visible={filterStyleModalVisible} transparent animationType="slide" onRequestClose={() => { setFilterStyleModalVisible(false); setFilterModalVisible(true); }}>
            <View style={s.dialogOverlay}>
              <TouchableOpacity style={StyleSheet.absoluteFill} onPress={() => { setFilterStyleModalVisible(false); setFilterModalVisible(true); }} />
              <View style={s.filterModalBox}>
                <Text style={s.dialogTitle}>{t('styleLabel')}</Text>
                <FlatList data={stylesByWorld[worldSlug] ?? []} keyExtractor={(_item, i) => i.toString()} renderItem={({ item }) => (
                  <TouchableOpacity style={s.dialogOption} onPress={() => { setFilterStyle(item); setFilterStyleModalVisible(false); }}>
                    <Text style={s.dialogOptionText}>{translateBeerType(item, lang)}</Text>
                  </TouchableOpacity>
                )} />
                <TouchableOpacity style={s.dialogCancelBtn} onPress={() => { setFilterStyleModalVisible(false); setFilterModalVisible(true); }}>
                  <Text style={s.dialogCancelText}>{t('cancel')}</Text>
                </TouchableOpacity>
              </View>
            </View>
          </Modal>

          {/* ── MODAL FILTRE PAYS ── */}
          <Modal visible={filterCountryModalVisible} transparent animationType="slide" onRequestClose={() => { setFilterCountryModalVisible(false); setFilterModalVisible(true); }}>
            <View style={s.dialogOverlay}>
              <TouchableOpacity style={StyleSheet.absoluteFill} onPress={() => { setFilterCountryModalVisible(false); setFilterModalVisible(true); }} />
              <View style={s.filterModalBox}>
                <Text style={s.dialogTitle}>{t('countryLabel')}</Text>
                <FlatList data={Object.keys(COUNTRY_NAMES)} keyExtractor={(item) => item} renderItem={({ item }) => (
                  <TouchableOpacity style={s.dialogOption} onPress={() => { setFilterCountry(item); setFilterCountryModalVisible(false); }}>
                    <Text style={s.dialogOptionText}>{COUNTRY_FLAGS[item] ?? ''} {item}</Text>
                  </TouchableOpacity>
                )} />
                <TouchableOpacity style={s.dialogCancelBtn} onPress={() => { setFilterCountryModalVisible(false); setFilterModalVisible(true); }}>
                  <Text style={s.dialogCancelText}>{t('cancel')}</Text>
                </TouchableOpacity>
              </View>
            </View>
          </Modal>
        </SafeAreaView>
      </View>
    </ImageBackground>
  );
}

const s = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: scale(16), paddingTop: verticalScale(4), paddingBottom: verticalScale(10) },
  backBtn: { padding: moderateScale(8), marginRight: scale(4) },
  backArrow: { color: GOLD, fontSize: moderateScale(24, 0.3) },
  title: { flex: 1, color: TEXT, fontSize: moderateScale(17, 0.3), fontWeight: 'bold', letterSpacing: 0.5 },
  counter: { color: GOLD, fontSize: moderateScale(12, 0.3) },

  searchRow: { flexDirection: 'row', alignItems: 'center', gap: moderateScale(8), paddingHorizontal: scale(GAP), marginBottom: verticalScale(10) },
  searchInput: {
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderRadius: moderateScale(10), padding: moderateScale(10),
    fontSize: moderateScale(13, 0.3), color: TEXT,
    borderWidth: 1, borderColor: BORDER,
  },
  filterBtn: { width: scale(38), height: scale(38), borderRadius: moderateScale(10), backgroundColor: 'rgba(255,255,255,0.08)', borderWidth: 1, borderColor: BORDER, alignItems: 'center', justifyContent: 'center' },
  filterBtnActive: { backgroundColor: GOLD, borderColor: GOLD },
  filterBtnText: { color: TEXT, fontSize: moderateScale(18, 0.3) },

  dialogOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.65)', alignItems: 'center', justifyContent: 'center' },
  dialogTitle: { color: '#C8A96E', fontFamily: 'Cinzel-Bold', fontSize: moderateScale(11, 0.3), textAlign: 'center', paddingVertical: moderateScale(12), letterSpacing: 2 },
  filterTitleText: { fontSize: Platform.OS === 'android' ? moderateScale(12, 0.3) : moderateScale(16, 0.3) },
  dialogOption: { paddingVertical: moderateScale(15), width: '100%', alignItems: 'center', justifyContent: 'center' },
  dialogOptionText: { color: '#F5ECD7', fontFamily: 'Cinzel', fontSize: moderateScale(13, 0.3), textAlign: 'center' },
  dialogCancelBtn: { paddingVertical: moderateScale(14), width: '100%', alignItems: 'center', justifyContent: 'center' },
  dialogCancelText: { color: 'rgba(200,169,110,0.45)', fontFamily: 'Cinzel', fontSize: moderateScale(12, 0.3), textAlign: 'center' },
  filterModalBox: {
    width: scale(280),
    maxHeight: '70%',
    backgroundColor: '#150A02',
    borderRadius: moderateScale(16),
    borderWidth: 1.5,
    borderColor: '#C8A96E',
    padding: scale(16),
    shadowColor: '#C8A96E',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.25,
    shadowRadius: 14,
    elevation: 12,
  },
  filterFieldInput: { backgroundColor: 'rgba(255,255,255,0.06)', borderRadius: moderateScale(8), borderWidth: 1, borderColor: BORDER, paddingVertical: moderateScale(10), paddingHorizontal: scale(12), marginTop: verticalScale(10), color: TEXT, fontSize: moderateScale(13, 0.3), justifyContent: 'center' },
  filterFieldValue: { color: TEXT, fontSize: moderateScale(13, 0.3) },
  filterFieldPlaceholder: { color: 'rgba(245,236,215,0.35)', fontSize: moderateScale(13, 0.3) },
  filterAbvRow: { flexDirection: 'row', alignItems: 'center', gap: moderateScale(6), marginTop: verticalScale(10) },
  filterAbvOpBtn: { width: scale(34), height: scale(34), borderRadius: moderateScale(8), borderWidth: 1, borderColor: GOLD, alignItems: 'center', justifyContent: 'center' },
  filterAbvOpBtnActive: { backgroundColor: GOLD },
  filterAbvOpBtnText: { color: GOLD, fontSize: moderateScale(16, 0.3), fontWeight: 'bold' },
  filterAbvOpBtnTextActive: { color: DARK },
  filterActionsRow: { flexDirection: 'row', gap: moderateScale(10), marginTop: verticalScale(16) },
  filterResetBtn: { flex: 1, borderWidth: 1, borderColor: 'rgba(200,100,100,0.5)', borderRadius: moderateScale(10), paddingVertical: moderateScale(10), alignItems: 'center' },
  filterResetBtnText: { color: 'rgba(200,100,100,0.8)', fontFamily: 'Cinzel-Bold', fontSize: Platform.OS === 'android' ? moderateScale(9, 0.3) : moderateScale(12, 0.3) },
  filterApplyBtn: { flex: 1, backgroundColor: GOLD, borderRadius: moderateScale(10), paddingVertical: moderateScale(10), alignItems: 'center', borderWidth: 1, borderColor: '#8B6914' },
  filterApplyBtnText: { color: '#0D0A05', fontFamily: 'Cinzel-Bold', fontSize: Platform.OS === 'android' ? moderateScale(9, 0.3) : moderateScale(12, 0.3) },

  grid: { paddingHorizontal: scale(GAP), paddingBottom: verticalScale(24) },
  row: { gap: scale(GAP), marginBottom: verticalScale(GAP) },

  card: {
    width: CARD_W,
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: moderateScale(8),
    paddingVertical: Platform.OS === 'android' ? moderateScale(5) : moderateScale(12),
    paddingHorizontal: Platform.OS === 'android' ? moderateScale(6) : moderateScale(10),
    gap: moderateScale(8),
    borderWidth: 1,
    borderColor: '#B8924A',
    minHeight: Platform.OS === 'android' ? verticalScale(38) : verticalScale(64),
    backgroundColor: '#E8D4A0',
  },
  cardCollected: { borderColor: '#C8A96E', borderWidth: 2 },
  cardInfo: { flex: 1 },
  cardName: { color: '#2A1A00', fontSize: Platform.OS === 'android' ? moderateScale(9, 0.3) : moderateScale(12, 0.3), fontFamily: 'Cinzel-Bold' },
  cardType: { color: '#7A4A10', fontSize: Platform.OS === 'android' ? moderateScale(8, 0.3) : moderateScale(10, 0.3), marginTop: verticalScale(2) },
  cardCategoryTag: { alignSelf: 'flex-start', backgroundColor: 'rgba(122,74,16,0.12)', borderRadius: moderateScale(6), paddingHorizontal: scale(6), paddingVertical: verticalScale(1), marginTop: verticalScale(3) },
  cardCategoryTagText: { color: '#7A4A10', fontSize: Platform.OS === 'android' ? moderateScale(7, 0.3) : moderateScale(9, 0.3), fontFamily: 'Cinzel-Bold', letterSpacing: 0.3 },
  cardCountry: { color: '#5A3A00', fontSize: Platform.OS === 'android' ? moderateScale(8, 0.3) : moderateScale(10, 0.3), marginTop: verticalScale(2) },
  cardAbv: { color: '#5A3A00', fontSize: Platform.OS === 'android' ? moderateScale(8, 0.3) : moderateScale(10, 0.3), marginTop: verticalScale(2), fontWeight: 'bold' },
  cardAbvHighlight: { color: '#3DBE6E' },
  checkbox: { width: scale(22), height: scale(22), borderRadius: moderateScale(4), borderWidth: 1.5, borderColor: '#B8924A', alignItems: 'center', justifyContent: 'center' },
  checkboxDone: { backgroundColor: '#3DBE6E', borderColor: '#3DBE6E' },
  checkmark: { color: '#fff', fontSize: moderateScale(13, 0.3), fontWeight: 'bold' },
});
