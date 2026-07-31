import React, { createContext, useCallback, useContext, useRef, useState } from 'react';
import {
  Modal, View, Text, TouchableOpacity, StyleSheet, Image, Animated,
} from 'react-native';
import { supabase } from '../lib/supabase';
import { Badge } from '../types';
import { getBadgeImage } from '../lib/badges';

type Ctx = {
  showBadge: (badge: Badge) => void;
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
  const [visible, setVisible] = useState(false);
  const [badge, setBadge] = useState<Badge | null>(null);
  const [earnedIconKeys, setEarnedIconKeys] = useState<Set<string>>(new Set());
  const scale = useRef(new Animated.Value(0.8)).current;

  const showBadge = useCallback((b: Badge) => {
    setBadge(b);
    setEarnedIconKeys(prev => new Set([...prev, b.icon]));
    scale.setValue(0.8);
    setVisible(true);
    Animated.spring(scale, { toValue: 1, friction: 7, tension: 80, useNativeDriver: true }).start();
  }, []);

  const dismiss = useCallback(() => {
    Animated.timing(scale, { toValue: 0.8, duration: 180, useNativeDriver: true }).start(() => {
      setVisible(false);
      setBadge(null);
    });
  }, []);

  const resetBadges = useCallback(async (userId: string) => {
    await supabase.from('user_badges').delete().eq('user_id', userId);
    setEarnedIconKeys(new Set());
  }, []);

  return (
    <BadgeNotificationContext.Provider value={{ showBadge, earnedIconKeys, setEarnedIconKeys, resetBadges }}>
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
            {badge && getBadgeImage(badge.icon)
              ? <Image source={getBadgeImage(badge.icon)} style={styles.img} resizeMode="contain" />
              : <Text style={styles.emoji}>🏆</Text>
            }
            <Text style={styles.title}>Badge débloqué !</Text>
            <Text style={styles.name}>{badge?.name}</Text>
            <Text style={styles.desc}>{badge?.description}</Text>
            <TouchableOpacity style={styles.btn} onPress={dismiss}>
              <Text style={styles.btnText}>Super !</Text>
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
    padding: 32,
    alignItems: 'center',
    width: '80%',
    borderWidth: 2,
    borderColor: '#C8A96E',
  },
  img: { width: 100, height: 100, marginBottom: 16 },
  emoji: { fontSize: 64, marginBottom: 16 },
  title: { fontSize: 20, fontFamily: 'Cinzel-Bold', color: '#C8A96E', marginBottom: 8 },
  name: { fontSize: 18, color: '#F5ECD7', fontWeight: '600', marginBottom: 8, textAlign: 'center' },
  desc: { fontSize: 14, color: '#7A6A4E', textAlign: 'center', marginBottom: 24 },
  btn: { backgroundColor: '#C8A96E', borderRadius: 12, paddingVertical: 12, paddingHorizontal: 32 },
  btnText: { color: '#0D0A05', fontWeight: 'bold', fontSize: 16 },
});
