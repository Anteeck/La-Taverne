export const BEER_TYPE_NAMES: Record<string, Partial<Record<string, string>>> = {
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
};

const COUNTRY_FR_TO_EN: Record<string, string[]> = {
  'Belgique':           ['Belgium'],
  'Allemagne':          ['Germany'],
  'Royaume-Uni':        ['United Kingdom', 'UK', 'Great Britain', 'England', 'Scotland'],
  'Irlande':            ['Ireland'],
  'Pays-Bas':           ['Netherlands', 'Holland'],
  'États-Unis':         ['United States', 'USA', 'US'],
  'Italie':             ['Italy'],
  'Espagne':            ['Spain'],
  'République Tchèque': ['Czech Republic', 'Czechia'],
  'Autriche':           ['Austria'],
  'Danemark':           ['Denmark'],
  'Japon':              ['Japan'],
  'Mexique':            ['Mexico'],
  'Brésil':             ['Brazil'],
  'Australie':          ['Australia'],
  'Écosse':             ['Scotland'],
  'Angleterre':         ['England'],
};

export function getCountryAliases(countryName: string): string[] {
  const aliases = new Set<string>([countryName]);
  if (COUNTRY_FR_TO_EN[countryName]) {
    COUNTRY_FR_TO_EN[countryName].forEach(v => aliases.add(v));
  }
  for (const [fr, enList] of Object.entries(COUNTRY_FR_TO_EN)) {
    if (enList.map(v => v.toLowerCase()).includes(countryName.toLowerCase())) {
      aliases.add(fr);
      enList.forEach(v => aliases.add(v));
    }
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
