import React, { useEffect, useState } from 'react';
import {
  Text, ScrollView, TextInput, TouchableOpacity,
  StyleSheet, Alert, View, KeyboardAvoidingView, Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RouteProp } from '@react-navigation/native';
import { supabase } from '../../lib/supabase';
import { themes, defaultTheme } from '../../themes';
import { Drink, UserRating, Badge } from '../../types';
import { useAuth } from '../../contexts/AuthContext';
import { useLang } from '../../contexts/LanguageContext';
import { translateBeerType } from '../../lib/beerTypes';
import { RootStackParamList } from '../../navigation';
import { checkAndAwardQuests, checkAndAwardMonthlyQuests } from '../../lib/questRewards';
import { useBadgeNotification } from '../../contexts/BadgeNotificationContext';

type Props = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'DrinkDetail'>;
  route: RouteProp<RootStackParamList, 'DrinkDetail'>;
};

function StarRow({ rating, onRate, color }: { rating: number; onRate?: (r: number) => void; color: string }) {
  return (
    <View style={{ flexDirection: 'row', gap: 4 }}>
      {[1, 2, 3, 4, 5].map((star) =>
        onRate ? (
          <TouchableOpacity key={star} onPress={() => onRate(star)} hitSlop={{ top: 8, bottom: 8, left: 4, right: 4 }}>
            <Text style={{ fontSize: 36, color: star <= rating ? color : '#3A2A10' }}>★</Text>
          </TouchableOpacity>
        ) : (
          <Text key={star} style={{ fontSize: 36, color: star <= rating ? color : '#3A2A10' }}>★</Text>
        )
      )}
    </View>
  );
}

