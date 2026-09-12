// @ts-nocheck
// Recherche IA d'une boisson (Tavily + Claude) — déplacée côté serveur car les clés
// ANTHROPIC_API_KEY/TAVILY_API_KEY ne doivent JAMAIS être exposées au client : une
// variable EXPO_PUBLIC_* est injectée en clair dans le bundle JS et peut être extraite
// de l'APK/IPA par n'importe qui (usage illimité aux frais du projet).
//
// Le client envoie juste son jeton de session (automatique via supabase.functions.invoke)
// pour éviter qu'un appelant anonyme ne consomme le quota — jamais un userId choisi par lui.
//
// Secrets à définir sur ce projet Supabase (Edge Functions > Secrets) :
//   ANTHROPIC_API_KEY = clé secrète Anthropic (sk-ant-...)
//   TAVILY_API_KEY    = clé secrète Tavily (optionnelle : sans elle, Claude cherche sur sa
//                       seule mémoire, comme le faisait déjà le client si tavilyKey manquait)
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

type WorldSlug = 'beer' | 'whisky' | 'rum';

// Streame la réponse Claude et rend le texte accumulé au bout de `timeoutMs`, même si
// la génération n'est pas terminée — au lieu de tout perdre si la réponse (plusieurs
// saveurs/variantes à énumérer) n'a pas fini à temps. Portage direct de la version XHR
// qui tournait côté client avant ce déplacement.
async function streamClaudeText(
  body: Record<string, unknown>,
  apiKey: string,
  timeoutMs: number,
): Promise<{ text: string; complete: boolean }> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  let accumulated = '';
  let complete = false;
  try {
    const res = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({ ...body, stream: true }),
      signal: controller.signal,
    });
    if (!res.ok) {
      const errText = await res.text().catch(() => '');
      console.error(`Anthropic API error ${res.status} ${res.statusText}: ${errText.slice(0, 500)}`);
      return { text: '', complete: false };
    }
    const reader = res.body?.getReader();
    if (!reader) return { text: '', complete: false };
    const decoder = new TextDecoder();
    let buffer = '';
    while (true) {
      const { done, value } = await reader.read();
      if (done) { complete = res.ok; break; }
      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split('\n');
      buffer = lines.pop() ?? '';
      for (const line of lines) {
        if (!line.startsWith('data:')) continue;
        const payload = line.slice(5).trim();
        if (!payload || payload === '[DONE]') continue;
        try {
          const evt = JSON.parse(payload);
          if (evt.type === 'content_block_delta' && evt.delta?.type === 'text_delta') {
            accumulated += evt.delta.text ?? '';
          }
        } catch { /* ligne SSE incomplète (encore en cours de réception), ignorée */ }
      }
    }
  } catch {
    // Timeout (abort) ou erreur réseau : on garde ce qui a déjà été accumulé.
  } finally {
    clearTimeout(timer);
  }
  return { text: accumulated, complete };
}

// Récupère les entrées complètes d'un tableau "beers" même si le JSON a été coupé en
// plein milieu (réponse streamée interrompue par le timeout) — s'arrête au premier
// objet incomplet plutôt que de tout rejeter.
function salvagePartialBeers(text: string): any[] {
  const cleaned = text.replace(/```json\s*/gi, '').replace(/```\s*/g, '');
  const beersIdx = cleaned.indexOf('"beers"');
  if (beersIdx === -1) return [];
  const bracketIdx = cleaned.indexOf('[', beersIdx);
  if (bracketIdx === -1) return [];
  const results: any[] = [];
  let i = bracketIdx + 1;
  while (i < cleaned.length) {
    while (i < cleaned.length && /[\s,]/.test(cleaned[i])) i++;
    if (cleaned[i] !== '{') break;
    let depth = 0, inStr = false, esc = false;
    const start = i;
    for (; i < cleaned.length; i++) {
      const ch = cleaned[i];
      if (esc) { esc = false; continue; }
      if (ch === '\\') { esc = true; continue; }
      if (ch === '"') { inStr = !inStr; continue; }
      if (inStr) continue;
      if (ch === '{') depth++;
      else if (ch === '}') { depth--; if (depth === 0) { i++; break; } }
    }
    if (depth !== 0) break;
    try { results.push(JSON.parse(cleaned.slice(start, i))); } catch { break; }
  }
  return results;
}

