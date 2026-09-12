-- Persiste l'état "onboarding terminé" sur le profil (synchro multi-appareils).
-- Sans ça, l'écran "Accès accordé" (EmailConfirmedScreen) réapparaît à chaque
-- réinstallation de l'app / changement de téléphone, le flag n'existant qu'en
-- AsyncStorage local.
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS onboarding_done boolean NOT NULL DEFAULT false;

-- Backfill : un profil qui a déjà un pays ET un avatar a nécessairement déjà
-- traversé l'écran "Accès accordé" (il est plus tôt dans le parcours d'onboarding),
-- donc on ne le fait pas réapparaître pour les comptes existants.
UPDATE profiles SET onboarding_done = true
WHERE country IS NOT NULL AND avatar_url IS NOT NULL AND onboarding_done = false;
