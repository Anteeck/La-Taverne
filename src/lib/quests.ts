export type QuestCountMode = 'total' | 'unique_countries' | 'country' | 'type';

export type Quest = {
  id: number;
  descKey: string;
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
  { id: 1,   world: 'beer',   descKey: 'quest_1',   trigger: 1,  xp: 50  },
  { id: 2,   world: 'beer',   descKey: 'quest_2',   trigger: 5,  xp: 100 },
  { id: 3,   world: 'beer',   descKey: 'quest_3',   trigger: 15, xp: 175 },
  // Paliers 20/25/50 retirés le 07/10/2026 : trop exigeants pour un usage casual sur un seul
  // mois (quasiment une nouvelle découverte tous les 1-2 jours tout le mois), risquaient de
  // démotiver plutôt que d'encourager quand tirés au sort.
  { id: 7,   world: 'beer',   descKey: 'quest_7',   trigger: 5,  xp: 100, countMode: 'country', filterValue: 'Belgique' },
  { id: 8,   world: 'beer',   descKey: 'quest_8',   trigger: 10, xp: 150, countMode: 'country', filterValue: 'Belgique' },
  { id: 9,   world: 'beer',   descKey: 'quest_9',   trigger: 5,  xp: 120, countMode: 'country', filterValue: 'Allemagne' },
  { id: 10,  world: 'beer',   descKey: 'quest_10',  trigger: 5,  xp: 120, countMode: 'country', filterValue: 'France' },
  { id: 11,  world: 'beer',   descKey: 'quest_11',  trigger: 10, xp: 150, countMode: 'country', filterValue: 'France' },
  { id: 12,  world: 'beer',   descKey: 'quest_12',  trigger: 3,  xp: 100, countMode: 'country', filterValue: 'Irlande' },
  { id: 13,  world: 'beer',   descKey: 'quest_13',  trigger: 3,  xp: 100, countMode: 'country', filterValue: 'Italie' },
  { id: 14,  world: 'beer',   descKey: 'quest_14',  trigger: 3,  xp: 100, countMode: 'country', filterValue: 'Espagne' },
  // 'Royaume-Uni' → 'Écosse' le 07/10/2026 : bug trouvé en vérifiant le catalogue, aucune
  // boisson bière n'y est jamais classée "Royaume-Uni" (seulement "Écosse", 2 entrées) — cette
  // quête était impossible à terminer depuis sa création. Seuil abaissé à 2 en conséquence
  // (catalogue encore mince sur ce pays pour la bière, contrairement au whisky).
  { id: 15,  world: 'beer',   descKey: 'quest_15',  trigger: 2,  xp: 80,  countMode: 'country', filterValue: 'Écosse' },
  { id: 16,  world: 'beer',   descKey: 'quest_16',  trigger: 3,  xp: 100, countMode: 'country', filterValue: 'États-Unis' },
  { id: 17,  world: 'beer',   descKey: 'quest_17',  trigger: 3,  xp: 100, countMode: 'country', filterValue: 'Japon' },
  { id: 18,  world: 'beer',   descKey: 'quest_18',  trigger: 2,  xp: 80,  countMode: 'country', filterValue: 'Mexique' },
  { id: 19,  world: 'beer',   descKey: 'quest_19',  trigger: 3,  xp: 100, countMode: 'country', filterValue: 'Pays-Bas' },
  { id: 20,  world: 'beer',   descKey: 'quest_20',  trigger: 3,  xp: 180, countMode: 'unique_countries' },
  { id: 21,  world: 'beer',   descKey: 'quest_21',  trigger: 4,  xp: 220, countMode: 'unique_countries' },
  { id: 22,  world: 'beer',   descKey: 'quest_22',  trigger: 5,  xp: 250, countMode: 'unique_countries' },
  // Ajouté le 07/10/2026 : République Tchèque a autant de profondeur catalogue qu'Allemagne
  // (12 bières chacune) mais n'avait encore aucune quête dédiée.
  { id: 23,  world: 'beer',   descKey: 'quest_23',  trigger: 5,  xp: 120, countMode: 'country', filterValue: 'République Tchèque' },
  // Ajouté le 07/10/2026 : Danemark (Carlsberg/Tuborg), très répandu en supermarché.
  { id: 24,  world: 'beer',   descKey: 'quest_24',  trigger: 2,  xp: 80,  countMode: 'country', filterValue: 'Danemark' },
  // Quêtes par STYLE ajoutées le 07/10/2026 : countMode 'type' déjà géré par le moteur de
  // quêtes (utilisé jusqu'ici pour le rhum "Agricole" uniquement) — juste des données en
  // plus, aucun nouveau mécanisme. Styles choisis parmi les plus profonds du catalogue.
  { id: 25,  world: 'beer',   descKey: 'quest_25',  trigger: 3,  xp: 150, countMode: 'type', filterValue: 'Trappiste' },
  { id: 26,  world: 'beer',   descKey: 'quest_26',  trigger: 3,  xp: 150, countMode: 'type', filterValue: 'IPA' },
  { id: 27,  world: 'beer',   descKey: 'quest_27',  trigger: 5,  xp: 130, countMode: 'type', filterValue: 'Fruitée' },
  { id: 28,  world: 'beer',   descKey: 'quest_28',  trigger: 2,  xp: 140, countMode: 'type', filterValue: 'Stout' },
  { id: 29,  world: 'beer',   descKey: 'quest_29',  trigger: 3,  xp: 120, countMode: 'type', filterValue: 'Blanche / Witbier' },

  // ── WHISKY ─────────────────────────────────────────────────────────────
  { id: 101, world: 'whisky', descKey: 'quest_101', trigger: 1,  xp: 50  },
  { id: 102, world: 'whisky', descKey: 'quest_102', trigger: 5,  xp: 100 },
  // Palier abaissé de 15 à 10 le 07/10/2026 : le whisky se collectionne plus lentement que la
  // bière (bouteilles entières, pas des unités) — même raisonnement que le retrait des
  // paliers 20/25/50 ci-dessous.
  { id: 103, world: 'whisky', descKey: 'quest_103', trigger: 10, xp: 175 },
  { id: 107, world: 'whisky', descKey: 'quest_107', trigger: 5,  xp: 120, countMode: 'country', filterValue: 'Écosse' },
  { id: 108, world: 'whisky', descKey: 'quest_108', trigger: 10, xp: 200, countMode: 'country', filterValue: 'Écosse' },
  { id: 109, world: 'whisky', descKey: 'quest_109', trigger: 3,  xp: 100, countMode: 'country', filterValue: 'Irlande' },
  { id: 110, world: 'whisky', descKey: 'quest_110', trigger: 3,  xp: 120, countMode: 'country', filterValue: 'États-Unis' },
  { id: 111, world: 'whisky', descKey: 'quest_111', trigger: 3,  xp: 120, countMode: 'country', filterValue: 'Japon' },
  { id: 112, world: 'whisky', descKey: 'quest_112', trigger: 2,  xp: 100, countMode: 'country', filterValue: 'France' },
  { id: 113, world: 'whisky', descKey: 'quest_113', trigger: 3,  xp: 100, countMode: 'country', filterValue: 'Canada' },
  { id: 114, world: 'whisky', descKey: 'quest_114', trigger: 3,  xp: 180, countMode: 'unique_countries' },
  { id: 115, world: 'whisky', descKey: 'quest_115', trigger: 4,  xp: 220, countMode: 'unique_countries' },
  { id: 116, world: 'whisky', descKey: 'quest_116', trigger: 5,  xp: 250, countMode: 'unique_countries' },
  // Ajoutés le 07/10/2026 : Inde et Australie ont chacune 5 whiskies au catalogue, même
  // profondeur que France (quest_112) — aucune quête dédiée jusqu'ici.
  { id: 117, world: 'whisky', descKey: 'quest_117', trigger: 2,  xp: 100, countMode: 'country', filterValue: 'Inde' },
  { id: 118, world: 'whisky', descKey: 'quest_118', trigger: 2,  xp: 100, countMode: 'country', filterValue: 'Australie' },

  // ── RHUM ───────────────────────────────────────────────────────────────
  { id: 201, world: 'rum',    descKey: 'quest_201', trigger: 1,  xp: 50  },
  { id: 202, world: 'rum',    descKey: 'quest_202', trigger: 5,  xp: 100 },
  // Même raisonnement que whisky (id 103) le 07/10/2026 : palier abaissé de 15 à 10.
  { id: 203, world: 'rum',    descKey: 'quest_203', trigger: 10, xp: 175 },
  { id: 207, world: 'rum',    descKey: 'quest_207', trigger: 5,  xp: 120, countMode: 'type',    filterValue: 'Agricole' },
  { id: 208, world: 'rum',    descKey: 'quest_208', trigger: 3,  xp: 120, countMode: 'country', filterValue: 'Martinique' },
  { id: 209, world: 'rum',    descKey: 'quest_209', trigger: 3,  xp: 120, countMode: 'country', filterValue: 'Cuba' },
  { id: 210, world: 'rum',    descKey: 'quest_210', trigger: 3,  xp: 120, countMode: 'country', filterValue: 'Jamaïque' },
  { id: 211, world: 'rum',    descKey: 'quest_211', trigger: 3,  xp: 120, countMode: 'country', filterValue: 'Barbade' },
  { id: 212, world: 'rum',    descKey: 'quest_212', trigger: 3,  xp: 120, countMode: 'country', filterValue: 'Guatemala' },
  { id: 213, world: 'rum',    descKey: 'quest_213', trigger: 5,  xp: 150, countMode: 'country', filterValue: 'Venezuela' },
  { id: 214, world: 'rum',    descKey: 'quest_214', trigger: 3,  xp: 180, countMode: 'unique_countries' },
  { id: 215, world: 'rum',    descKey: 'quest_215', trigger: 4,  xp: 220, countMode: 'unique_countries' },
  { id: 216, world: 'rum',    descKey: 'quest_216', trigger: 5,  xp: 250, countMode: 'unique_countries' },
  // Ajoutés le 07/10/2026 : 4 pays bien représentés au catalogue rhum mais sans quête dédiée
  // jusqu'ici — Guadeloupe en particulier (21 rhums, 2e pays le plus riche après Martinique).
  { id: 217, world: 'rum',    descKey: 'quest_217', trigger: 5,  xp: 140, countMode: 'country', filterValue: 'Guadeloupe' },
  { id: 218, world: 'rum',    descKey: 'quest_218', trigger: 3,  xp: 120, countMode: 'country', filterValue: 'Porto Rico' },
  { id: 219, world: 'rum',    descKey: 'quest_219', trigger: 3,  xp: 120, countMode: 'country', filterValue: 'République Dominicaine' },
  { id: 220, world: 'rum',    descKey: 'quest_220', trigger: 3,  xp: 120, countMode: 'country', filterValue: 'La Réunion' },
  // Ajoutés le 07/10/2026 : marques courantes en France/Belgique (El Dorado, Angostura).
  { id: 221, world: 'rum',    descKey: 'quest_221', trigger: 3,  xp: 120, countMode: 'country', filterValue: 'Guyana' },
  { id: 222, world: 'rum',    descKey: 'quest_222', trigger: 2,  xp: 100, countMode: 'country', filterValue: 'Trinité-et-Tobago' },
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

function hashUserId(userId: string): number {
  let hash = 0;
  for (let i = 0; i < userId.length; i++) {
    hash = (Math.imul(hash, 31) + userId.charCodeAt(i)) >>> 0;
  }
  return hash;
}

export function getMonthlyQuests(worldSlug: 'beer' | 'whisky' | 'rum', year: number, month: number, userId?: string): Quest[] {
  const pool = QUEST_POOL.filter(q => q.world === worldSlug);
  const userHash = userId ? hashUserId(userId) : 0;
  const seed = ((year * 100 + month) ^ userHash) >>> 0;
  return seededShuffle(pool, seed).slice(0, MONTHLY_QUEST_COUNT);
}