export default function DrinkDetailScreen({ navigation, route }: Props) {
  const { drinkId, worldSlug, viewOnly } = route.params;
  const { user } = useAuth();
  const { t, lang } = useLang();
  const theme = themes[worldSlug] ?? defaultTheme;
  const { showBadge } = useBadgeNotification();

  const [drink, setDrink] = useState<Drink | null>(null);
  const [translatedDescription, setTranslatedDescription] = useState<string | null>(null);
  const [ratings, setRatings] = useState<UserRating[]>([]);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editRating, setEditRating] = useState(0);
  const [editComment, setEditComment] = useState('');
  const [editAge, setEditAge] = useState('');

  const [addingNew, setAddingNew] = useState(false);
  const [newRating, setNewRating] = useState(0);
  const [newComment, setNewComment] = useState('');
  const [newAge, setNewAge] = useState('');

  const [saving, setSaving] = useState(false);

  const [communityAvg, setCommunityAvg]         = useState<number | null>(null);
  const [communityCount, setCommunityCount]     = useState<number>(0);
  const [communityComments, setCommunityComments] = useState<{ rating: number; comment: string; created_at: string; pseudo: string | null }[]>([]);

  const isAgeable = worldSlug === 'whisky' || worldSlug === 'rum';

  useEffect(() => { loadAll(); }, []);

  async function loadAll() {
    const [drinkRes, trRes, ratingsRes] = await Promise.all([
      supabase.from('drinks').select('*').eq('id', drinkId).single(),
      supabase.from('drink_translations').select('description').eq('drink_id', drinkId).eq('lang', lang).maybeSingle(),
      user
        ? supabase.from('user_ratings').select('*').eq('user_id', user.id).eq('drink_id', drinkId).order('created_at', { ascending: true })
        : Promise.resolve({ data: [] }),
    ]);
    if (drinkRes.data) setDrink(drinkRes.data);
    setTranslatedDescription(trRes.data?.description ?? null);
    const loaded: UserRating[] = (ratingsRes as any).data ?? [];
    setRatings(loaded);
    if (loaded.length === 0 && !viewOnly) setAddingNew(true);

    const [{ data: communityData }, { data: commentsData }] = await Promise.all([
      supabase.rpc('get_community_rating', { p_drink_id: drinkId }),
      supabase.rpc('get_community_comments', { p_drink_id: drinkId }),
    ]);
    if (communityData?.[0]) {
      setCommunityAvg(communityData[0].avg_rating ? parseFloat(communityData[0].avg_rating) : null);
      setCommunityCount(Number(communityData[0].total_count) ?? 0);
    }
    setCommunityComments(commentsData ?? []);
  }

  async function handleReport(item: { comment: string; pseudo: string | null }) {
    Alert.alert(
      'Signaler ce commentaire',
      `Signaler le commentaire de ${item.pseudo ?? 'cet utilisateur'} ?`,
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Signaler',
          style: 'destructive',
          onPress: async () => {
            await supabase.from('comment_reports').insert({
              reporter_id: user?.id,
              drink_id: drinkId,
              comment_text: item.comment,
              comment_author_pseudo: item.pseudo,
            });
            Alert.alert('Merci', 'Le commentaire a été signalé.');
          },
        },
      ]
    );
  }

  function startEdit(r: UserRating) {
    setEditingId(r.id);
    setEditRating(r.rating);
    setEditComment(r.comment ?? '');
    setEditAge(r.drink_age ?? '');
  }

  async function handleSaveEdit() {
    if (!user || !editingId) return;
    if (editRating === 0) { Alert.alert(t('ratingRequired'), t('ratingRequiredMsg')); return; }
    setSaving(true);

    const { error } = await supabase.from('user_ratings').update({
      rating: editRating,
      comment: editComment.trim() || null,
      drink_age: editAge.trim() || null,
      updated_at: new Date().toISOString(),
    }).eq('id', editingId);

    if (error) { Alert.alert(t('error'), error.message); setSaving(false); return; }

    await checkAndAwardQuests(user.id, worldSlug, drinkId, false);
    await checkAndAwardMonthlyQuests(user.id, worldSlug);
    const earnedBadge = await checkAndAwardBadges();
    setSaving(false);
    setEditingId(null);
    await loadAll();
    if (earnedBadge) showBadge(earnedBadge);
    else Alert.alert(t('saved'), t('ratingUpdated'));
  }

  async function handleSaveNew() {
    if (!user) return;
    if (newRating === 0) { Alert.alert(t('ratingRequired'), t('ratingRequiredMsg')); return; }

    setSaving(true);

    const { error } = await supabase.from('user_ratings').insert({
      user_id: user.id,
      drink_id: drinkId,
      rating: newRating,
      comment: newComment.trim() || null,
      drink_age: newAge.trim() || null,
      updated_at: new Date().toISOString(),
    });

    if (error) { Alert.alert(t('error'), error.message); setSaving(false); return; }

    await checkAndAwardQuests(user.id, worldSlug, drinkId, isFirst);
    await checkAndAwardMonthlyQuests(user.id, worldSlug);
    const earnedBadge = await checkAndAwardBadges();
    setSaving(false);
    setAddingNew(false);
    setNewRating(0); setNewComment(''); setNewAge('');
    await loadAll();
    if (earnedBadge) showBadge(earnedBadge);
    else Alert.alert(t('saved'), isFirst ? t('ratingAdded') : t('ratingAdded'));
  }

  async function checkAndAwardBadges(): Promise<Badge | null> {
    if (!user) return null;

    const { data: worldData } = await supabase.from('worlds').select('id').eq('slug', worldSlug).single();
    if (!worldData) return null;

    const [
      { data: worldRatings },
      { data: allWorldsData },
      { data: badges },
      { data: earnedBadges },
      { data: profile },
    ] = await Promise.all([
      supabase.from('user_ratings').select('drinks!inner(world_id, type, country)')
        .eq('user_id', user.id).eq('drinks.world_id', worldData.id),
      supabase.from('user_ratings').select('drinks(world_id)').eq('user_id', user.id),
      supabase.from('badges').select('*'),
      supabase.from('user_badges').select('badge_id').eq('user_id', user.id),
      supabase.from('profiles').select('birth_date').eq('id', user.id).single(),
    ]);

    const earnedIds = new Set(earnedBadges?.map((b) => b.badge_id) ?? []);
    const rc = worldRatings?.length ?? 0;
    const uniqueWorlds = new Set((allWorldsData ?? []).map((r: any) => r.drinks?.world_id).filter(Boolean)).size;
    const uniqueStyles = new Set((worldRatings ?? []).map((r: any) => r.drinks?.type).filter(Boolean)).size;
    const uniqueCountries = new Set((worldRatings ?? []).map((r: any) => r.drinks?.country).filter(Boolean)).size;
    const birthDate: string | null = (profile as any)?.birth_date ?? null;
    const isBirthday = (() => {
      if (!birthDate) return false;
      const today = new Date();
      const birth = new Date(birthDate);
      return today.getMonth() === birth.getMonth() && today.getDate() === birth.getDate();
    })();

    const worldBadges = (badges ?? []).filter((b: any) => {
      if (worldSlug === 'rum')    return b.icon.endsWith('_rum');
      if (worldSlug === 'whisky') return b.icon.endsWith('_whisky');
      return b.icon.endsWith('_beer');
    });

    for (const badge of worldBadges) {
      if (earnedIds.has(badge.id)) continue;
      let earned = false;
      switch (badge.trigger_type) {
        case 'ratings_given':      earned = rc >= badge.trigger_value; break;
        case 'worlds_explored':    earned = uniqueWorlds >= badge.trigger_value; break;
        case 'unique_styles':      earned = uniqueStyles >= badge.trigger_value; break;
        case 'unique_countries':   earned = uniqueCountries >= badge.trigger_value; break;
        case 'home_country': {
          const franceCount = (worldRatings ?? []).filter((r: any) => r.drinks?.country?.toLowerCase() === 'france').length;
          earned = franceCount >= badge.trigger_value;
          break;
        }
        case 'all_worlds_ratings': {
          const wCounts = new Map<string, number>();
          (allWorldsData ?? []).forEach((r: any) => { const wid = r.drinks?.world_id; if (wid) wCounts.set(wid, (wCounts.get(wid) ?? 0) + 1); });
          earned = wCounts.size >= 3 && [...wCounts.values()].every(v => v >= badge.trigger_value);
          break;
        }
        case 'birthday':           earned = isBirthday; break;
      }
      if (earned) {
        await supabase.from('user_badges').insert({ user_id: user.id, badge_id: badge.id });
        return badge;
      }
    }
    return null;
  }

  if (!drink) {
    return (
      <LinearGradient colors={theme.gradient} style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <Text style={{ color: theme.text, fontSize: 18 }}>{t('loading')}</Text>
      </LinearGradient>
    );
  }

  return (
    <LinearGradient colors={theme.gradient} style={styles.container}>
      <SafeAreaView style={styles.safe}>
        <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
            <Text style={[styles.backText, { color: theme.text }]}>{t('back')}</Text>
          </TouchableOpacity>

          {/* Fiche boisson */}
          <View style={[styles.card, { backgroundColor: theme.card }]}>
            <Text style={[styles.drinkName, { color: theme.text }]}>{drink.name}</Text>
            <Text style={[styles.drinkMeta, { color: theme.primary }]}>
              {[drink.brand, translateBeerType(drink.type, lang), drink.country, drink.abv ? `${drink.abv}°` : null].filter(Boolean).join(' · ')}
            </Text>
            <Text style={[styles.description, { color: theme.textMuted }]}>
              {translatedDescription ?? drink.description}
            </Text>
          </View>

          {/* Carte notes : Ma note + Communauté */}
          {(ratings.length > 0 || communityCount > 0) && (
            <View style={[styles.card, { backgroundColor: theme.card, flexDirection: 'row' }]}>
              <View style={styles.ratingCol}>
                <Text style={[styles.ratingColLabel, { color: theme.textMuted }]}>{t('myRatingLabel') ?? 'Ma note'}</Text>
                {ratings.length > 0 ? (
                  <>
                    <Text style={[styles.ratingColValue, { color: theme.primary }]}>
                      {(ratings.reduce((s, r) => s + r.rating, 0) / ratings.length).toFixed(1)}
                    </Text>
                    <Text style={[styles.ratingColStar, { color: theme.primary }]}>{'★'.repeat(Math.round(ratings.reduce((s, r) => s + r.rating, 0) / ratings.length))}{'☆'.repeat(5 - Math.round(ratings.reduce((s, r) => s + r.rating, 0) / ratings.length))}</Text>
                  </>
                ) : (
                  <Text style={[styles.ratingColEmpty, { color: theme.textMuted }]}>—</Text>
                )}
              </View>
              <View style={[styles.ratingColDivider, { backgroundColor: theme.primary + '30' }]} />
              <View style={styles.ratingCol}>
                <Text style={[styles.ratingColLabel, { color: theme.textMuted }]}>{t('communityLabel') ?? 'Communauté'}</Text>
                {communityAvg !== null ? (
                  <>
                    <Text style={[styles.ratingColValue, { color: theme.primary }]}>{communityAvg.toFixed(1)}</Text>
                    <Text style={[styles.ratingColStar, { color: theme.primary }]}>{'★'.repeat(Math.round(communityAvg))}{'☆'.repeat(5 - Math.round(communityAvg))}</Text>
                    <Text style={[styles.ratingColCount, { color: theme.textMuted }]}>{communityCount} avis</Text>
                  </>
                ) : (
                  <Text style={[styles.ratingColEmpty, { color: theme.textMuted }]}>—</Text>
                )}
              </View>
            </View>
          )}

          {/* Avis de la communauté */}
          {communityComments.length > 0 && (
            <View style={[styles.card, { backgroundColor: theme.card }]}>
              <Text style={[styles.sectionTitle, { color: theme.text }]}>
                {t('communityReviews') ?? 'Avis de la communauté'}
              </Text>
              {communityComments.map((item, i) => (
                <View key={i} style={[styles.communityComment, i < communityComments.length - 1 && { borderBottomWidth: 1, borderBottomColor: theme.primary + '20' }]}>
                  <View style={{ flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 6 }}>
                    <View>
                      {item.pseudo ? (
                        <Text style={{ color: theme.primary, fontSize: 12, fontFamily: 'Cinzel-Bold', marginBottom: 4 }}>{item.pseudo}</Text>
                      ) : null}
                      <Text style={{ color: theme.primary, fontSize: 13, letterSpacing: 1 }}>
                        {'★'.repeat(item.rating)}{'☆'.repeat(5 - item.rating)}
                      </Text>
                    </View>
                    <View style={{ alignItems: 'flex-end', gap: 6 }}>
                      <TouchableOpacity onPress={() => handleReport(item)} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
                        <Text style={{ color: '#CC4444', fontSize: 11, fontFamily: 'Cinzel' }}>Signaler</Text>
                      </TouchableOpacity>
                      <Text style={{ color: theme.textMuted, fontSize: 11 }}>
                        {new Date(item.created_at).toLocaleDateString()}
                      </Text>
                    </View>
                  </View>
                  <Text style={[styles.commentText, { color: theme.text }]}>{item.comment}</Text>
                </View>
              ))}
            </View>
          )}

          {/* Cartes de notes existantes */}
          {ratings.map((r) => (
            <View key={r.id} style={[styles.card, { backgroundColor: theme.card }]}>
              <View style={styles.ratingTitleRow}>
                <Text style={[styles.sectionTitle, { color: theme.text, marginBottom: 0 }]}>{t('yourRating')}</Text>
                {r.drink_age && editingId !== r.id ? (
                  <Text style={[styles.drinkAge, { color: theme.primary }]}>{r.drink_age} {t('drinkAgeLabel').toLowerCase()}</Text>
                ) : null}
              </View>

              {editingId === r.id ? (
                <>
                  {isAgeable && (
                    <View style={styles.ageInputRow}>
                      <Text style={[styles.ageLabel, { color: theme.primary }]}>{t('drinkAgeLabel')}</Text>
                      <TextInput
                        style={[styles.ageInput, { color: theme.text, borderColor: theme.secondary }]}
                        placeholder={t('drinkAgePh')}
                        placeholderTextColor={theme.textMuted}
                        value={editAge}
                        onChangeText={setEditAge}
                        keyboardType="numeric"
                        maxLength={3}
                      />
                    </View>
                  )}
                  <StarRow rating={editRating} onRate={setEditRating} color={theme.primary} />
                  <Text style={[styles.sectionTitle, { color: theme.text, marginTop: 24 }]}>{t('yourComment')}</Text>
                  <TextInput
                    style={[styles.commentInput, { color: theme.text, borderColor: theme.secondary, backgroundColor: theme.background }]}
                    placeholder={t('commentPlaceholder')}
                    placeholderTextColor={theme.textMuted}
                    value={editComment}
                    onChangeText={setEditComment}
                    multiline
                    numberOfLines={4}
                  />
                </>
              ) : (
                <>
                  <StarRow rating={r.rating} color={theme.primary} />
                  {r.comment ? (
                    <>
                      <Text style={[styles.sectionTitle, { color: theme.text, marginTop: 24 }]}>{t('yourComment')}</Text>
                      <View style={[styles.commentView, { borderLeftColor: theme.primary }]}>
                        <Text style={[styles.commentText, { color: theme.text }]}>{r.comment}</Text>
                      </View>
                    </>
                  ) : null}
                </>
              )}

              {!viewOnly && (
                <TouchableOpacity
                  style={[styles.saveButton, { backgroundColor: theme.primary }]}
                  onPress={() => { if (editingId === r.id) handleSaveEdit(); else startEdit(r); }}
                  disabled={saving}
                >
                  <Text style={styles.saveButtonText}>
                    {saving && editingId === r.id ? t('saving') : editingId === r.id ? t('saveRating') : t('updateRating')}
                  </Text>
                </TouchableOpacity>
              )}
            </View>
          ))}

          {/* Formulaire nouvelle note */}
          {addingNew && !viewOnly && (
            <View style={[styles.card, { backgroundColor: theme.card }]}>
              <Text style={[styles.sectionTitle, { color: theme.text }]}>{t('yourRating')}</Text>
              {isAgeable && (
                <View style={styles.ageInputRow}>
                  <Text style={[styles.ageLabel, { color: theme.primary }]}>{t('drinkAgeLabel')}</Text>
                  <TextInput
                    style={[styles.ageInput, { color: theme.text, borderColor: theme.secondary }]}
                    placeholder={t('drinkAgePh')}
                    placeholderTextColor={theme.textMuted}
                    value={newAge}
                    onChangeText={setNewAge}
                    keyboardType="numeric"
                    maxLength={3}
                    autoFocus={ratings.length > 0}
                  />
                </View>
              )}
              <StarRow rating={newRating} onRate={setNewRating} color={theme.primary} />
              <Text style={[styles.sectionTitle, { color: theme.text, marginTop: 24 }]}>{t('yourComment')}</Text>
              <TextInput
                style={[styles.commentInput, { color: theme.text, borderColor: theme.secondary, backgroundColor: theme.background }]}
                placeholder={t('commentPlaceholder')}
                placeholderTextColor={theme.textMuted}
                value={newComment}
                onChangeText={setNewComment}
                multiline
                numberOfLines={4}
              />
              <TouchableOpacity
                style={[styles.saveButton, { backgroundColor: theme.primary }]}
                onPress={handleSaveNew}
                disabled={saving}
              >
                <Text style={styles.saveButtonText}>{saving ? t('saving') : t('saveRating')}</Text>
              </TouchableOpacity>
              {ratings.length > 0 && (
                <TouchableOpacity style={styles.cancelNew} onPress={() => { setAddingNew(false); setNewRating(0); setNewComment(''); setNewAge(''); }}>
                  <Text style={{ color: theme.textMuted, fontSize: 14 }}>{t('cancel')}</Text>
                </TouchableOpacity>
              )}
            </View>
          )}

          {/* Bouton Ajouter un âge (whisky/rum seulement) */}
          {isAgeable && !addingNew && !viewOnly && ratings.length > 0 && (
            <TouchableOpacity
              style={[styles.addAgeBtn, { borderColor: theme.primary + '80' }]}
              onPress={() => setAddingNew(true)}
            >
              <Text style={[styles.addAgeBtnText, { color: theme.primary }]}>{t('addAgeBtn')}</Text>
            </TouchableOpacity>
          )}

        </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  safe: { flex: 1 },
  scroll: { padding: 20, paddingBottom: 40 },
  backButton: { marginBottom: 16 },
  backText: { fontSize: 16 },
  card: { borderRadius: 16, padding: 20, marginBottom: 16 },
  drinkName: { fontSize: 26, fontWeight: 'bold', marginBottom: 6 },
  drinkMeta: { fontSize: 14, fontWeight: '600', marginBottom: 12 },
  description: { fontSize: 15, lineHeight: 22 },
  sectionTitle: { fontSize: 16, fontWeight: '600', marginBottom: 12 },
  ratingTitleRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  drinkAge: { fontSize: 14, fontWeight: '600', fontStyle: 'italic' },
  commentInput: { borderWidth: 1, borderRadius: 10, padding: 12, fontSize: 15, minHeight: 100, textAlignVertical: 'top', marginBottom: 16 },
  commentView: { borderLeftWidth: 3, paddingLeft: 12, paddingVertical: 6, marginBottom: 16 },
  commentText: { fontSize: 15, lineHeight: 22, fontStyle: 'italic' },
  saveButton: { borderRadius: 12, padding: 14, alignItems: 'center', borderWidth: 1.5, borderColor: '#8B6914' },
  saveButtonText: { color: '#0D0A05', fontWeight: 'bold', fontSize: 16 },
  cancelNew: { marginTop: 10, alignItems: 'center', padding: 8 },
  ratingCol: { flex: 1, alignItems: 'center', paddingVertical: 4 },
  ratingColLabel: { fontSize: 11, fontFamily: 'Cinzel', letterSpacing: 0.5, marginBottom: 6, textTransform: 'uppercase' },
  ratingColValue: { fontSize: 28, fontFamily: 'Cinzel-Bold', lineHeight: 32 },
  ratingColStar: { fontSize: 16, letterSpacing: 2, marginTop: 2 },
  ratingColCount: { fontSize: 11, marginTop: 4 },
  ratingColEmpty: { fontSize: 22, marginTop: 4 },
  ratingColDivider: { width: 1, marginVertical: 4 },
  communityComment: { paddingVertical: 12 },
  addAgeBtn: { borderWidth: 1, borderRadius: 12, padding: 14, alignItems: 'center', marginBottom: 16 },
  addAgeBtnText: { fontWeight: '600', fontSize: 14 },
  ageInputRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 16 },
  ageLabel: { fontSize: 14, fontWeight: '600', fontFamily: 'Cinzel' },
  ageInput: { borderWidth: 1.5, borderRadius: 8, paddingVertical: 6, paddingHorizontal: 12, fontSize: 14, minWidth: 80, textAlign: 'center' },
});
