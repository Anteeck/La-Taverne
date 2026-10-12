import React, { useState, useRef, useEffect, useCallback, useMemo } from 'react';
import { TextInput, TouchableOpacity, StyleSheet,
  ScrollView, ActivityIndicator, View,
  ImageBackground, Modal, FlatList, Image, Keyboard,
  KeyboardAvoidingView, Platform, Dimensions, InputAccessoryView, Linking, BackHandler,
} from 'react-native';
import { Text } from '../../components/Text';
import { Image as ExpoImage } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import * as ImageManipulator from 'expo-image-manipulator';
import TextRecognition from '@react-native-ml-kit/text-recognition';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RouteProp, StackActions, useFocusEffect } from '@react-navigation/native';
import { supabase } from '../../lib/supabase';
import { withTimeout } from '../../lib/withTimeout';
import { themes, defaultTheme } from '../../themes';
import { useAuth } from '../../contexts/AuthContext';
import { useLang } from '../../contexts/LanguageContext';
import { RootStackParamList } from '../../navigation';
import { Badge } from '../../types';
import { checkAndAwardQuests, checkAndAwardMonthlyQuests } from '../../lib/questRewards';
import { translateBeerType } from '../../lib/beerTypes';
import { stripGenericProducerPrefix } from '../../lib/breweryDisplay';
import { chunk } from '../../lib/chunk';
import { translateCountry, normalizeCountry } from '../../lib/countries';
import { useBadgeNotification } from '../../contexts/BadgeNotificationContext';
import TourOverlay, { TourStep } from '../../components/TourOverlay';
import PhotoFramingHint from '../../components/PhotoFramingHint';
import { hasSeenTour, markTourSeen, hasSeenTourInAnyWorld, markAllWorldToursSeen, consumeForceXpIntro } from '../../lib/tour';
import { scale, verticalScale, moderateScale } from '../../lib/responsive';
import { useTaverneAlert } from '../../contexts/TaverneAlertContext';
import { ParchmentText } from '../../components/CountdownText';

type Props = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'AddDrink'>;
  route: RouteProp<RootStackParamList, 'AddDrink'>;
};

const stylesByWorld: Record<string, string[]> = {
  beer: ['Blonde', 'Ambrée', 'Brune', 'Blanche / Witbier', 'IPA', 'Double IPA', 'Stout', 'Porter', 'Lager', 'Pilsner', 'Trappiste', 'Saison', 'Kriek', 'Gueuze', 'Barleywine', 'Fruitée', 'Sans Alcool'],
  whisky: ['Single Malt', 'Blended', 'Bourbon', 'Rye', 'Tennessee', 'Irish', 'Japonais', 'Single Grain'],
  rum: ['Blanc', 'Ambré', 'Vieux', 'Agricole', 'Épicé', 'Arrangé', 'Dark', 'Overproof'],
};

const countries = ['Belgique', 'France', 'Allemagne', 'Royaume-Uni', 'Irlande', 'Pays-Bas', 'États-Unis', 'Italie', 'Espagne', 'République Tchèque', 'Autriche', 'Danemark', 'Japon', 'Canada', 'Mexique', 'Brésil', 'Australie'];

const BG_IMAGES: Record<string, any> = {
  beer: require('../../../assets/Background_beer.png'),
  whisky: require('../../../assets/Background_whisky.png'),
  rum: require('../../../assets/Background_rhum.png'),
};

const WORLD_EMOJI: Record<string, string> = { beer: '🍺', whisky: '🥃', rum: '🍹' }

const WORLD_FALLBACK_IMG: Record<string, any> = {
  beer:   require('../../../assets/picture_beer.png'),
  whisky: require('../../../assets/picture_whisky.png'),
  rum:    require('../../../assets/picture_rum.png'),
};

const WORLD_ICONS: Record<string, { name: any; brand: any; style: any }> = {
  beer:   { name: require('../../../assets/name_of_beer.png'),   brand: require('../../../assets/brewery.png'),    style: require('../../../assets/houblon.png') },
  whisky: { name: require('../../../assets/name_of_whisky.png'), brand: require('../../../assets/distillery.png'), style: require('../../../assets/type_whisky.png') },
  rum:    { name: require('../../../assets/icon_rum.png'),        brand: require('../../../assets/distillery.png'), style: require('../../../assets/type_whisky.png') },
};

function matchDrinkByName(candidateText: string, allDrinks: any[]): any | null {
  const candidate = candidateText.toLowerCase();
  const candidateWords = candidate.split(/\s+/).filter((w: string) => w.length > 2);
  return allDrinks
    .map((d: any) => {
      const dbName = (d.search_name || d.name || '').toLowerCase();
      const dbWords = dbName.split(/\s+/).filter((w: string) => w.length > 2);
      const commonWords = dbWords.filter((w: string) => candidateWords.includes(w));
      const extraWords = dbWords.length - commonWords.length;
      const score = commonWords.length - extraWords * 0.5;
      return { d, score, commonWords: commonWords.length, dbName };
    })
    // candidateWords.includes(dbName), pas candidate.includes(dbName) : un nom de boisson en un
    // seul mot ne peut matcher QUE via ce 2e critère (jamais 2 mots communs avec un seul mot en
    // base) — une recherche en sous-chaîne libre laissait ce mot matcher s'il apparaissait par
    // hasard AU MILIEU d'un autre mot plus long (texte OCR bruyant). Exiger qu'il forme son
    // propre mot (séparé par des espaces) élimine cette classe de faux positifs. Bug réel :
    // "duvel" repéré dans du texte OCR bruyant a fait matcher "Duvel" à tort. Corrigé le
    // 04/10/2026.
    .filter(({ commonWords, dbName }) => commonWords >= 2 || candidateWords.includes(dbName))
    .sort((a, b) => b.score - a.score)[0]?.d ?? null;
}

function ScanImage({ uri, worldSlug }: { uri: string | null; worldSlug: string }) {
  const [failed, setFailed] = useState(false);
  useEffect(() => { setFailed(false); }, [uri]);

  if (!uri || failed) {
    return (
      <View style={{ width: '100%', height: verticalScale(180), marginBottom: verticalScale(12), alignItems: 'center', justifyContent: 'center' }}>
        <Image
          source={WORLD_FALLBACK_IMG[worldSlug] ?? WORLD_FALLBACK_IMG.beer}
          style={{ width: '100%', height: verticalScale(180) }}
          resizeMode="contain"
        />
      </View>
    );
  }

  return (
    <View style={{ width: '100%', height: verticalScale(180), marginBottom: verticalScale(12), alignItems: 'center', justifyContent: 'center' }}>
      <ExpoImage
        source={{ uri }}
        style={{ width: '100%', height: verticalScale(180), borderRadius: moderateScale(8) }}
        contentFit="contain"
        cachePolicy="memory-disk"
        transition={150}
        onError={() => setFailed(true)}
      />
    </View>
  );
}

// Sans borne, "999" (autorisé par maxLength=3) ou un point décimal glissé via le clavier
// iOS "numeric" ("12.5") étaient stockés et réaffichés tels quels dans le carnet de dégustation.
function clampDrinkAge(raw: string): string | null {
  const digits = raw.replace(/[^0-9]/g, '');
  if (!digits) return null;
  const n = parseInt(digits, 10);
  if (!n || n <= 0) return null;
  return String(Math.min(n, 80));
}

