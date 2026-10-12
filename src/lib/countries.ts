export const COUNTRY_FLAGS: Record<string, string> = {
  // FR names
  'Belgique': '🇧🇪', 'France': '🇫🇷', 'Irlande': '🇮🇪', 'Allemagne': '🇩🇪',
  'Royaume-Uni': '🇬🇧', 'Pays-Bas': '🇳🇱', 'Pays-Bas (Origin)': '🇳🇱',
  'États-Unis': '🇺🇸', 'État-Unis': '🇺🇸', 'Mexique': '🇲🇽', 'Canada': '🇨🇦',
  'Écosse': '🏴󠁧󠁢󠁳󠁣󠁴󠁿', 'Angleterre': '🏴󠁧󠁢󠁥󠁮󠁧󠁿', 'Pays de Galles': '🏴󠁧󠁢󠁷󠁬󠁳󠁿',
  'Japon': '🇯🇵', 'Italie': '🇮🇹', 'Espagne': '🇪🇸', 'Portugal': '🇵🇹',
  'Danemark': '🇩🇰', 'Suède': '🇸🇪', 'Norvège': '🇳🇴', 'Finlande': '🇫🇮',
  'Pologne': '🇵🇱', 'Autriche': '🇦🇹', 'Suisse': '🇨🇭', 'Grèce': '🇬🇷',
  'République Tchèque': '🇨🇿', 'Hongrie': '🇭🇺', 'Roumanie': '🇷🇴',
  'Russie': '🇷🇺', 'Chine': '🇨🇳', 'Corée du Sud': '🇰🇷', 'Inde': '🇮🇳',
  'Thaïlande': '🇹🇭', 'Taïwan': '🇹🇼', 'Philippines': '🇵🇭', 'Vietnam': '🇻🇳',
  'Australie': '🇦🇺', 'Nouvelle-Zélande': '🇳🇿', 'Afrique du Sud': '🇿🇦',
  'Maroc': '🇲🇦', 'Israël': '🇮🇱', 'Brésil': '🇧🇷', 'Argentine': '🇦🇷',
  'Colombie': '🇨🇴', 'Pérou': '🇵🇪', 'Chili': '🇨🇱', 'Uruguay': '🇺🇾',
  'Cuba': '🇨🇺', 'Jamaïque': '🇯🇲', 'Venezuela': '🇻🇪', 'Martinique': '🇲🇶',
  'Guadeloupe': '🇬🇵', 'Barbade': '🇧🇧', 'Guatemala': '🇬🇹', 'Panama': '🇵🇦',
  'Nicaragua': '🇳🇮', 'République Dominicaine': '🇩🇴', 'Haïti': '🇭🇹',
  'Porto Rico': '🇵🇷', 'Trinité-et-Tobago': '🇹🇹', 'Guyana': '🇬🇾',
  'Guyane': '🇬🇫', 'La Réunion': '🇷🇪',
  'Sainte-Lucie': '🇱🇨', 'Antigua-et-Barbuda': '🇦🇬', 'Fidji': '🇫🇯',
  'Salvador': '🇸🇻', 'Indonésie': '🇮🇩', 'Îles Vierges américaines': '🇻🇮',
  // EN names (as stored in DB)
  'Belgium': '🇧🇪', 'Germany': '🇩🇪', 'Netherlands': '🇳🇱', 'United Kingdom': '🇬🇧',
  'United States': '🇺🇸', 'USA': '🇺🇸', 'US': '🇺🇸', 'England': '🏴󠁧󠁢󠁥󠁮󠁧󠁿',
  'Scotland': '🏴󠁧󠁢󠁳󠁣󠁴󠁿', 'Wales': '🏴󠁧󠁢󠁷󠁬󠁳󠁿', 'Ireland': '🇮🇪',
  'Japan': '🇯🇵', 'Italy': '🇮🇹', 'Spain': '🇪🇸', 'Denmark': '🇩🇰',
  'Sweden': '🇸🇪', 'Norway': '🇳🇴', 'Finland': '🇫🇮', 'Poland': '🇵🇱',
  'Austria': '🇦🇹', 'Switzerland': '🇨🇭', 'Greece': '🇬🇷', 'Czech Republic': '🇨🇿',
  'Czechia': '🇨🇿', 'Hungary': '🇭🇺', 'Romania': '🇷🇴', 'Russia': '🇷🇺',
  'China': '🇨🇳', 'South Korea': '🇰🇷', 'India': '🇮🇳', 'Thailand': '🇹🇭',
  'Taiwan': '🇹🇼', 'Australia': '🇦🇺', 'New Zealand': '🇳🇿', 'South Africa': '🇿🇦',
  'Brazil': '🇧🇷', 'Mexico': '🇲🇽', 'Jamaica': '🇯🇲',
  'Barbados': '🇧🇧', 'Dominican Republic': '🇩🇴', 'Haiti': '🇭🇹',
  'Puerto Rico': '🇵🇷', 'Trinidad and Tobago': '🇹🇹',
  'Colombia': '🇨🇴',
  'Peru': '🇵🇪', 'Chile': '🇨🇱', 'Argentina': '🇦🇷',
  // Cuba, Nicaragua, Guatemala, Venezuela, Guyana : mêmes noms en FR/EN, déjà
  // dans la section FR ci-dessus — les répéter ici cassait tsc (clés en double).
};

