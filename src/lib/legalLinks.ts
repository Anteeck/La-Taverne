import { Linking } from 'react-native';

// Liens légaux affichés dans l'app (écran d'abonnement, connexion). Un seul endroit à modifier
// le jour où la politique migre vers le domaine propre (lataverne.app).
export const TERMS_OF_USE_URL = 'https://www.apple.com/legal/internet-services/itunes/dev/stdeula/';
export const PRIVACY_POLICY_URL = 'https://guileless-pothos-1b7ac7.netlify.app/';
// Nos propres CGU (distinctes du contrat standard Apple ci-dessus, utilisé uniquement pour la
// conformité de la fenêtre d'abonnement iOS) — affichées à l'inscription/connexion.
export const CGU_URL = 'https://guileless-pothos-1b7ac7.netlify.app/cgu.html';

// Ne lève jamais : renvoie false si le système n'a pas pu ouvrir le lien (aucun navigateur, etc.),
// pour que l'appelant puisse afficher un message au lieu d'échouer en silence.
export async function openExternalLink(url: string): Promise<boolean> {
  try {
    await Linking.openURL(url);
    return true;
  } catch {
    return false;
  }
}
