import React, { useEffect, useState, useRef } from 'react';
import {
  Text, ScrollView, TextInput, TouchableOpacity,
  StyleSheet, View, KeyboardAvoidingView, Platform, Modal,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Gesture, GestureDetector, GestureHandlerRootView } from 'react-native-gesture-handler';
import { runOnJS } from 'react-native-reanimated';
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
import { checkAndAwardQuests, checkAndAwardMonthlyQuests, wasWeeklyRewarded, clearWeeklyReward, revokeMonthlyQuestXPIfNeeded, checkAndRevokeBadges, logXP } from '../../lib/questRewards';
import { normalizeCountry, translateCountry } from '../../lib/countries';
import { stripGenericProducerPrefix } from '../../lib/breweryDisplay';
import { scale, verticalScale, moderateScale } from '../../lib/responsive';
import { withTimeout } from '../../lib/withTimeout';
import { useBadgeNotification } from '../../contexts/BadgeNotificationContext';
import { useTaverneAlert } from '../../contexts/TaverneAlertContext';

type Props = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'DrinkDetail'>;
  route: RouteProp<RootStackParamList, 'DrinkDetail'>;
};

// Même helper qu'AllDrinksScreen.tsx : t('brewery')/t('distillery') sont stockées en
// MAJUSCULES (pensées pour un placeholder de champ), trop criardes accolées au nom du
// producteur dans une ligne de lecture normale — remises en casse normale ("Brasserie", pas
// "BRASSERIE").
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1).toLowerCase();

const STAR_SIZE = Platform.OS === 'android' ? scale(22) : scale(28);
const STAR_GAP = Platform.OS === 'android' ? scale(6) : scale(8);
const STAR_TOTAL_W = STAR_SIZE * 5 + STAR_GAP * 4;

// Fonction (pas un objet figé) : ces libellés n'avaient jamais été traduits — un utilisateur en
// anglais voyait quand même "BOUTEILLE"/"CANETTE"/"PRESSION" dans le panneau "My Journal", alors
// qu'AddDrinkScreen.tsx utilise déjà t('formatBottle')/t('formatCan')/t('formatDraft') pour ce
// même choix de format. Signalé le 10/09/2026 (capture d'écran).
function formatLabel(f: string, t: (key: string) => string): string {
  return f === 'bottle' ? t('formatBottle') : f === 'can' ? t('formatCan') : f === 'draft' ? t('formatDraft') : f;
}
const ALL_FORMATS = ['bottle', 'can', 'draft'] as const;

// Sans borne, "999" (autorisé par maxLength=3) ou un point décimal glissé via le clavier
// iOS "numeric" ("12.5") étaient stockés et réaffichés tels quels dans le carnet de dégustation.
function clampDrinkAge(raw: string): string | null {
  const digits = raw.replace(/[^0-9]/g, '');
  if (!digits) return null;
  const n = parseInt(digits, 10);
  if (!n || n <= 0) return null;
  return String(Math.min(n, 80));
}