export const COUNTRY_NAMES: Record<string, Partial<Record<string, string>>> = {
  'Belgique':              { en:'Belgium',        es:'Bélgica',        de:'Belgien',                    it:'Belgio',              nl:'België',                  pl:'Belgia',           sv:'Belgien',        da:'Belgien',      fi:'Belgia',                        no:'Belgia',        cs:'Belgie',               hu:'Belgium',              ro:'Belgia',        ru:'Бельгия' },
  'France':                { en:'France',          es:'Francia',        de:'Frankreich',                 it:'Francia',             nl:'Frankrijk',               pl:'Francja',          sv:'Frankrike',      da:'Frankrig',     fi:'Ranska',                        no:'Frankrike',     cs:'Francie',              hu:'Franciaország',        ro:'Franța',        ru:'Франция' },
  'Irlande':               { en:'Ireland',         es:'Irlanda',        de:'Irland',                     it:'Irlanda',             nl:'Ierland',                 pl:'Irlandia',         sv:'Irland',         da:'Irland',       fi:'Irlanti',                       no:'Irland',        cs:'Irsko',                hu:'Írország',             ro:'Irlanda',       ru:'Ирландия' },
  'Allemagne':             { en:'Germany',         es:'Alemania',       de:'Deutschland',                it:'Germania',            nl:'Duitsland',               pl:'Niemcy',           sv:'Tyskland',       da:'Tyskland',     fi:'Saksa',                         no:'Tyskland',      cs:'Německo',              hu:'Németország',          ro:'Germania',      ru:'Германия' },
  'Royaume-Uni':           { en:'United Kingdom',  es:'Reino Unido',    de:'Vereinigtes Königreich',     it:'Regno Unito',         nl:'Verenigd Koninkrijk',     pl:'Wielka Brytania',  sv:'Storbritannien', da:'Storbritannien',fi:'Yhdistynyt kuningaskunta',     no:'Storbritannia', cs:'Spojené království',   hu:'Egyesült Királyság',   ro:'Regatul Unit',  ru:'Великобритания' },
  'Pays-Bas':              { en:'Netherlands',     es:'Países Bajos',   de:'Niederlande',                it:'Paesi Bassi',         nl:'Nederland',               pl:'Holandia',         sv:'Nederländerna',  da:'Holland',      fi:'Alankomaat',                    no:'Nederland',     cs:'Nizozemsko',           hu:'Hollandia',            ro:'Olanda',        ru:'Нидерланды' },
  'États-Unis':            { en:'United States',   es:'Estados Unidos', de:'Vereinigte Staaten',         it:'Stati Uniti',         nl:'Verenigde Staten',        pl:'Stany Zjednoczone',sv:'USA',            da:'USA',          fi:'Yhdysvallat',                   no:'USA',           cs:'Spojené státy',        hu:'Egyesült Államok',     ro:'Statele Unite', ru:'США' },
  'Mexique':               { en:'Mexico',          es:'México',         de:'Mexiko',                     it:'Messico',             nl:'Mexico',                  pl:'Meksyk',           sv:'Mexiko',         da:'Mexico',       fi:'Meksiko',                       no:'Mexico',        cs:'Mexiko',               hu:'Mexikó',               ro:'Mexic',         ru:'Мексика' },
  'Écosse':                { en:'Scotland',        es:'Escocia',        de:'Schottland',                 it:'Scozia',              nl:'Schotland',               pl:'Szkocja',          sv:'Skottland',      da:'Skotland',     fi:'Skotlanti',                     no:'Skottland',     cs:'Skotsko',              hu:'Skócia',               ro:'Scoția',        ru:'Шотландия' },
  'Japon':                 { en:'Japan',           es:'Japón',          de:'Japan',                      it:'Giappone',            nl:'Japan',                   pl:'Japonia',          sv:'Japan',          da:'Japan',        fi:'Japani',                        no:'Japan',         cs:'Japonsko',             hu:'Japán',                ro:'Japonia',       ru:'Япония' },
  'Italie':                { en:'Italy',           es:'Italia',         de:'Italien',                    it:'Italia',              nl:'Italië',                  pl:'Włochy',           sv:'Italien',        da:'Italien',      fi:'Italia',                        no:'Italia',        cs:'Itálie',               hu:'Olaszország',          ro:'Italia',        ru:'Италия' },
  'Espagne':               { en:'Spain',           es:'España',         de:'Spanien',                    it:'Spagna',              nl:'Spanje',                  pl:'Hiszpania',        sv:'Spanien',        da:'Spanien',      fi:'Espanja',                       no:'Spania',        cs:'Španělsko',            hu:'Spanyolország',        ro:'Spania',        ru:'Испания' },
  'Cuba':                  { en:'Cuba',            es:'Cuba',           de:'Kuba',                       it:'Cuba',                nl:'Cuba',                    pl:'Kuba',             sv:'Kuba',           da:'Cuba',         fi:'Kuuba',                         no:'Cuba',          cs:'Kuba',                 hu:'Kuba',                 ro:'Cuba',          ru:'Куба' },
  'Jamaïque':              { en:'Jamaica',         es:'Jamaica',        de:'Jamaika',                    it:'Giamaica',            nl:'Jamaica',                 pl:'Jamajka',          sv:'Jamaica',        da:'Jamaica',      fi:'Jamaika',                       no:'Jamaica',       cs:'Jamajka',              hu:'Jamaica',              ro:'Jamaica',       ru:'Ямайка' },
  'Venezuela':             { en:'Venezuela',       es:'Venezuela',      de:'Venezuela',                  it:'Venezuela',           nl:'Venezuela',               pl:'Wenezuela',        sv:'Venezuela',      da:'Venezuela',    fi:'Venezuela',                     no:'Venezuela',     cs:'Venezuela',            hu:'Venezuela',            ro:'Venezuela',     ru:'Венесуэла' },
  'Martinique':            { en:'Martinique',      es:'Martinica',      de:'Martinique',                 it:'Martinica',           nl:'Martinique',              pl:'Martynika',        sv:'Martinique',     da:'Martinique',   fi:'Martinique',                    no:'Martinique',    cs:'Martinik',             hu:'Martinique',           ro:'Martinica',     ru:'Мартиника' },
  'Barbade':               { en:'Barbados',        es:'Barbados',       de:'Barbados',                   it:'Barbados',            nl:'Barbados',                pl:'Barbados',         sv:'Barbados',       da:'Barbados',     fi:'Barbados',                      no:'Barbados',      cs:'Barbados',             hu:'Barbados',             ro:'Barbados',      ru:'Барбадос' },
  'Guatemala':             { en:'Guatemala',       es:'Guatemala',      de:'Guatemala',                  it:'Guatemala',           nl:'Guatemala',               pl:'Gwatemala',        sv:'Guatemala',      da:'Guatemala',    fi:'Guatemala',                     no:'Guatemala',     cs:'Guatemala',            hu:'Guatemala',            ro:'Guatemala',     ru:'Гватемала' },
  'République Tchèque':    { en:'Czech Republic',  es:'República Checa',de:'Tschechien',                 it:'Repubblica Ceca',     nl:'Tsjechië',                pl:'Czechy',           sv:'Tjeckien',       da:'Tjekkiet',     fi:'Tšekki',                        no:'Tsjekkia',      cs:'Česká republika',      hu:'Csehország',           ro:'Cehia',         ru:'Чехия' },
  'Autriche':              { en:'Austria',         es:'Austria',        de:'Österreich',                 it:'Austria',             nl:'Oostenrijk',              pl:'Austria',          sv:'Österrike',      da:'Østrig',       fi:'Itävalta',                      no:'Østerrike',     cs:'Rakousko',             hu:'Ausztria',             ro:'Austria',       ru:'Австрия' },
  'Danemark':              { en:'Denmark',         es:'Dinamarca',      de:'Dänemark',                   it:'Danimarca',           nl:'Denemarken',              pl:'Dania',            sv:'Danmark',        da:'Danmark',      fi:'Tanska',                        no:'Danmark',       cs:'Dánsko',               hu:'Dánia',                ro:'Danemarca',     ru:'Дания' },
  'Canada':                { en:'Canada',          es:'Canadá',         de:'Kanada',                     it:'Canada',              nl:'Canada',                  pl:'Kanada',           sv:'Kanada',         da:'Canada',       fi:'Kanada',                        no:'Canada',        cs:'Kanada',               hu:'Kanada',               ro:'Canada',        ru:'Канада' },
  'Brésil':                { en:'Brazil',          es:'Brasil',         de:'Brasilien',                  it:'Brasile',             nl:'Brazilië',                pl:'Brazylia',         sv:'Brasilien',      da:'Brasilien',    fi:'Brasilia',                      no:'Brasil',        cs:'Brazílie',             hu:'Brazília',             ro:'Brazilia',      ru:'Бразилия' },
  'Australie':             { en:'Australia',       es:'Australia',      de:'Australien',                 it:'Australia',           nl:'Australië',               pl:'Australia',        sv:'Australien',     da:'Australien',   fi:'Australia',                     no:'Australia',     cs:'Austrálie',            hu:'Ausztrália',           ro:'Australia',     ru:'Австралия' },
  'Trinité-et-Tobago':     { en:'Trinidad & Tobago',es:'Trinidad y Tobago',de:'Trinidad und Tobago',     it:'Trinidad e Tobago',   nl:'Trinidad en Tobago',      pl:'Trynidad i Tobago',sv:'Trinidad och Tobago',da:'Trinidad og Tobago',fi:'Trinidad ja Tobago',   no:'Trinidad og Tobago',cs:'Trinidad a Tobago',    hu:'Trinidad és Tobago',   ro:'Trinidad și Tobago',ru:'Тринидад и Тобаго' },
  'Panama':                { en:'Panama',          es:'Panamá',         de:'Panama',                     it:'Panama',              nl:'Panama',                  pl:'Panama',           sv:'Panama',         da:'Panama',       fi:'Panama',                        no:'Panama',        cs:'Panama',               hu:'Panama',               ro:'Panama',        ru:'Панама' },
  'Guadeloupe':            { en:'Guadeloupe',      es:'Guadalupe',      de:'Guadeloupe',                 it:'Guadalupa',           nl:'Guadeloupe',              pl:'Gwadelupa',        sv:'Guadeloupe',     da:'Guadeloupe',   fi:'Guadeloupe',                    no:'Guadeloupe',    cs:'Guadeloupe',           hu:'Guadeloupe',           ro:'Guadelupa',     ru:'Гваделупа' },
  'Russie':                { en:'Russia',           es:'Rusia',          de:'Russland',                   it:'Russia',              nl:'Rusland',                 pl:'Rosja',            sv:'Ryssland',       da:'Rusland',      fi:'Venäjä',                        no:'Russland',      cs:'Rusko',                hu:'Oroszország',          ro:'Rusia',         ru:'Россия' },
  'Israël':                { en:'Israel',           es:'Israel',         de:'Israel',                     it:'Israele',             nl:'Israël',                  pl:'Izrael',           sv:'Israel',         da:'Israel',       fi:'Israel',                        no:'Israel',        cs:'Izrael',               hu:'Izrael',               ro:'Israel',        ru:'Израиль' },
  'Inde':                  { en:'India',            es:'India',          de:'Indien',                     it:'India',               nl:'India',                   pl:'Indie',            sv:'Indien',         da:'Indien',       fi:'Intia',                         no:'India',         cs:'Indie',                hu:'India',                ro:'India',         ru:'Индия' },
  'Vietnam':               { en:'Vietnam',          es:'Vietnam',        de:'Vietnam',                    it:'Vietnam',             nl:'Vietnam',                 pl:'Wietnam',          sv:'Vietnam',        da:'Vietnam',      fi:'Vietnam',                       no:'Vietnam',       cs:'Vietnam',              hu:'Vietnám',              ro:'Vietnam',       ru:'Вьетнам' },
  'Porto Rico':            { en:'Puerto Rico',      es:'Puerto Rico',    de:'Puerto Rico',                it:'Porto Rico',          nl:'Puerto Rico',             pl:'Portoryko',        sv:'Puerto Rico',    da:'Puerto Rico',  fi:'Puerto Rico',                   no:'Puerto Rico',   cs:'Portoriko',            hu:'Puerto Rico',          ro:'Puerto Rico',   ru:'Пуэрто-Рико' },
  'La Réunion':            { en:'Réunion',          es:'Reunión',        de:'Réunion',                    it:'Riunione',            nl:'Réunion',                 pl:'Reunion',          sv:'Réunion',        da:'Réunion',      fi:'Réunion',                       no:'Réunion',       cs:'Réunion',              hu:'Réunion',              ro:'Reunion',       ru:'Реюньон' },
  'Barbade / Jamaïque / Trinidad': { en:'Barbados / Jamaica / Trinidad', es:'Barbados / Jamaica / Trinidad', de:'Barbados / Jamaika / Trinidad', it:'Barbados / Giamaica / Trinidad', nl:'Barbados / Jamaica / Trinidad', pl:'Barbados / Jamajka / Trynidad', sv:'Barbados / Jamaica / Trinidad', da:'Barbados / Jamaica / Trinidad', fi:'Barbados / Jamaika / Trinidad', no:'Barbados / Jamaica / Trinidad', cs:'Barbados / Jamajka / Trinidad', hu:'Barbados / Jamaica / Trinidad', ro:'Barbados / Jamaica / Trinidad', ru:'Барбадос / Ямайка / Тринидад' },
  'Barbade / Jamaïque':    { en:'Barbados / Jamaica', es:'Barbados / Jamaica', de:'Barbados / Jamaika', it:'Barbados / Giamaica', nl:'Barbados / Jamaica', pl:'Barbados / Jamajka', sv:'Barbados / Jamaica', da:'Barbados / Jamaica', fi:'Barbados / Jamaika', no:'Barbados / Jamaica', cs:'Barbados / Jamajka', hu:'Barbados / Jamaica', ro:'Barbados / Jamaica', ru:'Барбадос / Ямайка' },
  'Nicaragua':             { en:'Nicaragua',       es:'Nicaragua',      de:'Nicaragua',                  it:'Nicaragua',           nl:'Nicaragua',               pl:'Nikaragua',        sv:'Nicaragua',      da:'Nicaragua',    fi:'Nicaragua',                     no:'Nicaragua',     cs:'Nikaragua',            hu:'Nicaragua',            ro:'Nicaragua',     ru:'Никарагуа' },
  'Guyana':                { en:'Guyana',          es:'Guyana',         de:'Guyana',                     it:'Guyana',              nl:'Guyana',                  pl:'Gujana',           sv:'Guyana',         da:'Guyana',       fi:'Guyana',                        no:'Guyana',        cs:'Guyana',               hu:'Guyana',               ro:'Guyana',        ru:'Гайана' },
  'Guyane':                { en:'French Guiana',   es:'Guayana Francesa',de:'Französisch-Guayana',       it:'Guyana Francese',     nl:'Frans-Guyana',            pl:'Gujana Francuska', sv:'Franska Guyana', da:'Fransk Guyana',fi:'Ranskan Guayana',               no:'Fransk Guyana', cs:'Francouzská Guyana',   hu:'Francia Guyana',       ro:'Guyana Franceză',ru:'Французская Гвиана' },
  // Pays présents dans COUNTRY_FLAGS mais absents d'ici jusqu'au 05/09/2026 : leur variante EN
  // (ex. "England" pour un rhum/whisky catalogué par l'IA en anglais) ne se normalisait jamais
  // vers le nom FR canonique — comptée comme un pays distinct dans les quêtes/badges "pays
  // uniques" et les statistiques. Seul `en` est renseigné pour l'instant (seules langues
  // actives de l'app : fr/en) ; translateCountry() retombe proprement sur le nom FR pour les
  // 12 autres langues (`coming_soon`, non sélectionnables) tant qu'elles ne sont pas ajoutées.
  'Angleterre':            { en:'England' },
  'Pays de Galles':        { en:'Wales' },
  'Portugal':              { en:'Portugal' },
  'Suède':                 { en:'Sweden' },
  'Norvège':               { en:'Norway' },
  'Finlande':              { en:'Finland' },
  'Pologne':               { en:'Poland' },
  'Suisse':                { en:'Switzerland' },
  'Grèce':                 { en:'Greece' },
  'Hongrie':               { en:'Hungary' },
  'Roumanie':              { en:'Romania' },
  'Chine':                 { en:'China' },
  'Corée du Sud':          { en:'South Korea' },
  'Thaïlande':             { en:'Thailand' },
  'Taïwan':                { en:'Taiwan' },
  'Philippines':           { en:'Philippines' },
  'Nouvelle-Zélande':      { en:'New Zealand' },
  'Afrique du Sud':        { en:'South Africa' },
  'Maroc':                 { en:'Morocco' },
  'Argentine':             { en:'Argentina' },
  'Colombie':              { en:'Colombia' },
  'Pérou':                 { en:'Peru' },
  'Chili':                 { en:'Chile' },
  'Uruguay':               { en:'Uruguay' },
  'République Dominicaine':{ en:'Dominican Republic' },
  'Haïti':                 { en:'Haiti' },
  'Sainte-Lucie':          { en:'Saint Lucia' },
  'Antigua-et-Barbuda':    { en:'Antigua and Barbuda' },
  'Fidji':                 { en:'Fiji' },
  'Salvador':              { en:'El Salvador' },
  'Indonésie':             { en:'Indonesia' },
  'Îles Vierges américaines': { en:'U.S. Virgin Islands' },
};

