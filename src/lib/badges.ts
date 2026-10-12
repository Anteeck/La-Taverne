import { normalizeCountry, countryIncludes } from './countries';

const BEER_BADGE_IMAGES: Record<string, any> = {
  badge1_beer:  require('../../assets/badges_beer/badge1_beer.png'),
  badge2_beer:  require('../../assets/badges_beer/badge2_beer.png'),
  badge3_beer:  require('../../assets/badges_beer/badge3_beer.png'),
  badge4_beer:  require('../../assets/badges_beer/badge4_beer.png'),
  badge5_beer:  require('../../assets/badges_beer/badge5_beer.png'),
  badge8_beer:  require('../../assets/badges_beer/badge8_beer.png'),
  badge9_beer:  require('../../assets/badges_beer/badge9_beer.png'),
  badge10_beer: require('../../assets/badges_beer/badge10_beer.png'),
  badge_all_beer: require('../../assets/badges_beer/badge_all.png'),
};

const RUM_BADGE_IMAGES: Record<string, any> = {
  badge1_rum:  require('../../assets/badges_rums/badge1_rum.png'),
  badge2_rum:  require('../../assets/badges_rums/badge2_rum.png'),
  badge3_rum:  require('../../assets/badges_rums/badge3_rum.png'),
  badge4_rum:  require('../../assets/badges_rums/badge4_rum.png'),
  badge5_rum:  require('../../assets/badges_rums/badge5_rum.png'),
  badge6_rum:  require('../../assets/badges_rums/badge6_rum.png'),
  badge7_rum:  require('../../assets/badges_rums/badge7_rum.png'),
  badge8_rum:  require('../../assets/badges_rums/badge8_rum.png'),
  badge9_rum:  require('../../assets/badges_rums/badge9_rum.png'),
  badge10_rum: require('../../assets/badges_rums/badge10_rum.png'),
  badge_all_rum: require('../../assets/badges_rums/badge_all.png'),
};

const WHISKY_BADGE_IMAGES: Record<string, any> = {
  badge1_whisky:  require('../../assets/badges_whisky/badge1_whisky.png'),
  badge2_whisky:  require('../../assets/badges_whisky/badge2_whisky.png'),
  badge3_whisky:  require('../../assets/badges_whisky/badge3_whisky.png'),
  badge4_whisky:  require('../../assets/badges_whisky/badge4_whisky.png'),
  badge5_whisky:  require('../../assets/badges_whisky/badge5_whisky.png'),
  badge6_whisky:  require('../../assets/badges_whisky/badge6_whisky.png'),
  badge7_whisky:  require('../../assets/badges_whisky/badge7_whisky.png'),
  badge8_whisky:  require('../../assets/badges_whisky/badge8_whisky.png'),
  badge9_whisky:  require('../../assets/badges_whisky/badge9_whisky.png'),
  badge10_whisky: require('../../assets/badges_whisky/badge10_whisky.png'),
  badge11_whisky: require('../../assets/badges_whisky/badge11_whisky.png'),
  badge_all_whisky: require('../../assets/badges_whisky/badge_all.png'),
};

const COUNTRY_BADGE_IMAGES: Record<string, any> = {
  // France – Bière
  badge6_beer: require('../../assets/badges_beer/France/badge6_beer.png'),
  badge7_beer: require('../../assets/badges_beer/France/badge7_beer.png'),
  // Belgique – Bière
  badge11_beer_belge: require('../../assets/badges_beer/Belgique/Badge11_beer_belge.png'),
  badge12_beer_belge: require('../../assets/badges_beer/Belgique/Badge12_beer_belge.png'),
};

const ALL_BADGE_IMAGES: Record<string, any> = {
  ...BEER_BADGE_IMAGES,
  ...WHISKY_BADGE_IMAGES,
  ...RUM_BADGE_IMAGES,
  ...COUNTRY_BADGE_IMAGES,
};

export function getBadgeImage(icon: string): any | null {
  return ALL_BADGE_IMAGES[icon] ?? null;
}

export function getBadgeImagesByWorld(worldSlug: string): Record<string, any> {
  if (worldSlug === 'whisky') return WHISKY_BADGE_IMAGES;
  if (worldSlug === 'rum') return RUM_BADGE_IMAGES;
  return BEER_BADGE_IMAGES;
}

const COUNTRY_BADGE_META: Record<string, { country: string; world: string }> = {
  badge6_beer:        { country: 'France',   world: 'beer' },
  badge7_beer:        { country: 'France',   world: 'beer' },
  badge11_beer_belge: { country: 'Belgique', world: 'beer' },
  badge12_beer_belge: { country: 'Belgique', world: 'beer' },
};

export function getCountryBadgesForWorld(worldSlug: string, userCountry: string | null): Record<string, any> {
  if (!userCountry) return {};
  const result: Record<string, any> = {};
  for (const [key, meta] of Object.entries(COUNTRY_BADGE_META)) {
    if (meta.world === worldSlug && meta.country === userCountry) {
      result[key] = COUNTRY_BADGE_IMAGES[key];
    }
  }
  return result;
}

// Calcul de progression partagé pour un badge non obtenu, à partir des boissons DU MONDE
// AUQUEL CE BADGE APPARTIENT (ne pas mélanger les mondes). Même logique que le panneau de
// détail de QuestsScreen.tsx (vérifiée là-bas en conditions réelles) — ajoutée ici pour
// BadgesScreen.tsx, qui n'affichait jusqu'ici aucune progression pour les badges non obtenus
// (trouvé par l'audit du 05/09/2026). 'all_worlds_ratings' n'est pas géré ici : il a besoin
// d'un compte par monde (worldCounts), pas d'une seule liste de boissons — traité à part par
// l'appelant.
// Ordre d'affichage voulu : badge1, badge2, ... badge12 (dans cet ordre numérique, pas
// alphabétique — "badge10" trierait sinon avant "badge2"), puis badge_all_X en dernier (le
// badge "3 mondes" conclut la progression). Sans ce tri, les requêtes badges.select('*') sans
// .order() renvoient les lignes dans un ordre physique quasi aléatoire côté Postgres (constaté :
// badge1, badge2, badge3, badge5, badge9, badge_all, badge4, badge8, badge6...) — signalé le
// 13/09/2026.
export function badgeSortKey(icon: string): number {
  const m = icon.match(/^badge(\d+)/);
  return m ? parseInt(m[1], 10) : Infinity;
}

export function computeBadgeCurrent(
  triggerType: string | undefined,
  drinks: { country: string | null; style_category: string | null }[],
  opts: { userCountry?: string | null; filterCountry?: string | null; loginDaysCount?: number } = {},
): number {
  switch (triggerType) {
    case 'ratings_given':
      return drinks.length;
    case 'unique_styles':
      // style_category (pas type) : type est du texte libre quasi unique par produit, ce
      // qui rendait ce badge trivialement obtenable — audit du 10/09/2026.
      return new Set(drinks.map(d => d.style_category).filter(Boolean)).size;
    case 'unique_countries':
      return new Set(drinks.map(d => normalizeCountry(d.country)).filter(Boolean)).size;
    case 'home_country': {
      const badgeCountry = opts.filterCountry ?? opts.userCountry ?? null;
      return badgeCountry ? drinks.filter(d => countryIncludes(d.country, badgeCountry)).length : 0;
    }
    case 'app_visits':
      return opts.loginDaysCount ?? 0;
    default:
      return 0;
  }
}