function StarRow({ rating, onRate, color, size = STAR_SIZE, scrollRef, showInput = true }: { rating: number; onRate?: (r: number) => void; color: string; size?: number; scrollRef?: React.RefObject<ScrollView | null>; showInput?: boolean }) {
  const { t } = useLang();
  const gap = size <= 16 ? 4 : STAR_GAP;
  const totalW = size * 5 + gap * 4;
  // La largeur réellement occupée par les 5 glyphes "★"/"☆" + les espaces peut différer de
  // cette estimation (size*5+gap*4) selon la police/le rendu de la plateforme — sur Android
  // notamment, les glyphes rendaient un peu plus larges que prévu, donc le calque doré (clippé
  // à `width: fillWidth`, calculé sur cette estimation) s'arrêtait avant le bord réel de la
  // 5e étoile même à note=5 (signalé le 06/09/2026). On mesure la largeur vraie au premier
  // rendu et on s'en sert à la place pour ne plus jamais rogner la fin des étoiles.
  const [measuredW, setMeasuredW] = useState(0);
  const effectiveW = measuredW || totalW;
  const [text, setText] = useState(rating === 0 ? '' : String(rating));
  const skipSync = useRef(false);
  // Pendant un glissé, on ne met à jour QUE cet état local (composant minuscule, se
  // re-rendre est instantané) — onRate (qui met à jour l'état du parent, un écran entier
  // et potentiellement lourd) n'est appelé qu'une fois au relâchement, pas à chaque pixel
  // déplacé. Avant ce changement, chaque micro-déplacement du doigt re-rendait tout l'écran,
  // ce qui rendait le glissé saccadé sur Android — signalé le 06/09/2026.
  const [localRating, setLocalRating] = useState(rating);
  const localRatingRef = useRef(rating);

  useEffect(() => {
    if (skipSync.current) { skipSync.current = false; return; }
    setText(String(rating));
    localRatingRef.current = rating;
    setLocalRating(rating);
  }, [rating]);

  function ratingFromX(x: number) {
    const raw = (x / effectiveW) * 5;
    return Math.min(5, Math.max(0, Math.round(raw * 10) / 10));
  }

  function updateLocal(v: number) {
    localRatingRef.current = v;
    setLocalRating(v);
    setText(String(v));
  }

  const starStyle = { fontSize: size, lineHeight: size, includeFontPadding: false } as any;
  const fillWidth = (localRating / 5) * effectiveW;

  const starsView = (
    <View style={{ width: totalW, height: size }}>
      <View
        onLayout={(e) => setMeasuredW(e.nativeEvent.layout.width)}
        style={{ flexDirection: 'row', gap, position: 'absolute', top: 0, left: 0 }}
      >
        {[1,2,3,4,5].map(s => <Text key={s} style={{ ...starStyle, color: '#3A2A10' }}>☆</Text>)}
      </View>
      <View style={{ flexDirection: 'row', gap, position: 'absolute', top: 0, left: 0, overflow: 'hidden', width: fillWidth }}>
        {[1,2,3,4,5].map(s => <Text key={s} style={{ ...starStyle, color }}>★</Text>)}
      </View>
    </View>
  );

  if (!onRate) {
    return <View style={{ alignSelf: 'center' }}>{starsView}</View>;
  }

  function handleTextInput(input: string) {
    const val = parseFloat(input.replace(',', '.'));
    // Une saisie hors limites (ex. "7") bascule directement l'affichage sur la valeur plafonnée
    // (5) plutôt que de la laisser affichée telle quelle en attendant un blur/submit — demandé
    // le 06/09/2026. En dessous de 5, on laisse le texte tel qu'il est tapé (ex. "0." en cours
    // de saisie d'un décimal) pour ne pas gêner la frappe.
    if (!isNaN(val) && (val > 5 || val < 0)) {
      const clamped = Math.min(5, Math.max(0, Math.round(val * 10) / 10));
      setText(String(clamped));
      localRatingRef.current = clamped;
      setLocalRating(clamped);
      skipSync.current = true;
      onRate?.(clamped);
      return;
    }
    setText(input);
    if (!isNaN(val)) {
      const rounded = Math.round(val * 10) / 10;
      localRatingRef.current = rounded;
      setLocalRating(rounded);
      skipSync.current = true;
      onRate?.(rounded);
    }
  }

  // Fonctions JS "normales" appelées via runOnJS depuis les callbacks du geste : le plugin
  // Babel Reanimated (actif via babel-preset-expo dès que react-native-reanimated est installé)
  // convertit automatiquement les callbacks passés à Gesture.Pan() pour qu'ils tournent sur un
  // thread séparé (UI thread) — y appeler directement setState/setNativeProps plantait l'app
  // immédiatement sur iOS et Android (aucun pont vers le thread JS). runOnJS(...) fournit ce
  // pont. Signalé et corrigé le 06/09/2026.
  function handleDragStart(x: number) {
    scrollRef?.current?.setNativeProps({ scrollEnabled: false });
    updateLocal(ratingFromX(x));
  }
  function handleDragMove(x: number) {
    updateLocal(ratingFromX(x));
  }
  function handleDragEnd() {
    skipSync.current = true;
    onRate?.(localRatingRef.current);
  }
  function handleDragFinalize() {
    scrollRef?.current?.setNativeProps({ scrollEnabled: true });
  }

  // react-native-gesture-handler plutôt que le système Responder natif de RN : sur Android, ce
  // dernier entrait en conflit répété avec le ScrollView parent pendant le glissé (accordé puis
  // retiré en boucle), causant un rendu saccadé/clignotant absent sur iOS avec le même code.
  const pan = Gesture.Pan()
    .onBegin((e) => { runOnJS(handleDragStart)(e.x); })
    .onUpdate((e) => { runOnJS(handleDragMove)(e.x); })
    .onEnd(() => { runOnJS(handleDragEnd)(); })
    .onFinalize(() => { runOnJS(handleDragFinalize)(); });

  // Le champ chiffré est positionné en absolu, hors du calcul de mise en page des étoiles :
  // avant, les deux étaient dans la même ligne flex centrée ensemble, donc ajouter/retirer le
  // champ décalait les étoiles elles-mêmes. Ici les étoiles restent centrées seules, le champ
  // vient juste se greffer à leur droite sans les déplacer — demandé le 06/09/2026.
  const inputGap = Platform.OS === 'android' ? moderateScale(7) : moderateScale(4);
  return (
    <View style={{ alignSelf: 'center', position: 'relative' }}>
      <GestureDetector gesture={pan}>
        <View
          style={{ width: effectiveW, height: size }}
          accessible
          accessibilityRole="adjustable"
          accessibilityLabel={t('ratingOutOf5Label')}
          accessibilityValue={{ min: 0, max: 5, now: Math.round(localRating * 10) / 10 }}
          accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
          onAccessibilityAction={(e) => {
            const step = 0.5;
            const next = e.nativeEvent.actionName === 'increment'
              ? Math.min(5, Math.round((localRatingRef.current + step) * 10) / 10)
              : e.nativeEvent.actionName === 'decrement'
              ? Math.max(0, Math.round((localRatingRef.current - step) * 10) / 10)
              : null;
            if (next === null) return;
            updateLocal(next);
            skipSync.current = true;
            onRate(next);
          }}
        >
          {starsView}
        </View>
      </GestureDetector>
      {showInput && (
        <TextInput
          style={{ position: 'absolute', top: Platform.OS === 'android' ? verticalScale(10) : verticalScale(-2), left: effectiveW + inputGap, color, fontSize: Platform.OS === 'android' ? moderateScale(16, 0.3) : moderateScale(18, 0.3), fontFamily: 'Cinzel-Bold', minWidth: scale(40), textAlign: 'center', padding: 0, height: size, includeFontPadding: false, textAlignVertical: 'center' } as any}
          value={text}
          placeholder="0"
          placeholderTextColor="#3A2A10"
          keyboardType="decimal-pad"
          maxLength={3}
          onChangeText={handleTextInput}
          accessibilityLabel={t('ratingOutOf5Label')}
        />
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
  const showAlert = useTaverneAlert();
  const panelScrollRef = useRef<ScrollView>(null);
  const pageScrollRef = useRef<ScrollView>(null);

  const [drink, setDrink] = useState<Drink | null>(null);
  const [loadError, setLoadError] = useState(false);
  const [translatedDescription, setTranslatedDescription] = useState<string | null>(null);
  const [ratings, setRatings] = useState<UserRating[]>([]);

  const [editingId, setEditingId] = useState<string | null>(null);
  // Confirmation affichée par-dessus le panneau "Mon carnet" (pas via showAlert, qui est une
  // <Modal> — en empiler une 2e par-dessus figerait/planterait l'app sur iOS) : le panneau
  // reste ouvert, le message disparaît tout seul après un court délai.
  const [panelToast, setPanelToast] = useState<string | null>(null);
  const [avgRowBottom, setAvgRowBottom] = useState(0);
  const panelToastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  function showPanelToast(msg: string) {
    if (panelToastTimer.current) clearTimeout(panelToastTimer.current);
    setPanelToast(msg);
    panelToastTimer.current = setTimeout(() => setPanelToast(null), 2200);
  }
  // Sans ce nettoyage, quitter l'écran dans les 2.2s suivant un toast laissait le minuteur
  // actif appeler setPanelToast(null) sur un écran déjà démonté — audit du 10/09/2026.
  useEffect(() => () => { if (panelToastTimer.current) clearTimeout(panelToastTimer.current); }, []);
  const [editRating, setEditRating] = useState(0);
  const [editComment, setEditComment] = useState('');
  const [editAge, setEditAge] = useState('');

  const [addingNew, setAddingNew] = useState(false);
  const [newRating, setNewRating] = useState(0);
  const [newComment, setNewComment] = useState('');
  const [newAge, setNewAge] = useState('');
  const [newFormat, setNewFormat] = useState<string | null>(null);

  const [showAgePanel, setShowAgePanel] = useState(false);
  const [panelAge, setPanelAge] = useState('');
  const [panelRating, setPanelRating] = useState(0);
  const [panelComment, setPanelComment] = useState('');
  const [panelFormat, setPanelFormat] = useState<string | null>(null);

  const [saving, setSaving] = useState(false);

  const [communityAvg, setCommunityAvg]         = useState<number | null>(null);
  const [communityCount, setCommunityCount]     = useState<number>(0);
  const [communityComments, setCommunityComments] = useState<{ rating: number; comment: string; created_at: string; pseudo: string | null; user_id: string | null }[]>([]);

  const isAgeable = worldSlug === 'whisky' || worldSlug === 'rum';
  const isFormatable = worldSlug === 'beer';

  useEffect(() => { loadAll(); }, []);

  async function loadAll() {
    try {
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
      if (!drinkRes.data) { setLoadError(true); return; }
    } catch (_) {
      setLoadError(true);
      return;
    }

    // Isolé du chargement principal ci-dessus : une panne sur ces appels secondaires
    // (notes/commentaires communautaires) ne doit pas rendre la fiche boisson — déjà
    // chargée avec succès à ce stade — totalement inaccessible derrière l'écran d'erreur.
    try {
      const [{ data: communityData }, { data: commentsData }] = await Promise.all([
        supabase.rpc('get_community_rating', { p_drink_id: drinkId }),
        supabase.rpc('get_community_comments', { p_drink_id: drinkId }),
      ]);
      if (communityData?.[0]) {
        setCommunityAvg(communityData[0].avg_rating ? parseFloat(communityData[0].avg_rating) : null);
        setCommunityCount(Number(communityData[0].total_count) ?? 0);
      }
      // Identifié par user_id (pas par égalité de texte) : deux utilisateurs avec le
      // même commentaire ne doivent jamais se voir mutuellement le bouton "supprimer".
      const sortedComments = (commentsData ?? []).slice().sort((a: any, b: any) => {
        const aOwn = a.user_id === user?.id;
        const bOwn = b.user_id === user?.id;
        if (aOwn && !bOwn) return -1;
        if (!aOwn && bOwn) return 1;
        return 0;
      });
      setCommunityComments(sortedComments);
    } catch (_) {
      // Notes/commentaires communautaires non critiques : la fiche reste consultable.
    }
  }

  async function handleReport(item: { comment: string; pseudo: string | null }) {
    showAlert(
      t('reportCommentTitle'),
      t('reportCommentMsg').replace('{name}', item.pseudo ?? t('thisUserFallback')),
      [
        { text: t('cancel'), style: 'cancel' },
        {
          text: t('reportBtn'),
          style: 'destructive',
          onPress: async () => {
            try {
              const { error } = await supabase.from('comment_reports').insert({
                reporter_id: user?.id,
                drink_id: drinkId,
                comment_text: item.comment,
                comment_author_pseudo: item.pseudo,
              });
              if (error) showAlert(t('error'), t('reportFailedMsg'));
              else showAlert(t('thanksTitle'), t('commentReportedMsg'));
            } catch { showAlert(t('error'), t('reportFailedMsg')); }
          },
        },
      ]
    );
  }

  async function handleDeleteOwnComment() {
    showAlert(
      t('deleteCommentTitle'),
      t('deleteCommentConfirmMsg'),
      [
        { text: t('cancel'), style: 'cancel' },
        {
          text: t('deleteBtn'),
          style: 'destructive',
          onPress: async () => {
            try {
              const { error } = await supabase.from('user_ratings')
                .update({ comment: null })
                .eq('user_id', user?.id)
                .eq('drink_id', drinkId);
              if (error) { showAlert(t('error'), t('deleteGenericError')); return; }
              await loadAll();
            } catch { showAlert(t('error'), t('deleteGenericError')); }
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
    setSaving(true);
    try {
      const { error } = await supabase.from('user_ratings').update({
        rating: editRating,
        comment: editComment.trim() || null,
        drink_age: clampDrinkAge(editAge),
        updated_at: new Date().toISOString(),
      }).eq('id', editingId);

      // "MON CARNET" (showAgePanel) est lui-même une <Modal> — en ouvrir une 2e par-dessus
      // (l'alerte de succès, ou la notification de badge, toutes deux basées sur <Modal>)
      // sans fermer la première fige l'app sur iOS (deux Modal natives superposées). On
      // ferme donc systématiquement ce panneau avant tout <Modal> imbriqué ci-dessous.
      if (error) { setShowAgePanel(false); setEditingId(null); showAlert(t('error'), error.message); return; }

      // Pas de checkAndAwardBadges() ici volontairement : modifier une note existante ne
      // doit jamais faire gagner un nouveau badge (notamment le badge anniversaire — éditer
      // une note le jour de son anniversaire ne doit pas compter, seul un vrai ajout compte).
      try {
        // withTimeout : sans borne, un réseau qui pend ici laissait saving=true à vie sur ce
        // panneau — audit résilience réseau du 10/09/2026.
        await withTimeout(checkAndAwardMonthlyQuests(user.id, worldSlug), 15000);
      } catch { /* quêtes non critiques */ }
      setEditingId(null);
      await loadAll();
      showPanelToast(t('ratingUpdatedMsg'));
    } catch { setShowAgePanel(false); setEditingId(null); showAlert(t('error'), t('saveError')); }
    finally { setSaving(false); }
  }

  async function handleAddAgeRating() {
    if (!user) return;
    if (isFormatable && !panelFormat) {
      showPanelToast(t('formatRequiredMsg'));
      return;
    }
    setSaving(true);
    try {
      const { error } = await supabase.from('user_ratings').insert({
        user_id: user.id, drink_id: drinkId, rating: panelRating,
        drink_age: isAgeable ? clampDrinkAge(panelAge) : null,
        format: isFormatable ? panelFormat : null,
        updated_at: new Date().toISOString(),
      });
      // Même piège que handleSaveEdit ci-dessus : showAgePanel est une <Modal>, en ouvrir
      // une 2e (l'alerte d'erreur) par-dessus fige l'app sur iOS — on la ferme d'abord.
      if (error) { setShowAgePanel(false); showAlert(t('error'), error.message); return; }
      setPanelAge(''); setPanelRating(0); setPanelFormat(null);
      await loadAll();
      showPanelToast(t('formatAddedMsg'));
    } catch { setShowAgePanel(false); showAlert(t('error'), t('recordError')); }
    finally { setSaving(false); }
  }

  async function handleSaveComment() {
    const mainRating = ratings[0];
    if (!mainRating) return;
    if (!panelComment.trim()) {
      showPanelToast(t('emptyCommentMsg'));
      return;
    }
    const wasEdit = ratings.some(r => r.comment);
    setSaving(true);
    try {
      const { error } = await supabase.from('user_ratings').update({
        comment: panelComment.trim() || null, updated_at: new Date().toISOString(),
      }).eq('id', mainRating.id);
      // "MON CARNET" (showAgePanel) est une <Modal> — en ouvrir une 2e (l'alerte de
      // confirmation) par-dessus sans fermer la première fige/plante l'app sur iOS.
      if (error) { setShowAgePanel(false); showAlert(t('error'), error.message); return; }
      setShowAgePanel(false);
      await loadAll();
      showAlert(t('thanksExcl'), wasEdit ? t('commentUpdatedMsg') : t('commentAddedMsg'));
    } catch { setShowAgePanel(false); showAlert(t('error'), t('recordError')); }
    finally { setSaving(false); }
  }

  async function handleRemoveFromCollection() {
    // saving sert aussi de verrou anti-double-tap ici : TaverneAlertContext ferme la modale
    // de confirmation AVANT d'exécuter onPress, donc l'écran redevient interactif pendant que
    // le RPC tourne encore — sans ce garde, retaper "Retirer" relance un second appel
    // concurrent (double décrément XP), et le goBack() capturé dans la closure peut dépiler
    // un écran sans rapport si l'utilisateur a déjà navigué ailleurs entretemps.
    if (!user || saving) return;
    // Même piège que handleDeleteRating ci-dessus : fermer showAgePanel avant d'ouvrir la
    // confirmation, sinon deux <Modal> superposées figent l'app sur iOS.
    setShowAgePanel(false);
    showAlert(t('removeFromCollectionTitle'), t('removeFromCollectionMsg'), [
      { text: t('cancel'), style: 'cancel', onPress: () => setShowAgePanel(true) },
      { text: t('removeFromCollectionTitle'), style: 'destructive', onPress: async () => {
        setSaving(true);
        try {
          const weeklyBonus = await wasWeeklyRewarded(worldSlug, drinkId, user.id);
          const xpToRemove = 50 + (weeklyBonus ? 30 : 0);
          // withTimeout : ce bloc tourne sous le verrou anti-double-tap `saving` — sans borne,
          // un réseau qui pend ici laissait saving=true à vie. Audit du 10/09/2026.
          const { error: rpcErr } = await withTimeout(supabase.rpc('remove_drink_from_collection', {
            p_drink_id: drinkId,
            p_world_slug: worldSlug,
            p_xp_to_remove: xpToRemove,
          }), 15000);
          if (rpcErr) { showAlert(t('error'), t('removeGenericError')); return; }
          if (weeklyBonus) await clearWeeklyReward(worldSlug, drinkId, user.id);
          logXP(user.id, worldSlug, -xpToRemove, 'remove_collect');
          try { await withTimeout(revokeMonthlyQuestXPIfNeeded(user.id, worldSlug), 15000); await withTimeout(checkAndRevokeBadges(user.id, worldSlug), 15000); } catch { /* non critique */ }
          setShowAgePanel(false);
          navigation.goBack();
        } catch { showAlert(t('error'), t('removeGenericError')); }
        finally { setSaving(false); }
      }},
    ]);
  }

  async function handleDeleteRating(id: string) {
    if (saving) return; // même verrou anti-double-tap que handleRemoveFromCollection
    const isLast = ratings.length === 1;
    // showAgePanel est une <Modal> — ouvrir la confirmation (elle aussi une <Modal>) par-
    // dessus sans la fermer d'abord fige l'app sur iOS (deux Modal natives superposées),
    // au point que même le bouton "Supprimer" de la confirmation ne réagit plus. On ferme
    // le panneau avant, et on le rouvre si l'utilisateur annule ou si la suppression garde
    // la boisson dans la collection (elle ne se rouvre pas quand on navigue en arrière).
    setShowAgePanel(false);
    showAlert(t('deleteTastingTitle'), isLast ? t('deleteTastingLastMsg') : t('deleteTastingMsg'), [
      { text: t('cancel'), style: 'cancel', onPress: () => setShowAgePanel(true) },
      { text: t('deleteBtn'), style: 'destructive', onPress: async () => {
        setSaving(true);
        try {
          if (isLast && user) {
            // isLast => cette note est la seule pour cette boisson : supprimer par
            // (user, drinkId) via le RPC atomique équivaut à supprimer par son id.
            const weeklyBonus = await wasWeeklyRewarded(worldSlug, drinkId, user.id);
            const xpToRemove = 50 + (weeklyBonus ? 30 : 0);
            // withTimeout : même raison que handleRemoveFromCollection ci-dessus.
            const { error: rpcErr } = await withTimeout(supabase.rpc('remove_drink_from_collection', {
              p_drink_id: drinkId,
              p_world_slug: worldSlug,
              p_xp_to_remove: xpToRemove,
            }), 15000);
            if (rpcErr) { showAlert(t('error'), t('removeGenericError')); return; }
            if (weeklyBonus) await clearWeeklyReward(worldSlug, drinkId, user.id);
            logXP(user.id, worldSlug, -xpToRemove, 'remove_collect');
            try { await withTimeout(revokeMonthlyQuestXPIfNeeded(user.id, worldSlug), 15000); await withTimeout(checkAndRevokeBadges(user.id, worldSlug), 15000); } catch { /* non critique */ }
            navigation.goBack();
          } else {
            const { error: delErr } = await supabase.from('user_ratings').delete().eq('id', id);
            if (delErr) { showAlert(t('error'), t('removeGenericError')); return; }
            await loadAll();
            setShowAgePanel(true);
          }
        } catch { showAlert(t('error'), t('removeGenericError')); }
        finally { setSaving(false); }
      }},
    ]);
  }

  async function handleSaveNew() {
    if (!user) return;
    if (isFormatable && !newFormat) { showAlert(t('formatRequired'), t('formatRequiredMsg')); return; }

    setSaving(true);
    try {
      const { error } = await supabase.from('user_ratings').insert({
        user_id: user.id,
        drink_id: drinkId,
        rating: newRating,
        comment: newComment.trim() || null,
        drink_age: isAgeable ? clampDrinkAge(newAge) : null,
        format: isFormatable ? newFormat : null,
        updated_at: new Date().toISOString(),
      });

      if (error) { showAlert(t('error'), error.message); return; }

      const isFirstRating = ratings.length === 0;
      let earnedBadges: Badge[] = [];
      try {
        // withTimeout : cf. commentaire de handleSaveEdit plus haut.
        await withTimeout(checkAndAwardQuests(user.id, worldSlug, drinkId, isFirstRating), 15000);
        await withTimeout(checkAndAwardMonthlyQuests(user.id, worldSlug), 15000);
        earnedBadges = await withTimeout(checkAndAwardBadges(), 15000);
      } catch { /* quêtes/badges non critiques */ }
      setAddingNew(false);
      setNewRating(0); setNewComment(''); setNewAge(''); setNewFormat(null);
      await loadAll();
      if (earnedBadges.length > 0) showBadge(earnedBadges);
      else showAlert(t('saved'), t('ratingAdded'));
    } catch { showAlert(t('error'), t('saveError')); }
    finally { setSaving(false); }
  }

  async function checkAndAwardBadges(): Promise<Badge[]> {
    if (!user) return [];
    try {

    const { data: worldData } = await supabase.from('worlds').select('id').eq('slug', worldSlug).single();
    if (!worldData) return [];

    const [
      { data: worldRatings },
      { data: allWorldsData },
      { data: badges },
      { data: earnedBadges },
      { data: profile },
      { count: loginDaysCount },
    ] = await Promise.all([
      supabase.from('user_ratings').select('drink_id, drinks!inner(world_id, style_category, country)')
        .eq('user_id', user.id).eq('drinks.world_id', worldData.id),
      supabase.from('user_ratings').select('drink_id, drinks(world_id)').eq('user_id', user.id),
      supabase.from('badges').select('*'),
      supabase.from('user_badges').select('badge_id').eq('user_id', user.id),
      supabase.from('profiles').select('birth_date, country').eq('id', user.id).single(),
      // world_slug filtré (pas juste user_id) : user_login_days est indexé par monde, sans ce
      // filtre "app_visits" comptait les visites cumulées des 3 mondes au lieu d'un seul,
      // débloquant le badge "100 jours" en ~34 jours réels — audit du 10/09/2026.
      supabase.from('user_login_days').select('*', { count: 'exact', head: true }).eq('user_id', user.id).eq('world_slug', worldSlug),
    ]);

    const earnedIds = new Set(earnedBadges?.map((b) => b.badge_id) ?? []);
    const newlyEarned: Badge[] = [];
    const rc = new Set((worldRatings ?? []).map((r: any) => r.drink_id)).size;
    const uniqueWorlds = new Set((allWorldsData ?? []).map((r: any) => r.drinks?.world_id).filter(Boolean)).size;
    // style_category (pas type) : type est du texte libre quasi unique par produit, ce qui
    // rendait ce badge trivialement obtenable — audit du 10/09/2026.
    const uniqueStyles = new Set((worldRatings ?? []).map((r: any) => r.drinks?.style_category).filter(Boolean)).size;
    const uniqueCountries = new Set((worldRatings ?? []).map((r: any) => normalizeCountry(r.drinks?.country)).filter(Boolean)).size;
    const loginDays = loginDaysCount ?? 0;
    const birthDate: string | null = (profile as any)?.birth_date ?? null;
    const isBirthday = (() => {
      if (!birthDate) return false;
      const today = new Date();
      const birth = new Date(birthDate);
      return today.getMonth() === birth.getMonth() && today.getDate() === birth.getDate();
    })();

    // .includes() (pas .endsWith()) pour matcher aussi les badges pays comme "badge11_beer_belge"
    // (audit du 10/09/2026 : .endsWith('_beer') excluait ces badges en "_belge", les rendant
    // injouables), même convention que QuestsScreen.tsx/BadgesScreen.tsx.
    const worldBadges = (badges ?? []).filter((b: any) => b.icon.includes(`_${worldSlug}`));

    for (const badge of worldBadges) {
      if (earnedIds.has(badge.id)) continue;
      let earned = false;
      switch (badge.trigger_type) {
        case 'ratings_given':      earned = rc >= badge.trigger_value; break;
        case 'worlds_explored':    earned = uniqueWorlds >= badge.trigger_value; break;
        case 'unique_styles':      earned = uniqueStyles >= badge.trigger_value; break;
        case 'unique_countries':   earned = uniqueCountries >= badge.trigger_value; break;
        case 'home_country': {
          const filterCountry: string | null = (badge as any).filter_country ?? null;
          const userCountry: string | null = (profile as any)?.country ?? null;
          // Un badge lié à un pays précis (ex. Belgique) n'est réservé qu'aux utilisateurs
          // de ce pays — sinon il serait débloqué en base sans jamais s'afficher (filtré à l'affichage).
          // normalizeCountry (au lieu d'un simple .toLowerCase()) pour rester cohérent avec
          // checkAndRevokeBadges (questRewards.ts), qui utilise déjà cette normalisation —
          // sinon un badge attribué ici pouvait ne jamais être révoqué là-bas (ou l'inverse)
          // si le pays était écrit différemment (accents, FR/EN...).
          if (filterCountry && normalizeCountry(filterCountry) !== normalizeCountry(userCountry)) break;
          const targetCountry = normalizeCountry(filterCountry ?? userCountry);
          if (!targetCountry) break;
          const homeDrinks = new Set(
            (worldRatings ?? [])
              .filter((r: any) => r.drink_id && normalizeCountry(r.drinks?.country) === targetCountry)
              .map((r: any) => r.drink_id)
          );
          earned = homeDrinks.size >= badge.trigger_value;
          break;
        }
        case 'all_worlds_ratings': {
          const wCounts = new Map<string, Set<string>>();
          (allWorldsData ?? []).forEach((r: any) => {
            const wid = r.drinks?.world_id;
            if (wid && r.drink_id) {
              if (!wCounts.has(wid)) wCounts.set(wid, new Set());
              wCounts.get(wid)!.add(r.drink_id);
            }
          });
          earned = wCounts.size >= 3 && [...wCounts.values()].every(s => s.size >= badge.trigger_value);
          break;
        }
        case 'birthday':           earned = isBirthday; break;
        case 'app_visits':         earned = loginDays >= badge.trigger_value; break;
      }
      if (earned) {
        const { error: badgeErr } = await supabase.from('user_badges').insert({ user_id: user.id, badge_id: badge.id });
        if (!badgeErr) {
          earnedIds.add(badge.id);
          newlyEarned.push(badge as Badge);
        }
      }
    }
    return newlyEarned;
    } catch {
      return [];
    }
  }

  if (loadError) {
    return (
      <LinearGradient colors={theme.gradient} style={{ flex: 1, justifyContent: 'center', alignItems: 'center', gap: 16 }}>
        <Text style={{ color: theme.textMuted, fontSize: 16, textAlign: 'center', paddingHorizontal: 32 }}>{t('cannotLoadDrinkMsg')}</Text>
        <TouchableOpacity onPress={() => navigation.goBack()} style={{ backgroundColor: theme.secondary, borderRadius: 10, paddingVertical: 13, paddingHorizontal: 32 }}>
          <Text style={{ color: '#1A0E05', fontSize: 15, fontWeight: 'bold' }}>{t('back')}</Text>
        </TouchableOpacity>
      </LinearGradient>
    );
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
        <ScrollView ref={pageScrollRef} contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
            <Text style={[styles.backText, { color: theme.text }]}>{t('back')}</Text>
          </TouchableOpacity>

          {/* Fiche boisson */}
          <View style={[styles.card, { backgroundColor: theme.card }]}>
            <Text style={[styles.drinkName, { color: theme.text }]}>{drink.name}</Text>
            <Text style={[styles.drinkMeta, { color: theme.primary }]}>
              {[
                // Le nom brut en base contient déjà "Brasserie X"/"Distillerie X" en français
                // (stripGenericProducerPrefix le retire) — on rajoute ici le mot traduit selon
                // la langue de l'app plutôt que de le laisser figé en français. Demandé le
                // 10/09/2026.
                (() => {
                  const producer = stripGenericProducerPrefix(drink.brewery || drink.brand);
                  if (!producer) return null;
                  const label = cap(t(worldSlug === 'beer' ? 'brewery' : 'distillery'));
                  return `${label} ${producer}`;
                })(),
                translateBeerType(drink.type, lang),
                translateCountry(drink.country, lang),
                drink.abv != null ? `${drink.abv}°` : null,
              ].filter(Boolean).join(' · ')}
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
                    <Text style={[styles.ratingColCount, { color: theme.textMuted }]}>{t(communityCount === 1 ? 'reviewsCountOne' : 'reviewsCountOther').replace('{count}', String(communityCount))}</Text>
                  </>
                ) : (
                  <Text style={[styles.ratingColEmpty, { color: theme.textMuted }]}>—</Text>
                )}
              </View>
            </View>
          )}

          {/* Bouton "Mon carnet" — remplace l'ancien affordance (petite flèche "›" sur "Ma
              note", peu visible) par un vrai bouton, demandé le 08/09/2026. */}
          {ratings.length > 0 && !viewOnly && (
            <TouchableOpacity
              style={[styles.saveButton, { backgroundColor: theme.primary, marginBottom: verticalScale(16) }]}
              onPress={() => { setPanelComment(ratings.find(r => r.comment)?.comment ?? ''); setPanelFormat(null); setPanelRating(0); setPanelAge(''); setEditingId(null); setShowAgePanel(true); }}
              activeOpacity={0.8}
            >
              <Text style={styles.saveButtonText}>{isFormatable ? t('addFormatBtn') : t('addAgeBtn')}</Text>
            </TouchableOpacity>
          )}

          {/* Avis de la communauté */}
          {communityComments.length > 0 && (
            <View style={[styles.card, { backgroundColor: theme.card }]}>
              <Text style={[styles.sectionTitle, { color: theme.text }]}>
                {t('communityReviews') ?? 'Avis de la communauté'}
              </Text>
              {communityComments.map((item, i) => {
                const isOwn = !!user && item.user_id === user.id;
                const displayRating = Number(item.rating);
                return (
                <View key={i} style={[styles.communityComment, i < communityComments.length - 1 && { borderBottomWidth: 1, borderBottomColor: theme.primary + '20' }]}>
                  <View style={{ flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 6 }}>
                    <View>
                      {item.pseudo ? (
                        <Text style={{ color: theme.primary, fontSize: 12, fontFamily: 'Cinzel-Bold', marginBottom: 4 }}>{item.pseudo}</Text>
                      ) : null}
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                        <StarRow rating={displayRating} color={theme.primary} size={13} />
                        <Text style={{ color: theme.primary, fontSize: 12, fontFamily: 'Cinzel-Bold' }}>
                          {displayRating.toFixed(1)}/5
                        </Text>
                      </View>
                    </View>
                    <View style={{ alignItems: 'flex-end', gap: 6 }}>
                      {isOwn ? (
                        <TouchableOpacity onPress={handleDeleteOwnComment} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }} accessibilityRole="button" accessibilityLabel={t('deleteBtn')}>
                          <Text style={{ color: '#CC4444', fontSize: 16, fontWeight: 'bold' }}>✕</Text>
                        </TouchableOpacity>
                      ) : (
                        <TouchableOpacity onPress={() => handleReport(item)} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
                          <Text style={{ color: '#CC4444', fontSize: 11, fontFamily: 'Cinzel' }}>{t('reportBtn')}</Text>
                        </TouchableOpacity>
                      )}
                      <Text style={{ color: theme.textMuted, fontSize: 11 }}>
                        {/* lang explicite (comme BadgesScreen.tsx) : sans ça, la locale du
                            téléphone décide du format (ex. M/D/YYYY sur un iPhone réglé en
                            anglais US), incohérent avec le JJ/MM/AAAA utilisé partout ailleurs
                            dans l'app. */}
                        {item.created_at ? new Date(item.created_at).toLocaleDateString(lang, { day: '2-digit', month: 'short', year: 'numeric' }) : ''}
                      </Text>
                    </View>
                  </View>
                  <Text style={[styles.commentText, { color: theme.text }]}>{item.comment}</Text>
                </View>
                );
              })}
            </View>
          )}


          {/* Formulaire nouvelle note (première dégustation uniquement) */}
          {addingNew && !viewOnly && (
            <View style={[styles.card, { backgroundColor: theme.card }]}>
              <Text style={[styles.sectionTitle, { color: theme.text }]}>{t('yourRating')}</Text>
              {isFormatable && (
                <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap', marginBottom: 12 }}>
                  {ALL_FORMATS.map(f => (
                    <TouchableOpacity
                      key={f}
                      onPress={() => setNewFormat(newFormat === f ? null : f)}
                      style={{ borderWidth: 1.5, borderRadius: 10, paddingVertical: 8, paddingHorizontal: 14, borderColor: newFormat === f ? theme.primary : theme.secondary, backgroundColor: newFormat === f ? theme.primary + '25' : 'transparent' }}
                    >
                      <Text style={{ color: newFormat === f ? theme.primary : theme.textMuted, fontFamily: 'Cinzel', fontSize: 13 }}>{formatLabel(f, t)}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              )}
              {isAgeable && (
                <>
                  <Text style={[styles.sectionTitle, { color: theme.text, marginBottom: 8 }]}>{t('drinkAgeLabel') ?? 'Âge'}</Text>
                  <TextInput
                    style={{ borderWidth: 1.5, borderRadius: moderateScale(10), borderColor: theme.secondary, color: theme.text, paddingVertical: verticalScale(8), paddingHorizontal: scale(12), fontSize: moderateScale(14, 0.3), marginBottom: verticalScale(16), backgroundColor: theme.background }}
                    placeholder={t('drinkAgePh') ?? 'Âge (ans)'}
                    placeholderTextColor={theme.textMuted}
                    value={newAge}
                    onChangeText={setNewAge}
                    keyboardType="numeric"
                    maxLength={3}
                  />
                </>
              )}
              <StarRow rating={newRating} onRate={setNewRating} color={theme.primary} scrollRef={pageScrollRef} />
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
                <TouchableOpacity style={styles.cancelNew} onPress={() => { setAddingNew(false); setNewRating(0); setNewComment(''); setNewAge(''); setNewFormat(null); }}>
                  <Text style={{ color: theme.textMuted, fontSize: 14 }}>{t('cancel')}</Text>
                </TouchableOpacity>
              )}
            </View>
          )}

        </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>

      {/* Modal panneau "Ma note" */}
      <Modal visible={showAgePanel} transparent animationType="slide" onRequestClose={() => { setShowAgePanel(false); setEditingId(null); }}>
        {/* Un <Modal> RN se monte dans une fenêtre native séparée, hors de portée du
            GestureHandlerRootView global (App.tsx) — sans celui-ci, le geste de glissé sur les
            étoiles ne répond pas du tout à l'intérieur d'une Modal. */}
        <GestureHandlerRootView style={{ flex: 1 }}>
          <TouchableOpacity style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.55)' }} activeOpacity={1} onPress={() => { setShowAgePanel(false); setEditingId(null); }} />
          {/* En édition d'un format précis (ou ajout d'un nouveau format), la fenêtre est
              centrée (petite carte flottante) plutôt qu'ancrée en bas comme la liste
              principale — sans ce même traitement pour l'ajout, ce dernier héritait sur
              Android du minHeight:'68%' de la feuille du bas, la rendant bien plus grande
              que sur iOS (qui n'a pas ce minHeight) — signalé le 06/09/2026. */}
          <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1, justifyContent: (editingId || (isFormatable && panelFormat)) ? 'center' : 'flex-end' }}>
          <View style={(editingId || (isFormatable && panelFormat))
            ? { backgroundColor: theme.card, borderRadius: moderateScale(20), padding: Platform.OS === 'android' ? moderateScale(14) : moderateScale(20), marginHorizontal: scale(24), maxHeight: '80%' }
            : { backgroundColor: theme.card, borderTopLeftRadius: moderateScale(20), borderTopRightRadius: moderateScale(20), padding: Platform.OS === 'android' ? moderateScale(14) : moderateScale(20), paddingTop: Platform.OS === 'android' ? moderateScale(2) : moderateScale(20), paddingBottom: Platform.OS === 'android' ? moderateScale(24) : moderateScale(40), maxHeight: Platform.OS === 'android' ? '95%' : '80%', minHeight: Platform.OS === 'android' ? '68%' : undefined }
          }>
          {/* En-tête */}
          <View style={{ marginBottom: Platform.OS === 'android' ? verticalScale(8) : verticalScale(16) }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: Platform.OS === 'android' ? verticalScale(4) : verticalScale(8) }}>
              <Text style={{ color: theme.text, fontSize: Platform.OS === 'android' ? moderateScale(11, 0.3) : moderateScale(14, 0.3), fontFamily: 'Cinzel-Bold' }}>{t('myJournalTitle')}</Text>
              <TouchableOpacity onPress={() => { setShowAgePanel(false); setEditingId(null); }} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }} accessibilityRole="button" accessibilityLabel={t('closeAction')}>
                <Text style={{ color: theme.textMuted, fontSize: moderateScale(20, 0.3) }}>✕</Text>
              </TouchableOpacity>
            </View>
            {ratings.length > 0 && (
              <View
                onLayout={(e) => setAvgRowBottom(e.nativeEvent.layout.y + e.nativeEvent.layout.height)}
                style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: moderateScale(6), marginTop: verticalScale(10) }}
              >
                <Text style={{ color: theme.primary, fontSize: Platform.OS === 'android' ? moderateScale(18, 0.3) : moderateScale(24, 0.3), fontFamily: 'Cinzel-Bold', lineHeight: Platform.OS === 'android' ? verticalScale(22) : verticalScale(28) }}>
                  {(ratings.reduce((s, r) => s + r.rating, 0) / ratings.length).toFixed(1)}
                </Text>
                <Text style={{ color: theme.primary, fontSize: Platform.OS === 'android' ? moderateScale(16, 0.3) : moderateScale(20, 0.3), lineHeight: Platform.OS === 'android' ? verticalScale(22) : verticalScale(28) }}>★</Text>
              </View>
            )}
            {/* Confirmation superposée à la page (pas une 2e <Modal>, qui figerait iOS) : reste
                visible sans jamais fermer/rouvrir le panneau "Mon carnet", et positionnée en
                absolu (mesure dynamique via onLayout ci-dessus) pour ne jamais agrandir la
                fenêtre à l'affichage — demandé le 06/09/2026. */}
            {panelToast && (
              <View style={{ position: 'absolute', top: avgRowBottom + verticalScale(2), left: 0, right: 0, zIndex: 50, backgroundColor: theme.primary, borderRadius: moderateScale(10), paddingVertical: Platform.OS === 'android' ? moderateScale(4) : moderateScale(8), paddingHorizontal: moderateScale(14), alignItems: 'center' }}>
                <Text style={{ color: '#0D0A05', fontFamily: 'Cinzel-Bold', fontSize: moderateScale(12, 0.3) }}>{panelToast}</Text>
              </View>
            )}
          </View>

          <ScrollView ref={panelScrollRef} showsVerticalScrollIndicator={false}>
            {editingId ? (() => {
              // Édition d'un format précis : on n'affiche QUE ses informations (nom, note,
              // étoiles, commentaire) — pas la liste des autres formats, ni "Ajouter un
              // format", ni le commentaire partagé, pour ne pas mélanger les infos de
              // plusieurs formats sur le même écran (demandé le 06/09/2026).
              const r = ratings.find(rr => rr.id === editingId);
              if (!r) return null;
              return (
                <View style={{ paddingVertical: verticalScale(6) }}>
                  <Text style={{ color: theme.primary, fontSize: Platform.OS === 'android' ? moderateScale(15, 0.3) : moderateScale(18, 0.3), fontFamily: 'Cinzel-Bold', textAlign: 'center', letterSpacing: 0.5, textTransform: 'uppercase', marginTop: Platform.OS === 'android' ? 0 : verticalScale(-6), marginBottom: Platform.OS === 'android' ? verticalScale(-2) : verticalScale(14) }}>
                    {isFormatable
                      ? (r.format ? formatLabel(r.format, t) : '—')
                      : (r.drink_age ? `${r.drink_age} ${t('drinkAgeLabel').toLowerCase()}` : '—')}
                  </Text>
                  {isAgeable && (
                    <TextInput
                      style={{ borderWidth: 1.5, borderRadius: moderateScale(10), borderColor: theme.secondary, color: theme.text, paddingVertical: verticalScale(8), paddingHorizontal: scale(12), fontSize: moderateScale(14, 0.3), marginBottom: verticalScale(10), backgroundColor: theme.background }}
                      placeholder={t('drinkAgePh') ?? 'Âge (ans)'}
                      placeholderTextColor={theme.textMuted}
                      value={editAge}
                      onChangeText={setEditAge}
                      keyboardType="numeric"
                      maxLength={3}
                    />
                  )}
                  <View style={{ alignItems: 'center', marginBottom: Platform.OS === 'android' ? verticalScale(36) : verticalScale(16) }}>
                    <StarRow rating={editRating} onRate={setEditRating} color={theme.primary} size={Platform.OS === 'android' ? scale(32) : scale(38)} scrollRef={panelScrollRef} />
                  </View>
                  {/* Le commentaire ne se modifie que depuis "Mon commentaire" dans la fenêtre
                      principale de Mon carnet (handleSaveComment), jamais ici — demandé le
                      06/09/2026. editComment reste inchangé et réécrit tel quel par
                      handleSaveEdit ci-dessous. */}
                  <View style={{ flexDirection: 'row', gap: moderateScale(8) }}>
                    <TouchableOpacity
                      style={{ flex: 1, alignItems: 'center', padding: moderateScale(8), borderWidth: 1.5, borderRadius: moderateScale(10), borderColor: theme.secondary }}
                      onPress={() => setEditingId(null)}
                      disabled={saving}
                    >
                      <Text style={{ color: theme.textMuted, fontSize: Platform.OS === 'android' ? moderateScale(11, 0.3) : moderateScale(13, 0.3), fontFamily: 'Cinzel-Bold' }}>{t('cancel')}</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={{ flex: 1, alignItems: 'center', padding: moderateScale(8), borderWidth: 1.5, borderRadius: moderateScale(10), borderColor: theme.secondary, backgroundColor: theme.primary, opacity: saving ? 0.4 : 1 }}
                      onPress={handleSaveEdit}
                      disabled={saving}
                    >
                      <Text style={{ color: '#0D0A05', fontSize: Platform.OS === 'android' ? moderateScale(11, 0.3) : moderateScale(13, 0.3), fontFamily: 'Cinzel-Bold' }}>{saving ? t('saving') : t('saveRating')}</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              );
            })() : (isFormatable && panelFormat) ? (
              // Ajout d'un nouveau format : même carte focalisée que l'édition d'un format
              // existant (nom, note, étoiles, Annuler/Ajouter), plutôt qu'inline dans la liste
              // — demandé le 06/09/2026.
              <View style={{ paddingVertical: verticalScale(6) }}>
                <Text style={{ color: theme.primary, fontSize: Platform.OS === 'android' ? moderateScale(15, 0.3) : moderateScale(18, 0.3), fontFamily: 'Cinzel-Bold', textAlign: 'center', letterSpacing: 0.5, textTransform: 'uppercase', marginTop: Platform.OS === 'android' ? 0 : verticalScale(-6), marginBottom: Platform.OS === 'android' ? verticalScale(-2) : verticalScale(14) }}>
                  {panelFormat ? formatLabel(panelFormat, t) : ''}
                </Text>
                <View style={{ alignItems: 'center', marginBottom: Platform.OS === 'android' ? verticalScale(36) : verticalScale(16) }}>
                  <StarRow rating={panelRating} onRate={setPanelRating} color={theme.primary} size={Platform.OS === 'android' ? scale(32) : scale(38)} scrollRef={panelScrollRef} />
                </View>
                <View style={{ flexDirection: 'row', gap: moderateScale(8) }}>
                  <TouchableOpacity
                    style={{ flex: 1, alignItems: 'center', padding: moderateScale(8), borderWidth: 1.5, borderRadius: moderateScale(10), borderColor: theme.secondary }}
                    onPress={() => { setPanelFormat(null); setPanelRating(0); }}
                    disabled={saving}
                  >
                    <Text style={{ color: theme.textMuted, fontSize: Platform.OS === 'android' ? moderateScale(11, 0.3) : moderateScale(13, 0.3), fontFamily: 'Cinzel-Bold' }}>{t('cancel')}</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={{ flex: 1, alignItems: 'center', padding: moderateScale(8), borderWidth: 1.5, borderRadius: moderateScale(10), borderColor: theme.secondary, backgroundColor: theme.primary, opacity: saving ? 0.4 : 1 }}
                    onPress={handleAddAgeRating}
                    disabled={saving}
                  >
                    <Text style={{ color: '#0D0A05', fontSize: Platform.OS === 'android' ? moderateScale(11, 0.3) : moderateScale(13, 0.3), fontFamily: 'Cinzel-Bold' }}>{saving ? t('saving') : 'Ajouter'}</Text>
                  </TouchableOpacity>
                </View>
              </View>
            ) : (
            <>
            {/* Liste des dégustations */}
            {ratings.length > 0 && (
              <View style={{ marginBottom: Platform.OS === 'android' ? verticalScale(8) : verticalScale(16) }}>
                <Text style={{ color: theme.textMuted, fontSize: moderateScale(11, 0.3), fontFamily: 'Cinzel', letterSpacing: 0.5, textTransform: 'uppercase', marginBottom: Platform.OS === 'android' ? verticalScale(4) : verticalScale(8) }}>
                  {isFormatable ? '' : t('drinkAgeLabel') ?? 'Âge'}
                </Text>
                {ratings.map((r, idx) => (
                  <View key={r.id} style={{ paddingVertical: Platform.OS === 'android' ? verticalScale(4) : verticalScale(8), borderBottomWidth: idx < ratings.length - 1 ? 0.5 : 0, borderColor: theme.textMuted + '40' }}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                        <Text style={{ color: theme.primary, fontSize: Platform.OS === 'android' ? moderateScale(10, 0.3) : moderateScale(13, 0.3), fontFamily: 'Cinzel-Bold', flex: 1 }}>
                          {isFormatable
                            ? (r.format ? formatLabel(r.format, t) : '—')
                            : (r.drink_age ? `${r.drink_age} ${t('drinkAgeLabel').toLowerCase()}` : '—')}
                        </Text>
                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: moderateScale(12) }}>
                          <View style={{ flexDirection: 'row', alignItems: 'center', gap: moderateScale(6) }}>
                            <Text style={{ color: theme.primary, fontSize: Platform.OS === 'android' ? moderateScale(9, 0.3) : moderateScale(11, 0.3), fontFamily: 'Cinzel-Bold', width: scale(36), textAlign: 'right' }}>{Number(r.rating).toFixed(1)}/5</Text>
                            <View style={{ marginTop: Platform.OS === 'android' ? verticalScale(-6) : 0 }}>
                              <StarRow rating={r.rating} color={theme.primary} size={Platform.OS === 'android' ? scale(12) : scale(16)} />
                            </View>
                          </View>
                          <TouchableOpacity onPress={() => startEdit(r)} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }} style={{ marginLeft: Platform.OS === 'android' ? scale(8) : 0 }} accessibilityRole="button" accessibilityLabel={t('editBtn')}>
                            <Text style={{ color: theme.primary, fontSize: Platform.OS === 'android' ? moderateScale(12, 0.3) : moderateScale(16, 0.3) }}>✎</Text>
                          </TouchableOpacity>
                          <TouchableOpacity onPress={() => handleDeleteRating(r.id)} disabled={saving} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }} style={{ marginRight: scale(8), marginLeft: Platform.OS === 'android' ? scale(4) : 0 }} accessibilityRole="button" accessibilityLabel={t('deleteBtn')}>
                            <Text style={{ color: '#CC4444', fontSize: Platform.OS === 'android' ? moderateScale(13, 0.3) : moderateScale(18, 0.3), fontWeight: 'bold' }}>✕</Text>
                          </TouchableOpacity>
                        </View>
                    </View>
                  </View>
                ))}
              </View>
            )}

            {ratings.length > 0 && (
              <View style={{ width: '80%', height: 1, backgroundColor: theme.secondary, alignSelf: 'center', marginBottom: Platform.OS === 'android' ? verticalScale(10) : verticalScale(16) }} />
            )}

            {/* Formulaire ajout */}
            {(() => {
              const usedFormats = ratings.map(r => r.format).filter(Boolean);
              const availableFormats = ALL_FORMATS.filter(f => !usedFormats.includes(f));
              return (
            <View style={{ marginBottom: Platform.OS === 'android' ? verticalScale(10) : verticalScale(20) }}>
              <Text style={{ color: theme.textMuted, fontSize: Platform.OS === 'android' ? moderateScale(9, 0.3) : moderateScale(11, 0.3), fontFamily: 'Cinzel', letterSpacing: 0.5, textTransform: 'uppercase', textAlign: 'center', marginTop: Platform.OS === 'android' ? 0 : verticalScale(-8), marginBottom: Platform.OS === 'android' ? verticalScale(9) : verticalScale(14) }}>
                {isFormatable
                  ? (availableFormats.length === 0 ? t('noFormatAvailableLabel') : t('addFormatBtn'))
                  : t('addAgeBtn')}
              </Text>
              {isAgeable && (
                <TextInput
                  style={{ borderWidth: 1.5, borderRadius: moderateScale(10), borderColor: theme.secondary, color: theme.text, paddingVertical: verticalScale(8), paddingHorizontal: scale(12), fontSize: moderateScale(14, 0.3), marginBottom: verticalScale(12), backgroundColor: theme.background }}
                  placeholder={t('drinkAgePh') ?? 'Âge (ans)'}
                  placeholderTextColor={theme.textMuted}
                  value={panelAge}
                  onChangeText={setPanelAge}
                  keyboardType="numeric"
                  maxLength={3}
                />
              )}
              {isFormatable && (() => {
                const available = availableFormats;
                if (available.length === 0) return null;
                // Taper un format ouvre directement la carte dédiée (note + Annuler/Ajouter),
                // plus besoin de bascule ici puisque les étoiles ne s'affichent plus dans cette
                // section — demandé le 06/09/2026.
                return (
                  <View style={{ flexDirection: 'row', gap: moderateScale(16), flexWrap: 'wrap', justifyContent: 'center' }}>
                    {available.map(f => (
                      <TouchableOpacity
                        key={f}
                        onPress={() => { setPanelFormat(f); setPanelRating(0); }}
                        style={{ borderWidth: 1.5, borderRadius: moderateScale(10), paddingVertical: Platform.OS === 'android' ? moderateScale(5) : moderateScale(8), paddingHorizontal: Platform.OS === 'android' ? moderateScale(10) : moderateScale(14), borderColor: theme.secondary, backgroundColor: theme.primary }}
                      >
                        <Text style={{ color: '#0D0A05', fontFamily: 'Cinzel', fontSize: Platform.OS === 'android' ? moderateScale(10, 0.3) : moderateScale(13, 0.3) }}>{formatLabel(f, t)}</Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                );
              })()}
              {isAgeable && (
                <>
                  <View style={{ alignItems: 'center', marginBottom: verticalScale(12) }}>
                    <StarRow rating={panelRating} onRate={setPanelRating} color={theme.primary} scrollRef={panelScrollRef} />
                  </View>
                  <TouchableOpacity
                    style={[styles.saveButton, { backgroundColor: theme.primary, opacity: saving ? 0.4 : 1 }]}
                    onPress={handleAddAgeRating}
                    disabled={saving}
                  >
                    <Text style={styles.saveButtonText}>{saving ? t('saving') : t('addDrink') ?? 'Ajouter'}</Text>
                  </TouchableOpacity>
                </>
              )}
            </View>
              );
            })()}

            <View style={{ width: '80%', height: 1, backgroundColor: theme.secondary, alignSelf: 'center', marginBottom: Platform.OS === 'android' ? verticalScale(10) : verticalScale(16) }} />

            {/* Commentaire partagé */}
            <View>
              <Text style={{ color: theme.textMuted, fontSize: Platform.OS === 'android' ? moderateScale(9, 0.3) : moderateScale(11, 0.3), fontFamily: 'Cinzel', letterSpacing: 0.5, textTransform: 'uppercase', textAlign: 'center', marginTop: Platform.OS === 'android' ? 0 : verticalScale(-8), marginBottom: verticalScale(10) }}>
                {t('yourComment') ?? 'Mon commentaire'}
              </Text>
              <TextInput
                style={[styles.commentInput, { color: theme.text, borderColor: theme.secondary, backgroundColor: theme.background }]}
                placeholder={t('commentPlaceholder')}
                placeholderTextColor={theme.textMuted}
                value={panelComment}
                onChangeText={setPanelComment}
                multiline
                numberOfLines={4}
                onFocus={() => setTimeout(() => panelScrollRef.current?.scrollToEnd({ animated: true }), 100)}
              />
              <TouchableOpacity
                style={[styles.saveButton, { backgroundColor: theme.primary, opacity: saving ? 0.6 : 1 }]}
                onPress={handleSaveComment}
                disabled={saving || ratings.length === 0}
              >
                <Text style={styles.saveButtonText}>{saving ? t('saving') : ratings.some(r => r.comment) ? t('editMyCommentBtn') : t('addMyCommentBtn')}</Text>
              </TouchableOpacity>
            </View>

            {/* Retirer de la collection */}
            {ratings.length > 0 && (
              <TouchableOpacity
                style={{ marginTop: verticalScale(8), marginBottom: verticalScale(16), alignItems: 'center', padding: moderateScale(10) }}
                onPress={handleRemoveFromCollection}
                disabled={saving}
              >
                <Text style={{ color: '#CC4444', fontSize: Platform.OS === 'android' ? moderateScale(10, 0.3) : moderateScale(13, 0.3), fontFamily: 'Cinzel' }}>{t('removeFromCollectionBtn')}</Text>
              </TouchableOpacity>
            )}
            </>
            )}
          </ScrollView>
          </View>
          </KeyboardAvoidingView>
        </GestureHandlerRootView>
      </Modal>


    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  safe: { flex: 1 },
  scroll: { padding: scale(20), paddingBottom: verticalScale(40) },
  backButton: { marginBottom: verticalScale(16) },
  backText: { fontSize: Platform.OS === 'android' ? moderateScale(13, 0.3) : moderateScale(16, 0.3) },
  card: { borderRadius: moderateScale(16), padding: moderateScale(14), marginBottom: verticalScale(10) },
  drinkName: { fontSize: Platform.OS === 'android' ? moderateScale(17, 0.3) : moderateScale(21, 0.3), fontWeight: 'bold', marginBottom: verticalScale(5) },
  drinkMeta: { fontSize: Platform.OS === 'android' ? moderateScale(10, 0.3) : moderateScale(12, 0.3), fontWeight: '600', marginBottom: verticalScale(10) },
  description: { fontSize: Platform.OS === 'android' ? moderateScale(11, 0.3) : moderateScale(13, 0.3), lineHeight: Platform.OS === 'android' ? verticalScale(16) : verticalScale(19) },
  sectionTitle: { fontSize: Platform.OS === 'android' ? moderateScale(11, 0.3) : moderateScale(13, 0.3), fontWeight: '600', marginBottom: verticalScale(10) },
  ratingTitleRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: verticalScale(10) },
  drinkAge: { fontSize: Platform.OS === 'android' ? moderateScale(10, 0.3) : moderateScale(12, 0.3), fontWeight: '600', fontStyle: 'italic' },
  commentInput: { borderWidth: 1, borderRadius: moderateScale(10), padding: moderateScale(10), fontSize: Platform.OS === 'android' ? moderateScale(11, 0.3) : moderateScale(13, 0.3), minHeight: verticalScale(80), textAlignVertical: 'top', marginBottom: verticalScale(12) },
  commentView: { borderLeftWidth: 3, paddingLeft: scale(10), paddingVertical: verticalScale(5), marginBottom: verticalScale(12) },
  commentText: { fontSize: Platform.OS === 'android' ? moderateScale(11, 0.3) : moderateScale(13, 0.3), lineHeight: Platform.OS === 'android' ? verticalScale(16) : verticalScale(19), fontStyle: 'italic' },
  saveButton: { borderRadius: moderateScale(12), padding: Platform.OS === 'android' ? moderateScale(8) : moderateScale(11), alignItems: 'center', borderWidth: 1.5, borderColor: '#8B6914' },
  saveButtonText: { color: '#0D0A05', fontWeight: 'bold', fontSize: Platform.OS === 'android' ? moderateScale(11, 0.3) : moderateScale(13, 0.3) },
  cancelNew: { marginTop: verticalScale(8), alignItems: 'center', padding: moderateScale(6) },
  ratingCol: { flex: 1, alignItems: 'center', paddingVertical: verticalScale(3) },
  ratingColLabel: { fontSize: Platform.OS === 'android' ? moderateScale(8, 0.3) : moderateScale(10, 0.3), fontFamily: 'Cinzel', letterSpacing: 0.5, marginBottom: verticalScale(5), textTransform: 'uppercase', textAlign: 'center' },
  ratingColValue: { fontSize: Platform.OS === 'android' ? moderateScale(17, 0.3) : moderateScale(22, 0.3), fontFamily: 'Cinzel-Bold', lineHeight: Platform.OS === 'android' ? verticalScale(21) : verticalScale(26), textAlign: 'center' },
  ratingColStar: { fontSize: Platform.OS === 'android' ? moderateScale(10, 0.3) : moderateScale(13, 0.3), lineHeight: Platform.OS === 'android' ? verticalScale(14) : verticalScale(17), letterSpacing: 2, marginTop: verticalScale(2), includeFontPadding: false } as any,
  ratingColCount: { fontSize: Platform.OS === 'android' ? moderateScale(11, 0.3) : moderateScale(14, 0.3), marginTop: verticalScale(12) },
  ratingColEmpty: { fontSize: Platform.OS === 'android' ? moderateScale(14, 0.3) : moderateScale(18, 0.3), marginTop: verticalScale(3) },
  ratingColDivider: { width: 1, marginVertical: verticalScale(4) },
  communityComment: { paddingVertical: verticalScale(10) },
  addAgeBtn: { borderWidth: 1, borderRadius: moderateScale(12), padding: moderateScale(11), alignItems: 'center', marginBottom: verticalScale(12) },
  addAgeBtnText: { fontWeight: '600', fontSize: moderateScale(12, 0.3) },
  ageInputRow: { flexDirection: 'row', alignItems: 'center', gap: moderateScale(10), marginBottom: verticalScale(12) },
  ageLabel: { fontSize: Platform.OS === 'android' ? moderateScale(10, 0.3) : moderateScale(12, 0.3), fontWeight: '600', fontFamily: 'Cinzel' },
  ageInput: { borderWidth: 1.5, borderRadius: moderateScale(8), paddingVertical: verticalScale(5), paddingHorizontal: scale(10), fontSize: Platform.OS === 'android' ? moderateScale(10, 0.3) : moderateScale(12, 0.3), minWidth: scale(70), textAlign: 'center' },
});
