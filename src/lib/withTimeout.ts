// Petit utilitaire partagé pour borner un appel réseau qui pourrait ne jamais se résoudre
// (device en veille, portail captif, réseau qui "connecte" sans jamais répondre) — le client
// Supabase n'a aucun timeout par défaut, donc un `await` brut peut rester bloqué indéfiniment
// sans jamais rejeter. Reprend le pattern Promise.race déjà utilisé ponctuellement ailleurs
// dans le projet (WelcomeEmailScreen, SettingScreen), centralisé pour rester cohérent.
// Audit résilience réseau du 07/09/2026.
export class TimeoutError extends Error {
  constructor(message = 'timeout') {
    super(message);
    this.name = 'TimeoutError';
  }
}

// PromiseLike (pas Promise strict) : un query builder Supabase (.from()/.rpc()) est thenable
// mais pas une vraie instance Promise avant d'être awaited — un paramètre Promise<T> forçait
// chaque appelant à l'envelopper manuellement. Promise.race accepte nativement les PromiseLike.
export function withTimeout<T>(promise: PromiseLike<T>, ms: number): Promise<T> {
  return Promise.race([
    promise,
    new Promise<never>((_, reject) => {
      setTimeout(() => reject(new TimeoutError()), ms);
    }),
  ]);
}
