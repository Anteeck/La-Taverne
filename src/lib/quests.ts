export type QuestCountMode = 'total' | 'unique_countries' | 'country' | 'type';

export type Quest = {
  id: number;
  desc: string;
  trigger: number;
  xp: number;
  period?: 'permanent' | 'weekly' | 'monthly';
  world: 'beer' | 'whisky' | 'rum';
  countMode?: QuestCountMode;
  filterValue?: string;
};

const MONTHLY_QUEST_COUNT = 6;

// Grand pool de quêtes — rotation automatique chaque mois
const QUEST_POOL: Quest[] = [
  // ── BIÈRE ──────────────────────────────────────────────────────────────
  { id: 1,   world: 'beer',   desc: 'Collecte ta première bière.',              trigger: 1,  xp: 50  },
  { id: 2,   world: 'beer',   desc: 'Collecte 5 bières.',                       trigger: 5,  xp: 100 },
  { id: 3,   world: 'beer',   desc: 'Collecte 15 bières.',                      trigger: 15, xp: 175 },
  { id: 4,   world: 'beer',   desc: 'Collecte 20 bières.',                      trigger: 20, xp: 200 },
  { id: 5,   world: 'beer',   desc: 'Collecte 25 bières.',                      trigger: 25, xp: 350 },
  { id: 6,   world: 'beer',   desc: 'Collecte 50 bières.',                      trigger: 50, xp: 500 },
  { id: 7,   world: 'beer',   desc: 'Collecte 5 bières belges.',                trigger: 5,  xp: 100, countMode: 'country', filterValue: 'Belgique' },
  { id: 8,   world: 'beer',   desc: 'Collecte 10 bières belges.',               trigger: 10, xp: 150, countMode: 'country', filterValue: 'Belgique' },
  { id: 9,   world: 'beer',   desc: 'Collecte 5 bières allemandes.',            trigger: 5,  xp: 120, countMode: 'country', filterValue: 'Allemagne' },
  { id: 10,  world: 'beer',   desc: 'Collecte 5 bières françaises.',            trigger: 5,  xp: 120, countMode: 'country', filterValue: 'France' },
  { id: 11,  world: 'beer',   desc: 'Collecte 10 bières françaises.',           trigger: 10, xp: 150, countMode: 'country', filterValue: 'France' },
  { id: 12,  world: 'beer',   desc: 'Collecte 3 bières irlandaises.',           trigger: 3,  xp: 100, countMode: 'country', filterValue: 'Irlande' },
  { id: 13,  world: 'beer',   desc: 'Collecte 3 bières italiennes.',            trigger: 3,  xp: 100, countMode: 'country', filterValue: 'Italie' },
  { id: 14,  world: 'beer',   desc: 'Collecte 3 bières espagnoles.',            trigger: 3,  xp: 100, countMode: 'country', filterValue: 'Espagne' },
  { id: 15,  world: 'beer',   desc: 'Collecte 5 bières du Royaume-Uni.',        trigger: 5,  xp: 120, countMode: 'country', filterValue: 'Royaume-Uni' },
  { id: 16,  world: 'beer',   desc: 'Collecte 3 bières américaines.',           trigger: 3,  xp: 100, countMode: 'country', filterValue: 'États-Unis' },
  { id: 17,  world: 'beer',   desc: 'Collecte 3 bières japonaises.',            trigger: 3,  xp: 100, countMode: 'country', filterValue: 'Japon' },
  { id: 18,  world: 'beer',   desc: 'Collecte 2 bières mexicaines.',            trigger: 2,  xp: 80,  countMode: 'country', filterValue: 'Mexique' },
  { id: 19,  world: 'beer',   desc: 'Collecte 3 bières néerlandaises.',         trigger: 3,  xp: 100, countMode: 'country', filterValue: 'Pays-Bas' },
  { id: 20,  world: 'beer',   desc: 'Collecte des bières de 3 pays.',           trigger: 3,  xp: 180, countMode: 'unique_countries' },
  { id: 21,  world: 'beer',   desc: 'Collecte des bières de 4 pays.',           trigger: 4,  xp: 220, countMode: 'unique_countries' },
  { id: 22,  world: 'beer',   desc: 'Collecte des bières de 5 pays différents.',trigger: 5,  xp: 250, countMode: 'unique_countries' },

  // ── WHISKY ─────────────────────────────────────────────────────────────
  { id: 101, world: 'whisky', desc: 'Collecte ton premier whisky.',             trigger: 1,  xp: 50  },
  { id: 102, world: 'whisky', desc: 'Collecte 5 whiskies.',                     trigger: 5,  xp: 100 },
  { id: 103, world: 'whisky', desc: 'Collecte 15 whiskies.',                    trigger: 15, xp: 175 },
  { id: 104, world: 'whisky', desc: 'Collecte 20 whiskies.',                    trigger: 20, xp: 200 },
  { id: 105, world: 'whisky', desc: 'Collecte 25 whiskies.',                    trigger: 25, xp: 350 },
  { id: 106, world: 'whisky', desc: 'Collecte 50 whiskies.',                    trigger: 50, xp: 500 },
  { id: 107, world: 'whisky', desc: 'Collecte 5 whiskies écossais.',            trigger: 5,  xp: 120, countMode: 'country', filterValue: 'Écosse' },
  { id: 108, world: 'whisky', desc: 'Collecte 10 whiskies écossais.',           trigger: 10, xp: 200, countMode: 'country', filterValue: 'Écosse' },
  { id: 109, world: 'whisky', desc: 'Collecte 3 whiskies irlandais.',           trigger: 3,  xp: 100, countMode: 'country', filterValue: 'Irlande' },
  { id: 110, world: 'whisky', desc: 'Collecte 3 bourbons américains.',          trigger: 3,  xp: 120, countMode: 'country', filterValue: 'États-Unis' },
  { id: 111, world: 'whisky', desc: 'Collecte 3 whiskies japonais.',            trigger: 3,  xp: 120, countMode: 'country', filterValue: 'Japon' },
  { id: 112, world: 'whisky', desc: 'Collecte 2 whiskies français.',            trigger: 2,  xp: 100, countMode: 'country', filterValue: 'France' },
  { id: 113, world: 'whisky', desc: 'Collecte 3 whiskies canadiens.',           trigger: 3,  xp: 100, countMode: 'country', filterValue: 'Canada' },
  { id: 114, world: 'whisky', desc: 'Collecte des whiskies de 3 pays.',         trigger: 3,  xp: 180, countMode: 'unique_countries' },
  { id: 115, world: 'whisky', desc: 'Collecte des whiskies de 4 pays.',         trigger: 4,  xp: 220, countMode: 'unique_countries' },
  { id: 116, world: 'whisky', desc: 'Collecte des whiskies de 5 pays.',         trigger: 5,  xp: 250, countMode: 'unique_countries' },

  // ── RHUM ───────────────────────────────────────────────────────────────
  { id: 201, world: 'rum',    desc: 'Collecte ton premier rhum.',               trigger: 1,  xp: 50  },
  { id: 202, world: 'rum',    desc: 'Collecte 5 rhums.',                        trigger: 5,  xp: 100 },
  { id: 203, world: 'rum',    desc: 'Collecte 15 rhums.',                       trigger: 15, xp: 175 },
  { id: 204, world: 'rum',    desc: 'Collecte 20 rhums.',                       trigger: 20, xp: 200 },
  { id: 205, world: 'rum',    desc: 'Collecte 25 rhums.',                       trigger: 25, xp: 350 },
  { id: 206, world: 'rum',    desc: 'Collecte 50 rhums.',                       trigger: 50, xp: 500 },
  { id: 207, world: 'rum',    desc: 'Collecte 5 rhums agricoles.',              trigger: 5,  xp: 120, countMode: 'type',    filterValue: 'Agricole' },
  { id: 208, world: 'rum',    desc: 'Collecte 3 rhums de Martinique.',          trigger: 3,  xp: 120, countMode: 'country', filterValue: 'Martinique' },
  { id: 209, world: 'rum',    desc: 'Collecte 3 rhums de Cuba.',                trigger: 3,  xp: 120, countMode: 'country', filterValue: 'Cuba' },
  { id: 210, world: 'rum',    desc: 'Collecte 3 rhums de Jamaïque.',            trigger: 3,  xp: 120, countMode: 'country', filterValue: 'Jamaïque' },
  { id: 211, world: 'rum',    desc: 'Collecte 3 rhums de Barbade.',             trigger: 3,  xp: 120, countMode: 'country', filterValue: 'Barbade' },
  { id: 212, world: 'rum',    desc: 'Collecte 3 rhums du Guatemala.',           trigger: 3,  xp: 120, countMode: 'country', filterValue: 'Guatemala' },
  { id: 213, world: 'rum',    desc: 'Collecte 5 rhums vénézuéliens.',           trigger: 5,  xp: 150, countMode: 'country', filterValue: 'Venezuela' },
  { id: 214, world: 'rum',    desc: 'Collecte des rhums de 3 pays.',            trigger: 3,  xp: 180, countMode: 'unique_countries' },
  { id: 215, world: 'rum',    desc: 'Collecte des rhums de 4 pays.',            trigger: 4,  xp: 220, countMode: 'unique_countries' },
  { id: 216, world: 'rum',    desc: 'Collecte des rhums de 5 pays différents.', trigger: 5, xp: 250, countMode: 'unique_countries' },
];

function seededShuffle<T>(arr: T[], seed: number): T[] {
  const result = [...arr];
  let s = seed >>> 0;
  for (let i = result.length - 1; i > 0; i--) {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    const j = s % (i + 1);
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

export function currentMonthKey(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
}

export function getMonthlyQuests(worldSlug: 'beer' | 'whisky' | 'rum', year: number, month: number): Quest[] {
  const pool = QUEST_POOL.filter(q => q.world === worldSlug);
  const seed = year * 100 + month;
  return seededShuffle(pool, seed).slice(0, MONTHLY_QUEST_COUNT);
}

// Compat : quêtes permanentes (hebdo ou autre usage futur)
export const QUESTS: Quest[] = [];
