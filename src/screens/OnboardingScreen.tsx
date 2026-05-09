import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { PrimaryButton } from '@/components/PrimaryButton';
import { useOnboarding } from '@/store/OnboardingContext';
import { radius, spacing, typography } from '@/theme/typography';

interface Step {
  emoji: string;
  title: string;
  body: string;
}

const STEPS: Step[] = [
  {
    emoji: '🍻',
    title: 'Bienvenue à La Taverne',
    body: "Je suis l'aubergiste. Je vais te guider à travers les mondes des grandes boissons.",
  },
  {
    emoji: '🗺️',
    title: '3 mondes à explorer',
    body: 'Bière, whisky, rhum. Chaque monde a son ambiance, ses régions et ses légendes.',
  },
  {
    emoji: '⭐',
    title: 'Note, commente, collectionne',
    body: 'Chaque dégustation enrichit ton carnet. Notes, commentaires et badges t\'accompagnent.',
  },
  {
    emoji: '🏅',
    title: 'Débloque des badges',
    body: 'Plus tu explores, plus tu progresses. À toi de devenir un véritable connaisseur.',
  },
];

export function OnboardingScreen() {
  const { completeOnboarding } = useOnboarding();
  const [step, setStep] = useState(0);
  const isLast = step === STEPS.length - 1;

  const handleNext = async () => {
    if (isLast) {
      await completeOnboarding();
    } else {
      setStep((s) => s + 1);
    }
  };

  const current = STEPS[step];

  return (
    <LinearGradient colors={['#2A1F10', '#0A0604']} style={{ flex: 1 }}>
      <SafeAreaView style={styles.container}>
        <View style={styles.skipRow}>
          <Pressable onPress={completeOnboarding} hitSlop={12}>
            <Text style={[typography.caption, styles.skip]}>Passer</Text>
          </Pressable>
        </View>

        <View style={styles.content}>
          <Text style={styles.emoji}>{current.emoji}</Text>
          <Text style={[typography.display, styles.title]}>{current.title}</Text>
          <Text style={[typography.body, styles.body]}>{current.body}</Text>
        </View>

        <View style={styles.footer}>
          <View style={styles.dots}>
            {STEPS.map((_, i) => (
              <View
                key={i}
                style={[styles.dot, i === step && styles.dotActive]}
              />
            ))}
          </View>
          <PrimaryButton label={isLast ? 'Entrer dans la taverne' : 'Suivant'} onPress={handleNext} />
        </View>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: spacing.lg, justifyContent: 'space-between' },
  skipRow: { alignItems: 'flex-end' },
  skip: { color: '#C9B886' },
  content: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: spacing.md },
  emoji: { fontSize: 120, marginBottom: spacing.md },
  title: { color: '#FDF6E3', textAlign: 'center' },
  body: { color: '#C9B886', textAlign: 'center', maxWidth: 320 },
  footer: { gap: spacing.lg },
  dots: { flexDirection: 'row', justifyContent: 'center', gap: spacing.sm },
  dot: { width: 8, height: 8, borderRadius: radius.pill, backgroundColor: '#3A3024' },
  dotActive: { backgroundColor: '#E8A317', width: 24 },
});
