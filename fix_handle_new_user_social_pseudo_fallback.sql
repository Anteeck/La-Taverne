-- Corrige "Database error saving new user" à la création d'un compte via Google/Apple
-- (signInWithIdToken) : contrairement à l'inscription email/mot de passe, ces connexions
-- sociales ne transmettent jamais de raw_user_meta_data.pseudo, ce qui viole la contrainte
-- NOT NULL sur profiles.pseudo et fait échouer la création du compte.
--
-- On ajoute un repli : si aucun pseudo n'a été fourni (cas Google/Apple), on en génère un
-- à partir de l'email (avant le @), nettoyé des caractères non alphanumériques, avec un
-- suffixe numérique en cas de collision avec un pseudo déjà pris.
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  base_pseudo  text;
  final_pseudo text;
  suffix       int := 0;
BEGIN
  base_pseudo := NEW.raw_user_meta_data->>'pseudo';

  IF base_pseudo IS NULL OR btrim(base_pseudo) = '' THEN
    base_pseudo := regexp_replace(COALESCE(split_part(NEW.email, '@', 1), ''), '[^a-zA-Z0-9_]', '', 'g');
    IF base_pseudo IS NULL OR base_pseudo = '' THEN
      base_pseudo := 'Aventurier';
    END IF;
  END IF;

  final_pseudo := base_pseudo;
  WHILE EXISTS (SELECT 1 FROM public.profiles WHERE pseudo = final_pseudo) LOOP
    suffix := suffix + 1;
    final_pseudo := base_pseudo || suffix::text;
  END LOOP;

  INSERT INTO public.profiles (id, pseudo, birth_date)
  VALUES (
    NEW.id,
    final_pseudo,
    (NEW.raw_user_meta_data->>'birth_date')::date
  )
  ON CONFLICT (id) DO NOTHING;

  RETURN NEW;
END;
$$;

-- Vérification : recharge la définition mise à jour
SELECT proname, prosecdef FROM pg_proc WHERE proname = 'handle_new_user';
