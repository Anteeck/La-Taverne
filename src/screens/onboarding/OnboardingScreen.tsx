import React, { useRef, useState } from 'react';
import {
  Dimensions,
  FlatList,
  Text,
  TouchableOpacity,
  View,
  StyleSheet,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { markOnboardingDone } from '../../lib/onboarding';
import { useAuth } from '../../contexts/AuthContext';

const { width } = Dimensions.get('window');

const slides = [
  {
    id: '1',
    emoji: '🍺',
    title: 'Bienvenue dans La Taverne',
    text: "L'endroit où bières, whiskys et rhums n'ont plus de secrets pour toi.",
    gradient: ['#F5A623', '#1A0E05'] as [string, string],
  },
  {
    id: '2',
    emoji: '🌍',
    title: 'Explore 3 mondes',
    text: 'Chaque monde a sa propre ambiance, ses couleurs et ses boissons. Choisis ton univers.',
    gradient: ['#8B4513', '#0F0802'] as [string, string],
  },
  {
    id: '3',
    emoji: '⭐',
    title: 'Note et collecte',
    text: 'Attribue des étoiles, laisse tes commentaires et débloque des badges de tavernier.',
    gradient: ['#F4B942', '#0A1A0A'] as [string, string],
  },
  {
    id: '4',
    emoji: '🏆',
    title: 'Prêt à explorer ?',
    text: "Ta collection t'attend. Que l'aventure commence !",
    gradient: ['#C8A96E', '#1A0E05'] as [string, string],
  },
];

export default function OnboardingScreen() {
  const { user } = useAuth();
  const [currentIndex, setCurrentIndex] = useState(0);
  const flatListRef = useRef<FlatList>(null);

  async function handleFinish() {
    const key = user?.id ? `onboarding_done_${user.id}` : 'onboarding_done';
    await AsyncStorage.setItem(key, 'true');
    markOnboardingDone();
  }

  function handleNext() {
    if (currentIndex < slides.length - 1) {
      const nextIndex = currentIndex + 1;
      flatListRef.current?.scrollToIndex({ index: nextIndex, animated: true });
      setCurrentIndex(nextIndex);
    } else {
      handleFinish();
    }
  }

  return (
    <View style={styles.container}>
      <FlatList
        ref={flatListRef}
        data={slides}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        scrollEnabled={false}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <LinearGradient colors={['#1A0E05', '#0D0A05']} style={styles.slide}>
            <Text style={styles.emoji}>{item.emoji}</Text>
            <Text style={styles.title}>{item.title}</Text>
            <Text style={styles.text}>{item.text}</Text>
          </LinearGradient>
        )}
      />

      <View style={styles.footer}>
        <View style={styles.dots}>
          {slides.map((_, i) => (
            <View key={i} style={[styles.dot, i === currentIndex && styles.dotActive]} />
          ))}
        </View>

        <TouchableOpacity style={styles.button} onPress={handleNext}>
          <Text style={styles.buttonText}>
            {currentIndex < slides.length - 1 ? 'Suivant →' : "C'est parti !"}
          </Text>
        </TouchableOpacity>

        {currentIndex < slides.length - 1 && (
          <TouchableOpacity onPress={handleFinish}>
            <Text style={styles.skip}>Passer</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0D0A05' },
  slide: {
    width,
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 40,
  },
  emoji: { fontSize: 80, marginBottom: 32 },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#C8A96E',
    textAlign: 'center',
    marginBottom: 16,
  },
  text: {
    fontSize: 16,
    color: '#F5ECD7',
    textAlign: 'center',
    lineHeight: 24,
    opacity: 0.8,
  },
  footer: {
    paddingBottom: 48,
    paddingHorizontal: 32,
    alignItems: 'center',
    backgroundColor: '#0D0A05',
  },
  dots: { flexDirection: 'row', marginBottom: 32 },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#3A2A10',
    marginHorizontal: 4,
  },
  dotActive: { backgroundColor: '#C8A96E', width: 24 },
  button: {
    backgroundColor: '#C8A96E',
    borderRadius: 12,
    paddingVertical: 16,
    paddingHorizontal: 48,
    marginBottom: 16,
    width: '100%',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: '#8B6914',
  },
  buttonText: { color: '#0D0A05', fontWeight: 'bold', fontSize: 18 },
  skip: { color: '#7A6A4E', fontSize: 14 },
});
