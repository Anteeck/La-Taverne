// 76% du catalogue (715/939 boissons, audit du 08/09/2026) a un champ brewery/brand
// préfixé par un mot générique ("Brasserie X", "Distillerie X", "Brouwerij X") — affiché à
// côté d'un label qui dit déjà "Brasserie"/"Distillerie", ça devient redondant ("Brewery:
// Brasserie Au Baron"). Vérifié pour "Au Baron" : la raison sociale officielle est "AU BARON"
// (RCS Valenciennes), "Brasserie" n'est qu'un descriptif — retiré à l'affichage uniquement,
// jamais dans les données stockées.
const GENERIC_PRODUCER_PREFIX_RE = /^(brasserie|distillerie|brouwerij|distilleerderij)\s+(de\s+la\s+|de\s+|du\s+|des\s+|d[''’]\s*|la\s+|le\s+|les\s+)?/i;

export function stripGenericProducerPrefix(name: string | null | undefined): string {
  if (!name) return '';
  const stripped = name.replace(GENERIC_PRODUCER_PREFIX_RE, '').trim();
  return stripped || name;
}