function normalizeForComparison(name: string): string {
  return name
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[\u2018\u2019\u02bc'`]/g, '')
    .replace(/[.,]/g, '') // "St. Dominique" vs "St Dominique" ne doit pas cr\u00e9er 2 fiches
    .replace(/&/g, ' et ') // "Citron Vert & Gingembres" vs "... et Gingembres"
    .replace(/-+/g, ' ')
    .replace(/\btripel\b/g, 'triple')
    .replace(/\btripple\b/g, 'triple')
    .replace(/\bdubbel\b/g, 'double')
    .replace(/([a-z])(\d)/g, '$1 $2') // "No.7"/"No7" vs "No. 7" apr\u00e8s retrait des points
    .replace(/(\d)([a-z])/g, '$1 $2')
    .replace(/\s+/g, ' ')
    .trim();
}

export default function AddDrinkScreen({ navigation, route }: Props) {
  const { worldSlug, worldName } = route.params;
  const emoji = WORLD_EMOJI[worldSlug] ?? '🍺';
  const { user, profile } = useAuth();
  const { t, lang } = useLang();
  const { showBadge } = useBadgeNotification();
  const showAlert = useTaverneAlert();
  const theme = themes[worldSlug] ?? defaultTheme;
  const s = useMemo(() => buildStyles(theme), [theme]);

  const [name, setName] = useState('');
  const [brand, setBrand] = useState('');
  const [type, setType] = useState('');
  const [country, setCountry] = useState('');
  const [abv, setAbv] = useState('');
  const [abvOperator, setAbvOperator] = useState<'<' | '>' | null>(null);
  const [saving, setSaving] = useState(false);
  const [suggestions, setSuggestions] = useState<any[]>([]);
  const [noResults, setNoResults] = useState(false);
  const [aiSearching, setAiSearching] = useState(false);
  const [aiSuggestions, setAiSuggestions] = useState<any[]>([]);
  const [selectedDrink, setSelectedDrink] = useState<any | null>(null);
  const [styleModalVisible, setStyleModalVisible] = useState(false);
  const [countryModalVisible, setCountryModalVisible] = useState(false);
  const [labelPhotoUri, setLabelPhotoUri] = useState<string | null>(null);
  const [ocrProcessing, setOcrProcessing] = useState(false);
  const [scannerVisible, setScannerVisible] = useState(false);
  const [scanned, setScanned] = useState(false);
  const scannedRef = useRef(false);
  const searchBeersTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const aiAbortRef = useRef<AbortController | null>(null);
  // Vrai tant que l'écran est affiché — vérifié après les étapes async longues (OCR, IA)
  // pour ne pas réappliquer un résultat obsolète sur un formulaire déjà remis à zéro
  // (ex. l'utilisateur quitte l'écran pendant la recherche puis y revient plus tard).
  const focusedRef = useRef(true);
  // Nom candidat OCR à réutiliser si l'utilisateur refuse une correspondance LOCALE trouvée
  // par matchDrinkByName (le texte lu sur l'étiquette peut matcher la mauvaise boisson déjà
  // en base) — permet de retomber sur l'IA plutôt que de renvoyer l'écran vide sans recours.
  const ocrFallbackNameRef = useRef<string | null>(null);
  // Code-barres du scan en cours, retenu le temps que l'utilisateur confirme "Oui c'est elle"
  // — enregistré sur la boisson à ce moment-là seulement, jamais avant (voir handleBarCodeScanned
  // et le bouton confirmYes ci-dessous). Audit du 02/10/2026.
  const scannedBarcodeRef = useRef<string | null>(null);
  // Embedding (Voyage AI) calculé lors de la vérification de reconnaissance locale, à
  // enregistrer une fois la boisson confirmée — seulement quand ce scan a eu besoin de la
  // vision IA (une correspondance locale par embedding existante n'a pas besoin d'être
  // réenregistrée). Même timing que scannedBarcodeRef. Demandé le 06/10/2026.
  const pendingEmbeddingRef = useRef<number[] | null>(null);
  const [foundBeer, setFoundBeer] = useState<any>(null);
  const [confirmVisible, setConfirmVisible] = useState(false);
  const [fromBarcode, setFromBarcode] = useState(false);
  // Ruban d'erreur (même principe que panelToast dans DrinkDetailScreen.tsx "Mon carnet") pour
  // le format/l'âge manquant et la note manquante à l'étape "Note cette boisson" — remplace
  // l'alerte native utilisée jusqu'ici pour le format (une 2e <Modal> par-dessus confirmVisible
  // n'était pas nécessaire) et ajoute la vérification équivalente pour la note, absente jusqu'ici
  // (une note à 0 étoile pouvait être enregistrée silencieusement). Demandé le 11/09/2026.
  const [rateToast, setRateToast] = useState<string | null>(null);
  const rateToastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  function showRateToast(msg: string) {
    if (rateToastTimer.current) clearTimeout(rateToastTimer.current);
    setRateToast(msg);
    rateToastTimer.current = setTimeout(() => setRateToast(null), 2200);
  }
  useEffect(() => () => { if (rateToastTimer.current) clearTimeout(rateToastTimer.current); }, []);
  const [confirmStep, setConfirmStep] = useState<'confirm' | 'rate' | 'already' | 'allCollected'>('confirm');
  // Évite qu'un ruban resurgisse si l'utilisateur revient sur l'étape "Note cette boisson"
  // dans la fenêtre des 2,2s d'affichage (retour arrière puis "Oui c'est elle" à nouveau).
  useEffect(() => { setRateToast(null); }, [confirmStep]);
  const [allCollectedDrinkName, setAllCollectedDrinkName] = useState('');
  const [wasAlreadyCollected, setWasAlreadyCollected] = useState(false);
  const [scanRating, setScanRating] = useState(0);
  const [scanRatingText, setScanRatingText] = useState('');
  const scanRatingSkipSync = useRef(false);
  // Distingue "jamais touché" (0 en placeholder grisé) de "délibérément mis à 0" (glissé
  // jusqu'au bout puis relâché, ou tapé au clavier) : dans ce 2e cas le chiffre doit s'afficher
  // en couleur pleine, pas grisé, pour montrer que cette note (même 0) sera bien enregistrée si
  // l'utilisateur valide. Demandé le 11/09/2026.
  const [ratingTouched, setRatingTouched] = useState(false);
  useEffect(() => {
    if (scanRatingSkipSync.current) { scanRatingSkipSync.current = false; return; }
    setScanRatingText(scanRating === 0 && !ratingTouched ? '' : String(scanRating));
  }, [scanRating, ratingTouched]);
  const STAR_SLOT = 52; // 44px star + 8px gap
  const starsContainerLeft = useRef(0);
  const starsViewRef = useRef<View>(null);
  const ratingFromX = (x: number) => {
    const slot = Math.floor(Math.max(0, x) / STAR_SLOT);
    const posInStar = Math.max(0, x - slot * STAR_SLOT);
    const fraction = Math.min(1, posInStar / 40);
    const raw = Math.min(5, slot + fraction);
    return Math.round(raw * 10) / 10;
  };
  const [scanComment, setScanComment] = useState('');
  const [scanFormat, setScanFormat] = useState<'bottle' | 'can' | 'draft' | null>(null);
  const [scanAge, setScanAge] = useState('');
  const [existingRatingId, setExistingRatingId] = useState<string | null>(null);
  const [originalRating, setOriginalRating] = useState(0);
  const [originalComment, setOriginalComment] = useState('');
  const [scanImageUrl, setScanImageUrl] = useState<string | null>(null);
  const [userPhoto, setUserPhoto] = useState<string | null>(null);
  const [userPhotoBase64, setUserPhotoBase64] = useState<string | null>(null);
  type TavernDialogOpt = { text: string; onPress?: () => void | Promise<void>; isCancel?: boolean };
  const [tavernDialog, setTavernDialog] = useState<{ title: string; message?: string; options: TavernDialogOpt[]; link?: { text: string; onPress: () => void } } | null>(null);
  // tavernDialog est un calque absolu (pas une <Modal> RN) pour éviter un bug de blocage
  // caméra/galerie sur iOS — un vrai <Modal> encore en cours de fermeture empêche la caméra/
  // galerie native de s'ouvrir juste après (option pickLabelPhoto). Même fix déjà appliqué à
  // CollectionScreen.tsx, manquant ici — audit du 10/09/2026. Le guard BackHandler compense
  // la perte de l'interception automatique du bouton retour Android qu'onRequestClose fournirait.
  useEffect(() => {
    if (!tavernDialog) return;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      setTavernDialog(null);
      return true;
    });
    return () => sub.remove();
  }, [tavernDialog]);
  // Affiché une seule fois (hasSeenTour/markTourSeen, comme les autres didacticiels) juste
  // avant d'ouvrir l'appareil photo natif pour le tout 1er scan par étiquette — conseille de
  // tenir la bouteille droite et de bien cadrer l'étiquette, pour des photos plus exploitables
  // (OCR et empreinte de reconnaissance). Demandé le 05/10/2026.
  const [photoTipVisible, setPhotoTipVisible] = useState(false);
  // Fenêtre "Comment ça marche ?" séparée en 2 onglets (code-barres / étiquette) au lieu d'un
  // seul texte empilé — l'onglet étiquette montre aussi l'animation PhotoFramingHint, pas
  // seulement du texte. Demandé le 06/10/2026.
  const [scanHowVisible, setScanHowVisible] = useState(false);
  const [scanHowTab, setScanHowTab] = useState<'barcode' | 'photo'>('barcode');
  // Sans ça, un glissement vertical pour faire défiler le long texte à l'intérieur de cette
  // fenêtre était intercepté par le geste natif "glisser pour revenir en arrière" du
  // navigateur, qui quittait carrément l'écran au lieu de scroller. Même pattern que
  // StatisticsScreen.tsx (désactivé pendant l'exploration d'un détail). Repéré le 06/10/2026.
  useEffect(() => {
    navigation.setOptions({ gestureEnabled: !scanHowVisible });
  }, [scanHowVisible, navigation]);
  const [collecting, setCollecting] = useState(false);
  // Fenêtre par fenêtre pendant la recherche après un scan de code-barres : "internal" tant
  // qu'on vérifie dans notre propre table drink_barcodes, "external" le temps d'interroger
  // Open Food Facts. "checking" : reconnaissance locale par embedding d'une étiquette.
  // "reading" : lecture d'une étiquette par vision IA (fallback quand ni l'OCR ni l'embedding
  // n'ont rien trouvé). null = rien à afficher (l'écran de chargement IA, séparé, prend le
  // relais après si besoin). Demandé le 02/10/2026, étendu le 03/10/2026 puis le 06/10/2026.
  const [scanLookupPhase, setScanLookupPhase] = useState<'internal' | 'external' | 'checking' | 'reading' | null>(null);
  // Horodatage de l'ouverture de cette fenêtre, pour lui garantir un temps d'affichage minimum
  // avant de la refermer (voir closeScanLookup ci-dessous).
  const scanLookupOpenedAtRef = useRef<number>(0);
  const [collectedDrinkIds, setCollectedDrinkIds] = useState<Set<string>>(new Set());
  const [collectedNames, setCollectedNames] = useState<Set<string>>(new Set());
  // Même règle que DrinkListScreen/WorldSelectionScreen : limite de 10 boissons/monde sans abonnement.
  // Pas de case de secours "extra_world === worldSlug" isolée (sans vérifier subscription_plan) :
  // voir le commentaire équivalent dans DrinkListScreen (bug signalé le 08/09/2026).
  const isUnlimited =
    profile?.subscription_plan === 'all' ||
    (profile?.subscription_plan === 'extra' && (worldSlug === profile?.chosen_world || worldSlug === (profile as any)?.extra_world)) ||
    (profile?.subscription_plan === 'current' && worldSlug === profile?.chosen_world) ||
    !!profile?.has_subscription;

  useEffect(() => {
    if (!user) return;
    (async () => {
      try {
        const { data: world } = await supabase.from('worlds').select('id').eq('slug', worldSlug).single();
        if (!world) return;
        const { data: userRatings } = await supabase.from('user_ratings').select('drink_id').eq('user_id', user.id);
        const ids = (userRatings ?? []).map((r: any) => r.drink_id as string);
        if (ids.length === 0) { setCollectedDrinkIds(new Set()); setCollectedNames(new Set()); return; }
        // Découpé en lots de 150 : un gros collectionneur peut dépasser la limite d'URL d'un
        // .in() (la requête échoue alors en 400) — voir le même bug corrigé le 09/09/2026 sur
        // CollectionScreen (723 boissons dans le monde bière).
        const drinksData: any[] = [];
        await Promise.all(chunk(ids, 150).map(async (idsChunk) => {
          const { data } = await supabase.from('drinks').select('id, name').eq('world_id', world.id).in('id', idsChunk);
          if (data) drinksData.push(...data);
        }));
        setCollectedDrinkIds(new Set(drinksData.map((d: any) => d.id as string)));
        setCollectedNames(new Set(drinksData.map((d: any) => normalizeForComparison(d.name as string))));
      } catch {
        // Coupure réseau : le contrôle "déjà collecté" reste inactif pour cette visite d'écran
        // plutôt que de laisser une promesse rejetée non gérée.
      }
    })();
  }, [user, worldSlug]);
  const [permission, requestPermission] = useCameraPermissions();
  const scrollRef = useRef<ScrollView>(null);
  const welcomeRef = useRef<any>(null);
  const nameFieldRef = useRef<any>(null);
  const aiBtnRef = useRef<any>(null);
  const scanRef = useRef<any>(null);
  const submitRef = useRef<any>(null);
  const [tourVisible, setTourVisible] = useState(false);
  const [, setActiveTourStep] = useState<string | null>(null);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    hasSeenTour(`add_drink_${worldSlug}`, user?.id).then(async (seen) => {
      if (!seen) {
        const seenElsewhere = await hasSeenTourInAnyWorld('add_drink', user?.id, worldSlug);
        if (seenElsewhere) { markTourSeen(`add_drink_${worldSlug}`, user?.id); }
        else { timer = setTimeout(() => setTourVisible(true), 700); }
      }
    }).catch(() => {});
    return () => clearTimeout(timer);
  }, [user?.id, worldSlug]);

  useFocusEffect(useCallback(() => {
    focusedRef.current = true;
    setName('');
    setBrand('');
    setType('');
    setCountry('');
    setAbv('');
    setAbvOperator(null);
    setSelectedDrink(null);
    setSuggestions([]);
    setNoResults(false);
    setAiSuggestions([]);
    setFoundBeer(null);
    setConfirmVisible(false);
    setScanRating(0);
    setRatingTouched(false);
    setScanComment('');
    setScanFormat(null);
    setScanAge('');
    setExistingRatingId(null);
    setOriginalRating(0);
    setOriginalComment('');
    setScanImageUrl(null);
    setUserPhoto(null);
    setUserPhotoBase64(null);
    setFromBarcode(false);
    scannedRef.current = false;
    return () => {
      focusedRef.current = false;
      aiAbortRef.current?.abort();
      // Sans ça, quitter l'écran pendant la fenêtre de debounce (600ms) laisse la requête
      // Supabase partir et son setState s'exécuter sur un écran démonté.
      if (searchBeersTimer.current) clearTimeout(searchBeersTimer.current);
    };
  }, []));

  const tourDrink   = t(worldSlug === 'whisky' ? 'tourDrinkWhisky' : worldSlug === 'rum' ? 'tourDrinkRum' : 'tourDrinkBeer');
  const tourGender  = worldSlug === 'beer' ? 'ta' : 'ton';
  const tourArticle = worldSlug === 'beer' ? 'la' : 'le';
  const tourEndingE = worldSlug === 'beer' ? 'e' : '';
  // useMemo : même fix que WorldSelectionScreen.tsx (07/09) — ce formulaire recrée tourSteps à
  // chaque frappe (setName/setBrand/...), ce qui redéclenchait le spotlight du TourOverlay à
  // chaque caractère tapé pendant que le tuto est affiché. Audit performance du 10/09/2026.
  // Placeholders {gender}/{article}/{endingE}/{drink} : accord grammatical français (ton/ta,
  // premier/première...) géré côté code car il dépend du monde, pas de la langue elle-même.
  const tourSteps: TourStep[] = useMemo(() => [
    { key: 'adWelcome', ref: welcomeRef, text: t('adWelcomeTour').split('{gender}').join(tourGender).split('{endingE}').join(tourEndingE).split('{drink}').join(tourDrink), tooltipPlacement: 'center', hideSpotlight: true, textSize: Platform.OS === 'android' ? moderateScale(14, 0.3) : undefined },
    { key: 'adMethods', ref: welcomeRef, text: t('adMethodsTour').split('{gender}').join(tourGender).split('{drink}').join(tourDrink), tooltipPlacement: 'center', hideSpotlight: true, textSize: Platform.OS === 'android' ? moderateScale(14, 0.3) : undefined },
    { key: 'adScan', ref: scanRef, text: t('adScanTour').split('{gender}').join(tourGender).split('{article}').join(tourArticle).split('{drink}').join(tourDrink), tooltipY: verticalScale(360), spotlightOffsetY: Platform.OS === 'android' ? verticalScale(15) : 0, spotlightHeightAdjust: Platform.OS === 'android' ? verticalScale(-14) : 0, textSize: Platform.OS === 'android' ? moderateScale(14, 0.3) : undefined },
    { key: 'adName', ref: submitRef, text: t('adNameTour').split('{gender}').join(tourGender).split('{drink}').join(tourDrink), tooltipY: Platform.OS === 'android' ? verticalScale(45) : verticalScale(70), spotlightOffsetY: 0, textSize: Platform.OS === 'android' ? moderateScale(14, 0.3) : undefined },
    { key: 'adAI', ref: aiBtnRef, text: t('adAITour'), tooltipY: Platform.OS === 'android' ? verticalScale(380) : verticalScale(375), spotlightOffsetY: 0, textSize: Platform.OS === 'android' ? moderateScale(14, 0.3) : undefined },
    // eslint-disable-next-line react-hooks/exhaustive-deps
  ], [t, worldSlug, tourDrink, tourGender, tourArticle, tourEndingE]);

  async function openScanner() {
    if (!permission?.granted) {
      const { granted } = await requestPermission();
      if (!granted) {
        // Sans ce bouton, un refus définitif (Android "Ne plus demander", ou tout refus iOS
        // après le premier) laissait l'utilisateur bloqué en boucle : requestPermission() ne
        // réaffiche jamais le prompt natif après un refus, silencieusement.
        showAlert(t('cameraPermDenied'), t('cameraPermMsg'), [
          { text: t('cancel'), style: 'cancel' },
          { text: t('settingsBtn'), onPress: () => Linking.openSettings() },
        ]);
        return;
      }
    }
    scannedRef.current = false;
    setScanned(false);
    setScannerVisible(true);
  }

  async function choosePhotoOption() {
    const alreadySeen = await hasSeenTour('scan_photo_tip', user?.id);
    if (!alreadySeen) { setPhotoTipVisible(true); return; }
    pickLabelPhoto();
  }

  function openScanChoice() {
    setTavernDialog({
      title: t('scanChoiceTitle'),
      options: [
        { text: t('scanChoiceBarcode'), onPress: openScanner },
        { text: t('scanChoicePhoto'), onPress: choosePhotoOption },
        { text: t('cancel'), isCancel: true },
      ],
      link: { text: t('scanHowLink'), onPress: openScanHowItWorks },
    });
  }

  // Fenêtre dédiée (pas le tavernDialog générique) : besoin d'un contenu interactif
  // (onglets + animation), pas juste titre/message/options. Ferme tavernDialog avant
  // d'ouvrir ce calque séparé — jamais deux calques affichés en même temps.
  function openScanHowItWorks() {
    setTavernDialog(null);
    setScanHowTab('barcode');
    setScanHowVisible(true);
  }

  async function openConfirmForDrink(match: any, imageUrl: string | null, fromBarcodeScan: boolean) {
    // La description d'une boisson déjà au catalogue (trouvée via scan/OCR, comme ici) est
    // lue brute depuis drinks.description — toujours en français, la langue de saisie de base
    // — jamais depuis drink_translations comme le fait DrinkDetailScreen.tsx. Résultat : "Est-ce
    // bien cette boisson ?" restait en français même en anglais, alors que la fiche "Ma
    // Collection" affichait déjà la bonne traduction une fois la boisson ajoutée. Signalé le
    // 11/09/2026.
    const [{ data: existing }, { data: tr }] = await Promise.all([
      supabase.from('user_ratings').select('id, rating, comment, format, drink_age')
        .eq('user_id', user?.id).eq('drink_id', match.id)
        .order('created_at', { ascending: false }).limit(1).maybeSingle(),
      supabase.from('drink_translations').select('description').eq('drink_id', match.id).eq('lang', lang).maybeSingle(),
    ]);
    setFoundBeer(tr?.description ? { ...match, description: tr.description } : match);
    setScanImageUrl(imageUrl || match.image_url || null);
    setScanRating(existing?.rating ?? 0);
    setRatingTouched(!!existing);
    setScanComment(existing?.comment ?? '');
    setScanFormat((existing?.format as any) ?? null);
    setScanAge(existing?.drink_age ?? '');
    setExistingRatingId(existing?.id ?? null);
    setOriginalRating(existing?.rating ?? 0);
    setOriginalComment(existing?.comment ?? '');
    setWasAlreadyCollected(!!existing);
    setConfirmStep(existing ? 'already' : 'confirm');
    setFromBarcode(fromBarcodeScan);
    setConfirmVisible(true);
  }

  // Ferme la fenêtre "Recherche interne/externe" puis attend un court instant avant de
  // continuer — utilisé devant CHAQUE showAlert/openConfirmForDrink qui suit, dans
  // handleBarCodeScanned. Deux vraies <Modal> RN ouvertes/fermées dans le même tick se
  // chevauchent au niveau natif et peuvent bloquer l'app de façon irrécupérable (un simple
  // rechargement JS ne suffit pas à en sortir, contrairement à un vrai gel JS) — voir
  // feedback_rn_modal_gotchas.
  //
  // scanLookupOpenedAtRef + MIN_VISIBLE_MS : quand le code-barres est déjà connu
  // (table drink_barcodes), toute la recherche tient en un aller-retour très rapide — la
  // fenêtre pouvait alors être refermée avant même d'avoir fini sa propre animation
  // D'OUVERTURE, ce qui perturbe la transition native autant qu'un chevauchement classique.
  // On lui garantit donc un temps d'affichage minimum, quelle que soit la vitesse réelle de
  // la recherche. Repéré le 03/10/2026 : plantait même sur un code-barres déjà confirmé une
  // première fois (donc passant par ce chemin rapide), alors que le chemin lent (via Open
  // Food Facts) fonctionnait.
  async function closeScanLookup() {
    const MIN_VISIBLE_MS = 400;
    const elapsed = Date.now() - scanLookupOpenedAtRef.current;
    if (elapsed < MIN_VISIBLE_MS) {
      await new Promise(resolve => setTimeout(resolve, MIN_VISIBLE_MS - elapsed));
    }
    setScanLookupPhase(null);
    await new Promise(resolve => setTimeout(resolve, 150));
  }

  // Fallback vision (Claude Haiku côté serveur) quand l'OCR embarqué n'a trouvé aucun texte
  // exploitable sur l'étiquette — typiquement une police manuscrite/stylisée qu'un OCR
  // classique ne lit pas. Ne tourne jamais en 1er (l'OCR gratuit reste prioritaire, voir
  // pickLabelPhoto), seulement en dernier recours. Demandé le 03/10/2026.
  // Reconnaissance locale par embedding (Voyage AI) : tentée juste après l'échec du
  // rapprochement par texte OCR, avant la vision IA complète. Contrairement au hash abandonné
  // le 05/10/2026, un embedding est entraîné à reconnaître "le même objet" malgré un zoom/
  // angle différent — gardé en lot pour être réenregistré sans frais si cette photo finit par
  // être confirmée via la vision IA (voir pendingEmbeddingRef, bouton "Oui c'est elle").
  // Demandé le 06/10/2026.
  async function tryEmbeddingMatch(uri: string): Promise<any | null> {
    try {
      scanLookupOpenedAtRef.current = Date.now();
      setScanLookupPhase('checking');
      const manipulated = await ImageManipulator.manipulateAsync(
        uri,
        [{ resize: { width: 1600 } }],
        { compress: 0.92, format: ImageManipulator.SaveFormat.JPEG, base64: true }
      );
      if (!manipulated.base64) return null;
      const { data, error } = await withTimeout(
        Promise.resolve(supabase.functions.invoke('search-label-embedding', {
          body: { imageBase64: manipulated.base64, mediaType: 'image/jpeg', worldSlug },
        })),
        15000,
      );
      if (error || !data) return null;
      if (Array.isArray(data.embedding)) pendingEmbeddingRef.current = data.embedding;
      if (!data.drinkId) return null;
      const { data: match } = await withTimeout(
        Promise.resolve(supabase.from('drinks').select('*').eq('id', data.drinkId).single()),
        10000,
      );
      return match ?? null;
    } catch {
      return null;
    } finally {
      await closeScanLookup();
    }
  }

  async function readLabelWithVision(uri: string): Promise<string | null> {
    try {
      scanLookupOpenedAtRef.current = Date.now();
      setScanLookupPhase('reading');
      // Résolution/qualité plus hautes qu'une simple photo utilisateur : ce fallback ne se
      // déclenche que sur une étiquette déjà difficile à lire (police stylisée/manuscrite),
      // donc justement le cas où une compression trop forte peut rendre le texte illisible
      // même pour l'IA. Coût toujours négligeable vu la rareté de l'appel. Repéré le
      // 03/10/2026 : à 1080px/0.7, "Auer Weisse" avait été lu "Weir weed".
      const manipulated = await ImageManipulator.manipulateAsync(
        uri,
        [{ resize: { width: 1600 } }],
        { compress: 0.92, format: ImageManipulator.SaveFormat.JPEG, base64: true }
      );
      if (!manipulated.base64) return null;
      const { data, error } = await withTimeout(
        Promise.resolve(supabase.functions.invoke('read-label-photo', {
          body: { imageBase64: manipulated.base64, mediaType: 'image/jpeg', worldSlug },
        })),
        15000,
      );
      if (error || !data) return null;
      const visionName = typeof data.name === 'string' ? data.name.trim() : '';
      return visionName || null;
    } catch {
      return null;
    } finally {
      await closeScanLookup();
    }
  }

  const handleBarCodeScanned = useCallback(async ({ data }: { data: string }) => {
    if (scannedRef.current) return;
    scannedRef.current = true;
    setScanned(true);
    setScannerVisible(false);
    setCollecting(true);
    // Retenu pour tout le reste du flux, y compris si l'IA prend le relais (ligne 485
    // ci-dessous) : consommé une seule fois, au moment où l'utilisateur confirme "Oui c'est
    // elle", quel que soit le chemin emprunté pour y arriver.
    scannedBarcodeRef.current = data;

    try {
      // Laisse la Modal de la caméra (RN <Modal>, pas un calque absolu) finir de se fermer
      // avant d'en ouvrir une autre — les ouvrir dans le même tick que setScannerVisible(false)
      // faisait se chevaucher deux <Modal> au même instant, provoquant un gel de l'app sur
      // certains appareils. Jamais deux <Modal> en même temps, voir feedback_rn_modal_gotchas.
      // Signalé le 03/10/2026.
      await new Promise(resolve => setTimeout(resolve, 300));
      scanLookupOpenedAtRef.current = Date.now();
      setScanLookupPhase('internal');

      // Récupéré ici (une seule fois, réutilisé plus bas) pour pouvoir vérifier dès
      // maintenant qu'une correspondance locale par code-barres appartient bien au monde
      // actuel — drink_barcodes n'a pas de colonne "monde" (un même code-barres n'est censé
      // être lié qu'à une seule vraie boisson, donc pas de risque en pratique, mais aucune
      // garantie structurelle avant ce correctif). Repéré et corrigé le 07/10/2026.
      const { data: world } = await withTimeout(
        Promise.resolve(supabase.from('worlds').select('id').eq('slug', worldSlug).single()),
        15000,
      );
      if (!world) { await closeScanLookup(); showAlert(t('error'), t('scanUnavailableError')); setCollecting(false); return; }

      // Vérifie d'abord si ce code-barres est déjà connu (confirmé lors d'un scan précédent,
      // par n'importe quel utilisateur) avant d'appeler Open Food Facts — plus rapide, et
      // évite même le risque résiduel qu'un nom mal reconnu par OFF déclenche l'IA pour rien.
      const { data: known } = await withTimeout(
        Promise.resolve(supabase.from('drink_barcodes').select('drink_id').eq('barcode', data).maybeSingle()),
        15000,
      );
      if (known) {
        const { data: knownMatch } = await withTimeout(
          Promise.resolve(supabase.from('drinks').select('*').eq('id', known.drink_id).single()),
          15000,
        );
        if (knownMatch && knownMatch.world_id === world.id) {
          await closeScanLookup();
          await openConfirmForDrink(knownMatch, null, true);
          return;
        }
        // Référence orpheline (boisson supprimée depuis) ou liée à un autre monde : on
        // retombe sur le flux normal (Open Food Facts + recherche IA, bien scopée sur le
        // monde actuel).
      }

      // Rien en interne : on passe à la recherche externe (Open Food Facts) — même fenêtre,
      // juste son texte qui change (gérée dans le JSX via scanLookupPhase).
      // Réinitialise le chrono du temps d'affichage minimum : il doit repartir de zéro pour
      // CE texte-là ("externe"), pas rester calculé depuis l'ouverture initiale en "interne" —
      // sinon, si la vérification interne avait déjà pris du temps, la phase externe pouvait
      // disparaître quasi instantanément (vu le 03/10/2026, après un cache réseau qui a fait
      // répondre Open Food Facts en une fraction de seconde).
      scanLookupOpenedAtRef.current = Date.now();
      setScanLookupPhase('external');
      const url = `https://world.openfoodfacts.org/api/v2/product/${data}?fields=product_name,product_name_fr,brands,image_front_display_url,image_url`;
      const fetchTimeout = new Promise<never>((_, reject) => setTimeout(() => reject(new Error('timeout')), 10000));
      const res = await Promise.race([fetch(url, { headers: { 'User-Agent': 'LaTaverne/1.0' } }), fetchTimeout]);
      const json = res.ok ? await res.json() : { status: 0 };

      if (json.status !== 1 || !json.product) {
        await closeScanLookup();
        showAlert(emoji, t('unknownBarcodeMsg'), [
          { text: 'OK', onPress: () => { scannedRef.current = false; setScanned(false); } }
        ]);
        return;
      }

      const p = json.product;
      const offName = (p.product_name_fr || p.product_name || '').toLowerCase().trim();
      const offImage = p.image_front_display_url || p.image_url || null;
      // world déjà récupéré plus haut (vérification du code-barres connu) — pas de 2e appel.
      // Colonnes réduites au strict nécessaire pour matchDrinkByName (name/search_name) : pas
      // besoin des 723 lignes complètes du catalogue bière juste pour un score de similarité —
      // on rapatrie ensuite la boisson gagnante en entier, une seule ligne. Audit performance
      // du 10/09/2026.
      const { data: candidates } = await withTimeout(
        Promise.resolve(supabase.from('drinks').select('id, name, search_name').eq('world_id', world.id)),
        15000,
      );

      const lightMatch = matchDrinkByName(offName, candidates ?? []);

      if (!lightMatch) {
        await closeScanLookup();
        // Open Food Facts connaît ce produit (il a un nom) mais il n'est pas encore dans le
        // catalogue La Taverne : on relance la recherche IA avec ce nom, comme le fait déjà
        // le chemin "photo de l'étiquette" (OCR) — avant ce correctif, le scan de code-barres
        // s'arrêtait ici sans ce filet de sécurité. Signalé le 02/10/2026.
        if (!offName) {
          showAlert(emoji, t('notInTaverneAlert'), [
            { text: 'OK', onPress: () => { scannedRef.current = false; setScanned(false); } }
          ]);
          return;
        }
        // Alerte explicative avant de lancer l'IA (pas de recherche directe en silence).
        // TaverneAlertContext ferme sa propre <Modal> ET appelle onPress dans le MÊME tick
        // (setAlertConfig(null); btn.onPress?.();) — lancer searchWithAI() directement y
        // ouvrait aussitôt la modale IA pendant que celle de l'alerte était encore en train de
        // se fermer. Le setTimeout laisse l'alerte finir sa fermeture d'abord. Même piège que
        // scanLookupPhase, repéré ici le 03/10/2026 — voir feedback_rn_modal_gotchas.
        showAlert(emoji, t('notInTaverneAiSearchMsg').replace('{name}', offName), [
          { text: 'OK', onPress: () => { setTimeout(() => { setName(offName); searchWithAI(offName, true); }, 300); } },
        ]);
        return;
      }
      const { data: match } = await withTimeout(
        Promise.resolve(supabase.from('drinks').select('*').eq('id', lightMatch.id).single()),
        15000,
      );
      if (!match) {
        await closeScanLookup();
        showAlert(emoji, t('notInTaverneAlert'), [
          { text: 'OK', onPress: () => { scannedRef.current = false; setScanned(false); } }
        ]);
        return;
      }

      await closeScanLookup();
      await openConfirmForDrink(match, offImage, true);

    } catch (e: any) {
      await closeScanLookup();
      showAlert(t('error'), e?.name === 'TimeoutError' ? t('genericError') : (e?.message ?? t('genericError')));
      scannedRef.current = false;
      setScanned(false);
    } finally {
      setCollecting(false);
      setScanLookupPhase(null);
    }
  }, [scanned, user, worldSlug, showAlert, t, emoji]);

  async function pickUserPhoto() {
    // Ce bouton est à l'intérieur de la <Modal> confirmVisible (étape "noter") — ouvrir la
    // caméra native pendant qu'un vrai UIViewController modal est encore affiché le bloque sur
    // iOS. On ferme donc la Modal avant, puis on la rouvre systématiquement (succès, annulation,
    // permission refusée ou erreur), même fix déjà appliqué ailleurs dans ce fichier autour de
    // showAlert. Audit du 10/09/2026.
    setConfirmVisible(false);
    try {
      const { granted } = await ImagePicker.requestCameraPermissionsAsync();
      if (!granted) {
        showAlert(t('cameraPermDenied'), t('permMediaMsg'), [
          { text: t('cancel'), style: 'cancel' },
          { text: t('settingsBtn'), onPress: () => Linking.openSettings() },
        ]);
        return;
      }
      const res = await ImagePicker.launchCameraAsync({ quality: 0.7 });
      if (res.canceled || !res.assets?.[0]) return;
      // `quality` ne réduit que la compression JPEG, jamais la résolution : une photo prise
      // avec l'appareil photo (12+ Mpx) partait donc en pleine résolution en base64, ce qui
      // bloquait le thread JS pendant la conversion en Uint8Array (uploadUserPhoto) et
      // alourdissait l'upload pour rien. Redimensionnement réel avant tout le reste.
      const manipulated = await ImageManipulator.manipulateAsync(
        res.assets[0].uri,
        [{ resize: { width: 1080 } }],
        { compress: 0.7, format: ImageManipulator.SaveFormat.JPEG, base64: true }
      );
      setUserPhoto(manipulated.uri);
      setUserPhotoBase64(manipulated.base64 ?? null);
    } catch { showAlert(t('error'), t('cameraOpenError')); }
    finally { setConfirmVisible(true); }
  }

  async function pickLabelPhoto() {
    // Scan par étiquette, pas par code-barres : efface un éventuel code-barres mémorisé d'un
    // scan précédent, pour ne jamais l'associer par erreur à cette boisson-ci. Même raison
    // pour un embedding en attente d'un scan précédent abandonné.
    scannedBarcodeRef.current = null;
    pendingEmbeddingRef.current = null;
    try {
      const { granted } = await ImagePicker.requestCameraPermissionsAsync();
      if (!granted) {
        showAlert(t('cameraPermDenied'), t('cameraPermMsg'), [
          { text: t('cancel'), style: 'cancel' },
          { text: t('settingsBtn'), onPress: () => Linking.openSettings() },
        ]);
        return;
      }
      const res = await ImagePicker.launchCameraAsync({ quality: 0.9 });
      if (res.canceled || !res.assets?.[0]) return;

      const asset = res.assets[0];
      setLabelPhotoUri(asset.uri);

      // Pas de redimensionnement avant l'OCR : contrairement à un envoi à Claude vision,
      // la reconnaissance de texte sur l'appareil est gratuite et lit mieux les petits
      // caractères sur l'image d'origine en pleine résolution.
      setOcrProcessing(true);
      const ocr = await TextRecognition.recognize(asset.uri);
      if (!focusedRef.current) return;

      const { data: world } = await supabase.from('worlds').select('id').eq('slug', worldSlug).single();
      if (!world) { showAlert(t('error'), t('scanUnavailableError')); return; }
      // Colonnes réduites au strict nécessaire pour matchDrinkByName (name/search_name), même
      // fix que handleBarCodeScanned ci-dessus. Audit performance du 10/09/2026.
      const { data: candidates } = await supabase.from('drinks').select('id, name, search_name').eq('world_id', world.id);

      // Nom candidat (texte le plus PROMINENT, plus grande police = probablement le nom du
      // produit) utilisé UNIQUEMENT pour une tentative de correspondance locale gratuite —
      // plus jamais comme texte de recherche IA. Simplifié le 04/10/2026 : un OCR mal lu sur
      // une police stylisée/manuscrite produisait un texte plausible mais faux ("Kiros Weid"
      // puis "Weir weed" pour "Auer Weisse"), qui faisait partir la recherche IA texte sur de
      // mauvaises bases à chaque fois. Désormais : correspondance locale fiable (gratuite,
      // instantanée) ou directement la vision IA sur la photo — plus d'étape intermédiaire
      // texte entre les deux.
      const allLines = (ocr.blocks ?? []).flatMap((b: any) => b.lines ?? []).filter((l: any) => (l.text || '').trim().length > 1);
      const topLines = [...allLines]
        .sort((a: any, b: any) => (b.frame?.height ?? 0) - (a.frame?.height ?? 0))
        .slice(0, 3)
        .map((l: any) => l.text.trim());
      const candidateName = topLines.length > 0
        ? topLines.join(' ')
        : (ocr.text || '').split('\n').map((l: string) => l.trim()).filter(Boolean)[0] ?? '';

      const lightMatch = candidateName ? matchDrinkByName(candidateName, candidates ?? []) : null;

      const match = lightMatch ? (await supabase.from('drinks').select('*').eq('id', lightMatch.id).single()).data : null;

      if (!match) {
        // 2e tentative locale : reconnaissance par embedding (Voyage AI), avant de passer à
        // la vision IA complète. Reconnaissance par hash perceptuel essayée puis abandonnée
        // le 05/10/2026 (trop imprévisible, sensible au zoom/cadrage) ; un embedding est
        // entraîné à reconnaître "le même objet" malgré ces différences. Demandé le 06/10/2026.
        const embeddingMatch = await tryEmbeddingMatch(asset.uri);
        if (embeddingMatch) {
          ocrFallbackNameRef.current = null;
          await openConfirmForDrink(embeddingMatch, null, false);
          return;
        }
        // Toujours pas de correspondance locale : on ne retente jamais une recherche IA texte
        // à partir d'un OCR qui a justement déjà échoué à produire un texte exploitable — on
        // passe directement à la vision IA, bien plus fiable sur une police stylisée/
        // manuscrite que l'OCR embarqué. Son résultat, une fois confirmé, enregistrera
        // l'embedding déjà calculé ci-dessus (voir pendingEmbeddingRef, bouton "Oui c'est elle").
        const visionName = await readLabelWithVision(asset.uri);
        if (visionName) {
          ocrFallbackNameRef.current = null;
          setName(visionName);
          await searchWithAI(visionName, true);
          return;
        }
        showAlert(emoji, t('notInTaverneAlert'));
        return;
      }
      // Garde le nom candidat : si l'utilisateur refuse cette correspondance locale (mauvaise
      // boisson trouvée par erreur), le bouton "Non" pourra retomber sur la recherche IA.
      ocrFallbackNameRef.current = candidateName || null;
      await openConfirmForDrink(match, null, false);
    } catch {
      showAlert(t('error'), t('genericError'));
    } finally {
      setOcrProcessing(false);
    }
  }

  async function uploadUserPhoto(drinkId: string): Promise<string | null> {
    if (!userPhoto || !user) return null;
    // Already a remote URL (existing photo not changed)
    if (userPhoto.startsWith('http')) return userPhoto;
    try {
      const path = `${user.id}/${drinkId}.jpg`;
      let uploadData: Uint8Array | Blob;

      if (!userPhotoBase64) {
        // Pas de base64 disponible (rare, certains appareils/photos volumineuses) :
        // on ne retombe plus sur fetch(uri).blob(), qui peut silencieusement
        // uploader un fichier de 0 octet sur RN — mieux vaut prévenir l'utilisateur
        // que sauvegarder une photo corrompue sans qu'il le sache.
        showAlert(t('photoPickTitle'), t('photoReadError'));
        return null;
      }
      // Base64 → Uint8Array : fiable sur React Native
      const binary = atob(userPhotoBase64);
      const bytes = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
      uploadData = bytes;

      // withTimeout : la modale de collecte bloque explicitement le retour Android et les
      // boutons tant que collecting est vrai (voir handleCollect ci-dessous) — sans borne sur
      // l'upload, une coupure réseau ici figeait la modale entière, sans aucune sortie
      // possible. Audit résilience réseau du 07/09/2026.
      const { error } = await withTimeout(
        Promise.resolve(supabase.storage.from('User_Pictures').upload(path, uploadData, { upsert: true, contentType: 'image/jpeg' })),
        20000,
      );
      if (error) { showAlert(t('photoPickTitle'), t('photoUploadError') + ': ' + error.message); return null; }
      const { data } = supabase.storage.from('User_Pictures').getPublicUrl(path);
      return data.publicUrl;
    } catch (e: any) {
      showAlert(t('photoPickTitle'), t('error') + ': ' + (e?.name === 'TimeoutError' ? t('genericError') : (e?.message ?? t('genericError'))));
      return null;
    }
  }

  async function handleCollect() {
    if (!user || !foundBeer || collecting) return;
    // Ruban (rateToast) plutôt qu'une alerte native ici : reste sur la même page, pas besoin
    // de fermer/rouvrir confirmVisible comme le ferait une 2e <Modal>. Même vérification pour
    // la note, absente jusqu'ici (une note à 0 étoile s'enregistrait silencieusement).
    if (worldSlug === 'beer' && !scanFormat) { showRateToast(t('formatRequiredMsg')); return; }
    // ratingTouched (pas scanRating <= 0) : un 0 délibérément glissé doit être accepté — c'est
    // justement ce que le chiffre allumé (voir ratingTouched plus haut) promet à l'utilisateur.
    // Seul un rating jamais touché ("oublié") doit être bloqué. Bug signalé le 11/09/2026.
    if (!ratingTouched) { showRateToast(t('ratingRequiredMsg')); return; }
    // Filet de sécurité contre le contournement de la limite gratuite (10 boissons/monde) :
    // ce même contrôle existe dans DrinkListScreen.handleAddPress, mais on revérifie aussi
    // ici, au point d'insertion réel, au cas où un futur point d'entrée l'amènerait sans
    // repasser par ce garde-fou.
    if (!wasAlreadyCollected && !isUnlimited && collectedDrinkIds.size >= 10) {
      setConfirmVisible(false);
      showAlert(t('cavePleineTitle'), t('cavePleineMsg'), [
        { text: t('cancel'), style: 'cancel', onPress: () => setConfirmVisible(true) },
        { text: t('subscribeBtn'), onPress: () => navigation.navigate('WorldSelection', { openSubscription: true, chosenWorld: worldSlug }) },
      ]);
      return;
    }
    setCollecting(true);
    try {
      const drinkId = foundBeer.id;
      const photoUrl = await uploadUserPhoto(drinkId);

      const payload: any = { rating: scanRating, comment: scanComment.trim() || null, format: scanFormat, drink_age: clampDrinkAge(scanAge), updated_at: new Date().toISOString() };
      if (photoUrl) payload.user_photo_url = photoUrl;

      const { error } = await withTimeout(
        Promise.resolve(
          existingRatingId
            ? supabase.from('user_ratings').update(payload).eq('id', existingRatingId)
            : supabase.from('user_ratings').insert({ user_id: user.id, drink_id: drinkId, ...payload })
        ),
        15000,
      );
      if (error) { setConfirmVisible(false); showAlert(t('error'), error.message, [{ text: 'OK', onPress: () => setConfirmVisible(true) }]); return; }
      let earnedBadges: Badge[] = [];
      let earnedXp = 0;
      let celebrateFirstDrink = false;
      try {
        // withTimeout : la note est déjà sauvegardée à ce stade (l'insert/update ci-dessus a
        // réussi) — sans borne, un réseau qui pend ici laissait la modale de collecte bloquée
        // à vie (bloque le retour Android), avec zéro moyen d'en sortir. Audit du 10/09/2026.
        earnedXp = await withTimeout(checkAndAwardQuests(user.id, worldSlug, drinkId, !wasAlreadyCollected), 15000);
        // Additionné (pas juste attendu) : avant ce correctif, l'XP d'une quête mensuelle
        // terminée en même temps que cet ajout était bien créditée en base mais absente de
        // l'animation "+XP" (checkAndAwardMonthlyQuests ne renvoyait rien). Corrigé le
        // 07/10/2026.
        earnedXp += await withTimeout(checkAndAwardMonthlyQuests(user.id, worldSlug), 15000);
        earnedBadges = await withTimeout(checkAndAwardBadges(), 15000);

        // Détecte la toute première boisson JAMAIS collectée par cet utilisateur, tous mondes
        // confondus, pour déclencher une seule fois le petit tutoriel "bienvenue dans le
        // système d'XP" (CollectionScreen redirige ensuite vers DrinkListScreen une fois son
        // animation d'ajout terminée). Un simple flag "déjà vu" n'aurait pas suffi : un
        // utilisateur déjà ancien qui ouvre l'app après cette mise à jour n'a encore jamais vu
        // ce tutoriel non plus, mais n'en est pas à sa première boisson — on vérifie donc le
        // nombre RÉEL de boissons distinctes collectées, pas seulement le flag. Voir
        // feedback_collection_count_pattern : jamais compter les lignes user_ratings brutes,
        // toujours des drink_id distincts (formats/âges multiples possibles par boisson).
        if (!wasAlreadyCollected && consumeForceXpIntro()) {
          // Bouton dev (WorldSelectionScreen) : teste le tutoriel sans avoir besoin d'un
          // compte vierge, en sautant la vérification du nombre réel de boissons ci-dessous.
          celebrateFirstDrink = true;
        } else if (!wasAlreadyCollected && !(await withTimeout(hasSeenTour('xp_intro', user.id), 5000))) {
          const { data: allRatings } = await withTimeout(
            Promise.resolve(supabase.from('user_ratings').select('drink_id').eq('user_id', user.id)),
            10000,
          );
          const distinctCount = new Set((allRatings ?? []).map((r: any) => r.drink_id)).size;
          if (distinctCount === 1) {
            celebrateFirstDrink = true;
          } else {
            // Boissons déjà collectées avant l'existence de ce tutoriel : on ne l'affiche pas
            // rétroactivement, mais on le marque vu pour ne plus jamais revérifier ce compte.
            markTourSeen('xp_intro', user.id);
          }
        }
      } catch { /* quêtes/badges non critiques : ne bloque jamais la sauvegarde de la note elle-même */ }
      setConfirmVisible(false);
      setFoundBeer(null);
      setScanImageUrl(null);
      setScanAge('');
      setUserPhoto(null);
      setUserPhotoBase64(null);
      setExistingRatingId(null);
      if (earnedBadges.length > 0) showBadge(earnedBadges);
      navigation.dispatch(StackActions.replace('Collection', { worldSlug, newDrinkId: drinkId, newDrinkRating: scanRating, newDrinkXp: earnedXp, celebrateFirstDrink }));
    } catch { setConfirmVisible(false); showAlert(t('error'), t('recordError'), [{ text: 'OK', onPress: () => setConfirmVisible(true) }]); }
    finally { setCollecting(false); }
  }


  // La vérification des conditions et l'attribution se font désormais côté serveur (RPC
  // award_earned_badges, SECURITY DEFINER) — le client ne peut plus écrire lui-même dans
  // user_badges (verrouillé par un trigger, voir secure_badge_awarding.sql) : un utilisateur
  // pouvait sinon s'attribuer n'importe quel badge via un appel API direct, sans jamais
  // remplir la vraie condition. Signalé et corrigé le 13/09/2026.
  async function checkAndAwardBadges(): Promise<Badge[]> {
    if (!user) return [];
    const { data, error } = await supabase.rpc('award_earned_badges', { p_world_slug: worldSlug });
    if (error) return [];
    return (data ?? []) as Badge[];
  }

  function searchBeers(text: string) {
    setName(text);
    setSelectedDrink(null);
    setNoResults(false);
    if (!text.trim()) { setSuggestions([]); return; }
    if (searchBeersTimer.current) clearTimeout(searchBeersTimer.current);
    searchBeersTimer.current = setTimeout(async () => {
      try {
        const { data: world } = await supabase.from('worlds').select('id').eq('slug', worldSlug).single();
        if (!world) return;
        const { data } = await supabase.from('drinks').select('*')
          .eq('world_id', world.id)
          .ilike('name', `${text.trim()}%`)
          .limit(15);
        setSuggestions(data ?? []);
        setNoResults((data ?? []).length === 0);
      } catch { /* suggestions non critiques */ }
    }, 600);
  }


  async function searchWithAI(explicitName?: string, extendedTimeout?: boolean) {
    const drinkName = (typeof explicitName === 'string' ? explicitName : name).trim();
    // Une marque avec beaucoup de variantes (ex. Isautier et ses 10+ rhums arrangés) peut
    // prendre plus de 30s à énumérer intégralement — mesuré en direct à 34,6s. L'Edge
    // Function ai-drink-search streame sa propre requête Claude et garde les entrées déjà
    // complètes au bout du délai plutôt que de tout jeter (voir extendedTimeout ci-dessous).
    // \p{L}\p{N} : au moins une lettre ou un chiffre. Sans ce garde, une saisie du type "???"
    // ou "..." (non vide après trim) déclenchait quand même un appel réel à l'Edge Function
    // ai-drink-search (Tavily + Claude), donc un coût API pour une requête qui ne peut jamais
    // aboutir.
    if (!drinkName || !/[\p{L}\p{N}]/u.test(drinkName)) return;
    aiAbortRef.current?.abort();
    const abortCtrl = new AbortController();
    aiAbortRef.current = abortCtrl;
    setAiSearching(true);
    setAiSuggestions([]);
    setSuggestions([]);
    setNoResults(false);
    try {
      const { data: world } = await withTimeout(supabase.from('worlds').select('id').eq('slug', worldSlug).single(), 15000);

      // Récupère uniquement les variétés déjà dans la COLLECTION de l'utilisateur (sans
      // filtrer par nom ici : un ilike sur le texte tapé ratait les expressions déjà
      // collectées dont le nom ne contient pas ce texte, ex. taper "kwak blonde" puis avoir
      // déjà collecté "Pauwel Kwak" — ce nom ne contient pas "blonde", donc il n'était
      // jamais exclu des suggestions IA même une fois réellement collecté. Le vrai filtrage
      // se fait plus bas via la comparaison normalisée nom+alias contre les résultats IA.)
      const { data: userRatings } = user
        ? await withTimeout(supabase.from('user_ratings').select('drink_id').eq('user_id', user.id), 15000)
        : { data: [] };
      const userDrinkIds = (userRatings ?? []).map((r: any) => r.drink_id as string);
      // Découpé en lots de 150 : même limite d'URL .in() que CollectionScreen (bug corrigé le
      // 09/09/2026).
      const existingDrinksRows: any[] = [];
      if (world && userDrinkIds.length > 0) {
        await Promise.all(chunk(userDrinkIds, 150).map(async (idsChunk) => {
          const { data } = await withTimeout(supabase.from('drinks').select('name').in('id', idsChunk).eq('world_id', world.id), 15000);
          if (data) existingDrinksRows.push(...data);
        }));
      }
      const existingNames: string[] = existingDrinksRows.map((d: any) => d.name as string);

      // Tavily + Claude tournent maintenant côté serveur (Edge Function ai-drink-search) :
      // les clés ANTHROPIC_API_KEY/TAVILY_API_KEY ne doivent jamais être embarquées dans le
      // bundle client (une variable EXPO_PUBLIC_* est extractible de l'APK/IPA par n'importe
      // qui). Le timeout côté client protège juste contre un appel réseau qui ne répond jamais.
      const callAiSearch = (useExtended: boolean) => supabase.functions.invoke('ai-drink-search', {
        body: {
          drinkName,
          worldSlug,
          lang,
          hints: { brand: brand.trim(), type: type.trim(), country: country.trim(), abv: abv.trim() },
          extendedTimeout: useExtended,
        },
        signal: abortCtrl.signal,
      });

      let { data: aiData, error: aiError } = await callAiSearch(!!extendedTimeout);
      if (abortCtrl.signal.aborted) return;
      if (aiError || !aiData) {
        showAlert(t('error'), t('aiContactError'));
        return;
      }

      let aiBeers: any[] = Array.isArray(aiData.beers) ? aiData.beers : [];
      let wrongCategory = !!aiData.wrongCategory;
      let complete = !!aiData.complete;

      // Le temps de réflexion de Claude varie beaucoup d'une requête à l'autre, y compris
      // pour un nom identique (mesuré : 6,7s puis 31s+ sur la même recherche) — le délai
      // court échoue donc parfois par pur hasard, pas parce que la requête serait
      // intrinsèquement difficile. Plutôt que d'agrandir le délai par défaut pour tout le
      // monde (ce qui ralentirait aussi les recherches qui auraient réussi vite), on retente
      // une seule fois avec le délai long, en silence, uniquement dans ce cas précis — la
      // grande majorité des recherches restent aussi rapides qu'avant.
      if (aiBeers.length === 0 && !complete && !extendedTimeout) {
        const retry = await callAiSearch(true);
        if (abortCtrl.signal.aborted) return;
        if (!retry.error && retry.data) {
          aiBeers = Array.isArray(retry.data.beers) ? retry.data.beers : [];
          wrongCategory = !!retry.data.wrongCategory;
          complete = !!retry.data.complete;
        }
      }

      if (aiBeers.length === 0) {
        if (!complete) {
          showAlert('IA', t('aiResponseError'));
        } else if (wrongCategory) {
          const worldLabel = worldSlug === 'beer' ? t('worldBeer') : worldSlug === 'whisky' ? t('worldWhisky') : t('worldRhum');
          showAlert('IA', t('worldMismatchMsg').replace('{name}', drinkName).replace('{world}', worldLabel));
        } else {
          showAlert('IA', `"${drinkName}" ${t('aiNotFoundMsg')}`);
        }
        return;
      }

      // Filtre code (filet de sécurité en plus du prompt)
      const existingNormalized = new Set(existingNames.map(normalizeForComparison));

      const beers = aiBeers.filter((b: any) => {
        const allNames = [b.name as string, ...((b.aliases as string[]) ?? [])];
        return !allNames.some(n => existingNormalized.has(normalizeForComparison(n)));
      });

      if (beers.length === 0) {
        setAllCollectedDrinkName(drinkName); setConfirmStep('allCollected'); setConfirmVisible(true);
        return;
      }
      setAiSuggestions(beers);
      Keyboard.dismiss();
      setTimeout(() => scrollRef.current?.scrollTo({ y: 260, animated: true }), 200);
    } catch (e: any) {
      // Recherche annulée volontairement (l'utilisateur a quitté l'écran ou relancé une
      // nouvelle recherche par-dessus) — pas une vraie erreur réseau, ne pas alerter dessus.
      if (abortCtrl.signal.aborted || e?.name === 'AbortError') return;
      showAlert(t('error'), e?.message === 'timeout' ? t('aiContactError') : (e?.message ?? t('aiContactError')));
    } finally {
      setAiSearching(false);
    }
  }

  async function selectAiSuggestion(beer: any) {
    // Sélection manuelle depuis une liste de suggestions IA : le repli automatique vers
    // l'IA sur "Non" (voir pickLabelPhoto) ne s'applique qu'à un match local OCR, pas ici.
    ocrFallbackNameRef.current = null;
    // Filet de sécurité, même raison que selectSuggestion ci-dessous : le clavier est déjà
    // censé être fermé à ce stade (searchWithAI le fait au moment d'afficher la liste), mais
    // mieux vaut le garantir ici aussi plutôt que de supposer. Repéré le 07/10/2026.
    Keyboard.dismiss();
    const missing: string[] = [];
    if (!beer.country) missing.push('pays');
    if (!beer.type) missing.push('style');
    if (beer.abv == null) missing.push('degré d\'alcool');
    if (missing.length > 0) {
      showAlert('IA', t('missingFieldsMsg').replace('{name}', beer.name).replace('{fields}', missing.join(', ')));
      return;
    }
    setAiSuggestions([]);
    setNoResults(false);
    try {
      const { data: world } = await supabase.from('worlds').select('id').eq('slug', worldSlug).single();
      if (!world) return;

      // Vérifie si la bière existe déjà avec comparaison normalisée (triple=tripel, etc.)
      const brandSearch = (beer.brand as string | null) || (beer.name as string).split(' ')[0];
      const { data: candidates } = await supabase.from('drinks')
        .select('*').eq('world_id', world.id).ilike('name', `%${brandSearch}%`).limit(50);
      const allNames = [beer.name as string, ...((beer.aliases as string[]) ?? [])];
      const existingDrink = (candidates ?? []).find(
        (c: any) => allNames.some(n => normalizeForComparison(n) === normalizeForComparison(c.name as string))
      );
      let drinkRecord = existingDrink ?? null;
      if (!drinkRecord) {
        const searchName = (beer.name as string).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
        // upsert + ignoreDuplicates plutôt qu'un simple insert : si un autre utilisateur a
        // ajouté cette même boisson entre la vérification ci-dessus et cet insert (race
        // condition), la contrainte UNIQUE(world_id, search_name) fait que rien n'est
        // inséré ici au lieu de planter ou de créer un doublon — on va alors chercher la
        // ligne que l'autre requête vient de créer.
        // style_category doit être une des valeurs fixes du filtre (voir stylesByWorld) —
        // filet de sécurité au cas où l'IA ignorerait la consigne du prompt et inventerait
        // autre chose : mieux vaut null (non filtrable) qu'une valeur qui ne matchera jamais.
        const styleCategory = stylesByWorld[worldSlug]?.includes(beer.style_category) ? beer.style_category : null;
        const { data: insertedRows, error: insertErr } = await supabase.from('drinks').upsert({
          world_id: world.id, name: beer.name, brand: beer.brand || null,
          brewery: beer.brewery || null,
          country: normalizeCountry(beer.country) || beer.country || null, type: beer.type || null,
          abv: beer.abv ?? null, description: beer.description ? beer.description.split(/\s+/).slice(0, 30).join(' ') : null,
          search_name: searchName, category: worldSlug, style_category: styleCategory,
        }, { onConflict: 'world_id,search_name', ignoreDuplicates: true }).select();
        if (insertErr) { showAlert(t('error'), insertErr.message); return; }
        if (insertedRows && insertedRows.length > 0) {
          drinkRecord = insertedRows[0];
        } else {
          const { data: existing } = await supabase.from('drinks')
            .select('*').eq('world_id', world.id).eq('search_name', searchName).maybeSingle();
          if (!existing) { showAlert(t('error'), t('loadDrinkError')); return; }
          drinkRecord = existing;
        }
      }
      // Synchronise les champs grisés du formulaire (nom/marque/style/pays/degré) avec la
      // boisson réellement sélectionnée — sans ça ils gardaient leur ancienne valeur (texte
      // tapé avant la recherche IA) au lieu de refléter la fiche affichée dans la fenêtre de
      // confirmation, qui elle utilise déjà drinkRecord via openConfirmForDrink ci-dessous.
      setSelectedDrink(drinkRecord);
      setName(drinkRecord.name);
      setBrand(stripGenericProducerPrefix(drinkRecord.brewery || drinkRecord.brand));
      setType(drinkRecord.type ?? '');
      setCountry(drinkRecord.country ?? '');
      setAbv(drinkRecord.abv != null ? String(drinkRecord.abv) : '');
      await openConfirmForDrink(drinkRecord, null, false);
    } catch { showAlert(t('error'), t('loadDrinkNetworkError')); }
  }

  function selectSuggestion(drink: any) {
    // Sans ça, le clavier restait ouvert après une sélection depuis la liste locale (celle
    // affichée en tapant, avant tout passage par l'IA) — il cachait le bouton "Ajouter une
    // bière" plus bas, sans indication claire pour l'utilisateur de où aller ensuite.
    // Repéré le 07/10/2026.
    Keyboard.dismiss();
    setSelectedDrink(drink);
    setNoResults(false);
    setName(drink.name);
    setBrand(stripGenericProducerPrefix(drink.brewery || drink.brand));
    setType(drink.type ?? '');
    setCountry(drink.country ?? '');
    setAbv(drink.abv != null ? String(drink.abv) : '');
    setSuggestions([]);
  }

  async function handleSubmit() {
    if (!selectedDrink) {
      showAlert(emoji, t('drinkNotFoundAlert'));
      return;
    }
    // Garde anti-double-tap : sans elle, un double-tap sur réseau lent déclenche deux appels
    // concurrents dont le second (résolution imprévisible) peut écraser silencieusement les
    // champs déjà saisis par l'utilisateur dans la modale ouverte par le premier. Audit
    // résilience réseau du 07/09/2026.
    if (!user || saving) return;
    setSaving(true);
    try {
      // Même fix que openConfirmForDrink : description traduite plutôt que le champ brut
      // (toujours en français) de la boisson déjà au catalogue.
      const [{ data: existing }, { data: tr }] = await Promise.all([
        supabase.from('user_ratings').select('id, rating, comment, user_photo_url, format, drink_age')
          .eq('user_id', user.id).eq('drink_id', selectedDrink.id)
          .order('created_at', { ascending: false }).limit(1).maybeSingle(),
        supabase.from('drink_translations').select('description').eq('drink_id', selectedDrink.id).eq('lang', lang).maybeSingle(),
      ]);
      setExistingRatingId(existing?.id ?? null);

      setFoundBeer(tr?.description ? { ...selectedDrink, description: tr.description } : selectedDrink);
      setScanImageUrl(selectedDrink.image_url || null);
      setScanRating(existing?.rating ?? 0);
      setRatingTouched(!!existing);
      setScanComment(existing?.comment ?? '');
      setScanFormat((existing?.format as any) ?? null);
      setScanAge(existing?.drink_age ?? '');
      setOriginalRating(existing?.rating ?? 0);
      setOriginalComment(existing?.comment ?? '');
      setUserPhoto(existing?.user_photo_url ?? null);
      setWasAlreadyCollected(!!existing);
      setConfirmStep(existing ? 'already' : 'confirm');
      setConfirmVisible(true);
    } catch { showAlert(t('error'), t('loadGenericError')); }
    finally { setSaving(false); }
  }

  // ── Interface unifiée ────────────────────────────────────────────────────
  const icons = WORLD_ICONS[worldSlug] ?? WORLD_ICONS.beer;
  const nameFieldKey = worldSlug === 'beer' ? t('beerNameField') : worldSlug === 'whisky' ? t('whiskyNameField') : t('rhumNameField');
  const brandLabel = worldSlug === 'beer' ? t('brewery') : t('distillery');
  const namePh = t(worldSlug === 'beer' ? 'namePlaceholderBeer' : worldSlug === 'whisky' ? 'namePlaceholderWhisky' : 'namePlaceholderRhum');
  const brandPh = t(worldSlug === 'beer' ? 'brandPlaceholderBeer' : worldSlug === 'whisky' ? 'brandPlaceholderWhisky' : 'brandPlaceholderRhum');
  const notInTaverneMsg = worldSlug === 'beer' ? t('notInTaverneBeer') : worldSlug === 'whisky' ? t('notInTaverneWhisky') : t('notInTaverneRhum');
  const submitLabel = worldSlug === 'beer' ? t('submitBeer') : worldSlug === 'whisky' ? t('submitWhisky') : t('submitRhum');
  const bgImg = BG_IMAGES[worldSlug] ?? BG_IMAGES.beer;

  return (
      <ImageBackground source={bgImg} style={s.container} resizeMode="cover">
        <View style={[StyleSheet.absoluteFill, { backgroundColor: theme.background + 'D0' }]} />
        <KeyboardAvoidingView style={s.safe} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <SafeAreaView style={s.safe}>
          <ScrollView ref={scrollRef} contentContainerStyle={s.scroll} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false} keyboardDismissMode="on-drag">

            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <TouchableOpacity onPress={() => navigation.goBack()} style={s.backBtn}>
                <Text style={s.backText} allowFontScaling={false}>{t('back')}</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={() => setTourVisible(true)} style={s.helpBtn}>
                <Text style={s.helpBtnText}>?</Text>
              </TouchableOpacity>
            </View>

            <View ref={welcomeRef} style={{ height: 1 }} />

            {/* Section scan + conseil */}
            <View style={s.topSection}>
              {/* Le spinner se superpose en overlay plutôt que de remplacer l'image+texte :
                  ça évite que le bouton (et donc tout ce qui suit) change de hauteur et
                  fasse remonter le reste de l'écran pendant la recherche. */}
              <TouchableOpacity ref={scanRef} style={s.scanWrap} activeOpacity={0.8} onPress={openScanChoice} disabled={ocrProcessing}>
                <Image source={worldSlug === 'rum' ? require('../../../assets/scan_rum.png') : require('../../../assets/scan_picture.png')} style={[s.scanImg, ocrProcessing && s.scanImgLoading]} resizeMode="contain" />
                <Text style={[s.cameraLabel, ocrProcessing && s.scanImgLoading]} numberOfLines={1} adjustsFontSizeToFit>{t('scanLabel')}</Text>
                {ocrProcessing && (
                  <ActivityIndicator color={theme.textMuted} size="large" style={s.scanLoadingOverlay} />
                )}
              </TouchableOpacity>

              <View style={s.conseil}>
                <Image source={require('../../../assets/page_add.png')} style={s.conseilBg} resizeMode="stretch" />
                <Text style={s.conseilTitle}>{t('tavernTip')}</Text>
                <ParchmentText
                  style={s.conseilText}
                  messages={[
                    t('tavernTipText'),
                    t('tavernTipContact'),
                    t('tavernTipExactName'),
                    t('tavernTipAiReliability'),
                    t('tavernTipRetryFields'),
                    t('tavernTipAiDuration'),
                  ]}
                />
              </View>
            </View>


            {/* Bouton Recherche IA — désactivé si une suggestion locale est déjà sélectionnée
                (champs déjà remplis), pour éviter un tap malheureux qui relancerait une
                recherche IA inutile alors que la boisson est déjà trouvée. Redevient actif
                dès que l'utilisateur retouche le nom (selectSuggestion → setSelectedDrink(null)
                au moindre changement du champ). */}
            <TouchableOpacity
              ref={aiBtnRef}
              style={[s.aiStandaloneBtn, (!name.trim() || aiSearching || !!selectedDrink) && s.aiStandaloneBtnDisabled]}
              onPress={() => { scannedBarcodeRef.current = null; searchWithAI(); }}
              disabled={aiSearching || !name.trim() || !!selectedDrink}
              activeOpacity={0.8}
            >
              <Text style={s.aiStandaloneBtnText}>{t('searchWithAI')}</Text>
            </TouchableOpacity>

            <View style={s.fieldsBackground}>
              <View style={s.fields}>

                {suggestions.length > 0 && aiSuggestions.length === 0 && (
                  <ScrollView style={s.suggestionsBox} nestedScrollEnabled keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
                    {suggestions.map(s2 => (
                      <TouchableOpacity key={s2.id} style={[s.suggestionItem, s.suggestionRow]} onPress={() => selectSuggestion(s2)}>
                        <View style={{ flex: 1 }}>
                          <Text style={s.suggestionName}>{s2.name}</Text>
                          {(s2.brewery || s2.brand) ? <Text style={s.suggestionMeta}>{stripGenericProducerPrefix(s2.brewery || s2.brand)}{s2.type ? ` · ${s2.type}` : ''}</Text> : null}
                        </View>
                        {collectedDrinkIds.has(s2.id) ? <Text style={s.collectedCheck}>✓</Text> : null}
                      </TouchableOpacity>
                    ))}
                  </ScrollView>
                )}
                {noResults && aiSuggestions.length === 0 && (
                  <View style={s.noResultsBox}>
                    <Text style={s.noResultsText}>{emoji}  {notInTaverneMsg}</Text>
                    <TouchableOpacity style={s.aiBtn} onPress={() => { scannedBarcodeRef.current = null; searchWithAI(); }} disabled={aiSearching} activeOpacity={0.8}>
                      {aiSearching
                        ? <ActivityIndicator color="#fff" size="small" />
                        : <Text style={s.aiBtnText}>{t('searchWithAI')}</Text>
                      }
                    </TouchableOpacity>
                  </View>
                )}
                {aiSuggestions.length > 0 && (
                  <ScrollView style={s.suggestionsBox} nestedScrollEnabled keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
                    <Text style={[s.suggestionMeta, { padding: 10, paddingBottom: 4 }]}>🤖 Résultats IA — choisissez une variété :</Text>
                    {aiSuggestions.map((b, i) => {
                      const isCollected = [b.name, ...((b.aliases as string[]) ?? [])].some((n: string) => collectedNames.has(normalizeForComparison(n)));
                      return (
                        <TouchableOpacity key={i} style={[s.suggestionItem, s.suggestionRow]} onPress={() => selectAiSuggestion(b)}>
                          <View style={{ flex: 1 }}>
                            <Text style={s.suggestionName}>{b.name}</Text>
                            <Text style={s.suggestionMeta}>{stripGenericProducerPrefix(b.brewery || b.brand)}{b.type ? ` · ${b.type}` : ''}{b.abv != null ? ` · ${b.abv}%` : ''}</Text>
                          </View>
                          {isCollected ? <Text style={s.collectedCheck}>✓</Text> : null}
                        </TouchableOpacity>
                      );
                    })}
                  </ScrollView>
                )}
                <View ref={submitRef}>
                <View ref={nameFieldRef} style={s.field}>
                  <Image source={icons.name} style={[s.fieldIconImg, worldSlug === 'rum' && { width: 52, height: 52, marginLeft: -8 }]} resizeMode="contain" />
                  <View style={s.fieldContent}>
                    <Text style={s.fieldLabel}>{nameFieldKey}</Text>
                    <TextInput style={s.fieldInput} placeholder={namePh} placeholderTextColor={theme.textMuted} value={name} onChangeText={searchBeers} inputAccessoryViewID="blank-accessory" maxLength={60} autoCorrect={false} />
                  </View>
                </View>

                <View style={s.divider} />

                <View>
                {/* Brasserie/style/pays/degré : grisés et non modifiables une fois une
                    boisson locale sélectionnée (champs déjà remplis depuis le catalogue,
                    on évite qu'un tap accidentel les fasse diverger de la fiche réelle).
                    Redeviennent actifs dès que le nom est retouché (setSelectedDrink(null)). */}
                <View style={[s.field, !!selectedDrink && s.fieldDisabled]}>
                  <Image source={icons.brand} style={s.fieldIconImg} resizeMode="contain" />
                  <View style={s.fieldContent}>
                    <Text style={s.fieldLabel}>{brandLabel}</Text>
                    <TextInput style={s.fieldInput} placeholder={brandPh} placeholderTextColor={theme.textMuted} value={brand} onChangeText={setBrand} editable={!selectedDrink} inputAccessoryViewID="blank-accessory" />
                  </View>
                </View>

                <View style={s.divider} />

                <TouchableOpacity style={[s.field, !!selectedDrink && s.fieldDisabled]} onPress={() => setStyleModalVisible(true)} disabled={!!selectedDrink} activeOpacity={0.8}>
                  {worldSlug === 'beer' ? (
                    <View style={s.fieldIconImg}>
                      <Image source={icons.style} style={{ width: scale(64), height: scale(64), position: 'absolute', top: verticalScale(-13), left: scale(-13) }} resizeMode="contain" />
                    </View>
                  ) : (
                    <Image source={icons.style} style={s.fieldIconImg} resizeMode="contain" />
                  )}
                  <View style={s.fieldContent}>
                    <Text style={s.fieldLabel}>{t('styleLabel')}</Text>
                    <Text style={type ? s.fieldValue : s.fieldPlaceholder}>{type || t('selectStyle')}</Text>
                  </View>
                  <Text style={s.chevron}>∨</Text>
                </TouchableOpacity>

                <View style={s.divider} />

                <TouchableOpacity style={[s.field, !!selectedDrink && s.fieldDisabled]} onPress={() => setCountryModalVisible(true)} disabled={!!selectedDrink} activeOpacity={0.8}>
                  <Image source={require('../../../assets/earth.png')} style={s.fieldIconImg} resizeMode="contain" />
                  <View style={s.fieldContent}>
                    <Text style={s.fieldLabel}>{t('countryLabel')}</Text>
                    <Text style={country ? s.fieldValue : s.fieldPlaceholder}>{country ? translateCountry(country, lang) : t('selectCountry')}</Text>
                  </View>
                  <Text style={s.chevron}>∨</Text>
                </TouchableOpacity>

                <View style={s.divider} />

                <View style={[s.field, !!selectedDrink && s.fieldDisabled]}>
                  <Image source={require('../../../assets/alcool.png')} style={s.fieldIconImg} resizeMode="contain" />
                  <View style={s.fieldContent}>
                    <Text style={s.fieldLabel}>{t('alcoholDegree')}</Text>
                    <TextInput
                      style={s.fieldInput}
                      placeholder={t('abvPh')}
                      placeholderTextColor={theme.textMuted}
                      value={abv}
                      onChangeText={setAbv}
                      editable={!selectedDrink}
                      keyboardType={Platform.OS === 'android' ? 'number-pad' : 'decimal-pad'}
                      autoCorrect={false}
                      autoComplete="off"
                    />
                  </View>
                  <Text style={s.unit}>% vol.</Text>
                </View>
                </View>{/* end fieldsGroupRef */}
                </View>{/* end submitRef */}

              </View>
            </View>

            {/* Bouton ajouter → actif seulement si une boisson a été sélectionnée dans la liste */}
            <TouchableOpacity style={[s.submitBtn, !selectedDrink && s.submitBtnDisabled]} onPress={() => selectedDrink && handleSubmit()} disabled={!selectedDrink || saving} activeOpacity={0.85}>
              <Text style={s.submitPlus}>➕</Text>
              <Text style={s.submitText}>{submitLabel}</Text>
            </TouchableOpacity>

          </ScrollView>
        </SafeAreaView>
        </KeyboardAvoidingView>

        {/* Modal Scanner */}
        <Modal visible={scannerVisible} animationType="slide" onRequestClose={() => setScannerVisible(false)}>
          <View style={s.scannerContainer}>
            {/* {scannerVisible && ...} et pas juste la <Modal> autour : fermer une <Modal> RN
                (visible=false) cache son contenu mais ne le démonte jamais — CameraView restait
                monté et la caméra active en arrière-plan après un premier scan, bloquant le
                matériel caméra au scan suivant (gel irrécupérable, nécessitant de tuer l'app).
                En la démontant vraiment ici, elle relâche la caméra à chaque fermeture et en
                acquiert une instance fraîche à chaque réouverture. Trouvé le 03/10/2026 après
                plusieurs correctifs infructueux sur le timing des <Modal>. */}
            {scannerVisible && (
              <CameraView
                style={StyleSheet.absoluteFillObject}
                facing="back"
                onBarcodeScanned={handleBarCodeScanned}
                barcodeScannerSettings={{ barcodeTypes: ['ean13', 'ean8', 'upc_a', 'upc_e', 'code128', 'code39'] }}
              />
            )}
            <View style={s.scannerOverlay}>
              <View style={s.scannerFrame} />
              {collecting
                ? <ActivityIndicator color={theme.primary} size="large" style={{ marginTop: verticalScale(24) }} />
                : <Text style={s.scannerHint}>{t('scannerHint')}</Text>
              }
            </View>
            <TouchableOpacity style={s.scannerClose} onPress={() => setScannerVisible(false)}>
              <Text style={s.scannerCloseText}>✕ {t('cancel')}</Text>
            </TouchableOpacity>
          </View>
        </Modal>

        {/* Modal Confirmation bière scannée */}
        <Modal visible={confirmVisible} transparent animationType="slide" onRequestClose={() => {
          // Ignore le bouton retour Android pendant une sauvegarde en cours (handleCollect) :
          // sinon la modale se ferme visuellement mais l'écriture Supabase continue en arrière-
          // plan, puis handleCollect() la referme/réinitialise une seconde fois à la fin, ce qui
          // peut surprendre l'utilisateur qui a déjà navigué ailleurs entre-temps.
          if (collecting) return;
          setConfirmVisible(false); setFoundBeer(null); setScanImageUrl(null);
          if (!fromBarcode) {
            setName(''); setBrand(''); setType(''); setCountry('');
            setAbv(''); setAbvOperator(null); setSelectedDrink(null);
            setSuggestions([]); setNoResults(false);
            setUserPhoto(null); setUserPhotoBase64(null);
          }
        }}>
          <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
          <View style={s.modal}>
            {confirmStep === 'confirm' && (
              <TouchableOpacity style={StyleSheet.absoluteFill} onPress={() => {
                setConfirmVisible(false); setFoundBeer(null); setScanImageUrl(null);
                if (!fromBarcode) {
                  setName(''); setBrand(''); setType(''); setCountry('');
                  setAbv(''); setAbvOperator(null); setSelectedDrink(null);
                  setSuggestions([]); setNoResults(false);
                  setUserPhoto(null); setUserPhotoBase64(null);
                }
              }} />
            )}
            <View style={s.confirmBox}>

              {/* Ruban d'erreur, même principe que panelToast dans DrinkDetailScreen.tsx "Mon
                  carnet" : format/note manquant à la validation. Demandé le 11/09/2026. */}
              {confirmStep === 'rate' && rateToast && (
                <View style={{ position: 'absolute', top: verticalScale(10), left: scale(16), right: scale(16), zIndex: 50, backgroundColor: theme.primary, borderRadius: moderateScale(10), paddingVertical: moderateScale(8), paddingHorizontal: moderateScale(14), alignItems: 'center' }}>
                  <Text style={{ color: '#0D0A05', fontFamily: 'Cinzel-Bold', fontSize: moderateScale(12, 0.3) }}>{rateToast}</Text>
                </View>
              )}

              {confirmStep === 'allCollected' ? (
                <>
                  <Text style={s.alreadyEmoji}>🔍</Text>
                  <Text style={s.confirmQuestion}>{t('aiAllCollectedTitle')}</Text>
                  <Text style={s.confirmName}>{allCollectedDrinkName}</Text>
                  <Text style={s.alreadyMsg}>{t('aiAllCollectedMsg')}</Text>
                  <View style={s.confirmBtns}>
                    <TouchableOpacity style={[s.confirmYes, { flex: 1 }]} onPress={() => { setConfirmVisible(false); setAllCollectedDrinkName(''); setConfirmStep('confirm'); }}>
                      <Text style={s.confirmYesText}>{t('closeBtn')}</Text>
                    </TouchableOpacity>
                  </View>
                </>
              ) : confirmStep === 'already' ? (
                <>
                  <Text style={s.alreadyEmoji}>{emoji}</Text>
                  <Text style={s.confirmQuestion}>{t('alreadyInCollection')}</Text>
                  <Text style={s.confirmName}>{foundBeer?.name}</Text>
                  <Text style={s.alreadyMsg}>{t('alreadyCollectionMsg')}</Text>
                  <View style={s.starsRow}>
                    {[1,2,3,4,5].map((star) => (
                      <Text key={star} style={[s.star, { color: star <= (scanRating ?? 0) ? theme.primary : `${theme.primary}40` }]}>★</Text>
                    ))}
                  </View>
                  <View style={s.confirmBtns}>
                    <TouchableOpacity style={s.confirmNo} onPress={() => { setConfirmVisible(false); setFoundBeer(null); setScanImageUrl(null); }}>
                      <Text style={s.confirmNoText}>{t('closeBtn')}</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={s.confirmYes} onPress={() => setConfirmStep('rate')}>
                      <Text style={s.confirmYesText}>{t('editBtn')}</Text>
                    </TouchableOpacity>
                  </View>
                </>
              ) : confirmStep === 'confirm' ? (
                <ScrollView showsVerticalScrollIndicator={false}>
                  <Text style={s.confirmQuestion}>{t('isThisRight')}</Text>
                  {foundBeer && (
                    <>
                      <ScanImage uri={scanImageUrl} worldSlug={worldSlug} />
                      <Text style={s.confirmName}>{foundBeer.name}</Text>
                      {(foundBeer.brewery || foundBeer.brand) ? (
                        <View style={s.confirmMetaRow}>
                          <Image source={WORLD_ICONS[worldSlug]?.brand ?? require('../../../assets/brewery.png')} style={s.confirmMetaIcon} resizeMode="contain" />
                          <Text style={s.confirmMeta}>{stripGenericProducerPrefix(foundBeer.brewery || foundBeer.brand)}</Text>
                        </View>
                      ) : null}
                      {foundBeer.country ? (
                        <View style={s.confirmMetaRow}>
                          <Image source={require('../../../assets/earth.png')} style={s.confirmMetaIcon} resizeMode="contain" />
                          <Text style={s.confirmMeta}>{translateCountry(foundBeer.country, lang)}</Text>
                        </View>
                      ) : null}
                      {foundBeer.abv != null ? (
                        <View style={s.confirmMetaRow}>
                          <Image source={require('../../../assets/alcool.png')} style={s.confirmMetaIcon} resizeMode="contain" />
                          <Text style={s.confirmMeta}>{foundBeer.abv_max != null ? `${foundBeer.abv}%-${foundBeer.abv_max}%` : `${foundBeer.abv}%`} vol.</Text>
                        </View>
                      ) : null}
                      {foundBeer.quantity ? <Text style={s.confirmMeta}>📦  {foundBeer.quantity}</Text> : null}
                      {foundBeer.packaging ? <Text style={s.confirmMeta}>♻️  {foundBeer.packaging}</Text> : null}
                      {foundBeer.description ? (
                        <>
                          <Text style={[s.confirmMeta, { marginTop: 10, color: theme.primary }]}>{t('ingredients')}</Text>
                          <Text style={s.confirmDesc}>{foundBeer.description}</Text>
                        </>
                      ) : null}
                    </>
                  )}
                  <View style={s.confirmBtns}>
                    <TouchableOpacity style={s.confirmNo} onPress={() => {
                      setConfirmVisible(false); setFoundBeer(null); setScanImageUrl(null);
                      // Boisson refusée : son code-barres éventuellement mémorisé n'a plus lieu
                      // d'être associé à ce qui suit (nouveau scan ou recherche repartant à zéro).
                      scannedBarcodeRef.current = null;
                      // setTimeout dans les deux branches ci-dessous : confirmVisible se ferme
                      // ici même, rouvrir une autre <Modal> (caméra ou recherche IA) dans le
                      // même tick les fait se chevaucher au niveau natif — même piège que
                      // scanLookupPhase, voir feedback_rn_modal_gotchas. Signalé le 03/10/2026.
                      if (fromBarcode) {
                        scannedRef.current = false; setScanned(false);
                        setTimeout(() => setScannerVisible(true), 300);
                      } else if (ocrFallbackNameRef.current) {
                        // Match local OCR refusé : ce n'était pas la bonne boisson malgré le
                        // texte trouvé en commun — on retente via l'IA plutôt que de renvoyer
                        // vers un écran vide sans recours.
                        const fallbackName = ocrFallbackNameRef.current;
                        ocrFallbackNameRef.current = null;
                        setName(fallbackName);
                        setTimeout(() => searchWithAI(fallbackName, true), 300);
                      } else {
                        setName(''); setBrand(''); setType(''); setCountry('');
                        setAbv(''); setAbvOperator(null); setSelectedDrink(null);
                        setSuggestions([]); setNoResults(false);
                        setUserPhoto(null); setUserPhotoBase64(null);
                      }
                    }}>
                      <Text style={s.confirmNoText}>{fromBarcode ? t('noRescan') : ocrFallbackNameRef.current ? t('noSearchAI') : t('cancel')}</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={s.confirmYes} onPress={() => {
                      // Relie le code-barres scanné à la boisson confirmée — seulement
                      // maintenant, jamais avant que l'utilisateur ait lui-même validé que
                      // c'est la bonne. Une boisson peut avoir plusieurs codes-barres (un par
                      // format réel : bouteille, canette...) — voir link_drink_barcode,
                      // SECURITY DEFINER, table drink_barcodes. En tâche de fond (pas de await) :
                      // ça ne doit jamais retarder ni faire échouer la suite. Audit du 02/10/2026.
                      const barcode = scannedBarcodeRef.current;
                      scannedBarcodeRef.current = null;
                      if (barcode && foundBeer?.id) {
                        supabase.rpc('link_drink_barcode', { p_drink_id: foundBeer.id, p_barcode: barcode }).then(
                          () => {},
                          () => {},
                        );
                      }
                      // Même principe pour l'embedding photo (Voyage AI) : seulement si ce scan
                      // a eu besoin de la vision IA (une correspondance locale par embedding
                      // existante n'a pas besoin d'être réenregistrée) — voir pendingEmbeddingRef,
                      // save_drink_label_embedding, SECURITY DEFINER. Demandé le 06/10/2026.
                      const embedding = pendingEmbeddingRef.current;
                      pendingEmbeddingRef.current = null;
                      if (embedding && foundBeer?.id) {
                        supabase.rpc('save_drink_label_embedding', { p_drink_id: foundBeer.id, p_embedding: embedding }).then(
                          () => {},
                          () => {},
                        );
                      }
                      setConfirmStep('rate');
                    }}>
                      <Text style={s.confirmYesText}>{t('yesThisOne')}</Text>
                    </TouchableOpacity>
                  </View>
                </ScrollView>
              ) : (
                <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
                  <Text style={s.confirmQuestion}>{t('rateDrink')}</Text>
                  <Text style={s.confirmName}>{foundBeer?.name}</Text>

                  {worldSlug === 'beer' && (
                    <View style={s.formatRow}>
                      {(['bottle', 'can', 'draft'] as const).map((fmt) => (
                        <TouchableOpacity
                          key={fmt}
                          style={[s.formatChip, scanFormat === fmt && s.formatChipActive]}
                          onPress={() => setScanFormat(scanFormat === fmt ? null : fmt)}
                        >
                          <Text style={[s.formatChipText, scanFormat === fmt && s.formatChipTextActive]}>
                            {scanFormat === fmt ? '✓ ' : ''}{fmt === 'bottle' ? t('formatBottle') : fmt === 'can' ? t('formatCan') : t('formatDraft')}
                          </Text>
                        </TouchableOpacity>
                      ))}
                    </View>
                  )}

                  {(worldSlug === 'whisky' || worldSlug === 'rum') && (
                    <View style={s.ageRow}>
                      <Text style={s.ageLabel}>{t('drinkAgeLabel')}</Text>
                      <TextInput
                        style={s.ageInput}
                        placeholder={t('drinkAgePh')}
                        placeholderTextColor={theme.textMuted}
                        value={scanAge}
                        onChangeText={(v) => setScanAge(v.replace(/[^0-9]/g, ''))}
                        keyboardType="number-pad"
                        maxLength={3}
                        inputAccessoryViewID="blank-accessory"
                      />
                    </View>
                  )}

                  {/* Photo personnelle */}
                  <TouchableOpacity style={s.photoBtn} onPress={pickUserPhoto} activeOpacity={0.8}>
                    {userPhoto ? (
                      <Image source={{ uri: userPhoto }} style={s.photoPreview} />
                    ) : (
                      <View style={s.photoPlaceholder}>
                        <Text style={s.photoIcon}>📷</Text>
                        <Text style={s.photoLabel}>{t('addPhotoLabel')}</Text>
                      </View>
                    )}
                  </TouchableOpacity>

                  <View style={s.starsRow}>
                    <View
                      ref={starsViewRef}
                      style={{ flexDirection: 'row', gap: moderateScale(8), alignItems: 'center', transform: Platform.OS === 'android' ? [{ translateY: verticalScale(-20) }] : [] }}
                      onLayout={() => {
                        starsViewRef.current?.measure((_x, _y, _w, _h, pageX) => {
                          starsContainerLeft.current = pageX;
                        });
                      }}
                      onStartShouldSetResponder={() => true}
                      onMoveShouldSetResponder={() => true}
                      onResponderTerminationRequest={() => false}
                      onResponderGrant={(e) => { setRatingTouched(true); setScanRating(ratingFromX(e.nativeEvent.pageX - starsContainerLeft.current)); }}
                      onResponderMove={(e) => setScanRating(ratingFromX(e.nativeEvent.pageX - starsContainerLeft.current))}
                    >
                      {[1,2,3,4,5].map((star) => {
                        const starSize = scale(44);
                        const fillW = scanRating >= star ? starSize : scanRating > star - 1 ? Math.round((scanRating - (star - 1)) * starSize) : 0;
                        return (
                          <View key={star} style={{ width: starSize, height: starSize, overflow: 'visible' }}>
                            <Text style={[s.star, { color: `${theme.primary}40`, position: 'absolute' }]}>★</Text>
                            {fillW > 0 && (
                              <View style={{ width: fillW, overflow: 'hidden', position: 'absolute' }}>
                                <Text style={[s.star, { color: theme.primary }]}>★</Text>
                              </View>
                            )}
                          </View>
                        );
                      })}
                    </View>
                    <TextInput
                      style={s.ratingInput}
                      value={scanRatingText}
                      onChangeText={(txt) => {
                        setRatingTouched(true);
                        setScanRatingText(txt);
                        const cleaned = txt.replace(',', '.');
                        const num = parseFloat(cleaned);
                        if (cleaned === '' || cleaned === '.') { scanRatingSkipSync.current = true; setScanRating(0); return; }
                        if (!isNaN(num) && num >= 0 && num <= 5) { scanRatingSkipSync.current = true; setScanRating(Math.round(num * 10) / 10); }
                      }}
                      keyboardType={Platform.OS === 'android' ? 'number-pad' : 'decimal-pad'}
                      placeholder="0"
                      placeholderTextColor={`${theme.primary}40`}
                      maxLength={3}
                      accessibilityLabel={t('ratingOutOf5Label')}
                    />
                  </View>

                  <TextInput
                    style={s.commentInput}
                    placeholder={t('commentOptionalPh')}
                    placeholderTextColor={theme.textMuted}
                    value={scanComment}
                    onChangeText={setScanComment}
                    multiline
                    numberOfLines={3}
                    inputAccessoryViewID="blank-accessory"
                  />

                  <View style={s.confirmBtns}>
                    <TouchableOpacity style={s.confirmNo} disabled={collecting} onPress={() => { if (wasAlreadyCollected) { setScanRating(originalRating); setScanComment(originalComment); } setConfirmStep(wasAlreadyCollected ? 'already' : 'confirm'); }}>
                      <Text style={s.confirmNoText}>{t('back')}</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={s.confirmYes} onPress={handleCollect} disabled={collecting}>
                      {collecting ? <ActivityIndicator color="#fff" /> : <Text style={s.confirmYesText}>{wasAlreadyCollected ? t('editBtn') : t('validateBtn')}</Text>}
                    </TouchableOpacity>
                  </View>
                </ScrollView>
              )}

            </View>
          </View>
          </KeyboardAvoidingView>
        </Modal>

        {/* Modal Style */}
        <Modal visible={styleModalVisible} transparent animationType="slide" onRequestClose={() => setStyleModalVisible(false)}>
          <View style={s.modal}>
            <TouchableOpacity style={StyleSheet.absoluteFill} onPress={() => setStyleModalVisible(false)} />
            <View style={s.modalBox}>
              <Text style={s.modalTitle}>{t('styleLabel')}</Text>
              <FlatList data={stylesByWorld[worldSlug] ?? []} keyExtractor={(_item, i) => i.toString()} renderItem={({ item }) => (
                <TouchableOpacity style={s.modalItem} onPress={() => { setType(item); setStyleModalVisible(false); }}>
                  <Text style={s.modalItemText}>{translateBeerType(item, lang)}</Text>
                </TouchableOpacity>
              )} />
              <TouchableOpacity style={s.modalCancel} onPress={() => setStyleModalVisible(false)}>
                <Text style={s.modalCancelText}>{t('cancel')}</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>

        {/* Modal Pays */}
        <Modal visible={countryModalVisible} transparent animationType="slide" onRequestClose={() => setCountryModalVisible(false)}>
          <View style={s.modal}>
            <TouchableOpacity style={StyleSheet.absoluteFill} onPress={() => setCountryModalVisible(false)} />
            <View style={s.modalBox}>
              <Text style={s.modalTitle}>{t('countryLabel')}</Text>
              <FlatList data={countries} keyExtractor={(item, i) => i.toString()} renderItem={({ item }) => (
                <TouchableOpacity style={s.modalItem} onPress={() => { setCountry(item); setCountryModalVisible(false); }}>
                  <Text style={s.modalItemText}>{translateCountry(item, lang)}</Text>
                </TouchableOpacity>
              )} />
              <TouchableOpacity style={s.modalCancel} onPress={() => setCountryModalVisible(false)}>
                <Text style={s.modalCancelText}>{t('cancel')}</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>

        <TourOverlay
          steps={tourSteps}
          visible={tourVisible}
          onFinish={() => { setTourVisible(false); setActiveTourStep(null); markTourSeen(`add_drink_${worldSlug}`, user?.id); }}
          onSkip={() => { setTourVisible(false); setActiveTourStep(null); markAllWorldToursSeen(worldSlug, user?.id); }}
          nextLabel={t('next')}
          skipLabel={t('skip')}
          finishLabel={t('letsGo')}
          onStepChange={(step) => setActiveTourStep(step?.key ?? null)}
        />

        {/* Modal recherche après scan (interne puis externe) : même fenêtre, le texte change
            selon scanLookupPhase. Se ferme toujours AVANT que la suite (fenêtre de confirmation,
            alerte, ou la modale IA juste en dessous) ne s'ouvre — jamais deux <Modal> en même
            temps, voir feedback_rn_modal_gotchas. Demandé le 02/10/2026. */}
        <Modal
          visible={!!scanLookupPhase}
          transparent
          animationType="none"
          onRequestClose={() => { scannedRef.current = false; setScanned(false); setScanLookupPhase(null); }}
        >
          <View style={s.aiLoadingOverlay}>
            <View style={s.aiLoadingBox}>
              <Image
                source={
                  worldSlug === 'whisky' ? require('../../../assets/mascot-whisky.png')
                  : worldSlug === 'rum'  ? require('../../../assets/mascot-rhum.png')
                  : require('../../../assets/mascot-beer.png')
                }
                style={s.aiLoadingMascot}
                resizeMode="contain"
              />
              <Text style={s.aiLoadingText}>
                {scanLookupPhase === 'internal' ? t('scanSearchInternal')
                  : scanLookupPhase === 'checking' ? t('scanCheckingLabel')
                  : scanLookupPhase === 'reading' ? t('scanReadingLabel')
                  : t('scanSearchExternal')}
              </Text>
              <ActivityIndicator color={theme.primary} size="small" style={{ marginTop: verticalScale(4) }} />
            </View>
          </View>
        </Modal>

        {/* Modal recherche IA */}
        <Modal visible={aiSearching} transparent animationType="fade" onRequestClose={() => { aiAbortRef.current?.abort(); setAiSearching(false); }}>
          <View style={s.aiLoadingOverlay}>
            <View style={s.aiLoadingBox}>
              <Image
                source={
                  worldSlug === 'whisky' ? require('../../../assets/mascot-whisky.png')
                  : worldSlug === 'rum'  ? require('../../../assets/mascot-rhum.png')
                  : require('../../../assets/mascot-beer.png')
                }
                style={s.aiLoadingMascot}
                resizeMode="contain"
              />
              <Text style={s.aiLoadingText}>
                {t('aiSearching')}
              </Text>
              <ActivityIndicator color={theme.primary} size="small" style={{ marginTop: verticalScale(4) }} />
              {/* Bouton Annuler visible : avant ce correctif, seul le bouton retour matériel
                  Android pouvait sortir de cette fenêtre, aucun moyen sur iOS. Toucher en dehors
                  de la boîte ne fait rien (simple View, pas de TouchableOpacity dessus), d'où ce
                  bouton explicite plutôt que de compter sur un tap extérieur. Signalé le
                  02/10/2026. */}
              <TouchableOpacity
                style={s.aiLoadingCancelBtn}
                onPress={() => { aiAbortRef.current?.abort(); setAiSearching(false); }}
                accessibilityRole="button"
                accessibilityLabel={t('cancel')}
              >
                <Text style={s.aiLoadingCancelText}>{t('cancel')}</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>

        {Platform.OS === 'ios' && (
          <InputAccessoryView nativeID="blank-accessory">
            <View style={{ height: 0 }} />
          </InputAccessoryView>
        )}


      {/* ── TAVERNE DIALOG ── */}
      {/* Un simple overlay positionné en absolu, pas un <Modal> RN : sur iOS, un <Modal>
          bloque l'ouverture de la caméra/galerie native juste après (vrai UIViewController
          modal en cours de fermeture). Un overlay classique n'a pas ce problème. */}
      {tavernDialog && (
        <View style={[StyleSheet.absoluteFillObject, { zIndex: 999, elevation: 999 }]}>
          <TouchableOpacity style={s.dialogOverlay} activeOpacity={1} onPress={() => setTavernDialog(null)}>
            <View style={s.dialogBox}>
              <Text style={s.dialogTitle}>{tavernDialog.title}</Text>
              {!!tavernDialog.message && <Text style={s.dialogMessage}>{tavernDialog.message}</Text>}
              {tavernDialog.options.map((opt, i) => (
                <React.Fragment key={i}>
                  <View style={s.dialogDivider} />
                  <TouchableOpacity
                    style={opt.isCancel ? s.dialogCancelBtn : s.dialogOption}
                    onPress={() => { setTavernDialog(null); setTimeout(() => opt.onPress?.(), 80); }}
                  >
                    <Text style={opt.isCancel ? s.dialogCancelText : s.dialogOptionText}>{opt.text}</Text>
                  </TouchableOpacity>
                </React.Fragment>
              ))}
              {tavernDialog.link && (
                <>
                  <View style={s.dialogDivider} />
                  <TouchableOpacity style={s.dialogCancelBtn} onPress={tavernDialog.link.onPress} accessibilityRole="link">
                    <Text style={s.dialogLinkText}>{tavernDialog.link.text}</Text>
                  </TouchableOpacity>
                </>
              )}
            </View>
          </TouchableOpacity>
        </View>
      )}

      {/* ── CONSEIL PHOTO ÉTIQUETTE (1ère fois seulement) ── */}
      {/* Même calque absolu que tavernDialog, jamais une <Modal> RN juste avant d'ouvrir
          l'appareil photo natif (pickLabelPhoto) — voir le commentaire ci-dessus. */}
      {photoTipVisible && (
        <View style={[StyleSheet.absoluteFillObject, { zIndex: 999, elevation: 999 }]}>
          <TouchableOpacity
            style={s.dialogOverlay}
            activeOpacity={1}
            onPress={() => { setPhotoTipVisible(false); markTourSeen('scan_photo_tip', user?.id); }}
          >
            <View style={s.dialogBox}>
              <Text style={s.dialogTitle}>{t('photoTipTitle')}</Text>
              <View style={s.photoTipIllustration}>
                <PhotoFramingHint size={scale(85)} />
              </View>
              <View style={s.photoTipRow}>
                <Text style={s.photoTipRowIcon}>📐</Text>
                <Text style={s.photoTipRowText}>{t('photoTipStraight')}</Text>
              </View>
              <View style={s.photoTipRow}>
                <Text style={s.photoTipRowIcon}>🏷️</Text>
                <Text style={s.photoTipRowText}>{t('photoTipFrame')}</Text>
              </View>
              <View style={s.dialogDivider} />
              <TouchableOpacity
                style={s.dialogOption}
                onPress={() => { setPhotoTipVisible(false); markTourSeen('scan_photo_tip', user?.id); pickLabelPhoto(); }}
              >
                <Text style={s.dialogOptionText}>{t('photoTipButton')}</Text>
              </TouchableOpacity>
            </View>
          </TouchableOpacity>
        </View>
      )}

      {/* ── COMMENT ÇA MARCHE (onglets code-barres / étiquette) ── */}
      {/* Vraie <Modal> RN ici, contrairement à tavernDialog/photoTipVisible : contenu
          défilable (long texte), et contrairement à ces deux-là, cette fenêtre n'ouvre
          jamais la caméra juste après sa fermeture (juste openScanChoice) — aucun risque du
          piège Modal→caméra documenté ailleurs dans ce fichier. Un calque absolu fait main
          laissait le geste de défilement du ScrollView perdre la négociation face au
          TouchableOpacity englobant et/ou au geste natif de retour de l'écran. Corrigé le
          06/10/2026. */}
      <Modal visible={scanHowVisible} transparent animationType="fade" onRequestClose={() => setScanHowVisible(false)}>
        <TouchableOpacity style={s.dialogOverlay} activeOpacity={1} onPress={() => setScanHowVisible(false)}>
          <TouchableOpacity activeOpacity={1} style={[s.dialogBox, s.scanHowBox]}>
            <Text style={s.dialogTitle}>{t('scanHowTitle')}</Text>
            <View style={s.scanHowToggleRow}>
              <TouchableOpacity
                style={[s.scanHowToggleBtn, scanHowTab === 'barcode' && { backgroundColor: theme.primary }]}
                onPress={() => setScanHowTab('barcode')}
              >
                <Text style={[s.scanHowToggleText, { color: scanHowTab === 'barcode' ? theme.background : '#9A8060' }]}>
                  {t('scanHowTabBarcode')}
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[s.scanHowToggleBtn, scanHowTab === 'photo' && { backgroundColor: theme.primary }]}
                onPress={() => setScanHowTab('photo')}
              >
                <Text style={[s.scanHowToggleText, { color: scanHowTab === 'photo' ? theme.background : '#9A8060' }]}>
                  {t('scanHowTabPhoto')}
                </Text>
              </TouchableOpacity>
            </View>
            {/* Plus de <ScrollView> : trop de mal à faire cohabiter son geste de défilement
                avec le reste (repéré le 06/10/2026, plusieurs essais infructueux) — fenêtre
                agrandie à la place pour que tout tienne sans avoir besoin de défiler. */}
            <View style={{ alignItems: 'center' }}>
              {scanHowTab === 'photo' && (
                <View style={s.photoTipIllustration}>
                  <PhotoFramingHint size={scale(95)} />
                </View>
              )}
              <Text style={s.dialogMessage}>
                {scanHowTab === 'barcode' ? t('scanHowBarcode') : t('scanHowPhoto')}
              </Text>
            </View>
            <View style={s.dialogDivider} />
            <TouchableOpacity style={s.dialogCancelBtn} onPress={() => { setScanHowVisible(false); openScanChoice(); }}>
              <Text style={s.dialogLinkText}>{t('scanHowBack')}</Text>
            </TouchableOpacity>
          </TouchableOpacity>
        </TouchableOpacity>
      </Modal>

      </ImageBackground>
    );
}

