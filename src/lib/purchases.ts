import { Platform } from 'react-native';
import { withTimeout } from './withTimeout';
import Purchases, {
  LOG_LEVEL,
  PurchasesPackage,
  CustomerInfo,
  PurchasesOffering,
} from 'react-native-purchases';

// RevenueCat attribue une clé API distincte par plateforme (une clé "appl_..." pour
// l'app iOS, une clé "goog_..." pour l'app Android créée dans le dashboard) — utiliser
// la mauvaise clé sur une plateforme fait échouer toute la config silencieusement.
const API_KEY = Platform.OS === 'ios'
  ? (process.env.EXPO_PUBLIC_REVENUECAT_API_KEY ?? '')
  : (process.env.EXPO_PUBLIC_REVENUECAT_ANDROID_API_KEY ?? '');

// Ces identifiants doivent correspondre exactement à ce qui est configuré
// dans le dashboard RevenueCat :
//   - Entitlements : "current", "extra", "all"
//   - Package identifiers dans ton Offering : "current", "extra", "all"
const RC_ENTITLEMENTS = { current: 'current', extra: 'extra', all: 'all' } as const;
export const RC_PACKAGES   = { current: 'current', extra: 'extra', all: 'all' } as const;

export type PlanId = 'current' | 'extra' | 'all';

export function configurePurchases(): void {
  // Pas de garde Platform.OS ici : RevenueCat fonctionne sur les deux plateformes, chacune
  // avec sa propre clé API (voir API_KEY ci-dessus). On protège juste contre une clé
  // absente (ex. Android pas encore configuré) pour ne pas planter Purchases.configure().
  if (!API_KEY) return;
  try {
    Purchases.setLogLevel(__DEV__ ? LOG_LEVEL.DEBUG : LOG_LEVEL.ERROR);
    Purchases.configure({ apiKey: API_KEY });
  } catch (_) {}
}

export async function identifyPurchasesUser(userId: string): Promise<void> {
  if (!API_KEY) return;
  try { await Purchases.logIn(userId); } catch (_) {}
}

export async function getOffering(): Promise<PurchasesOffering | null> {
  if (!API_KEY) return null;
  try {
    const offerings = await Purchases.getOfferings();
    return offerings.current ?? null;
  } catch (_) { return null; }
}

export function getPackageForPlan(
  plan: PlanId,
  offering: PurchasesOffering,
): PurchasesPackage | null {
  return offering.availablePackages.find(p => p.identifier === RC_PACKAGES[plan]) ?? null;
}

export function getActivePlan(customerInfo: CustomerInfo): PlanId | null {
  const active = customerInfo.entitlements.active;
  if (active[RC_ENTITLEMENTS.all])     return 'all';
  if (active[RC_ENTITLEMENTS.extra])   return 'extra';
  if (active[RC_ENTITLEMENTS.current]) return 'current';
  return null;
}

export async function doPurchasePackage(pkg: PurchasesPackage): Promise<CustomerInfo> {
  const { customerInfo } = await Purchases.purchasePackage(pkg);
  return customerInfo;
}

export async function doRestorePurchases(): Promise<CustomerInfo> {
  return Purchases.restorePurchases();
}

// Demande au serveur (Edge Function sync-subscription) de revérifier l'état
// réel de l'abonnement auprès de RevenueCat et de mettre à jour profiles en
// conséquence. Le client n'écrit plus jamais has_subscription/subscription_plan
// lui-même (colonnes verrouillées côté DB, voir revoke_client_subscription_writes.sql) —
// il ne peut plus que demander au serveur de vérifier et d'appliquer.
export async function requestServerSync(supabaseClient: any): Promise<PlanId | null> {
  const { data, error } = await supabaseClient.functions.invoke('sync-subscription');
  if (error) return null;
  return (data?.plan as PlanId | undefined) ?? null;
}

