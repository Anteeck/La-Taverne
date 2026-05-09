# Cahier des charges — La Taverne (V1)

## 1. Présentation du projet
**Nom :** La Taverne
**Nature :** application mobile de découverte, collection et notation de bières et spiritueux.
**Concept :** transposer l'exploration des boissons dans un univers ludique inspiré du Pokédex (collection, progression, immersion visuelle).
**Promesse :** transformer la découverte de bières et spiritueux en une expérience intuitive, émotionnelle et gamifiée.

## 2. Contexte et vision
Le projet répond à un besoin de découverte plus engageante que les applications catalogue classiques. L'utilisateur n'entre pas dans une base de données : il entre dans des mondes, explore des univers distincts et enrichit progressivement sa collection personnelle. La V1 doit poser des fondations solides : expérience principale fluide, identité visuelle forte et mécanique de fidélisation claire.

## 3. Objectifs

### Utilisateur
- Découvrir facilement de nouvelles boissons.
- Collectionner bières, whiskys et rhums dans une interface immersive.
- Noter et commenter chaque boisson.
- Suivre sa progression via des badges.

### Business / produit
- Identité différenciante et mémorable.
- Rétention via collection et récompenses.
- MVP clair, testable et évolutif.
- Fondations pour les futures extensions.

## 4. Périmètre fonctionnel V1

**Inclus :** création de compte, connexion/déconnexion, choix d'un monde parmi 3, liste des boissons par monde, fiches détaillées, note 0–5, commentaire, badges, onboarding au 1er lancement.

**Hors périmètre :** achat, réseau social, géolocalisation, scanner de bouteilles, marketplace.

## 5. Univers thématiques

| Monde | Ambiance | Palette |
|---|---|---|
| 🍺 Bière | Convivial, frais, accessible | Or doré, ambre chaud, blanc mousse, vert houblon |
| 🥃 Whisky | Profond, mature, premium | Brun chêne, ambre sombre, or vieilli, noir fumé |
| 🌴 Rhum | Exotique, solaire, aventureux | Doré soleil, orange tropical, bleu lagon, vert palmier |

## 6. Parcours utilisateur

1. **Premier lancement** — Création de compte → présentation → 3 mondes → choix → liste de boissons.
2. **Consultation d'une boisson** — Monde → liste → fiche → note → commentaire.
3. **Progression** — Découverte/notation → déblocage de badge → animation → visualisation.

## 7. Fonctionnalités

### 7.1 Compte
Pseudo, email, mot de passe. Sauvegarde des notes, commentaires, badges, progression.

### 7.2 Sélection des mondes
Choix dès l'entrée ou via un accès secondaire. Identité visuelle et ambiance distincte par monde.

### 7.3 Liste des boissons
Liste/grille par monde, accès rapide à la fiche. Navigation simple et visuelle.

### 7.4 Fiche boisson
Champs obligatoires : nom, type, région, description, photo, note utilisateur, commentaire utilisateur.

### 7.5 Note et commentaire
Note 0–5, commentaire libre, modifiable. Rattachés au profil.

### 7.6 Badges
Déclenchés par actions claires (nb boissons découvertes, notes, diversité de mondes). Animation valorisante à l'obtention.

### 7.7 Onboarding
Tutoriel au premier lancement, incarné par un personnage expressif. Ne s'affiche plus ensuite (messages spontanés à la place).

## 8. Règles de gestion

- **Notes :** une seule par boisson/utilisateur, modifiable, valeur 0–5.
- **Commentaires :** un seul commentaire principal par boisson/utilisateur, modifiable, supprimable.
- **Badges :** règles documentées, obtenus une seule fois, événement historisé.

## 9. Direction artistique
Interface moderne, immersive, fortement différenciée par monde. Priorité au visuel. Transitions renforçant l'impression de passage entre univers.

**Principes UI :** fluidité, couleurs/effets propres à chaque monde, animations de transition, lisibilité.
**Principes d'animation :** entrée dans un monde avec changement d'ambiance complet, apparition dynamique des contenus, animation badge, guides vivants.

## 10. Exigences UX
Compréhensible en quelques secondes. Parcours principal sans écrans inutiles. Langage court, simple, cohérent avec l'univers de chaque monde.

## 11. Modèle de données minimal
Utilisateurs · Mondes · Boissons · Notes · Commentaires · Badges · Progression utilisateur. Chaque boisson rattachée à un monde.

## 12. Contraintes fonctionnelles
Pensé d'abord mobile. Fluide même avec contenu visuel riche. Progression compréhensible sans explication longue. Pas de commerce ni de social en MVP.

## 13. Exigences non fonctionnelles

- **Performance :** chargement rapide, transitions fluides, animations légères.
- **Sécurité :** gestion sécurisée des comptes, protection des données, bonnes pratiques de stockage.
- **Maintenabilité :** architecture évolutive, prête à accueillir de nouveaux mondes, design system réutilisable.

## 14. Critères de recette V1
- Création de compte ✅
- Sélection d'un monde ✅
- Consultation liste + fiche ✅
- Notation et commentaire ✅
- Déblocage correct des badges ✅
- Onboarding visible une seule fois ✅
- Cohérence visuelle des 3 mondes ✅

## 15. Évolutions envisagées
Nouveaux mondes (vin, gin, cocktails) · système de rareté · classements · mode dégustation guidée · scanner de bouteilles.

## 16. Synthèse
La Taverne V1 = 3 mondes immersifs, logique de collection, expérience proche du jeu vidéo, identité visuelle forte, progression gamifiée.
