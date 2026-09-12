-- Trouvé par l'audit pré-bêta du 05/09/2026 : le client trim maintenant bien pseudo avant
-- de l'envoyer (voir LoginScreen.tsx handleRegister), mais le trigger handle_new_user
-- restait la seule autorité réelle sur ce qui finit en base — il stockait base_pseudo tel
-- quel (seul btrim(base_pseudo) = '' était testé, jamais la valeur elle-même trim), donc
-- un appelant qui enverrait " Jean " (espaces) via raw_user_meta_data.pseudo créerait un
-- compte "Jean" et " Jean " visuellement identiques mais distincts.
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
  base_pseudo := btrim(NEW.raw_user_meta_data->>'pseudo');

  IF base_pseudo IS NULL OR base_pseudo = '' THEN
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
