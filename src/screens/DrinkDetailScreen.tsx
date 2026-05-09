import React, { useLayoutEffect, useState } from 'react';
import {
  Image,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RatingStars } from '@/components/RatingStars';
import { PrimaryButton } from '@/components/PrimaryButton';
import { WORLDS } from '@/theme/worlds';
import { getDrinkById } from '@/data/drinks';
import { useUserData } from '@/store/UserDataContext';
import { radius, spacing, typography } from '@/theme/typography';
import type { MainStackParamList } from '@/navigation/types';

type Props = NativeStackScreenProps<MainStackParamList, 'DrinkDetail'>;

export function DrinkDetailScreen({ navigation, route }: Props) {
  const drink = getDrinkById(route.params.drinkId);
  const { getRating, getComment, setRating, setComment } = useUserData();

  const existingComment = drink ? getComment(drink.id)?.text ?? '' : '';
  const [draft, setDraft] = useState(existingComment);
  const [savingComment, setSavingComment] = useState(false);

  useLayoutEffect(() => {
    if (!drink) return;
    const world = WORLDS[drink.worldId];
    navigation.setOptions({
      headerStyle: { backgroundColor: world.palette.background },
      headerTintColor: world.palette.text,
      headerTitle: '',
    });
  }, [navigation, drink]);

  if (!drink) {
    return (
      <SafeAreaView style={styles.empty}>
        <Text style={typography.body}>Boisson introuvable.</Text>
      </SafeAreaView>
    );
  }

  const world = WORLDS[drink.worldId];
  const currentRating = getRating(drink.id)?.value ?? 0;

  const handleRate = (value: number) => {
    setRating(drink.id, value);
  };

  const handleSaveComment = async () => {
    setSavingComment(true);
    try {
      await setComment(drink.id, draft);
    } finally {
      setSavingComment(false);
    }
  };

  return (
    <LinearGradient colors={[world.palette.background, '#000']} style={{ flex: 1 }}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={{ flex: 1 }}
      >
        <ScrollView contentContainerStyle={styles.content}>
          <Image source={{ uri: drink.photo }} style={styles.hero} />

          <View style={styles.section}>
            <Text style={[typography.label, { color: world.palette.primary }]}>
              {drink.type}
            </Text>
            <Text style={[typography.display, { color: world.palette.text }]}>
              {drink.name}
            </Text>
            <Text style={[typography.caption, { color: world.palette.textMuted }]}>
              📍 {drink.region}
              {drink.abv ? `   •   ${drink.abv}%` : ''}
            </Text>
          </View>

          <View style={[styles.section, styles.card, { backgroundColor: world.palette.surface }]}>
            <Text style={[typography.heading, { color: world.palette.text }]}>Description</Text>
            <Text style={[typography.body, { color: world.palette.textMuted }]}>
              {drink.description}
            </Text>
          </View>

          <View style={[styles.section, styles.card, { backgroundColor: world.palette.surface }]}>
            <Text style={[typography.heading, { color: world.palette.text }]}>Ta note</Text>
            <Text style={[typography.caption, { color: world.palette.textMuted }]}>
              {currentRating > 0 ? `${currentRating} / 5` : 'Touche une étoile pour noter'}
            </Text>
            <View style={styles.starsRow}>
              <RatingStars
                value={currentRating}
                onChange={handleRate}
                size={40}
                color={world.palette.primary}
              />
            </View>
          </View>

          <View style={[styles.section, styles.card, { backgroundColor: world.palette.surface }]}>
            <Text style={[typography.heading, { color: world.palette.text }]}>Ton commentaire</Text>
            <TextInput
              style={[styles.textarea, { color: world.palette.text, borderColor: world.palette.primary + '55' }]}
              placeholder="Note tes impressions, arômes, accord, souvenirs..."
              placeholderTextColor={world.palette.textMuted}
              value={draft}
              onChangeText={setDraft}
              multiline
              numberOfLines={4}
            />
            <PrimaryButton
              label={existingComment ? 'Mettre à jour' : 'Enregistrer'}
              onPress={handleSaveComment}
              loading={savingComment}
              color={world.palette.primary}
              textColor={world.palette.background}
            />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  content: { paddingBottom: spacing.xxl, gap: spacing.lg },
  hero: { width: '100%', height: 280, backgroundColor: '#0A0604' },
  section: { paddingHorizontal: spacing.lg, gap: spacing.sm },
  card: {
    marginHorizontal: spacing.lg,
    paddingHorizontal: 0,
    padding: spacing.lg,
    borderRadius: radius.lg,
    gap: spacing.md,
  },
  starsRow: { alignItems: 'center', paddingVertical: spacing.sm },
  textarea: {
    minHeight: 100,
    borderWidth: 1,
    borderRadius: radius.md,
    padding: spacing.md,
    fontSize: 16,
    textAlignVertical: 'top',
  },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center' },
});