function buildStyles(theme: any) {
  const GOLD     = theme.primary;
  const GOLD_DIM = theme.textMuted;
  const TEXT     = theme.text;
  const CARD_BG  = theme.card + 'EE';
  const BORDER   = theme.secondary + '55';

  return StyleSheet.create({
  container: { flex: 1 },
  safe: { flex: 1 },
  scroll: { padding: scale(20), paddingTop: Platform.OS === 'android' ? verticalScale(20) : 0, paddingBottom: verticalScale(50) },
  backBtn: { marginBottom: verticalScale(6) },
  backText: { color: GOLD, fontSize: moderateScale(15, 0.3), fontFamily: 'Cinzel' },
  helpBtn: { width: scale(30), height: scale(30), borderRadius: scale(15), borderWidth: 1.5, borderColor: GOLD, alignItems: 'center', justifyContent: 'center', marginBottom: verticalScale(6) },
  helpBtnText: { color: GOLD, fontSize: moderateScale(16, 0.3), fontWeight: 'bold', lineHeight: verticalScale(20) },

  topSection: { flexDirection: 'row', gap: moderateScale(12), marginBottom: verticalScale(16) },
  scanWrap: { width: scale(140), alignItems: 'center', justifyContent: 'center', gap: moderateScale(8), position: 'relative' },
  scanImg: { width: scale(140), height: scale(160), transform: [{ translateY: verticalScale(14) }, { scale: 1.3 }] },
  scanImgLoading: { opacity: 0.35 },
  scanLoadingOverlay: { position: 'absolute', top: 0, bottom: 0, left: 0, right: 0, alignItems: 'center', justifyContent: 'center' },
  cameraLabel: { color: GOLD, fontSize: moderateScale(11, 0.3), fontFamily: 'Cinzel-Bold', textAlign: 'center', letterSpacing: 1 },
  cameraSub: { color: GOLD_DIM, fontSize: moderateScale(11, 0.3), textAlign: 'center', lineHeight: verticalScale(16) },
  conseil: { flex: 1, height: verticalScale(140), padding: moderateScale(14), paddingTop: verticalScale(26), paddingLeft: scale(9), marginTop: verticalScale(6), marginLeft: scale(12) },
  conseilBg: { position: 'absolute', top: verticalScale(6), left: scale(-20), width: '130%', height: verticalScale(185) },
  conseilTitle: { color: '#1A0E00', fontSize: moderateScale(12, 0.3), fontFamily: 'Cinzel-Bold', marginBottom: verticalScale(8) },
  conseilText: { color: '#1A0E00', fontSize: moderateScale(12, 0.3), lineHeight: Platform.OS === 'android' ? verticalScale(15) : verticalScale(18), marginTop: verticalScale(-6) },

  fieldsBackground: { borderRadius: moderateScale(12), marginBottom: verticalScale(4) },
  fields: { padding: moderateScale(4) },
  field: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: scale(14), paddingVertical: verticalScale(8), gap: moderateScale(12) },
  fieldDisabled: { opacity: 0.45 },
  fieldMultiline: { alignItems: 'flex-start' },
  fieldIconImg: { width: scale(38), height: scale(38) },
  fieldContent: { flex: 1 },
  fieldLabel: { color: GOLD, fontSize: moderateScale(12, 0.3), fontFamily: 'Cinzel-Bold', letterSpacing: 1, marginBottom: verticalScale(3) },
  fieldInput: { color: TEXT, fontSize: moderateScale(14, 0.3), padding: 0, minHeight: Platform.OS === 'android' ? verticalScale(22) : verticalScale(26) },
  fieldTextarea: { minHeight: verticalScale(60), textAlignVertical: 'top' },
  fieldValue: { color: TEXT, fontSize: moderateScale(14, 0.3) },
  fieldPlaceholder: { color: GOLD_DIM, fontSize: moderateScale(14, 0.3) },
  chevron: { color: GOLD_DIM, fontSize: moderateScale(18, 0.3) },
  unit: { color: GOLD_DIM, fontSize: moderateScale(13, 0.3), fontFamily: 'Cinzel' },
  abvAccessory: { flexDirection: 'row', alignItems: 'center', gap: moderateScale(10), backgroundColor: '#1A0E04', borderTopWidth: 1, borderColor: 'rgba(200,169,110,0.3)', paddingHorizontal: scale(16), paddingVertical: verticalScale(8) },
  abvAccessoryBtn: { width: scale(44), height: verticalScale(36), borderRadius: moderateScale(8), borderWidth: 1, borderColor: GOLD, backgroundColor: 'rgba(200,169,110,0.12)', alignItems: 'center', justifyContent: 'center' },
  abvAccessoryBtnActive: { backgroundColor: GOLD },
  abvAccessoryBtnText: { color: GOLD, fontSize: moderateScale(18, 0.3), fontWeight: 'bold' },
  abvAccessoryBtnTextActive: { color: '#0D0A05' },
  abvAccessorySearch: { flex: 1, alignItems: 'center', justifyContent: 'center', height: verticalScale(36), minWidth: scale(80), paddingHorizontal: scale(16), borderRadius: moderateScale(8), backgroundColor: GOLD },
  abvAccessorySearchText: { color: '#0D0A05', fontSize: moderateScale(14, 0.3), fontFamily: 'Cinzel-Bold' },
  optional: { color: GOLD_DIM, fontSize: moderateScale(10, 0.3), fontWeight: 'normal' },
  divider: { height: 1, backgroundColor: BORDER, marginHorizontal: scale(14) },
  suggestionsBox: { marginHorizontal: scale(14), marginBottom: verticalScale(2), backgroundColor: '#1A0E04', borderWidth: 1, borderColor: BORDER, borderRadius: moderateScale(8), overflow: 'hidden', maxHeight: verticalScale(220) },
  suggestionItem: { paddingHorizontal: scale(14), paddingVertical: verticalScale(10), borderBottomWidth: 1, borderBottomColor: BORDER },
  suggestionName: { color: TEXT, fontSize: moderateScale(14, 0.3), fontFamily: 'Cinzel-Bold' },
  suggestionMeta: { color: GOLD_DIM, fontSize: moderateScale(11, 0.3), marginTop: verticalScale(2) },
  suggestionRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  collectedCheck: { color: '#3DBE6E', fontSize: moderateScale(18, 0.3), fontFamily: 'Cinzel-Bold', marginLeft: scale(10) },
  noResultsBox: { marginHorizontal: scale(14), marginTop: verticalScale(6), padding: moderateScale(12), borderWidth: 1, borderColor: BORDER, borderRadius: moderateScale(8), backgroundColor: 'rgba(255,255,255,0.04)', gap: moderateScale(10) },
  aiBtn: { backgroundColor: '#4A6FA5', borderRadius: moderateScale(8), paddingVertical: moderateScale(10), paddingHorizontal: scale(14), alignItems: 'center' },
  aiBtnText: { color: '#fff', fontSize: moderateScale(13, 0.3), fontFamily: 'Cinzel-Bold' },
  noResultsText: { color: GOLD_DIM, fontSize: moderateScale(13, 0.3), textAlign: 'center' },
  aiStandaloneBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: '#4A6FA5', borderRadius: moderateScale(10), paddingVertical: moderateScale(12), paddingHorizontal: scale(20), marginBottom: verticalScale(12), borderWidth: 1.5, borderColor: '#6B8FC7' },
  aiStandaloneBtnDisabled: { opacity: 0.45 },
  aiStandaloneBtnText: { color: '#fff', fontSize: moderateScale(14, 0.3), fontFamily: 'Cinzel-Bold', letterSpacing: 1 },
  aiLoadingOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.55)', alignItems: 'center', justifyContent: 'center' },
  aiLoadingBox: { backgroundColor: '#1A0E04', borderRadius: moderateScale(20), paddingTop: verticalScale(2), paddingBottom: verticalScale(8), paddingHorizontal: 0, alignItems: 'center', borderWidth: 1.5, borderColor: GOLD + '60', width: scale(240), overflow: 'hidden', shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.5, shadowRadius: 12, elevation: 10 },
  aiLoadingMascot: { width: scale(280), height: scale(280), marginBottom: verticalScale(-24) },
  aiLoadingText: { color: GOLD, fontFamily: 'Cinzel-Bold', fontSize: moderateScale(15, 0.3), textAlign: 'center', letterSpacing: 0.5 },
  aiLoadingCancelBtn: { marginTop: verticalScale(14), paddingVertical: verticalScale(6), paddingHorizontal: scale(18) },
  aiLoadingCancelText: { color: GOLD_DIM, fontFamily: 'Cinzel', fontSize: moderateScale(12, 0.3), textDecorationLine: 'underline' },

  submitBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: GOLD, borderRadius: moderateScale(12), padding: Platform.OS === 'android' ? moderateScale(12) : moderateScale(18), marginTop: verticalScale(12), gap: moderateScale(10), borderWidth: 1.5, borderColor: '#8B6914' },
  submitBtnDisabled: { opacity: 0.45 },
  submitPlus: { color: '#0D0A05', fontSize: moderateScale(22, 0.3), fontWeight: 'bold' },
  submitText: { color: '#0D0A05', fontFamily: 'Cinzel-Bold', fontSize: moderateScale(16, 0.3), letterSpacing: 2 },

  modal: { flex: 1, backgroundColor: 'rgba(0,0,0,0.7)', justifyContent: 'flex-end' },
  modalBox: { backgroundColor: '#1A0E04', borderTopLeftRadius: moderateScale(20), borderTopRightRadius: moderateScale(20), padding: scale(20), maxHeight: '60%', borderTopWidth: 1, borderColor: BORDER },
  modalTitle: { color: GOLD, fontFamily: 'Cinzel-Bold', fontSize: moderateScale(16, 0.3), marginBottom: verticalScale(16), textAlign: 'center', letterSpacing: 1 },
  modalItem: { paddingVertical: verticalScale(14), borderBottomWidth: 1, borderBottomColor: BORDER },
  modalItemText: { color: TEXT, fontSize: moderateScale(15, 0.3) },
  modalItemActive: { color: GOLD, fontWeight: 'bold' },
  modalCancel: { marginTop: verticalScale(16), alignItems: 'center', padding: moderateScale(14) },
  modalCancelText: { color: GOLD_DIM, fontSize: moderateScale(14, 0.3) },
  modalClearText: { color: 'rgba(200,100,100,0.7)', fontSize: moderateScale(13, 0.3), fontStyle: 'italic' },
  confirmBox: { backgroundColor: '#1A0E04', borderTopLeftRadius: moderateScale(24), borderTopRightRadius: moderateScale(24), padding: scale(24), borderTopWidth: 1, borderColor: BORDER },
  confirmQuestion: { color: GOLD, fontFamily: 'Cinzel-Bold', fontSize: moderateScale(18, 0.3), textAlign: 'center', marginBottom: verticalScale(12) },
  confirmImg: { width: '100%', height: verticalScale(180), marginBottom: verticalScale(12), borderRadius: moderateScale(8) },
  confirmName: { color: TEXT, fontFamily: 'Cinzel-Bold', fontSize: moderateScale(20, 0.3), textAlign: 'center', marginBottom: verticalScale(16) },
  confirmMetaRow: { flexDirection: 'row', alignItems: 'center', gap: moderateScale(8), marginBottom: verticalScale(6) },
  confirmMetaIcon: { width: scale(28), height: scale(28), opacity: 0.85 },
  confirmMeta: { color: GOLD_DIM, fontSize: moderateScale(14, 0.3), flex: 1 },
  confirmDesc: { color: 'rgba(245,236,215,0.6)', fontSize: moderateScale(13, 0.3), lineHeight: verticalScale(20), marginTop: verticalScale(12), fontStyle: 'italic' },
  alreadyEmoji: { fontSize: moderateScale(48, 0.3), textAlign: 'center', marginBottom: verticalScale(8) },
  alreadyMsg: { color: GOLD_DIM, fontSize: moderateScale(13, 0.3), textAlign: 'center', lineHeight: verticalScale(20), marginVertical: verticalScale(12) },
  formatRow: { flexDirection: 'row', gap: moderateScale(8), justifyContent: 'center', flexWrap: 'wrap', marginTop: verticalScale(Platform.OS === 'android' ? 6 : -4), marginBottom: verticalScale(Platform.OS === 'android' ? 14 : 24), paddingHorizontal: scale(12) },
  ageRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: moderateScale(10), marginTop: verticalScale(14), marginBottom: verticalScale(2) },
  ageLabel: { color: GOLD, fontSize: moderateScale(13, 0.3), fontFamily: 'Cinzel-Bold' },
  ageInput: { borderWidth: 1.5, borderColor: GOLD + '60', borderRadius: moderateScale(8), paddingVertical: verticalScale(5), paddingHorizontal: scale(12), color: TEXT, fontSize: moderateScale(14, 0.3), minWidth: scale(80), textAlign: 'center' },
  formatChip: { borderWidth: 1.5, borderColor: theme.primary + '60', borderRadius: moderateScale(20), paddingVertical: Platform.OS === 'android' ? moderateScale(4) : moderateScale(6), paddingHorizontal: Platform.OS === 'android' ? moderateScale(10) : moderateScale(14) },
  formatChipActive: { borderColor: theme.primary },
  formatChipText: { color: theme.primary, fontSize: moderateScale(13, 0.3), fontWeight: '600' },
  formatChipTextActive: { color: theme.primary },
  starsRow: { flexDirection: 'row', gap: moderateScale(12), justifyContent: 'center', alignItems: 'center', marginTop: verticalScale(16), marginBottom: verticalScale(16), overflow: 'visible' },
  star: { fontSize: moderateScale(40, 0.3) },
  ratingInput: { width: scale(52), height: verticalScale(48), borderWidth: 1.5, borderColor: BORDER, borderRadius: moderateScale(10), textAlign: 'center', textAlignVertical: 'center', fontSize: moderateScale(18, 0.3), fontWeight: 'bold', color: TEXT, backgroundColor: 'rgba(255,255,255,0.06)', marginLeft: Platform.OS === 'android' ? scale(8) : 0, marginTop: Platform.OS === 'android' ? verticalScale(6) : 0, paddingVertical: 0 },
  commentInput: { borderWidth: 1, borderColor: BORDER, borderRadius: moderateScale(10), padding: moderateScale(12), color: TEXT, fontSize: moderateScale(14, 0.3), minHeight: verticalScale(80), textAlignVertical: 'top', marginBottom: verticalScale(8) },
  photoBtn: { marginBottom: verticalScale(12), marginTop: Platform.OS === 'android' ? verticalScale(16) : 0 },
  photoPreview: { width: '100%', height: verticalScale(160), borderRadius: moderateScale(10), resizeMode: 'cover' },
  photoPlaceholder: { width: '100%', height: verticalScale(80), borderRadius: moderateScale(10), borderWidth: 1.5, borderColor: BORDER, borderStyle: 'dashed', alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: moderateScale(8) },
  photoIcon: { fontSize: moderateScale(20, 0.3) },
  photoLabel: { color: GOLD, fontSize: moderateScale(13, 0.3), fontFamily: 'Cinzel' },
  confirmBtns: { flexDirection: 'row', gap: moderateScale(12), marginTop: verticalScale(16) },
  confirmNo: { flex: Platform.OS === 'android' ? 0.6 : 1, borderWidth: 1, borderColor: 'rgba(200,100,100,0.6)', borderRadius: moderateScale(12), padding: Platform.OS === 'android' ? moderateScale(10) : moderateScale(14), alignItems: 'center', justifyContent: 'center' },
  confirmNoText: { color: 'rgba(200,100,100,0.8)', fontWeight: 'bold', fontSize: moderateScale(14, 0.3) },
  confirmYes: { flex: 1, backgroundColor: '#3DBE6E', borderRadius: moderateScale(12), padding: Platform.OS === 'android' ? moderateScale(10) : moderateScale(14), alignItems: 'center' },
  confirmYesText: { color: '#fff', fontWeight: 'bold', fontSize: moderateScale(14, 0.3) },
  scannerContainer: { flex: 1, backgroundColor: '#000' },
  scannerOverlay: { ...StyleSheet.absoluteFillObject, alignItems: 'center', justifyContent: 'center' },
  scannerFrame: { width: scale(260), height: scale(160), borderWidth: 2, borderColor: GOLD, borderRadius: moderateScale(12), backgroundColor: 'transparent' },
  scannerHint: { color: '#fff', fontSize: moderateScale(14, 0.3), marginTop: verticalScale(24), textAlign: 'center', fontFamily: 'Cinzel' },
  scannerClose: { position: 'absolute', bottom: verticalScale(60), alignSelf: 'center', backgroundColor: 'rgba(0,0,0,0.7)', borderWidth: 1, borderColor: GOLD, borderRadius: moderateScale(30), paddingVertical: verticalScale(12), paddingHorizontal: scale(32) },
  scannerCloseText: { color: GOLD, fontSize: moderateScale(16, 0.3), fontFamily: 'Cinzel-Bold' },

  genericTitle: { fontSize: moderateScale(26, 0.3), fontWeight: 'bold', marginBottom: verticalScale(4) },
  worldLabel: { fontSize: moderateScale(14, 0.3), fontWeight: '600', marginBottom: verticalScale(20) },
  genericCard: { borderRadius: moderateScale(16), padding: scale(20) },
  genericLabel: { fontSize: moderateScale(14, 0.3), fontWeight: '600', marginBottom: verticalScale(8), marginTop: verticalScale(16) },
  genericInput: { borderWidth: 1, borderRadius: moderateScale(10), padding: moderateScale(12), fontSize: moderateScale(15, 0.3) },
  genericSubmit: { borderRadius: moderateScale(12), padding: moderateScale(16), alignItems: 'center', marginTop: verticalScale(24) },
  chip: { paddingHorizontal: scale(14), paddingVertical: verticalScale(8), borderRadius: moderateScale(20), borderWidth: 1, marginRight: scale(8) },
  chipText: { fontSize: moderateScale(13, 0.3), fontWeight: '500' },

  dialogOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.65)', alignItems: 'center', justifyContent: 'center' },
  // Palette alignée sur TaverneAlertContext.tsx (référence du style "Taverne" des alertes
  // dans toute l'app) — ce dialogue utilisait jusqu'ici une palette légèrement différente
  // (#C8A96E/#150A02 au lieu de #8B6914/#1A1208), ce qui le faisait paraître hors-thème.
  // Repéré le 06/10/2026.
  dialogBox: {
    width: scale(252),
    backgroundColor: '#1A1208',
    borderRadius: moderateScale(16),
    borderWidth: 1.5,
    borderColor: '#8B6914',
    overflow: 'hidden',
    shadowColor: '#8B6914',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.25,
    shadowRadius: 14,
    elevation: 12,
  },
  dialogTitle: { color: '#C8952A', fontFamily: 'Cinzel-Bold', fontSize: moderateScale(11, 0.3), textAlign: 'center', paddingVertical: verticalScale(12), letterSpacing: 2 },
  dialogMessage: { color: '#E8DCC8', fontFamily: 'Cinzel', fontSize: moderateScale(12, 0.3), lineHeight: verticalScale(19), textAlign: 'center', paddingHorizontal: scale(16), paddingBottom: verticalScale(14) },
  dialogLinkText: { color: '#C8952A', fontFamily: 'Cinzel', fontSize: moderateScale(12, 0.3), textAlign: 'center', textDecorationLine: 'underline' },
  dialogDivider: { height: StyleSheet.hairlineWidth, backgroundColor: 'rgba(139,105,20,0.35)' },
  dialogOption: { paddingVertical: verticalScale(15), width: '100%', alignItems: 'center', justifyContent: 'center' },
  dialogOptionText: { color: '#C8952A', fontFamily: 'Cinzel-Bold', fontSize: moderateScale(13, 0.3), textAlign: 'center' },
  dialogCancelBtn: { paddingVertical: verticalScale(14), width: '100%', alignItems: 'center', justifyContent: 'center' },
  dialogCancelText: { color: '#9A8060', fontFamily: 'Cinzel', fontSize: moderateScale(12, 0.3), textAlign: 'center' },
  // Conseil photo étiquette (1ère fois) : silhouette de bouteille simple (formes géométriques,
  // pas d'image) + cadre en pointillés représentant la zone d'étiquette à viser.
  photoTipIllustration: { alignItems: 'center', paddingTop: verticalScale(4), paddingBottom: verticalScale(10) },
  photoTipRow: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: scale(18), paddingBottom: verticalScale(8) },
  photoTipRowIcon: { fontSize: moderateScale(15, 0.3), marginRight: scale(8) },
  photoTipRowText: { flex: 1, color: '#F5ECD7', fontFamily: 'Cinzel', fontSize: moderateScale(11, 0.3), lineHeight: verticalScale(16) },
  // "Comment ça marche" à onglets : boîte plus large que le dialogue générique (252) pour
  // laisser respirer l'animation + le texte. Toggle même principe que StatisticsScreen.tsx
  // (meilleur/pire), couleurs alignées sur la palette TaverneAlertContext.
  // Largeur plus grande que le dialogue générique (252) pour laisser respirer l'animation +
  // le texte ; pas de limite de hauteur — la boîte grandit librement selon le contenu
  // (plus de <ScrollView> interne, abandonné le 06/10/2026 faute de geste fiable).
  scanHowBox: { width: scale(300) },
  scanHowToggleRow: { flexDirection: 'row', alignSelf: 'center', borderWidth: 1, borderColor: '#8B6914', borderRadius: moderateScale(20), overflow: 'hidden', marginBottom: verticalScale(10) },
  scanHowToggleBtn: { paddingHorizontal: scale(16), paddingVertical: verticalScale(6) },
  scanHowToggleText: { fontSize: moderateScale(11, 0.3), fontFamily: 'Cinzel-Bold' },
  });
}
