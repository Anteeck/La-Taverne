// Découpe un tableau en sous-tableaux d'au plus `size` éléments — utilisé pour les requêtes
// Supabase `.in('col', ids)` avec beaucoup d'identifiants (ex. les 723 boissons du monde
// bière) : passé un certain nombre d'UUID, l'URL générée dépasse la limite du serveur et la
// requête entière échoue en 400 Bad Request, silencieusement puisque le code ne vérifie
// généralement pas `error` sur ces lectures secondaires (ex. traductions). Bug trouvé le
// 09/09/2026 : translationsMap restait vide pour tout le monde bière (723 boissons), jamais
// pour whisky/rhum (bien plus petits catalogues) ni pour DrinkDetailScreen (requête sur un
// seul id à la fois).
export function chunk<T>(arr: T[], size: number): T[][] {
  // size <= 0 : i n'avance jamais (ou recule), la boucle ne se termine jamais — hang total du
  // thread JS sans exception ni recours possible. Aucun appelant actuel ne passe une taille
  // calculée (tous des littéraux positifs fixes), mais un futur appelant qui le ferait bloquerait
  // l'app entière sans le moindre message d'erreur. Audit du 10/09/2026.
  if (size <= 0) throw new Error('chunk: size must be a positive integer');
  const out: T[][] = [];
  for (let i = 0; i < arr.length; i += size) out.push(arr.slice(i, i + size));
  return out;
}