export function translateCountry(name: string | null | undefined, lang: string): string {
  if (!name) return '';
  const canonical = resolveCanonicalCountry(name);
  return COUNTRY_NAMES[canonical]?.[lang] ?? canonical;
}

const COUNTRY_REVERSE: Record<string, string> = {};
for (const [frKey, translations] of Object.entries(COUNTRY_NAMES)) {
  COUNTRY_REVERSE[frKey.toLowerCase()] = frKey;
  for (const translation of Object.values(translations)) {
    if (translation) COUNTRY_REVERSE[translation.toLowerCase()] = frKey;
  }
}

// L'IA qualifie parfois un territoire par son pays de rattachement au lieu d'utiliser
// directement le nom déjà connu de l'app — ex. "France (Martinique)" alors que d'autres
// rhums du catalogue ont juste "Martinique" (qui a son propre drapeau et sa propre entrée,
// PAS une région de France dans notre liste). Sans ce filet, le pays composé ne matchait
// ni le drapeau ni le filtre pays, retombant sur le globe 🌍 générique. On tente le
// contenu entre parenthèses, puis la partie avant, avant d'abandonner sur la valeur brute.
function resolveCanonicalCountry(name: string): string {
  const direct = COUNTRY_REVERSE[name.toLowerCase()];
  if (direct) return direct;
  const parenMatch = name.match(/^(.+?)\s*\((.+?)\)\s*$/);
  if (parenMatch) {
    const inside = COUNTRY_REVERSE[parenMatch[2].trim().toLowerCase()];
    if (inside) return inside;
    const outside = COUNTRY_REVERSE[parenMatch[1].trim().toLowerCase()];
    if (outside) return outside;
  }
  return name;
}

export function normalizeCountry(name: string | null | undefined): string | null {
  if (!name) return null;
  return resolveCanonicalCountry(name);
}

// Un rhum "assemblage" peut stocker plusieurs pays séparés par " / " (ex. "Barbade / Jamaïque
// / Trinidad") — normalizeCountry() seul ne matcherait aucun des 3 pays réels. Utilisé pour les
// badges "collecte X boissons de tel pays" : un blend doit compter pour CHACUN des pays qu'il
// contient, pas seulement en cas d'égalité stricte du champ entier. Signalé le 12/09/2026.
export function countryIncludes(drinkCountry: string | null | undefined, targetCountry: string | null | undefined): boolean {
  if (!drinkCountry || !targetCountry) return false;
  const target = normalizeCountry(targetCountry);
  if (!target) return false;
  return drinkCountry.split('/').some((part) => normalizeCountry(part.trim()) === target);
}
