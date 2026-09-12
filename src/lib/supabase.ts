import 'react-native-url-polyfill/auto';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient } from '@supabase/supabase-js';

export const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL!;
export const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY!;

// Le `!` n'est qu'une assertion TypeScript, sans effet à l'exécution : sur un build/profil EAS
// où ces variables ne sont pas propagées comme secrets, createClient(undefined, undefined)
// plante de façon synchrone et cryptique dès l'évaluation de ce module — importé par la quasi-
// totalité de l'app, donc crash immédiat au lancement (écran blanc/rouge, aucun recours). Un
// message clair ici vaut mieux qu'un crash silencieux dans un build mal configuré. Audit du
// 10/09/2026.
if (!process.env.EXPO_PUBLIC_SUPABASE_URL || !process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY) {
  throw new Error(
    'Configuration manquante : EXPO_PUBLIC_SUPABASE_URL / EXPO_PUBLIC_SUPABASE_ANON_KEY ' +
    'ne sont pas définies dans ce build (variables d\'environnement absentes du profil EAS ou du .env).'
  );
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    storage: AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
    flowType: 'implicit',
  },
});
