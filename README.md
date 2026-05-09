# La Taverne

Application mobile de découverte, collection et notation de bières et spiritueux. Inspirée d'un Pokédex, elle propose 3 mondes immersifs : **Bière**, **Whisky**, **Rhum**.

Cette base correspond à la **V1** définie dans le cahier des charges : compte utilisateur, sélection de monde, listes et fiches de boissons, notation/commentaire, système de badges et onboarding au premier lancement.

## Stack

- **Expo (SDK 52)** + **React Native 0.76** (New Architecture activée)
- **TypeScript** strict
- **React Navigation v7** (native stack)
- **AsyncStorage** pour la persistance locale (mock auth + données utilisateur)
- **expo-linear-gradient** + **react-native-reanimated** pour l'identité visuelle et les animations

## Démarrer

```bash
npm install
npm start            # ouvre le dev server Expo
npm run ios          # iOS simulator
npm run android      # Android emulator
npm run typecheck    # vérification TypeScript
```

> Pour iOS/Android natif, Xcode et/ou Android Studio sont requis. Sinon, le QR code Expo Go suffit pour tester sur un téléphone réel.

## Structure

```
src/
├── components/          UI réutilisable (DrinkCard, WorldCard, RatingStars, BadgeItem, BadgeUnlockToast, PrimaryButton)
├── data/                Données mock (drinks.ts, badges.ts)
├── navigation/          Navigateurs (Root, Auth, Main) + types
├── screens/             Écrans (Onboarding, Login, Signup, WorldSelect, DrinkList, DrinkDetail, Profile, Badges)
├── store/               Contexts (Auth, UserData, Onboarding) + helpers AsyncStorage
├── theme/               Palette par monde + typographie
└── types/               Types globaux
```

## Architecture des écrans

```
RootNavigator
├── OnboardingScreen      (1er lancement, skip possible)
├── AuthStack             (si non connecté)
│   ├── LoginScreen
│   └── SignupScreen
└── MainStack             (si connecté)
    ├── WorldSelectScreen → 3 mondes
    ├── DrinkListScreen   → boissons d'un monde
    ├── DrinkDetailScreen → fiche + note + commentaire
    ├── ProfileScreen     → stats, mondes explorés, accès badges
    └── BadgesScreen      → progression complète
```

## Badges

Les règles sont déclarées dans `src/data/badges.ts` sous forme de fonctions `evaluate(state)`. Chaque mutation des notes/commentaires re-évalue toutes les règles non encore débloquées et déclenche la modale animée `BadgeUnlockToast`.

Badges V1 : Premier Verre, Connaisseur, Globe-trotter, Critique, Maître Brasseur, Amateur de Whisky, Aventurier des Îles, Cinq Étoiles.

## Identité visuelle par monde

Chaque monde possède sa palette dans `src/theme/worlds.ts` (`primary`, `secondary`, `accent`, `background`, `surface`, `text`, `textMuted`, `gradient`). Les écrans `DrinkList` et `DrinkDetail` la réutilisent intégralement pour donner une sensation de "passage entre univers".

## Limitations connues V1

- **Auth locale uniquement** : `AuthContext` stocke utilisateurs et mots de passe dans AsyncStorage. À remplacer par un backend (Supabase, Firebase, API maison) avant production.
- **Photos via Unsplash** : les URLs externes servent de placeholders ; à remplacer par des assets locaux ou un CDN maîtrisé.
- **Pas de tests** automatisés ni CI dans cette base initiale.

## Roadmap

Conforme à la section *Évolutions possibles* du cahier des charges :
- Nouveaux mondes (vin, gin, cocktails)
- Système de rareté
- Classements utilisateurs
- Mode dégustation guidée
- Scanner de bouteilles
