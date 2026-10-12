---
name: i18n-check
description: Vérifie que les clés de traduction "fr" et "en" de src/translations/index.ts sont parfaitement synchronisées — signale toute clé présente dans une langue et absente de l'autre.
---

# Vérification fr/en

`src/translations/index.ts` définit un objet par langue (`fr: {...}`, `en: {...}`, ...). Seuls
`fr`/`en` sont actifs (voir `src/config/languages.ts`). Une clé ajoutée dans une langue et
oubliée dans l'autre passe inaperçue jusqu'à ce qu'un utilisateur tombe dessus dans l'app.

## Quand l'utiliser

Après avoir ajouté ou modifié des clés de traduction, avant de dire que le travail est terminé —
notamment après une session avec beaucoup d'ajouts de texte UI.

## Comment

```bash
node ".claude/skills/i18n-check/check.js"
```

Sortie si tout va bien :
```
✓ fr/en synchronisés (N clés chacun)
```

Sortie en cas d'écart (liste les clés manquantes de chaque côté, exit code 1) :
```
Clés présentes en "fr" mais absentes en "en" (1) :
  - maCle
```

Ce script ne fait que **détecter** — il n'écrit jamais de traduction à la place de l'utilisateur.
Pour une clé manquante : soit ajouter la traduction manquante dans la langue qui n'a pas la clé,
soit — si la clé s'avère orpheline (aucun `t('maCle')` dans le code, vérifiable via Grep) —
demander à l'utilisateur s'il veut la supprimer plutôt que la traduire.
