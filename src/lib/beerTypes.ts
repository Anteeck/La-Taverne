import { COUNTRY_NAMES, normalizeCountry } from './countries';

const BEER_TYPE_NAMES: Record<string, Partial<Record<string, string>>> = {
  // Beer styles (stored as French in DB)
  'Blonde':            { en: 'Blonde',          es: 'Rubia',          de: 'Helles',         it: 'Bionda',         nl: 'Blond',           pl: 'Jasne',           sv: 'Blond',          da: 'Blond',         fi: 'Vaalea',           no: 'Blond',          cs: 'Světlé',           hu: 'Szőke',            ro: 'Blondă',         ru: 'Светлое' },
  'Ambrée':            { en: 'Amber',           es: 'Ámbar',          de: 'Amber',           it: 'Ambrata',        nl: 'Amber',           pl: 'Bursztynowe',     sv: 'Amber',          da: 'Amber',         fi: 'Amber',            no: 'Amber',          cs: 'Amber',            hu: 'Borostyán',        ro: 'Ambră',          ru: 'Янтарное' },
  'Brune':             { en: 'Dark',            es: 'Morena',         de: 'Dunkel',          it: 'Bruna',          nl: 'Donker',          pl: 'Ciemne',          sv: 'Brun',           da: 'Brun',          fi: 'Tumma',            no: 'Brun',           cs: 'Tmavé',            hu: 'Sötét',            ro: 'Brună',          ru: 'Тёмное' },
  'Blanche / Witbier': { en: 'White / Witbier', es: 'Blanca / Witbier',de: 'Weißbier',      it: 'Bianca / Witbier',nl: 'Witbier',        pl: 'Pszeniczne',      sv: 'Veteöl',         da: 'Hvedeøl',       fi: 'Vehnäolut',        no: 'Hveteøl',        cs: 'Pšeničné',         hu: 'Búzasör',          ro: 'Albă',           ru: 'Пшеничное' },
  'Trappiste':         { en: 'Trappist',        es: 'Trapense',       de: 'Trappist',        it: 'Trappista',      nl: 'Trappist',        pl: 'Trapistowskie',   sv: 'Trappist',       da: 'Trappist',      fi: 'Trappisti',        no: 'Trappist',       cs: 'Trappistické',     hu: 'Trappista',        ro: 'Trappist',       ru: 'Траппистское' },
  // Whisky styles
  'Japonais':          { en: 'Japanese',        es: 'Japonés',        de: 'Japanisch',       it: 'Giapponese',     nl: 'Japans',          pl: 'Japoński',        sv: 'Japansk',        da: 'Japansk',       fi: 'Japanilainen',     no: 'Japansk',        cs: 'Japonská',         hu: 'Japán',            ro: 'Japonez',        ru: 'Японский' },
  // Rum styles
  'Blanc':             { en: 'White',           es: 'Blanco',         de: 'Weißer',          it: 'Bianco',         nl: 'Wit',             pl: 'Biały',           sv: 'Vit',            da: 'Hvid',          fi: 'Valkoinen',        no: 'Hvit',           cs: 'Bílý',             hu: 'Fehér',            ro: 'Alb',            ru: 'Белый' },
  'Ambré':             { en: 'Amber',           es: 'Ámbar',          de: 'Amber',           it: 'Ambrato',        nl: 'Amber',           pl: 'Bursztynowy',     sv: 'Amber',          da: 'Amber',         fi: 'Amber',            no: 'Amber',          cs: 'Amber',            hu: 'Borostyán',        ro: 'Ambru',          ru: 'Янтарный' },
  'Vieux':             { en: 'Aged',            es: 'Añejo',          de: 'Gereift',         it: 'Invecchiato',    nl: 'Oud',             pl: 'Dojrzały',        sv: 'Lagrat',         da: 'Lagret',        fi: 'Kypsytetty',       no: 'Lagret',         cs: 'Zralý',            hu: 'Érlelt',           ro: 'Învechit',       ru: 'Выдержанный' },
  'Épicé':             { en: 'Spiced',          es: 'Especiado',      de: 'Gewürzt',         it: 'Speziato',       nl: 'Gekruid',         pl: 'Korzenny',        sv: 'Kryddat',        da: 'Krydret',       fi: 'Maustettu',        no: 'Krydret',        cs: 'Kořeněný',         hu: 'Fűszeres',         ro: 'Condimentat',    ru: 'Пряный' },
  'Arrangé':           { en: 'Infused',         es: 'Macerado',       de: 'Aromatisiert',    it: 'Aromatizzato',   nl: 'Gearomatiseerd',  pl: 'Aromatyzowany',   sv: 'Smaksatt',       da: 'Smagssat',      fi: 'Aromatisoitu',     no: 'Smakssatt',      cs: 'Aromatizovaný',    hu: 'Ízesített',        ro: 'Aromatizat',     ru: 'Настоянный' },
  'Witbier':              { fr: 'Blanche',               es: 'Cerveza Blanca',     de: 'Weißbier',          it: 'Birra Bianca',       nl: 'Witbier',           pl: 'Piwo pszeniczne', sv: 'Veteöl',          da: 'Hvedeøl',       fi: 'Vehnäolut',         no: 'Hveteøl',         cs: 'Pšeničné pivo',   hu: 'Búzasör',         ro: 'Bere de grâu',    ru: 'Пшеничное пиво' },
  'Fruit Beer':           { fr: 'Bière fruitée',         es: 'Cerveza de frutas',  de: 'Fruchtbier',        it: 'Birra alla frutta',  nl: 'Fruitbier',         pl: 'Piwo owocowe',    sv: 'Fruktöl',         da: 'Frugtøl',       fi: 'Hedelmäolut',       no: 'Fruktøl',         cs: 'Ovocné pivo',     hu: 'Gyümölcsös sör',  ro: 'Bere cu fructe',  ru: 'Фруктовое пиво' },
  'Winter Ale':           { fr: "Bière d'Hiver",         es: 'Cerveza de Invierno',de: 'Winterbier',        it: 'Birra Invernale',    nl: 'Winterbier',        pl: 'Piwo zimowe',     sv: 'Vinterbryggd öl', da: 'Vinterøl',      fi: 'Talviolut',         no: 'Vinterbrygg',     cs: 'Zimní pivo',      hu: 'Téli sör',        ro: 'Bere de iarnă',   ru: 'Зимний эль' },
  'Christmas Beer':       { fr: 'Bière de Noël',         es: 'Cerveza de Navidad', de: 'Weihnachtsbier',    it: 'Birra di Natale',    nl: 'Kerstbier',         pl: 'Piwo świąteczne', sv: 'Jultomtens öl',   da: 'Juleøl',        fi: 'Joululuut',         no: 'Julebrygg',       cs: 'Vánoční pivo',    hu: 'Karácsonyi sör',  ro: 'Bere de Crăciun', ru: 'Рождественский эль' },
  'Summer Ale':           { fr: "Bière d'Été",           es: 'Cerveza de Verano',  de: 'Sommerbier',        it: 'Birra Estiva',       nl: 'Zomerbier',         pl: 'Piwo letnie',     sv: 'Sommaröl',        da: 'Sommerøl',      fi: 'Kesäolut',          no: 'Sommerbrygg',     cs: 'Letní pivo',      hu: 'Nyári sör',       ro: 'Bere de vară',    ru: 'Летний эль' },
  'Spring Ale':           { fr: 'Bière de Printemps',    es: 'Cerveza Primaveral', de: 'Frühlingsbier',     it: 'Birra Primaverile',  nl: 'Lentebier',         pl: 'Piwo wiosenne',   sv: 'Vårens öl',       da: 'Forårsøl',      fi: 'Kevätolut',         no: 'Vårøl',           cs: 'Jarní pivo',      hu: 'Tavaszi sör',     ro: 'Bere de primăvară',ru: 'Весенний эль' },
  'Barrel-Aged Beer':     { fr: 'Bière vieillie en fût', es: 'Cerveza envejecida', de: 'Fassgereifte Bier', it: 'Birra invecchiata',  nl: 'Vatgerijpt bier',   pl: 'Piwo beczkowe',   sv: 'Fatlagrad öl',    da: 'Fadlagret øl',  fi: 'Tynnyrissä kypsytetty olut', no: 'Fatlagret øl', cs: 'Sudové pivo',    hu: 'Hordóban érlelt sör', ro: 'Bere maturată în butoi', ru: 'Пиво выдержанное в бочке' },
  'Non-Alcoholic IPA':    { fr: 'IPA Sans Alcool',       es: 'IPA Sin Alcohol',    de: 'Alkoholfreies IPA', it: 'IPA Analcolica',     nl: 'Alcoholvrij IPA',   pl: 'IPA bez alkoholu',sv: 'Alkoholfri IPA',  da: 'Alkoholfri IPA',fi: 'Alkoholiton IPA',    no: 'Alkoholfri IPA',  cs: 'Nealkoholické IPA',hu: 'Alkoholmentes IPA',ro: 'IPA fără alcool', ru: 'Безалкогольный IPA' },
  'Strong Blonde Ale':    { fr: 'Blonde forte',          es: 'Ale Rubia Fuerte',   de: 'Starkes Helles Ale',it: 'Ale Bionda Forte',   nl: 'Sterk Blond Bier',  pl: 'Mocne jasne piwo',sv: 'Starkt blont öl', da: 'Stærk blond ale',fi: 'Vahva vaalea ale', no: 'Sterk blond ale', cs: 'Silný světlý ale', hu: 'Erős szőke ale',  ro: 'Ale blond tare',  ru: 'Крепкий светлый эль' },
  'Strong Dark Ale':      { fr: 'Brune forte',           es: 'Ale Oscura Fuerte',  de: 'Starkes Dunkles Ale',it: 'Ale Scura Forte',   nl: 'Sterk Donker Bier', pl: 'Mocne ciemne piwo',sv: 'Starkt mörkt öl', da: 'Stærk mørk ale', fi: 'Vahva tumma ale', no: 'Sterk mørk ale',  cs: 'Silný tmavý ale', hu: 'Erős sötét ale',  ro: 'Ale închis tare', ru: 'Крепкий тёмный эль' },
  'Lambic Fruit':         { fr: 'Lambic Fruitée',        es: 'Lambic de frutas',   de: 'Frucht-Lambic',     it: 'Lambic alla frutta', nl: 'Fruit-Lambic',      pl: 'Lambic owocowy',  sv: 'Frukt-Lambic',    da: 'Frugt-Lambic',  fi: 'Hedelmä-Lambic',    no: 'Frukt-Lambic',    cs: 'Ovocné Lambic',   hu: 'Gyümölcsös Lambic',ro: 'Lambic cu fructe',ru: 'Фруктовый ламбик' },
  'Lambic Wheat':         { fr: 'Lambic Blanche',        es: 'Lambic de trigo',    de: 'Weizen-Lambic',     it: 'Lambic di frumento', nl: 'Tarwe-Lambic',      pl: 'Lambic pszeniczny',sv: 'Vete-Lambic',     da: 'Hvede-Lambic',  fi: 'Vehnä-Lambic',      no: 'Hvete-Lambic',    cs: 'Pšeničné Lambic', hu: 'Búzás Lambic',    ro: 'Lambic de grâu',  ru: 'Пшеничный ламбик' },
  'Lambic Botanical':     { fr: 'Lambic Botanique',      es: 'Lambic Botánico',    de: 'Botanisches Lambic',it: 'Lambic Botanico',    nl: 'Botanisch Lambic',  pl: 'Lambic botaniczny',sv: 'Botanisk Lambic',  da: 'Botanisk Lambic',fi: 'Kasvitieteen Lambic',no: 'Botanisk Lambic', cs: 'Botanické Lambic', hu: 'Botanikus Lambic', ro: 'Lambic botanic',  ru: 'Ботанический ламбик' },
  // --- Styles bière additionnels traduits en anglais (audit i18n catalogue 08/09/2026) ---
  "Ambrée belge (Belgian Strong Ale)": { en: "Belgian Strong Ale" },
  "American Pale Ale bio": { en: "Organic American Pale Ale" },
  "Bière blonde (bio)": { en: "Organic Blonde Beer" },
  "Bière rouge aromatisée à la cerise": { en: "Cherry-Flavored Red Beer" },
  "Blonde de fermentation haute bio": { en: "Organic Top-Fermented Blonde" },
  "Panaché": { en: "Shandy" },
  "Sans Alcool": { en: "Non-Alcoholic" },
  "Fruitée": { en: "Fruity" },
  "Triple": { en: "Tripel" },
  "Triple blonde bio": { en: "Organic Blonde Tripel" },
  // --- Styles whisky additionnels traduits en anglais (audit i18n catalogue 08/09/2026) ---
  "Bourbon Kentucky": { en: "Kentucky Bourbon Whiskey" },
  // --- Styles rhum traduits en anglais (audit i18n catalogue 08/09/2026, quasi 0% traduit avant) ---
  "Assemblage belge de rhums de Trinité-et-Tobago et de Jamaïque": { en: "Belgian Blend of Trinidad and Tobago & Jamaica Rums" },
  "Assemblage belge de rhums vieillis": { en: "Belgian Blend of Aged Rums" },
  "Liqueur de rhum aromatisée à la noix de coco": { en: "Coconut-Flavored Rum Liqueur" },
  "Rhum Agricole Ambré AOC Martinique": { en: "Amber Agricole Rum AOC Martinique" },
  "Rhum Agricole Ambré de Guadeloupe": { en: "Amber Agricole Rum from Guadeloupe" },
  "Rhum Agricole Blanc AOC Martinique": { en: "White Agricole Rum AOC Martinique" },
  "Rhum Agricole Blanc AOC Martinique monovariétal": { en: "Single-Varietal White Agricole Rum AOC Martinique" },
  "Rhum Agricole Blanc Overproof de Guadeloupe": { en: "Overproof White Agricole Rum from Guadeloupe" },
  "Rhum Agricole Blanc de Guadeloupe": { en: "White Agricole Rum from Guadeloupe" },
  "Rhum Agricole Blanc de Guadeloupe (canne bleue)": { en: "White Agricole Rum from Guadeloupe (Blue Cane)" },
  "Rhum Agricole Blanc de Marie-Galante": { en: "White Agricole Rum from Marie-Galante" },
  "Rhum Agricole Très Vieux AOC Martinique": { en: "Extra-Aged Agricole Rum AOC Martinique" },
  "Rhum Agricole Vieux AOC Martinique": { en: "Aged Agricole Rum AOC Martinique" },
  "Rhum Arrangé": { en: "Infused Rum" },
  "Rhum Demerara ambré du Guyana": { en: "Amber Demerara Rum from Guyana" },
  "Rhum Demerara overproof du Guyana": { en: "Overproof Demerara Rum from Guyana" },
  "Rhum agricole blanc AOC Martinique": { en: "White Agricole Rum AOC Martinique" },
  "Rhum agricole vieux AOC Martinique": { en: "Aged Agricole Rum AOC Martinique" },
  "Rhum agricole vieux AOC Martinique, assemblage de fûts de chêne 6 à 8 ans": { en: "Aged Agricole Rum AOC Martinique, Blend of Oak Casks Aged 6 to 8 Years" },
  "Rhum ambré colombien": { en: "Amber Colombian Rum" },
  "Rhum ambré cubain": { en: "Amber Cuban Rum" },
  "Rhum ambré de la Barbade": { en: "Amber Barbadian Rum" },
  "Rhum ambré des Philippines": { en: "Amber Filipino Rum" },
  "Rhum ambré dominicain": { en: "Amber Dominican Rum" },
  "Rhum ambré français": { en: "Amber French Rum" },
  "Rhum ambré guatémaltèque": { en: "Amber Guatemalan Rum" },
  "Rhum ambré péruvien": { en: "Amber Peruvian Rum" },
  "Rhum ambré thaïlandais": { en: "Amber Thai Rum" },
  "Rhum ambré vénézuélien": { en: "Amber Venezuelan Rum" },
  "Rhum ambré vénézuélien Gran Reserva": { en: "Amber Venezuelan Rum, Gran Reserva" },
  "Rhum ambré vénézuélien d'assemblage": { en: "Amber Venezuelan Blended Rum" },
  "Rhum belge biologique": { en: "Belgian Organic Rum" },
  "Rhum blanc assemblage": { en: "White Blended Rum" },
  "Rhum blanc cubain": { en: "White Cuban Rum" },
  "Rhum blanc d'assemblage pot still et colonne": { en: "White Blended Rum, Pot Still & Column Still" },
  "Rhum blanc filtré de Trinité-et-Tobago": { en: "Filtered White Rum from Trinidad and Tobago" },
  "Rhum blanc hawaïen": { en: "White Hawaiian Rum" },
  "Rhum blanc haïtien": { en: "White Haitian Rum" },
  "Rhum blanc léger": { en: "Light White Rum" },
  "Rhum blanc léger portoricain": { en: "Light White Puerto Rican Rum" },
  "Rhum blanc mexicain": { en: "White Mexican Rum" },
  "Rhum blanc overproof jamaïcain": { en: "Overproof White Jamaican Rum" },
  "Rhum blanc overproof jamaïcain non vieilli": { en: "Unaged Overproof White Jamaican Rum" },
  "Rhum blanc overproof jamaïcain, pur pot still": { en: "Overproof White Jamaican Rum, Pure Pot Still" },
  "Rhum blanc portoricain multi-distillé": { en: "Multi-Distilled White Puerto Rican Rum" },
  "Rhum blanc traditionnel (mélasse, Antilles)": { en: "Traditional White Rum (Molasses, Caribbean)" },
  "Rhum de colonne Barbet": { en: "Barbet Column Still Rum" },
  "Rhum doré portoricain": { en: "Golden Puerto Rican Rum" },
  "Rhum extra-vieux de la Barbade": { en: "Extra-Aged Barbadian Rum" },
  "Rhum guatémaltèque Sistema Solera": { en: "Guatemalan Solera System Rum" },
  "Rhum noir indien": { en: "Black Indian Rum" },
  "Rhum noir jamaïcain": { en: "Black Jamaican Rum" },
  "Rhum overproof belge": { en: "Overproof Belgian Rum" },
  "Rhum overproof du Guyana": { en: "Overproof Guyanese Rum" },
  "Rhum overproof portoricain": { en: "Overproof Puerto Rican Rum" },
  "Rhum overproof pot still jamaïcain": { en: "Overproof Pot Still Jamaican Rum" },
  "Rhum traditionnel australien": { en: "Traditional Australian Rum" },
  "Rhum traditionnel blanc de La Réunion": { en: "Traditional White Rum from Réunion" },
  "Rhum traditionnel jamaïcain": { en: "Traditional Jamaican Rum" },
  "Rhum traditionnel jamaïcain vieilli": { en: "Traditional Aged Jamaican Rum" },
  "Rhum vieux cubain d'assemblage": { en: "Aged Cuban Blended Rum" },
  "Rhum vieux de Trinité-et-Tobago, assemblage de rhums âgés de 5 à 14 ans": { en: "Aged Rum from Trinidad and Tobago, Blend of Rums Aged 5 to 14 Years" },
  "Rhum vieux de la Barbade": { en: "Aged Barbadian Rum" },
  "Rhum vieux de la Barbade, fini en fûts de bourbon fortement chauffés": { en: "Aged Barbadian Rum, Finished in Heavily Charred Bourbon Casks" },
  "Rhum vieux dominicain fini en fûts de chêne français": { en: "Aged Dominican Rum, Finished in French Oak Casks" },
  "Rhum vieux dominicain à double vieillissement": { en: "Double-Aged Dominican Rum" },
  "Rhum vieux haïtien": { en: "Aged Haitian Rum" },
  "Rhum vieux portoricain": { en: "Aged Puerto Rican Rum" },
  "Rhum vieux traditionnel de La Réunion": { en: "Traditional Aged Rum from Réunion" },
  "Rhum épicé belge": { en: "Spiced Belgian Rum" },
  "Rhum épicé de Porto Rico": { en: "Spiced Puerto Rican Rum" },
  "Rhum épicé de la Barbade": { en: "Spiced Barbadian Rum" },
  "Rhum épicé des Caraïbes": { en: "Spiced Caribbean Rum" },
  "Ron Añejo Cubain": { en: "Cuban Ron Añejo" },
  "Ron Añejo Panaméen": { en: "Panamanian Ron Añejo" },
  "Ron Añejo de Porto Rico": { en: "Puerto Rican Ron Añejo" },
};