// Appelé à chaque focus de WorldSelectionScreen : redemande systématiquement au serveur de
// revérifier l'état réel de l'abonnement, plutôt que de ne le faire QUE si
// Purchases.getCustomerInfo() (cache LOCAL du SDK RevenueCat) diffère déjà du plan connu en
// base. Ce cache local n'est pas informé en live d'un changement décidé depuis la page native
// App Store/Play Store (Purchases.showManageSubscriptions()) pendant que l'app tourne déjà —
// seul un prochain démarrage complet de l'app (nouvelle init du SDK) le reflétait, laissant la
// fenêtre de choix des mondes après un déclassement ne jamais apparaître tant que l'app n'était
// pas rechargée. sync-subscription (l'Edge Function appelée ci-dessous), lui, interroge l'API
// REST RevenueCat en direct à chaque appel — c'est la source fiable. Signalé le 11/09/2026.
// Un seul appel à la fois : sans ce verrou, des focus rapprochés (retour de la page native
// d'abonnement, navigation qui s'enchaîne) pouvaient lancer plusieurs appels concurrents, chacun
// terminant par son propre refreshProfile() — les rendus de WorldSelectionScreen qui s'enchaînent
// juste après pouvaient donner une impression de clignotement (fenêtre de choix des mondes qui
// se re-render en rafale). Même pattern que fetchProfileInFlightRef dans AuthContext. Signalé le
// 11/09/2026.
let syncInFlight: Promise<void> | null = null;
// Incrémenté à chaque synchro lancée : sert à savoir, dans le `finally` d'une synchro donnée,
// si une AUTRE synchro plus récente a démarré entre-temps (voir resetSyncInFlight ci-dessous),
// pour ne jamais écraser sa référence par erreur.
let syncGeneration = 0;

// Appelé à la déconnexion (voir AuthContext) : sans ça, une synchro encore en cours pour le
// compte qui se déconnecte pouvait faire ignorer la toute première synchro du compte suivant sur
// le même appareil (qui récupérait par erreur la promesse encore pendante de l'ancien compte).
// Force à null sans risque même si l'ancienne synchro tourne encore : son propre `finally`
// compare son numéro de génération à la génération courante avant de s'effacer (voir plus bas),
// donc elle ne peut jamais écraser par erreur une synchro plus récente démarrée entre-temps.
export function resetSyncInFlight(): void {
  syncInFlight = null;
}

export async function syncPurchasesWithSupabase(params: {
  userId: string;
  currentPlan: PlanId | null;
  supabaseClient: any;
  refreshProfile: () => Promise<void>;
}): Promise<void> {
  if (!API_KEY) return;
  if (syncInFlight) return syncInFlight;
  const myGeneration = ++syncGeneration;
  syncInFlight = (async () => {
    try {
      // withTimeout : appelé à chaque focus de WorldSelectionScreen sans jamais être awaité par
      // l'appelant (fire-and-forget) — un réseau qui traîne ici ne bloque donc aucune UI, mais
      // laissait la promesse sous-jacente pendre indéfiniment, retardant d'autant la détection
      // d'un changement de plan. Audit résilience réseau du 11/09/2026.
      const plan = await withTimeout(requestServerSync(params.supabaseClient), 15000);
      // refreshProfile() seulement si le plan a réellement changé (comparé à la valeur connue en
      // base, pas au cache local du SDK) : sans ce garde-fou, chaque focus recréait un nouvel
      // objet `profile` même quand rien n'avait changé, ce qui pouvait enchaîner des re-renders
      // inutiles à chaque retour sur l'écran.
      if (plan !== params.currentPlan) {
        await params.refreshProfile();
      }
    } catch (_) {}
    // Ne s'efface que si c'est toujours la synchro la plus récente (même génération) : sans
    // cette vérification, un resetSyncInFlight() (déconnexion) suivi d'une nouvelle synchro pour
    // un autre compte pourrait être écrasé par ce `finally`-ci qui se termine après coup,
    // laissant croire qu'aucune synchro n'est en cours alors que celle du nouveau compte tourne
    // encore. Signalé le 12/09/2026.
    finally { if (syncGeneration === myGeneration) syncInFlight = null; }
  })();
  return syncInFlight;
}
