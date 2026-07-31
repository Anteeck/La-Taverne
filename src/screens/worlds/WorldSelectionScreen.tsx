import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Text,
  TouchableOpacity,
  StyleSheet,
  View,
  Image,
  Dimensions,
  Animated,
  Easing,
  ImageBackground,
  Alert,
  Modal,
  ActivityIndicator,
  Platform,
} from 'react-native';
import Svg, { Image as SvgImage, Defs, Filter, FeColorMatrix } from 'react-native-svg';
import { getAvatarSource } from '../../lib/avatars';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useFocusEffect } from '@react-navigation/native';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';
import { useLang } from '../../contexts/LanguageContext';
import { RootStackParamList } from '../../navigation';
import TourOverlay, { TourStep } from '../../components/TourOverlay';
import { hasSeenTour, markTourSeen, setForceTour, isForceTour } from '../../lib/tour';
import { isCreatorAccount } from '../../lib/creator';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useBadgeNotification } from '../../contexts/BadgeNotificationContext';
import { resetOnboardingDone } from '../../lib/onboarding';
import { useCountry } from '../../contexts/CountryContext';

const { width } = Dimensions.get('window');

const LANTERN_H = 90;
const PIVOT = LANTERN_H / 2;

type Props = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'WorldSelection'>;
  route: { params?: { openSubscription?: boolean; chosenWorld?: string } };
};

function GrayscaleImage({ source, svgW, svgH, style, fid, ratio = 'xMidYMid meet' }: {
  source: any; svgW: number; svgH: number; style?: any; fid: string; ratio?: string;
}) {
  const uri = Image.resolveAssetSource(source)?.uri ?? '';
  if (!uri) return null;
  return (
    <Svg width={svgW} height={svgH} style={style}>
      <Defs><Filter id={fid}><FeColorMatrix type="saturate" values="0" /></Filter></Defs>
      <SvgImage href={uri} x={0} y={0} width={svgW} height={svgH} filter={`url(#${fid})`} preserveAspectRatio={ratio} />
    </Svg>
  );
}

const wtStyles = StyleSheet.create({
  container: {
    position: 'absolute', right: 8, top: 0, bottom: 0,
    width: '52%', justifyContent: 'center', alignItems: 'center', gap: 2,
    paddingHorizontal: 12,
  },
  topGroup: {
    alignItems: 'center', gap: 2,
    marginTop: Platform.OS === 'android' ? 12 : 0,
  },
  label: {
    color: '#E8D9B0',
    fontSize: Platform.OS === 'android' ? 10 : 12,
    fontFamily: 'Cinzel-Bold',
    letterSpacing: Platform.OS === 'android' ? 1 : 1.2,
    textAlign: 'center',
    opacity: 1,
  },
  title: {
    color: '#F5ECD7',
    fontSize: Platform.OS === 'android' ? 28 : 33,
    fontFamily: 'Cinzel-Bold',
    letterSpacing: Platform.OS === 'android' ? 1.5 : 1.8,
    textAlign: 'center',
    textShadowColor: '#8B6914',
    textShadowOffset: { width: 2, height: 2 },
    textShadowRadius: 3,
    opacity: 0.97,
  },
  diamond: {
    color: '#C8A050',
    fontSize: Platform.OS === 'android' ? 10 : 12,
    fontFamily: 'Cinzel',
    marginVertical: Platform.OS === 'android' ? 1 : 2,
    opacity: 0.97,
  },
  tagline: {
    color: '#C8A050',
    fontSize: Platform.OS === 'android' ? 10 : 12,
    fontFamily: 'Cinzel-Bold',
    fontStyle: 'italic',
    textAlign: 'center',
    lineHeight: Platform.OS === 'android' ? 15 : 17,
    letterSpacing: Platform.OS === 'android' ? 0.2 : 0.25,
    opacity: 0.97,
  },
});

function WorldText({ label, title, tagline, locked }: { label: string; title: string; tagline: string; locked?: boolean }) {
  const gray = locked ? { color: '#555' } : undefined;
  return (
    <View style={wtStyles.container}>
      <View style={wtStyles.topGroup}>
        <Text style={[wtStyles.label,   gray]}>{label}</Text>
        <Text style={[wtStyles.title,   locked ? { color: '#555', textShadowColor: 'transparent' } : undefined]}>{title}</Text>
        <Text style={[wtStyles.diamond, gray]}>◆</Text>
      </View>
      <Text style={[wtStyles.tagline, gray]}>{tagline}</Text>
    </View>
  );
}

function XPBar({ current, max }: { current: number; max: number }) {
  const progress = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(progress, { toValue: current / max, duration: 1200, useNativeDriver: false }).start();
  }, [current]);
  return (
    <View style={styles.xpBarBg}>
      <Animated.View style={[styles.xpBarFill, { width: progress.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] }) }]} />
    </View>
  );
}

function usePendulum(duration: number, pivot: number = PIVOT, angle: number = 10) {
  const anim = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    anim.setValue(0);
    Animated.loop(
      Animated.timing(anim, { toValue: 1, duration, easing: Easing.linear, useNativeDriver: true })
    ).start();
  }, []);
  const rotate = anim.interpolate({
    inputRange: [0, 0.25, 0.5, 0.75, 1],
    outputRange: [`0deg`, `${angle}deg`, `0deg`, `-${angle}deg`, `0deg`],
  });
  return {
    transform: [
      { translateY: -pivot },
      { rotate },
      { translateY: pivot },
    ],
  };
}