// getCountryAliases dérive maintenant de COUNTRY_NAMES (lib/countries.ts — 40 pays,
// 15 langues) au lieu d'une table FR↔EN séparée bien plus pauvre (17 pays, EN seulement).
// Des pays très utilisés dans le monde rhum (Jamaïque, Barbade, Trinité-et-Tobago) n'avaient
// aucun alias EN dans l'ancienne table : si d.country était stocké en anglais, la recherche
// pays ne retournait jamais rien pour eux. normalizeCountry() donne le nom canonique FR
// depuis n'importe quelle variante déjà connue (FR ou traduite), sur lequel on relit ensuite
// toutes les traductions.
export function getCountryAliases(countryName: string): string[] {
  const canonical = normalizeCountry(countryName) ?? countryName;
  const aliases = new Set<string>([countryName, canonical]);
  const translations = COUNTRY_NAMES[canonical];
  if (translations) {
    Object.values(translations).forEach(v => { if (v) aliases.add(v); });
  }
  return Array.from(aliases);
}

export function translateBeerType(type: string | null | undefined, lang: string): string {
  if (!type) return '';
  return BEER_TYPE_NAMES[type]?.[lang] ?? type;
}

export function getStyleAliases(styleName: string): string[] {
  const aliases = new Set<string>([styleName]);
  if (BEER_TYPE_NAMES[styleName]) {
    Object.values(BEER_TYPE_NAMES[styleName]).forEach(v => { if (v) aliases.add(v); });
  }
  for (const [key, translations] of Object.entries(BEER_TYPE_NAMES)) {
    if (key === styleName) continue;
    if (Object.values(translations).includes(styleName)) {
      aliases.add(key);
      Object.values(translations).forEach(v => { if (v) aliases.add(v); });
    }
  }
  return Array.from(aliases);
}