// Sans ce header, supabase-js (functions.invoke côté client) ne parse pas le corps de la
// réponse en objet — il le laisse en texte brut, et le client voit alors `data.beers` comme
// `undefined` même quand la recherche a réellement réussi côté serveur. C'était la cause
// réelle des "Réponse IA invalide" côté app : la recherche aboutissait presque toujours,
// mais le client ne parvenait jamais à lire le résultat.
const JSON_HEADERS = { 'Content-Type': 'application/json' };

Deno.serve(async (req) => {
  const authHeader = req.headers.get('Authorization') ?? '';
  const jwt = authHeader.replace('Bearer ', '');
  if (!jwt) return new Response('Unauthorized', { status: 401 });

  const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
  const anonKey = Deno.env.get('SUPABASE_ANON_KEY')!;
  const authClient = createClient(supabaseUrl, anonKey, {
    global: { headers: { Authorization: authHeader } },
  });
  const { data: userData, error: userErr } = await authClient.auth.getUser(jwt);
  if (userErr || !userData?.user) {
    return new Response('Unauthorized', { status: 401 });
  }

  // Quota anti-abus : chaque appel déclenche un appel Claude + Tavily payants, et créer un
  // compte dans l'app est gratuit en libre-service — sans limite, un compte jetable pourrait
  // boucler dessus et faire exploser la facture. Table dédiée (ai_search_usage) écrite via la
  // service_role key (contourne RLS), donc un client ne peut jamais lire/réinitialiser son
  // propre compteur. Audit sécurité du 07/09/2026.
  // increment_ai_search_usage (RPC) : un SELECT puis un UPSERT séparés laissaient une fenêtre
  // de course où deux appels concurrents du même utilisateur lisaient le même compteur avant
  // qu'aucun n'écrive, dépassant le plafond. La RPC fait tout en une seule opération atomique
  // (INSERT ... ON CONFLICT DO UPDATE, verrouillée par Postgres au niveau de la ligne) — plus
  // aucune fenêtre entre lecture et écriture. Audit sécurité du 10/09/2026.
  const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
  if (serviceRoleKey) {
    const serviceClient = createClient(supabaseUrl, serviceRoleKey);
    const RATE_LIMIT_MAX = 30;
    const RATE_LIMIT_WINDOW_MS = 24 * 60 * 60 * 1000;
    const { data: newCount, error: rpcErr } = await serviceClient.rpc('increment_ai_search_usage', {
      p_user_id: userData.user.id,
      p_window_ms: RATE_LIMIT_WINDOW_MS,
    });
    if (!rpcErr && typeof newCount === 'number' && newCount > RATE_LIMIT_MAX) {
      return new Response(JSON.stringify({ error: 'Trop de recherches IA. Réessaie plus tard.' }), { status: 429, headers: JSON_HEADERS });
    }
  }

  const anthropicKey = Deno.env.get('ANTHROPIC_API_KEY');
  if (!anthropicKey) {
    return new Response(JSON.stringify({ error: 'ANTHROPIC_API_KEY manquante côté serveur' }), { status: 500, headers: JSON_HEADERS });
  }
  const tavilyKey = Deno.env.get('TAVILY_API_KEY');

  let body: any;
  try { body = await req.json(); } catch { return new Response(JSON.stringify({ error: 'Corps de requête invalide' }), { status: 400, headers: JSON_HEADERS }); }

  // Plafond de longueur : sans lui, un payload de plusieurs Mo dans drinkName/hints.* serait
  // injecté tel quel dans le prompt envoyé à Claude, gonflant le coût par requête en plus du
  // volume d'appels (déjà limité ci-dessus par le quota). Audit sécurité du 07/09/2026.
  const MAX_FIELD_LEN = 200;
  const capField = (v: unknown) => String(v ?? '').trim().slice(0, MAX_FIELD_LEN);
  const drinkName = capField(body?.drinkName);
  const worldSlug = body?.worldSlug as WorldSlug;
  const lang = String(body?.lang ?? 'fr').slice(0, 10);
  const rawHints = (body?.hints ?? {}) as { brand?: string; type?: string; country?: string; abv?: string };
  const hints = {
    brand: capField(rawHints.brand),
    type: capField(rawHints.type),
    country: capField(rawHints.country),
    abv: capField(rawHints.abv),
  };
  const extendedTimeout = !!body?.extendedTimeout;
  if (!drinkName || !['beer', 'whisky', 'rum'].includes(worldSlug)) {
    return new Response(JSON.stringify({ error: 'Paramètres invalides' }), { status: 400, headers: JSON_HEADERS });
  }

  const tavilyTimeoutMs = extendedTimeout ? 18000 : 13000;
  const claudeTimeoutMs = extendedTimeout ? 30000 : 25000;
  const worldLabel = worldSlug === 'beer' ? 'beer' : worldSlug === 'whisky' ? 'whisky' : 'rum';

  // Catégories fixes du filtre de style (AllDrinksScreen.tsx, stylesByWorld) — à garder
  // synchronisé avec ce fichier si la liste change côté client. "type" reste le style précis
  // affiché sur la fiche boisson ; "style_category" est une 2e étiquette dédiée au filtre,
  // affichée en petit sur la carte, choisie dans cette liste fermée (jamais de texte libre
  // ici, contrairement à "type") — c'est ce qui a remplacé l'ancien filtre par texte libre
  // qui ne matchait presque jamais un style précis généré par l'IA (ex. "Belgian Dark
  // Strong Ale" ne contient pas "Brune").
  const styleCategories = worldSlug === 'whisky'
    ? ['Single Malt', 'Blended', 'Bourbon', 'Rye', 'Tennessee', 'Irish', 'Japonais', 'Single Grain']
    : worldSlug === 'rum'
    ? ['Blanc', 'Ambré', 'Vieux', 'Agricole', 'Épicé', 'Arrangé', 'Dark', 'Overproof']
    : ['Blonde', 'Ambrée', 'Brune', 'Blanche / Witbier', 'IPA', 'Double IPA', 'Stout', 'Porter', 'Lager', 'Pilsner', 'Trappiste', 'Saison', 'Kriek', 'Gueuze', 'Barleywine', 'Fruitée', 'Sans Alcool'];

  const breweryExamples = worldSlug === 'whisky'
    ? `  * Glenfiddich → "William Grant & Sons"\n  * Laphroaig → "Beam Suntory"\n  * Macallan → "The Macallan Distillers Ltd"`
    : worldSlug === 'rum'
    ? `  * Diplomatico → "Destilería Unión"\n  * Zacapa → "Industrias Licoreras de Guatemala"\n  * Havana Club → "Havana Club International"`
    : `  * Tongerlo → "Brouwerij Haacht"\n  * Leffe → "Anheuser-Busch InBev"\n  * Chimay → "Brasserie de Chimay"\n  * Delirium → "Huyghe Brewery"`;

  const hintLines = [
    hints.brand?.trim() ? `- Brewery/distillery: "${hints.brand.trim()}"` : null,
    hints.type?.trim() ? `- Style/type: "${hints.type.trim()}"` : null,
    hints.country?.trim() ? `- Country: "${hints.country.trim()}"` : null,
    hints.abv?.trim() ? `- ABV: "${hints.abv.trim()}%"` : null,
  ].filter(Boolean).join('\n');
  const hintsBlock = hintLines
    ? `\nThe user also manually entered these additional hints about the product — use them to disambiguate, but verify against the search results below rather than blindly trusting them, and correct any hint that turns out to be wrong once you find the real product:\n${hintLines}\n`
    : '';

  const worldQueryWord = worldLabel === 'beer' ? 'bière' : worldLabel === 'whisky' ? 'whisky' : 'rhum';
  const tavilyQuery = [worldQueryWord, drinkName, hints.brand?.trim()].filter(Boolean).join(' ');
  let tavilyResults: { title: string; content: string }[] = [];
  if (tavilyKey) {
    try {
      const tavilyTimeout = new Promise<never>((_, reject) => setTimeout(() => reject(new Error('timeout')), tavilyTimeoutMs));
      const tavilyFetch = fetch('https://api.tavily.com/search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${tavilyKey}` },
        body: JSON.stringify({ query: tavilyQuery, search_depth: 'advanced', max_results: 8 }),
      });
      const tavilyRes = await Promise.race([tavilyFetch, tavilyTimeout]);
      const tavilyJson = await tavilyRes.json();
      tavilyResults = ((tavilyJson?.results as any[]) ?? []).map((r: any) => ({
        title: (r.title as string) ?? '',
        content: ((r.content as string) ?? '').slice(0, 600),
      }));
    } catch {
      // Tavily indisponible — on continue sans résultats web, Claude utilisera sa propre mémoire
    }
  }
  const searchResultsBlock = tavilyResults.length > 0
    ? `\nHere are real web search results for this product — use them as your primary source of truth to identify it and extract accurate details. If a detail isn't in the results, use your own general knowledge to fill the gap, but prioritize what's actually stated in these results:\n\n${tavilyResults.map((r, i) => `[Result ${i + 1}] ${r.title}\n${r.content}`).join('\n\n')}\n`
    : `\nNo web search results were found for "${drinkName}". Rely on your own general knowledge only. If you don't recognize this as a real ${worldLabel} brand, return {"beers":[]}.\n`;

  const prompt = `You are a ${worldLabel} expert. The user typed "${drinkName}" to search for a ${worldLabel} brand. This input may be:
- A partial name (e.g. "Glenfid" → "Glenfiddich")
- A phonetic approximation or misspelling
- A nickname or alternate spelling
${hintsBlock}
CONTEXT: This app is used primarily in France. Prioritize brands popular in the French market, even if they are not internationally well-known. Examples for whisky: William Peel, Label 5, Clan Campbell, Passport Scotch, William Lawson's. For rum: Old Nick, Negrita, Cramoisie. For beer: 1664, Fischer, Desperados.

IMPORTANT: Only suggest real ${worldLabel} brands. If the input matches a brand from another alcohol category (beer, wine, spirits other than ${worldLabel}), return {"beers":[]}. Never suggest a drink that is not a ${worldLabel}.

CONFIDENCE RULE — CRITICAL: Only include an entry if you are 100% certain it is a real, existing product — confirmed either by the search results above or by well-established knowledge you're fully confident in. If you have any doubt about whether a product genuinely exists, or about a specific detail like its ABV, do NOT guess or invent it. It is better to return fewer results (or an empty list) than to include something uncertain or fabricated.
${searchResultsBlock}
Identify the most likely real ${worldLabel} brand(s) the user is referring to (up to 2 brands if ambiguous) and its FULL official name (including any article, e.g. "L'Angélus", even if the user typed "Angelus" without it). Then list ALL known distinct expressions/products of that brand that you can identify from the search results and your own knowledge, not just the one exact match, so the user sees the full range if it exists.

CRITICAL RULE: DO NOT list the same expression twice under slightly different spellings (e.g. "Panach' Original" and "Panach' L'Original" are the SAME product — use only the exact official name once). Normalize articles, punctuation and capitalization mentally before deciding if two candidates are actually distinct.

${worldSlug === 'whisky' || worldSlug === 'rum' ? `CRITICAL RULE for ${worldLabel}: DO NOT create separate entries for different age statements of the same expression. "Glenfiddich 12 Year Old", "Glenfiddich 15 Year Old", "Glenfiddich 18 Year Old" are the SAME expression at different ages — return only "Glenfiddich" (or the base expression name without any age). Age is added manually by the user. Only distinguish between genuinely different expressions/series (e.g. "Glenfiddich IPA Experiment" vs "Glenfiddich Fire & Cane" are distinct expressions). If an expression only exists as an aged variant, use the base name without age.\n` : ''}${worldSlug === 'rum' ? `CRITICAL RULE for rhum arrangé (flavored/infused rum): the FLAVOR is NOT like an age statement — it is part of the product's identity and CHANGES the ABV. Always include the flavor in the name (e.g. "Rhum arrangé St Dominique Vanille", not just "Rhum arrangé St Dominique"). If a brand's rhum arrangé range has several flavors, list each one you can identify as its own distinct entry, with the ABV specific to that flavor if it differs.\n` : ''}Return a JSON object with a "beers" array. Each item must have:
- name: full official name WITHOUT any age statement (e.g. "Glenfiddich", not "Glenfiddich 12 Year Old")
- aliases: array of alternative names ([] if none)
- brand: commercial brand name
- brewery: identify the REAL company/facility that PHYSICALLY brews or distills it — NOT the brand, abbey, or marketing owner. Research carefully:
${breweryExamples}
  Format depends on what you can determine:
  1. If you know the specific physical distillery/brewery name AND it has a distinct parent/owner group, format as "Distillery Name (Owner Group)" — e.g. "Distillerie Dillon (La Martiniquaise-Bardinet)".
  2. If the distillery/brewery is effectively self-contained with no separate meaningful parent group, give its name alone — e.g. "Brasserie de Chimay".
  3. If you cannot identify the specific physical facility but you DO know the owning company/group, give the owner/group name alone — e.g. "La Martiniquaise-Bardinet".
  4. If neither is identifiable, use the brand name itself as a last resort.
  NEVER put a retailer/supermarket chain (e.g. Lidl, Aldi, Carrefour, Auchan, Leclerc) anywhere in this field — they are not distillers or brand owners, only the store selling a private-label product.
- country: REQUIRED — country of origin (never leave empty). For French overseas territories (Martinique, Guadeloupe, Réunion, etc.), use the territory name ALONE (e.g. "Martinique") — NEVER qualify it with the parent country (e.g. NOT "France (Martinique)" or "Martinique (France)"), since this app treats these territories as their own distinct entry, separate from mainland France.
- type: REQUIRED — ${worldLabel} style, precise and specific (never leave empty). This is the detailed style shown on the product's own page, e.g. "Belgian Dark Strong Ale", "Peated Single Malt Irish Whiskey" — be as accurate and specific as your knowledge allows, do NOT restrict yourself to any fixed list for this field.
- style_category: REQUIRED — pick EXACTLY ONE value from this fixed list that best matches the "type" above (this is a separate, broader filter category shown next to the precise style, NOT a replacement for it): ${styleCategories.map(c => `"${c}"`).join(', ')}. Never invent a value outside this list.
- abv: REQUIRED — alcohol percentage as a number (use the standard/flagship ABV if variants differ). CAUTION: an ingredient/recipe breakdown (e.g. an Open Food Facts-style list showing something like "Rhum à 50% vol (72%)") describes a RAW INGREDIENT's own strength and its share of the recipe — NOT the finished bottled product's ABV. NEVER compute or derive the final ABV by multiplying or combining such numbers (e.g. 50% × 72% is NOT a real ABV). Only use an ABV that is explicitly stated as the finished product's own alcohol percentage (e.g. "40°" on the label/title, or "40% ABV" as a standalone spec). If no such explicit finished-product ABV exists in the results or your own knowledge, treat it as unknown and follow the confidence rule above.
- description: aromatic description in max 20 words, written in ${lang} language

List ALL known distinct expressions, up to 20.${worldSlug === 'whisky' || worldSlug === 'rum' ? ' Remember: different ages of the same expression = ONE entry.' : ''}
- If the brand does not exist at all: return {"beers":[], "wrongCategory": false}
- If the input matches a real brand but it belongs to another alcohol category (not ${worldLabel}): return {"beers":[], "wrongCategory": true}
`;

  const claudeBodyObj = {
    model: 'claude-opus-5',
    max_tokens: 8192,
    thinking: { type: 'adaptive' },
    messages: [{ role: 'user', content: prompt }],
  };

  const { text: raw, complete } = await streamClaudeText(claudeBodyObj, anthropicKey, claudeTimeoutMs);

  if (!raw) {
    return new Response(JSON.stringify({ beers: [], wrongCategory: false, complete: false }), { headers: JSON_HEADERS });
  }
  const cleaned = raw.replace(/```json\s*/gi, '').replace(/```\s*/g, '').trim();
  let parsed: any = null;
  try {
    parsed = JSON.parse(cleaned);
  } catch { /* réponse coupée par le délai — voir salvagePartialBeers ci-dessous */ }

  let aiBeers: any[];
  let wrongCategory = false;
  if (parsed && Array.isArray(parsed.beers)) {
    aiBeers = parsed.beers;
    wrongCategory = !!parsed.wrongCategory;
  } else {
    aiBeers = salvagePartialBeers(cleaned);
  }

  return new Response(JSON.stringify({ beers: aiBeers, wrongCategory, complete: complete || parsed !== null }), { headers: JSON_HEADERS });
});
