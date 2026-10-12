import React, { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react';
import {
  Modal, View, TouchableOpacity, StyleSheet, Image, Animated, ScrollView,
} from 'react-native';
import { Text } from '../components/Text';
import { supabase } from '../lib/supabase';
import { Badge } from '../types';
import { getBadgeImage } from '../lib/badges';
import { useLang } from './LanguageContext';
import { moderateScale } from '../lib/responsive';

type Ctx = {
  showBadge: (badge: Badge | Badge[]) => void;
  earnedIconKeys: Set<string>;
  setEarnedIconKeys: (keys: Set<string>) => void;
  resetBadges: (userId: string) => Promise<void>;
};

const BadgeNotificationContext = createContext<Ctx>({
  showBadge: () => {},
  earnedIconKeys: new Set(),
  setEarnedIconKeys: () => {},
  resetBadges: async () => {},
});

export function useBadgeNotification() {
  return useContext(BadgeNotificationContext);
}

export function BadgeNotificationProvider({ children }: { children: React.ReactNode }) {
  const { t } = useLang();
  const [visible, setVisible] = useState(false);
  const [badges, setBadges] = useState<Badge[]>([]);
  const [earnedIconKeys, setEarnedIconKeys] = useState<Set<string>>(new Set());
  const scale = useRef(new Animated.Value(0.8)).current;
  // Sans file d'attente, un 2e appel à showBadge() pendant que la modale du 1er est encore
  // affichée écrasait directement `badges` : le 1er lot n'était jamais montré à l'utilisateur
  // (même si earnedIconKeys, lui, cumulait bien les deux). On enchaîne maintenant les lots.
  const queueRef = useRef<Badge[][]>([]);
  const isShowingRef = useRef(false);

  const presentNext = useCallback(() => {
    const next = queueRef.current.shift();
    if (!next) { isShowingRef.current = false; return; }
    isShowingRef.current = true;
    setBadges(next);
    scale.setValue(0.8);
    setVisible(true);
    Animated.spring(scale, { toValue: 1, friction: 7, tension: 80, useNativeDriver: true }).start();
  }, []);

  const showBadge = useCallback((b: Badge | Badge[]) => {
    const arr = Array.isArray(b) ? b : [b];
    if (arr.length === 0) return;
    setEarnedIconKeys(prev => new Set([...prev, ...arr.map(x => x.icon)]));
    queueRef.current.push(arr);
    if (!isShowingRef.current) presentNext();
  }, [presentNext]);

  const dismiss = useCallback(() => {
    Animated.timing(scale, { toValue: 0.8, duration: 180, useNativeDriver: true }).start(() => {
      setVisible(false);
      setBadges([]);
      presentNext();
    });
  }, [presentNext]);

  const resetBadges = useCallback(async (userId: string) => {
    try {
      const { error } = await supabase.from('user_badges').delete().eq('user_id', userId);
      if (error) throw new Error(error.message);
      setEarnedIconKeys(new Set());
    } catch (e) {
      throw e;
    }
  }, []);

  const multi = badges.length > 1;

  // useMemo : audit performance du 07/09/2026 (même correctif qu'AuthContext/LanguageContext).
  const value = useMemo(
    () => ({ showBadge, earnedIconKeys, setEarnedIconKeys, resetBadges }),
    [showBadge, earnedIconKeys, resetBadges],
  );

  return (
    <BadgeNotificationContext.Provider value={value}>
      {children}
      <Modal
        visible={visible}
        transparent
        animationType="fade"
        statusBarTranslucent
        onRequestClose={dismiss}
      >
        <View style={styles.overlay}>
          <Animated.View style={[styles.card, { transform: [{ scale }] }]}>
            <Text style={styles.title}>
              {multi ? t('badgesUnlockedCount').replace('{count}', String(badges.length)) : t('badgeUnlocked')}
            </Text>
            <ScrollView
              horizontal={multi}
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={multi ? styles.rowContent : styles.singleContent}
            >
              {badges.map((badge, i) => (
                <View key={badge.id ?? i} style={multi ? styles.badgeItem : styles.badgeSingle}>
                  {getBadgeImage(badge.icon)
                    ? <Image source={getBadgeImage(badge.icon)} style={multi ? styles.imgSmall : styles.img} resizeMode="contain" />
                    : <Text style={multi ? styles.emojiSmall : styles.emoji}>🏆</Text>
                  }
                  <Text style={[styles.name, multi && styles.nameSmall]}>{badge.name}</Text>
                  {!multi && <Text style={styles.desc}>{badge.description}</Text>}
                </View>
              ))}
            </ScrollView>
            {multi && (
              <Text style={styles.desc} numberOfLines={2}>
                {badges.map(b => b.name).join(' · ')}
              </Text>
            )}
            <TouchableOpacity style={styles.btn} onPress={dismiss}>
              <Text style={styles.btnText}>{t('great')}</Text>
            </TouchableOpacity>
          </Animated.View>
        </View>
      </Modal>
    </BadgeNotificationContext.Provider>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.88)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  card: {
    backgroundColor: '#1E1408',
    borderRadius: 20,
    padding: 28,
    alignItems: 'center',
    width: '85%',
    borderWidth: 2,
    borderColor: '#C8A96E',
  },
  title: { fontSize: moderateScale(20, 0.3), fontFamily: 'Cinzel-Bold', color: '#C8A96E', marginBottom: 16, textAlign: 'center' },
  // single badge
  singleContent: { alignItems: 'center' },
  badgeSingle: { alignItems: 'center' },
  img: { width: 100, height: 100, marginBottom: 12 },
  emoji: { fontSize: moderateScale(64, 0.3), marginBottom: 12, textAlign: 'center' },
  name: { fontSize: moderateScale(18, 0.3), color: '#F5ECD7', fontWeight: '600', marginBottom: 8, textAlign: 'center' },
  desc: { fontSize: moderateScale(13, 0.3), color: '#7A6A4E', textAlign: 'center', marginBottom: 20 },
  // multi badges
  rowContent: { flexDirection: 'row', gap: 16, paddingHorizontal: 4, marginBottom: 12 },
  badgeItem: { alignItems: 'center', width: 90 },
  imgSmall: { width: 72, height: 72, marginBottom: 6 },
  emojiSmall: { fontSize: moderateScale(44, 0.3), marginBottom: 6, textAlign: 'center' },
  nameSmall: { fontSize: moderateScale(11, 0.3), color: '#F5ECD7', fontWeight: '600', textAlign: 'center' },
  // button
  btn: { backgroundColor: '#C8A96E', borderRadius: 12, paddingVertical: 12, paddingHorizontal: 32, marginTop: 4 },
  btnText: { color: '#0D0A05', fontWeight: 'bold', fontSize: moderateScale(16, 0.3), textAlign: 'center' },
});
