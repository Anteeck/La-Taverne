-- Choix définitif du monde de départ + statut d'abonnement
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS chosen_world text;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS has_subscription boolean NOT NULL DEFAULT false;