function usePendulumX(duration: number, pivot: number, angle: number = 6) {
  const anim = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    anim.setValue(0);
    Animated.loop(
      Animated.timing(anim, { toValue: 1, duration, easing: Easing.linear, useNativeDriver: true })
    ).start();
  }, []);
  const rotateX = anim.interpolate({
    inputRange: [0, 0.25, 0.5, 0.75, 1],
    outputRange: [`0deg`, `${angle}deg`, `0deg`, `-${angle}deg`, `0deg`],
  });
  return {
    transform: [
      { perspective: 600 },
      { translateY: -pivot },
      { rotateX },
      { translateY: pivot },
    ],
  };
}

export default function WorldSelectionScreen({ navigation, route }: Props) {
  const { profile, user, refreshProfile } = useAuth();
  const insets = useSafeAreaInsets();
  const { resetBadges } = useBadgeNotification();
  const { t } = useLang();
  const { resetCountry } = useCountry();
  const [stats, setStats] = useState({ level: 1, currentXP: 0, nextXP: 1000 });
  const [worldLevels, setWorldLevels] = useState<Record<string, number>>({ beer: 1, whisky: 1, rum: 1 });
  const [worldDrinkCounts, setWorldDrinkCounts] = useState<Record<string, number>>({ beer: 0, whisky: 0, rum: 0 });

  const leftPendulum = usePendulum(2800);
  const rightPendulum = usePendulum(3300);
  const bannerPendulum = usePendulumX(3800, 130, 6);

  const avatarRef = useRef<any>(null);
  const worldsRef = useRef<any>(null);
  const beerRef = useRef<any>(null);
  const whiskyRef = useRef<any>(null);
  const rumRef = useRef<any>(null);
  const [tourVisible, setTourVisible] = useState(false);
  const [isChoiceStep, setIsChoiceStep] = useState(false);
  const [confirmWorld, setConfirmWorld] = useState<'beer' | 'whisky' | 'rum' | null>(null);
  const [confirming, setConfirming] = useState(false);
  const [tourResumeIndex, setTourResumeIndex] = useState(0);
  const [lockedModal, setLockedModal] = useState(false);
  const [subModal, setSubModal] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<'current' | 'extra' | 'all' | null>(null);
  const [subscribing, setSubscribing] = useState(false);
  const [pickExtraMode, setPickExtraMode] = useState(false);

  const displayWorld = (profile?.chosen_world ?? route.params?.chosenWorld) as 'beer' | 'whisky' | 'rum' | undefined;

  useFocusEffect(
    useCallback(() => {
      if (profile) fetchStats();
    }, [profile?.id])
  );

  useEffect(() => {
    hasSeenTour('world_selection', user?.id).then((seen) => {
      if (!seen) setTimeout(() => setTourVisible(true), 600);
    });
  }, [user?.id]);

  useEffect(() => {
    if (route.params?.openSubscription && (profile || route.params?.chosenWorld)) {
      setLockedModal(false);
      navigation.setParams({ openSubscription: undefined } as any);
      setTimeout(() => setSubModal(true), 300);
    }
  }, [route.params?.openSubscription, profile, route.params?.chosenWorld]);

  function finishTour() {
    setTourVisible(false);
    markTourSeen('world_selection', user?.id);
  }

  function chooseWorld(slug: 'beer' | 'whisky' | 'rum') {
    setTourResumeIndex(tourSteps.findIndex(s => s.key === 'choice'));
    setTourVisible(false);
    setConfirmWorld(slug);
  }

  async function confirmChooseWorld() {
    if (!confirmWorld) return;
    setConfirming(true);
    if (pickExtraMode) {
      await supabase.from('profiles').update({ extra_world: confirmWorld, subscription_plan: 'extra' }).eq('id', profile!.id);
    } else {
      await supabase.from('profiles').update({ chosen_world: confirmWorld }).eq('id', profile!.id);
    }
    await refreshProfile();
    setConfirming(false);
    const slug = confirmWorld;
    setConfirmWorld(null);
    setPickExtraMode(false);
    finishTour();
    const worldName = slug === 'beer' ? t('worldBeer') : slug === 'whisky' ? t('worldWhisky') : t('worldRhum');
    navigation.navigate('DrinkList', { worldSlug: slug, worldName });
  }

  function isLocked(slug: 'beer' | 'whisky' | 'rum') {
    if (isChoiceStep) return false;
    if (pickExtraMode) return slug === profile?.chosen_world;
    if (!profile?.chosen_world) return false;
    const plan = profile.subscription_plan;
    if (plan === 'all') return false;
    if (plan === 'extra') return slug !== profile.chosen_world && slug !== profile.extra_world;
    if (plan === 'current') return slug !== profile.chosen_world;
    if (profile.has_subscription) return false; // legacy fallback
    if (profile.chosen_world === slug) return false;
    if (profile.extra_world === slug) return false;
    return true;
  }

  function isUnlimited(slug: 'beer' | 'whisky' | 'rum') {
    const plan = profile?.subscription_plan;
    if (plan === 'all') return true;
    if (plan === 'extra') return slug === profile?.chosen_world || slug === profile?.extra_world;
    if (plan === 'current') return slug === profile?.chosen_world;
    if (profile?.has_subscription) return true; // legacy fallback
    if (profile?.extra_world === slug) return true;
    return false;
  }

  function onWorldPress(slug: 'beer' | 'whisky' | 'rum', worldName: string) {
    if (pickExtraMode) {
      if (slug === profile?.chosen_world) return;
      chooseWorld(slug);
      return;
    }
    const locked = !!profile?.chosen_world && profile.chosen_world !== slug && !profile?.has_subscription;
    if (locked) {
      setLockedModal(true);
      return;
    }
    navigation.navigate('DrinkList', { worldSlug: slug, worldName });
  }

  async function handleSubscribe() {
    if (!user || !selectedPlan) return;
    if (selectedPlan === 'extra') {
      setSubModal(false);
      setSelectedPlan(null);
      setPickExtraMode(true);
      setTourResumeIndex(2);
      setTimeout(() => setTourVisible(true), 300);
      return;
    }
    setSubscribing(true);
    if (selectedPlan === 'all') {
      await supabase.from('profiles').update({ has_subscription: true, subscription_plan: 'all' }).eq('id', user.id);
    } else if (selectedPlan === 'current') {
      await supabase.from('profiles').update({ subscription_plan: 'current' }).eq('id', user.id);
    }
    await refreshProfile();
    setSubscribing(false);
    setSubModal(false);
    setSelectedPlan(null);
  }

  async function handleResetOnboarding() {
    Alert.alert('Reset complet', 'Efface onboarding, avatar et tous les tours ?', [
      { text: 'Annuler', style: 'cancel' },
      { text: 'Reset', style: 'destructive', onPress: async () => {
        if (!user) return;
        const allKeys = await AsyncStorage.getAllKeys();
        const toRemove = allKeys.filter(k =>
          k.includes(`_${user.id}`) || k === 'onboarding_done'
        );
        await AsyncStorage.multiRemove([...toRemove, 'app_country']);
        await supabase.from('profiles').update({ avatar_url: null, chosen_world: null, extra_world: null, has_subscription: false, subscription_plan: null, xp: 0 }).eq('id', user.id);
        resetOnboardingDone();
        await resetCountry();
        await refreshProfile();
      }},
    ]);
  }

  async function handleResetSubscription() {
    Alert.alert('Réinitialiser abonnement', 'Remettre has_subscription=false et chosen_world=null ?', [
      { text: 'Annuler', style: 'cancel' },
      { text: 'Réinitialiser', style: 'destructive', onPress: async () => {
        if (!user) return;
        await supabase.from('profiles').update({ has_subscription: false, subscription_plan: null, chosen_world: null, extra_world: null }).eq('id', user.id);
        await refreshProfile();
        Alert.alert('✓', 'Abonnement remis à zéro.');
      }},
    ]);
  }

  async function handleResetBadges() {
    Alert.alert('Réinitialiser badges', 'Supprimer tous tes badges ?', [
      { text: 'Annuler', style: 'cancel' },
      { text: 'Réinitialiser', style: 'destructive', onPress: async () => {
        if (!user) return;
        await resetBadges(user.id);
        Alert.alert('✓', 'Badges remis à zéro.');
      }},
    ]);
  }

  async function handleResetXP() {
    Alert.alert('Réinitialiser XP', 'Remettre ton XP et niveau à 0 ?', [
      { text: 'Annuler', style: 'cancel' },
      { text: 'Réinitialiser', style: 'destructive', onPress: async () => {
        if (!user) return;
        await supabase.from('profiles').update({ xp: 0, xp_beer: 0, xp_whisky: 0, xp_rum: 0 }).eq('id', user.id);
        await AsyncStorage.multiRemove([
          `awarded_monthly_quests_beer_${user.id}`,
          `awarded_monthly_quests_whisky_${user.id}`,
          `awarded_monthly_quests_rum_${user.id}`,
        ]);
        Alert.alert('✓', 'XP remis à zéro.');
      }},
    ]);
  }

  const tourSteps: TourStep[] = [
    { key: 'profile', ref: avatarRef, text: t('tourProfile'), spotlightOffsetY: Platform.OS === 'android' ? -4 : 0 },
    { key: 'worlds', ref: worldsRef, text: t('tourWorlds'), tooltipPlacement: 'top', tooltipY: Platform.OS === 'android' ? 15 : undefined, spotlightHeightAdjust: Platform.OS === 'android' ? -40 : 0, spotlightOffsetY: Platform.OS === 'android' ? 2 : 0 },
    ...((!profile?.chosen_world || isForceTour() || pickExtraMode) ? [{
      key: 'choice',
      ref: worldsRef,
      text: pickExtraMode ? 'Choisis ton monde supplémentaire' : t('tourChoosePrompt'),
      tooltipPlacement: 'top',
      choicesOffsetY: Platform.OS === 'android' ? -4 : 0,
      tooltipY: Platform.OS === 'android' ? 50 : undefined,
      choices: pickExtraMode
        ? [
            ...(profile?.chosen_world !== 'beer'   ? [{ ref: beerRef,   onPress: () => chooseWorld('beer')   }] : []),
            ...(profile?.chosen_world !== 'whisky' ? [{ ref: whiskyRef, onPress: () => chooseWorld('whisky') }] : []),
            ...(profile?.chosen_world !== 'rum'    ? [{ ref: rumRef,    onPress: () => chooseWorld('rum')    }] : []),
          ]
        : [
            { ref: beerRef,   onPress: () => chooseWorld('beer')   },
            { ref: whiskyRef, onPress: () => chooseWorld('whisky') },
            { ref: rumRef,    onPress: () => chooseWorld('rum')    },
          ],
    } as TourStep] : []),
  ];

  async function fetchStats() {
    const [{ data: profileData }, { data: ratingsData }] = await Promise.all([
      supabase.from('profiles').select('xp_beer, xp_whisky, xp_rum').eq('id', profile!.id).single(),
      supabase.from('user_ratings').select('drinks!inner(worlds!inner(slug))').eq('user_id', profile!.id),
    ]);

    const beerXP = (profileData as any)?.xp_beer ?? 0;
    const whiskyXP = (profileData as any)?.xp_whisky ?? 0;
    const rumXP = (profileData as any)?.xp_rum ?? 0;

    setWorldLevels({
      beer:   1 + Math.floor(beerXP / 1000),
      whisky: 1 + Math.floor(whiskyXP / 1000),
      rum:    1 + Math.floor(rumXP / 1000),
    });

    const avgXP = Math.floor((beerXP + whiskyXP + rumXP) / 3);
    setStats({ level: 1 + Math.floor(avgXP / 1000), currentXP: avgXP % 1000, nextXP: 1000 });

    const counts: Record<string, number> = { beer: 0, whisky: 0, rum: 0 };
    (ratingsData ?? []).forEach((r: any) => {
      const slug = r.drinks?.worlds?.slug;
      if (slug) counts[slug] = (counts[slug] ?? 0) + 1;
    });
    setWorldDrinkCounts(counts);
  }

  return (
    <ImageBackground
      source={require('../../../assets/Taverne.jpg')}
      style={styles.container}
      resizeMode="cover"
    >
      <View style={[StyleSheet.absoluteFill, styles.overlay]} />

      <SafeAreaView style={styles.safe}>
        {/* Lanternes */}
        <Animated.Image
          source={require('../../../assets/Lantern.png')}
          style={[styles.lantern, styles.lanternLeft, leftPendulum]}
          resizeMode="contain"
        />
        <Animated.Image
          source={require('../../../assets/Lantern.png')}
          style={[styles.lantern, styles.lanternRight, rightPendulum]}
          resizeMode="contain"
        />

        {/* Profil centré entre les lanternes */}
        <View ref={avatarRef} style={[styles.topCenter, { top: Platform.OS === 'android' ? 5 + insets.top : 38 }]}>
          <TouchableOpacity onPress={() => navigation.navigate('AvatarSelection')} activeOpacity={0.8} style={styles.avatarRing}>
            {profile?.avatar_url && getAvatarSource(profile.avatar_url)
              ? <Image source={getAvatarSource(profile.avatar_url)} style={styles.avatarImg} />
              : <Text style={styles.avatarEmoji}>👨‍🍺</Text>
            }
          </TouchableOpacity>
          <View style={styles.xpRow}>
            <Text style={styles.levelBadgeText}>{t('level')} {stats.level}</Text>
            <Text style={styles.xpText}>{stats.currentXP}/{stats.nextXP}</Text>
          </View>
          <XPBar current={stats.currentXP} max={stats.nextXP} />
          <Text style={styles.profileName}>{profile?.pseudo?.toUpperCase() ?? 'TAVERNIER'}</Text>
        </View>

        {/* Banner */}
        <View style={styles.bannerContainer}>
          <Animated.View style={[{ width: width, height: 250 }, bannerPendulum]}>
            <Image
              source={require('../../../assets/Banner_Taverne.png')}
              style={styles.banner}
              resizeMode="contain"
            />
            <Text style={styles.bannerTagline} numberOfLines={1} adjustsFontSizeToFit>
              {t('bannerTagline')}
            </Text>
          </Animated.View>
        </View>

        {/* Mondes */}
        <View ref={worldsRef} style={styles.centerArea}>
          <TouchableOpacity ref={beerRef} activeOpacity={0.85} style={styles.worldTouch} onPress={() => onWorldPress('beer', t('worldBeer'))}>
            {isLocked('beer') ? (
              <>
                <GrayscaleImage source={require('../../../assets/World_button_beer.png')} svgW={width} svgH={170} style={styles.worldBtn} fid="gs_btn_beer" ratio="none" />
                <GrayscaleImage source={require('../../../assets/mascot-beer.png')} svgW={280} svgH={280} style={[styles.mascot, styles.mascotBeer]} fid="gs_mascot_beer" />
              </>
            ) : (
              <>
                <Animated.Image source={require('../../../assets/World_button_beer.png')} style={styles.worldBtn} resizeMode="stretch" />
                <Animated.Image source={require('../../../assets/mascot-beer.png')} style={[styles.mascot, styles.mascotBeer]} resizeMode="contain" />
              </>
            )}
            <WorldText label={t('worldBeerLabel')} title={t('worldBeerTitle')} tagline={t('worldBeerTag')} locked={isLocked('beer')} />
            <View style={[styles.drinkCounter, { bottom: 30 }]}>
              {isUnlimited('beer')
                ? <Text style={[styles.drinkCounterText, { fontSize: 30 }, isLocked('beer') && { color: '#555' }]}>∞</Text>
                : <Text style={[styles.drinkCounterText, isLocked('beer') && { color: '#555' }, worldDrinkCounts.beer >= 10 && { color: '#CC4444' }]}>{Math.min(worldDrinkCounts.beer, 10)}/10</Text>
              }
            </View>
            <View style={[styles.worldLevel, isLocked('beer') ? { backgroundColor: 'rgba(60,60,60,0.25)', borderColor: '#555' } : { backgroundColor: 'rgba(245,166,35,0.25)', borderColor: '#F5A623' }]}>
              <Text style={[styles.worldLevelText, { color: isLocked('beer') ? '#555' : '#F5A623' }]}>{t('level')} {worldLevels.beer}</Text>
            </View>
            {isLocked('beer') && <View style={styles.lockBadge}><Text style={styles.lockIcon}>🔒</Text></View>}
          </TouchableOpacity>
          <TouchableOpacity ref={whiskyRef} activeOpacity={0.85} style={styles.worldTouch} onPress={() => onWorldPress('whisky', t('worldWhisky'))}>
            {isLocked('whisky') ? (
              <>
                <GrayscaleImage source={require('../../../assets/World_button_whisky.png')} svgW={width} svgH={170} style={styles.worldBtn} fid="gs_btn_whisky" ratio="none" />
                <GrayscaleImage source={require('../../../assets/mascot-whisky.png')} svgW={280} svgH={280} style={[styles.mascot, styles.mascotWhisky]} fid="gs_mascot_whisky" />
              </>
            ) : (
              <>
                <Animated.Image source={require('../../../assets/World_button_whisky.png')} style={styles.worldBtn} resizeMode="stretch" />
                <Animated.Image source={require('../../../assets/mascot-whisky.png')} style={[styles.mascot, styles.mascotWhisky]} resizeMode="contain" />
              </>
            )}
            <WorldText label={t('worldWhiskyLabel')} title={t('worldWhiskyTitle')} tagline={t('worldWhiskyTag')} locked={isLocked('whisky')} />
            <View style={[styles.drinkCounter, { bottom: 30 }]}>
              {isUnlimited('whisky')
                ? <Text style={[styles.drinkCounterText, { fontSize: 30 }, isLocked('whisky') && { color: '#555' }]}>∞</Text>
                : <Text style={[styles.drinkCounterText, isLocked('whisky') && { color: '#555' }, worldDrinkCounts.whisky >= 10 && { color: '#CC4444' }]}>{Math.min(worldDrinkCounts.whisky, 10)}/10</Text>
              }
            </View>
            <View style={[styles.worldLevel, isLocked('whisky') ? { backgroundColor: 'rgba(60,60,60,0.25)', borderColor: '#555' } : { backgroundColor: 'rgba(200,169,110,0.25)', borderColor: '#C8A96E' }]}>
              <Text style={[styles.worldLevelText, { color: isLocked('whisky') ? '#555' : '#C8A96E' }]}>{t('level')} {worldLevels.whisky}</Text>
            </View>
            {isLocked('whisky') && <View style={styles.lockBadge}><Text style={styles.lockIcon}>🔒</Text></View>}
          </TouchableOpacity>
          <TouchableOpacity ref={rumRef} activeOpacity={0.85} style={styles.worldTouch} onPress={() => onWorldPress('rum', t('worldRhum'))}>
            {isLocked('rum') ? (
              <>
                <GrayscaleImage source={require('../../../assets/World_button_Rhum.png')} svgW={width} svgH={170} style={styles.worldBtn} fid="gs_btn_rum" ratio="none" />
                <GrayscaleImage source={require('../../../assets/mascot-rhum.png')} svgW={360} svgH={360} style={[styles.mascot, styles.mascotRhum]} fid="gs_mascot_rum" />
              </>
            ) : (
              <>
                <Animated.Image source={require('../../../assets/World_button_Rhum.png')} style={styles.worldBtn} resizeMode="stretch" />
                <Animated.Image source={require('../../../assets/mascot-rhum.png')} style={[styles.mascot, styles.mascotRhum]} resizeMode="contain" />
              </>
            )}
            <WorldText label={t('worldRhumLabel')} title={t('worldRhumTitle')} tagline={t('worldRhumTag')} locked={isLocked('rum')} />
            <View style={[styles.drinkCounter, { bottom: 30 }]}>
              {isUnlimited('rum')
                ? <Text style={[styles.drinkCounterText, { fontSize: 30 }, isLocked('rum') && { color: '#555' }]}>∞</Text>
                : <Text style={[styles.drinkCounterText, isLocked('rum') && { color: '#555' }, worldDrinkCounts.rum >= 10 && { color: '#CC4444' }]}>{Math.min(worldDrinkCounts.rum, 10)}/10</Text>
              }
            </View>
            <View style={[styles.worldLevel, isLocked('rum') ? { backgroundColor: 'rgba(60,60,60,0.25)', borderColor: '#555' } : { backgroundColor: 'rgba(244,185,66,0.25)', borderColor: '#F4B942' }]}>
              <Text style={[styles.worldLevelText, { color: isLocked('rum') ? '#555' : '#F4B942' }]}>{t('level')} {worldLevels.rum}</Text>
            </View>
            {isLocked('rum') && <View style={styles.lockBadge}><Text style={styles.lockIcon}>🔒</Text></View>}
          </TouchableOpacity>
        </View>

        {/* Settings sous la lanterne droite */}
        <View style={styles.rightButtons}>
          <TouchableOpacity onPress={() => navigation.navigate('Settings')}>
            <Animated.Image source={require('../../../assets/Setting_button.png')} style={styles.bottomBtn} resizeMode="contain" />
          </TouchableOpacity>
        </View>

        {isCreatorAccount(user?.email) && (
          <View style={[styles.devBtns, { bottom: 12 + insets.bottom }]}>
            <TouchableOpacity style={styles.devTourBtn} onPress={() => { setForceTour(true); setTourVisible(true); }}>
              <Text style={styles.devTourBtnText}>🔄 Tour</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.devTourBtn, { borderColor: '#FF6B6B' }]} onPress={handleResetOnboarding}>
              <Text style={[styles.devTourBtnText, { color: '#FF6B6B' }]}>Reset</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.devTourBtn} onPress={handleResetXP}>
              <Text style={styles.devTourBtnText}>XP</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.devTourBtn} onPress={handleResetBadges}>
              <Text style={styles.devTourBtnText}>Badges</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.devTourBtn} onPress={handleResetSubscription}>
              <Text style={styles.devTourBtnText}>Sub</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.devTourBtn} onPress={() => navigation.navigate('WelcomeEmail', { email: user?.email ?? '' })}>
              <Text style={styles.devTourBtnText}>Mail</Text>
            </TouchableOpacity>
          </View>
        )}
      </SafeAreaView>

      {/* Modal confirmation choix de monde */}
      <Modal visible={!!confirmWorld} transparent animationType="fade" onRequestClose={() => setConfirmWorld(null)}>
        <View style={styles.confirmOverlay}>
          <View style={styles.confirmBox}>
            <View style={styles.confirmHeader}>
              <View style={styles.confirmHeaderLine} />
              <Text style={styles.confirmHeaderIcon}>
                {confirmWorld === 'beer' ? '🍺' : confirmWorld === 'whisky' ? '🥃' : '🍹'}
              </Text>
              <View style={styles.confirmHeaderLine} />
            </View>

            <Image
              source={
                confirmWorld === 'whisky' ? require('../../../assets/mascot-whisky.png')
                : confirmWorld === 'rum'  ? require('../../../assets/mascot-rhum.png')
                : require('../../../assets/mascot-beer.png')
              }
              style={[styles.confirmMascot, confirmWorld === 'whisky' && { width: 190, height: 130, marginVertical: 0 }, confirmWorld === 'rum' && { width: 360, height: 290, marginTop: -90, marginBottom: -50 }, confirmWorld === 'beer' && { width: 280, height: 210, marginTop: -50, marginBottom: -20 }]}
              resizeMode="contain"
            />

            <Text style={styles.confirmTitle}>{t('worldChoiceConfirmTitle')}</Text>
            <Text style={styles.confirmDesc}>
              {confirmWorld === 'beer' ? t('worldBeerConfirmDesc') : confirmWorld === 'whisky' ? t('worldWhiskyConfirmDesc') : t('worldRhumConfirmDesc')}
            </Text>
            <Text style={styles.confirmWarning}>{t('worldChoiceConfirmMsg')}</Text>

            <View style={styles.confirmBtns}>
              <TouchableOpacity style={styles.confirmCancel} onPress={() => { setConfirmWorld(null); setTimeout(() => setTourVisible(true), 100); }} disabled={confirming}>
                <Text style={styles.confirmCancelText}>{t('cancel')}</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.confirmValidate} onPress={confirmChooseWorld} disabled={confirming}>
                {confirming
                  ? <ActivityIndicator color="#0D0A05" size="small" />
                  : <Text style={styles.confirmValidateText}>{t('validateBtn')}</Text>
                }
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Modal : monde verrouillé */}
      <Modal visible={lockedModal} transparent animationType="fade" onRequestClose={() => setLockedModal(false)}>
        <View style={styles.confirmOverlay}>
          <View style={styles.confirmBox}>
            <View style={styles.confirmHeader}>
              <View style={styles.confirmHeaderLine} />
              <Text style={styles.confirmHeaderIcon}>🔒</Text>
              <View style={styles.confirmHeaderLine} />
            </View>
            <Text style={styles.confirmTitle}>Monde verrouillé</Text>
            <Text style={styles.confirmDesc}>Ce monde est réservé aux abonnés. Débloques-le pour explorer toutes ses boissons !</Text>
            <View style={styles.confirmBtns}>
              <TouchableOpacity style={styles.confirmCancel} onPress={() => setLockedModal(false)}>
                <Text style={styles.confirmCancelText}>Annuler</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.confirmValidate} onPress={() => { setLockedModal(false); setSubModal(true); }}>
                <Text style={styles.confirmValidateText}>S'abonner →</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Modal : abonnement */}
      <Modal visible={subModal} transparent animationType="slide" onRequestClose={() => { setSubModal(false); setSelectedPlan(null); }}>
        <View style={styles.confirmOverlay}>
          <View style={[styles.confirmBox, { paddingBottom: 28 }]}>
            <View style={styles.confirmHeader}>
              <View style={styles.confirmHeaderLine} />
              <Text style={styles.confirmHeaderIcon}>⚜️</Text>
              <View style={styles.confirmHeaderLine} />
            </View>
            <Text style={styles.confirmTitle}>Abonnement</Text>
            <Text style={[styles.confirmDesc, { marginBottom: 16 }]}>Choisis ton accès à La Taverne</Text>

            {([
              { id: 'current', icon: '🌍', title: 'Ton monde actuel', desc: 'Accès premium à ton monde',          price: '1,99€' },
              { id: 'extra',   icon: '✨', title: 'Un monde supplémentaire', desc: '1 au choix',                 price: '1,99€' },
              { id: 'all',     icon: '',   title: 'Les 3 Mondes',            desc: 'Bière, Whisky & Rhum réunis', price: '2,99€' },
            ] as const).map(plan => (
              <TouchableOpacity
                key={plan.id}
                style={[styles.planCard, selectedPlan === plan.id && styles.planCardSelected]}
                onPress={() => setSelectedPlan(plan.id)}
                activeOpacity={0.8}
              >
                {plan.id === 'current' && displayWorld ? (
                  <Image
                    source={
                      displayWorld === 'whisky' ? require('../../../assets/mascot-whisky.png')
                      : displayWorld === 'rum'  ? require('../../../assets/mascot-rhum.png')
                      : require('../../../assets/mascot-beer.png')
                    }
                    style={[styles.planMascot, displayWorld === 'rum' && { transform: [{ scale: 4.8 }, { translateX: 2 }, { translateY: -2 }] }, displayWorld === 'beer' && { transform: [{ scale: 3.8 }, { translateX: 2 }] }, displayWorld === 'whisky' && { transform: [{ scale: 3.5 }, { translateX: 2 }] }]}
                    resizeMode="contain"
                  />
                ) : plan.id === 'extra' && displayWorld ? (
                  <View style={styles.planMascotPair}>
                    {(['beer', 'whisky', 'rum'] as const)
                      .filter(s => s !== displayWorld)
                      .map((s, i) => (
                        <Image
                          key={s}
                          source={
                            s === 'whisky' ? require('../../../assets/mascot-whisky.png')
                            : s === 'rum'  ? require('../../../assets/mascot-rhum.png')
                            : require('../../../assets/mascot-beer.png')
                          }
                          style={[
                            styles.planMascotSmall,
                            i === 0
                              ? { position: 'absolute', top: -42, left: -29 }
                              : s === 'rum'
                                ? { position: 'absolute', bottom: -42, right: -59, width: 100, height: 100 }
                                : { position: 'absolute', bottom: -42, right: -45, width: 76, height: 76 },
                          ]}
                          resizeMode="contain"
                        />
                      ))
                    }
                  </View>
                ) : plan.id === 'all' ? (
                  <Image source={require('../../../assets/3 worlds.png')} style={styles.planIconImg} resizeMode="contain" />
                ) : (
                  <Text style={styles.planIcon}>{plan.icon}</Text>
                )}
                <View style={{ flex: 1, marginLeft: 20 }}>
                  <Text style={[styles.planTitle, selectedPlan === plan.id && { color: '#F5A623' }]}>{plan.title}</Text>
                  <Text style={styles.planDesc}>{plan.desc}</Text>
                </View>
                <View style={[styles.planPriceBadge, selectedPlan === plan.id && { borderColor: '#F5A623', backgroundColor: 'rgba(245,166,35,0.15)' }]}>
                  <Text style={[styles.planPrice, selectedPlan === plan.id && { color: '#F5A623' }]}>{plan.price}</Text>
                  <Text style={styles.planPeriod}>/mois</Text>
                </View>
              </TouchableOpacity>
            ))}

            <View style={[styles.confirmBtns, { marginTop: 20 }]}>
              <TouchableOpacity style={styles.confirmCancel} onPress={() => { setSubModal(false); setSelectedPlan(null); }}>
                <Text style={styles.confirmCancelText}>Annuler</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.confirmValidate, (!selectedPlan || subscribing) && { opacity: 0.4 }]}
                onPress={handleSubscribe}
                disabled={!selectedPlan || subscribing}
              >
                {subscribing
                  ? <ActivityIndicator color="#0D0A05" size="small" />
                  : <Text style={styles.confirmValidateText}>Confirmer</Text>
                }
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      <TourOverlay
        steps={tourSteps}
        visible={tourVisible}
        onFinish={finishTour}
        nextLabel={t('next')}
        skipLabel={t('skip')}
        finishLabel={t('letsGo')}
        onStepChange={(step) => setIsChoiceStep(step?.key === 'choice')}
        startIndex={tourResumeIndex}
      />
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  overlay: { backgroundColor: 'rgba(5,2,0,0.32)' },
  safe: { flex: 1 },

  lantern: { position: 'absolute', width: 60, height: LANTERN_H, top: 0 },
  lanternLeft: { left: 8 },
  lanternRight: { right: 8 },

  topCenter: {
    position: 'absolute',
    left: 76,
    right: 76,
    alignItems: 'center',
    gap: 3,
    paddingTop: Platform.OS === 'android' ? 68 : 72,
    zIndex: 10,
  },
  avatarRing: { position: 'absolute', top: Platform.OS === 'android' ? -6 : 0, width: 70, height: 79, alignItems: 'center', justifyContent: 'center', zIndex: 11 },
  avatarImg: { width: '100%', height: '100%' },
  avatarEmoji: { fontSize: 20 },
  profileName: { fontSize: Platform.OS === 'android' ? 7 : 12, fontFamily: 'Cinzel-Bold', color: '#FFFFFF', letterSpacing: 1, textAlign: 'center' },
  levelBadge: { backgroundColor: 'rgba(245,166,35,0.2)', borderRadius: 10, paddingHorizontal: 8, paddingVertical: 2, borderWidth: 1, borderColor: '#F5A623' },
  levelBadgeText: { color: '#F5A623', fontSize: Platform.OS === 'android' ? 7 : 10, fontFamily: 'Cinzel-Bold', letterSpacing: 1 },
  xpRow: { flexDirection: 'row', justifyContent: 'space-between', width: Platform.OS === 'android' ? 180 : 170, marginLeft: -5, marginTop: Platform.OS === 'android' ? -6 : 0 },
  xpBarBg: { height: 2, width: Platform.OS === 'android' ? 90 : 110, backgroundColor: 'rgba(255,255,255,0.12)', borderRadius: 2, overflow: 'hidden' },
  xpBarFill: { height: '100%', backgroundColor: '#F5A623', borderRadius: 2 },
  xpText: { fontSize: Platform.OS === 'android' ? 7 : 10, color: '#F5A623', fontFamily: 'Cinzel-Bold', letterSpacing: 1 },

  bannerContainer: { alignItems: 'center', paddingTop: 6 },
  banner: { width: width, height: 250 },
  bannerTagline: {
    position: 'absolute', bottom: 65, alignSelf: 'center',
    fontFamily: 'Cinzel-Bold', fontSize: 7, color: '#1A0A00',
    letterSpacing: 1.5, textAlign: 'center',
  },

  centerArea: { flex: 1, justifyContent: 'flex-start', gap: 4, overflow: 'hidden', marginTop: -20 },
  worldTouch: { width: width, height: 170, overflow: 'hidden' },
  worldLevel: { position: 'absolute', bottom: 10, alignSelf: 'center', borderWidth: 1, borderRadius: 8, paddingHorizontal: Platform.OS === 'android' ? 5 : 8, paddingVertical: Platform.OS === 'android' ? 1 : 2 },
  worldLevelText: { fontSize: Platform.OS === 'android' ? 7 : 10, fontFamily: 'Cinzel-Bold', letterSpacing: 1 },
  worldBtn: { width: '100%', height: '100%' },
  mascot: { position: 'absolute', left: 4, bottom: 0, width: 160, height: 165 },
  mascotBeer: { bottom: -62, width: 280, height: 280, left: -40 },
  mascotWhisky: { left: -40, bottom: -62, width: 280, height: 280 },
  mascotRhum: { left: -90, bottom: -90, width: 360, height: 360 },


  rightButtons: { position: 'absolute', top: 90, right: 8, alignItems: 'center', gap: 6, zIndex: 10 },
  rightBtnWrap: { alignItems: 'center', gap: 3 },
  rightBtnLabel: { color: '#C8A96E', fontSize: 9, fontWeight: '700', letterSpacing: 0.8, textAlign: 'center' },
  bottomBtn: { width: 52, height: 52 },
  devBtns: {
    position: 'absolute', bottom: 12, left: 12, zIndex: 20,
    flexDirection: 'row', gap: 8,
  },
  devTourBtn: {
    backgroundColor: 'rgba(0,0,0,0.6)', borderWidth: 1, borderColor: '#C8A96E',
    borderRadius: 8, paddingVertical: 6, paddingHorizontal: 10,
  },
  devTourBtnText: { color: '#C8A96E', fontSize: 12, fontWeight: 'bold' },

  confirmOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.75)', alignItems: 'center', justifyContent: 'center', padding: 24 },
  confirmBox: { backgroundColor: '#1A0E04', borderRadius: 20, borderWidth: 1.5, borderColor: '#C8A96E55', padding: 24, width: '100%', alignItems: 'center', shadowColor: '#C8A96E', shadowOffset: { width: 0, height: 0 }, shadowOpacity: 0.2, shadowRadius: 16, elevation: 12 },
  confirmHeader: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 8, width: '100%' },
  confirmHeaderLine: { flex: 1, height: 1, backgroundColor: '#C8A96E44' },
  confirmHeaderIcon: { fontSize: 22 },
  confirmMascot: { width: 130, height: 130, marginVertical: 8 },
  confirmTitle: { color: '#C8A96E', fontFamily: 'Cinzel-Bold', fontSize: Platform.OS === 'android' ? 14 : 18, textAlign: 'center', marginBottom: 10, letterSpacing: 1 },
  confirmDesc: { color: '#F5ECD7', fontFamily: 'Cinzel', fontSize: Platform.OS === 'android' ? 10 : 13, textAlign: 'center', lineHeight: Platform.OS === 'android' ? 16 : 20, marginBottom: 10 },
  confirmWarning: { color: '#7A6A4E', fontSize: Platform.OS === 'android' ? 9 : 12, textAlign: 'center', lineHeight: Platform.OS === 'android' ? 14 : 18, marginBottom: 20, fontStyle: 'italic' },
  confirmBtns: { flexDirection: 'row', gap: 12, width: '100%' },
  confirmCancel: { flex: 1, borderWidth: 1, borderColor: 'rgba(200,100,100,0.5)', borderRadius: 12, padding: 14, alignItems: 'center' },
  confirmCancelText: { color: 'rgba(200,100,100,0.8)', fontFamily: 'Cinzel-Bold', fontSize: Platform.OS === 'android' ? 11 : 14 },
  confirmValidate: { flex: 1, backgroundColor: '#C8A96E', borderRadius: 12, padding: 14, alignItems: 'center', borderWidth: 1, borderColor: '#8B6914' },
  confirmValidateText: { color: '#0D0A05', fontFamily: 'Cinzel-Bold', fontSize: Platform.OS === 'android' ? 11 : 14 },

  lockBadge: {
    position: 'absolute', top: '50%', left: '50%',
    marginTop: -22, marginLeft: -22,
    width: 44, height: 44, borderRadius: 22,
    backgroundColor: 'rgba(5,2,0,0.7)', borderWidth: 1, borderColor: '#C8A96E',
    alignItems: 'center', justifyContent: 'center',
  },
  lockIcon: { fontSize: 20 },

  drinkCounter: {
    position: 'absolute', alignSelf: 'center', left: 0, right: 0,
    alignItems: 'center', zIndex: 2,
  },
  drinkCounterText: {
    fontFamily: 'Cinzel-Bold', fontSize: 16, color: '#C8A96E',
    textShadowColor: 'rgba(0,0,0,0.8)', textShadowOffset: { width: 0, height: 1 }, textShadowRadius: 3,
  },

  planCard: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    backgroundColor: 'rgba(255,255,255,0.04)',
    borderWidth: 1, borderColor: 'rgba(200,169,110,0.25)',
    borderRadius: 12, padding: 14, marginBottom: 10, width: '100%',
  },
  planCardSelected: {
    borderColor: '#F5A623',
    backgroundColor: 'rgba(245,166,35,0.08)',
  },
  planIcon: { fontSize: 22, width: 28, textAlign: 'center' },
  planIconImg: { width: 28, height: 28, transform: [{ scale: 2.7 }, { translateX: 3 }] },
  planMascot: { width: 28, height: 28, transform: [{ scale: 2.8 }] },
  planMascotPair: { width: 28, height: 28, overflow: 'visible' },
  planMascotSmall: { width: 76, height: 76 },
  planTitle: { color: '#F5ECD7', fontFamily: 'Cinzel-Bold', fontSize: 13, marginBottom: 2 },
  planDesc: { color: '#7A6A4E', fontFamily: 'Cinzel', fontSize: 10, lineHeight: 14 },
  planPriceBadge: {
    borderWidth: 1, borderColor: 'rgba(200,169,110,0.4)',
    borderRadius: 8, paddingHorizontal: 8, paddingVertical: 4,
    alignItems: 'center', minWidth: 52,
  },
  planPrice: { color: '#C8A96E', fontFamily: 'Cinzel-Bold', fontSize: 14 },
  planPeriod: { color: '#7A6A4E', fontFamily: 'Cinzel', fontSize: 9 },
});
