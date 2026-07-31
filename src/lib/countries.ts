export const COUNTRY_FLAGS: Record<string, string> = {
  'Belgique': '🇧🇪', 'France': '🇫🇷', 'Irlande': '🇮🇪', 'Allemagne': '🇩🇪',
  'Royaume-Uni': '🇬🇧', 'Pays-Bas': '🇳🇱', 'États-Unis': '🇺🇸', 'Mexique': '🇲🇽',
  'Écosse': '🏴󠁧󠁢󠁳󠁣󠁴󠁿', 'Japon': '🇯🇵', 'Italie': '🇮🇹', 'Espagne': '🇪🇸',
  'Cuba': '🇨🇺', 'Jamaïque': '🇯🇲', 'Venezuela': '🇻🇪', 'Martinique': '🇲🇶',
  'Barbade': '🇧🇧', 'Guatemala': '🇬🇹', 'République Tchèque': '🇨🇿',
  'Autriche': '🇦🇹', 'Danemark': '🇩🇰', 'Canada': '🇨🇦', 'Brésil': '🇧🇷',
  'Australie': '🇦🇺', 'Guadeloupe': '🇫🇷', 'Panama': '🇵🇦', 'Trinité-et-Tobago': '🇹🇹',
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
};

export function translateCountry(frName: string | null | undefined, lang: string): string {
  if (!frName) return '';
  return COUNTRY_NAMES[frName]?.[lang] ?? frName;
}

const COUNTRY_REVERSE: Record<string, string> = {};
for (const [frKey, translations] of Object.entries(COUNTRY_NAMES)) {
  COUNTRY_REVERSE[frKey.toLowerCase()] = frKey;
  for (const translation of Object.values(translations)) {
    if (translation) COUNTRY_REVERSE[translation.toLowerCase()] = frKey;
  }
}

export function normalizeCountry(name: string | null | undefined): string | null {
  if (!name) return null;
  return COUNTRY_REVERSE[name.toLowerCase()] ?? name;
}
