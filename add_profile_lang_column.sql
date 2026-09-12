-- La langue choisie dans l'app (LanguageContext) n'était persistée que localement
-- (AsyncStorage 'app_lang'), jamais renvoyée au serveur — impossible pour toute fonction
-- côté serveur (ex. notify-weekly-quests, notifications push) de savoir dans quelle langue
-- écrire à un utilisateur donné. Signalé le 10/09/2026.
--
-- Colonne simple, pas de contrainte de valeurs : seuls fr/en sont sélectionnables dans l'app
-- (ACTIVE_LANG_CODES, src/config/languages.ts) mais rien n'empêche une valeur différente si ça
-- évolue plus tard — le code lecteur (Edge Functions) doit de toute façon retomber sur fr par
-- défaut pour toute valeur inattendue/absente.
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS lang text;

-- Aucune policy RLS supplémentaire nécessaire : la policy "update_own_profile" existante
-- (auth.uid() = id) autorise déjà la modification de n'importe quelle colonne de sa propre
-- ligne, hors les 2 colonnes explicitement bloquées par prevent_client_subscription_write()
-- (has_subscription/subscription_plan) — lang n'en fait pas partie.
