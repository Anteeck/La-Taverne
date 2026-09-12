-- ============================================================
-- SEED translations DE
-- ============================================================

-- ---- BEERS ----
INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'de', 'Handwerklich gebrautes Blondbier, in der Flasche nachgegoren, mit Noten von Zitrus, Koriander und Hefe.'
FROM drinks WHERE name = 'La Chouffe Blonde'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'de', 'Goldenes Abteibier mit fruchtigen und würzigen Aromen und einer leichten Malzsüße.'
FROM drinks WHERE name = 'Leffe Blonde'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'de', 'Ungefilterte Weißbier mit Orangen- und Koriandernoten, sehr erfrischend.'
FROM drinks WHERE name = 'Hoegaarden Blanche'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'de', 'Frisches und leicht bitteres Lager, eine Ikone des internationalen Biers.'
FROM drinks WHERE name = 'Heineken'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'de', 'Zertifiziertes Abteibier mit Aromen von Honig, Früchten und Blumenhopfen.'
FROM drinks WHERE name = 'Grimbergen Blonde'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'de', 'Großartiges Trappistenbier mit mahagonifarbener Robe und komplexen Aromen von Trockenfrüchten und Gewürzen.'
FROM drinks WHERE name = 'Chimay Bleue'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'de', 'Belgisches starkes Blondbier mit Hochgärung, großzügigem Schaum und charakteristischer trockener Bitterkeit.'
FROM drinks WHERE name = 'Duvel'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'de', 'Triple mit drei Getreidesorten gebraut (Gerste, Weizen, Hafer), mit Aromen von Vanille und Früchten.'
FROM drinks WHERE name = 'Tripel Karmeliet'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'de', 'Einzigartiges Trappistenbier, mit Wildhefen nachgegoren, mit trockener und fruchtiger Bitterkeit.'
FROM drinks WHERE name = 'Orval'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'de', 'Ikonisches Stout mit cremigem Schaum, Aromen von Kaffee und dunkler Schokolade.'
FROM drinks WHERE name = 'Guinness Draught'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

-- ---- RUMS ----
INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'de', '100% in Kuba aus lokaler Zuckerrohrmelasse hergestellt und gereift. Nase: weiches Bouquet mit Noten von Eiche, Melasse und Zuckerrohr. Gut ausgewogener und komplexer Gaumen: süßer, sanfter und fruchtiger Geschmack mit einer leichten Zitrusnote. Ideal für Mojito und Daiquiri.'
FROM drinks WHERE name = 'Havana Club 3 ans'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'de', 'In Ex-Bourbon-Fässern gereift, enthüllt dieser Rum die Aromen des kubanischen Terroirs: aromatischer Tabak, süße Tropenfrüchte, Melasse, Gewürze und Vanille. Außergewöhnliche Nase mit Kakao, Vanille, Zeder und mildem Tabak. Intensiver, runder und samtiger Gaumen.'
FROM drinks WHERE name = 'Havana Club 7 ans'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'de', 'Elegante Mischung aus bis zu 12 Jahre gereiften Rumreserven, hauptsächlich in Pot Still und Batch-Alambik. Nase: Orangenschale, Toffee und Lakritze. Gaumen: Fudge, Eiche und Vanille für ein langes und anhaltendes Finish. Weltweite Nr. 1 im Volumen der Super-Premium-Kategorie.'
FROM drinks WHERE name = 'Diplomatico Reserva Exclusiva'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'de', 'Mischung aus Pot Still- und Column-Rums, mindestens 12 Jahre im jamaikanischen Tropenklima gereift, Kalkstein-gefiltertes Wasser, keine zugesetzten Aromen. Nase: geröstete Eiche, Trockenfrüchte und Haselnuss. Gaumen: intensiver Kakao, Melasse, Orangenschale, reiche Vanille und Kaffeetöne. Langes, bittersüßes Finish.'
FROM drinks WHERE name = 'Appleton Estate 12 ans'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'de', 'AOC Martinique Agrarrum aus frischem Zuckerrohrsaft destilliert, 4 Jahre in Ex-Bourbon- und französischen Eichenfässern gereift. Nase: Mokka, Kakao, kandierte Orange und Vanilleschote. Sehr sanfter und ausgewogener Gaumen, überwältigende Noten von holziger Vanille und gerösteter Kokosnuss.'
FROM drinks WHERE name = 'Rhum Clément VSOP'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'de', 'AOC Martinique weißer Agrarrum, in einer Savalle-Kolonnenbrennerei aus Zuckerrohrsaft von den Hängen des Mont Pelée destilliert. Nase: frische Limette, Honig, Zuckerrohrblüte und weißer Pfeffer. Geschmeidiger und großzügiger Gaumen. Lebendig, blumig und fruchtig — ideal im Ti''Punch.'
FROM drinks WHERE name = 'Rhum J.M Blanc 50'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'de', 'Hommage an 3 große karibische Terroirs: Barbados (Fülle), Trinidad (Finesse) und Jamaika (Struktur). Nase: feiner brauner Zucker, Honig, Kaffeebohne, Backgewürze, Vanille und Gewürznelke. Biskuitiger, bittersüßer und leichter Gaumen. Schnelles, raffiniertes Finish. Perfekt für den Daiquiri.'
FROM drinks WHERE name = 'Plantation 3 Stars'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'de', 'Leichter und aromatischer Rum, 1 bis 3 Jahre in amerikanischen Eichenfässern gereift, mit Holzkohle gefiltert für charakteristische Reinheit und Milde. Nase: blumig und fruchtig, Noten von Orangenblüte und Zitrus. Gaumen: leicht, Tropenfrüchte, leichte Süße und subtile Vanille. Sauberes und frisches Finish.'
FROM drinks WHERE name = 'Bacardi Carta Blanca'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'de', 'Aus der ältesten Rumbrennerei der Welt (1703). Mischung aus 5 bis 17 Jahre gereiften Rums in Bourbon-, amerikanischen Whiskey- und Cognacfässern. Nase: Salzkaramell, geröstete Feige, Gewürznelke und dunkle Schokolade. Runder und komplexer Gaumen. Goldmedaille bei den San Francisco World Spirits 2025.'
FROM drinks WHERE name = 'Mount Gay XO'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'de', 'Aus dem ersten Presssaft frischen Zuckerrohrs destilliert und auf 2300m Höhe nach dem Sistema Solera in Ex-Bourbon-, Sherry- und Pedro-Ximénez-Fässern gereift. Nase: sanfter Karamell, Vanille, Kakao, Butterscotch, karamellisierte Cashewnüsse. Komplexer, großzügiger und körperreicher Gaumen: Trockenfrüchte, Aprikose, Eiche, Muskatnuss und Tabak.'
FROM drinks WHERE name = 'Zacapa 23'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

-- ---- WHISKIES ----
INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'de', 'In Bourbon- und Sherryfässern gereift. Fruchtige Nase: frische Birne, grüner Apfel, Honig und Vanille. Sanfter und leicht cremiger Gaumen mit Steinobst, Butter und Zimtnoten. Kurzes, süßes Finish.'
FROM drinks WHERE name = 'Glenfiddich 12 ans'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'de', 'Ikonischer Torf-Single-Malt aus Islay. Medizinische Nase mit Torf, Meeresalgen und Manuka-Honig. Süßer und aromatischer Gaumen mit Toffee, Ahornsirup und dunkler Schokolade. Langes, rauchiges Finish.'
FROM drinks WHERE name = 'Laphroaig 10 ans'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'de', 'In europäischen Eichenfässern gereift, die zuvor für Jerez-Sherry verwendet wurden. Nase: Trockenfrüchte, kandierte Orangenschale, Eiche, Ingwer und Muskatnuss. Gaumen: Korinthenrosinen, Ingwersirup, Zimt und Vanille.'
FROM drinks WHERE name = 'Macallan 12 ans Sherry Oak'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'de', 'Mischung aus mindestens 12 Jahre gereiften Whiskies. Nase: dunkle Tropenfrüchte und Vanille. Gaumen: tiefe, in Eichenfässern entwickelte Noten mit cremigem Toffee. Finish: sanfter, wärmender Rauch — das Markenzeichen des Hauses Johnnie Walker.'
FROM drinks WHERE name = 'Johnnie Walker Black Label'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'de', 'Tropfenweise durch 3 Meter Ahornholzkohle gefiltert und in neuen Weißeichenfässern gereift. Ausgewogenes und rundes Profil mit Karamell, Vanille und Holznoten, untermalt von einem leichten Fruchtaroma. Bemerkenswerte Konsistenz von Flasche zu Flasche.'
FROM drinks WHERE name = 'Jack Daniel''s Old No.7'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'de', 'Weizen-Bourbon (roter Winterweizen statt Roggen). Nase: sanfter Karamell, Vanille, brauner Zucker und Blumennoten. Leichter und seidiger Gaumen mit Karamell, Vanille und Kirschen. Trockenes Finish mit schwarzem Pfeffer und leichter Eiche.'
FROM drinks WHERE name = 'Maker''s Mark'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'de', 'Dreifach destillierter irischer Whiskey, eine Mischung aus Pot Still und Grain. Nase: leichte Blumennote, würziges Holz und süße Noten. Gaumen: perfekte Balance aus Gewürzen, Nüssen, Vanille und einer leichten Sherrynote. Außergewöhnlich sanfte Textur.'
FROM drinks WHERE name = 'Jameson'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'de', 'Mischung aus Malzen und Getreiden der Destillerien Yamazaki, Hakushu und Chita, in 5 Fasstypen gereift, darunter die seltene Mizunara-Eiche. Nase: blumig, Rose, Honig, Yuzu und Sandelholz. Seidiger Gaumen: weißer Pfirsich, Aprikose, Milchschokolade und sanfte Gewürze.'
FROM drinks WHERE name = 'Hibiki Japanese Harmony'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'de', 'Japans erster Single Malt, in amerikanischen, spanischen (Oloroso Sherry) und japanischen Mizunara-Eichenfässern gereift. Nase: Pfirsich, Ananas, Grapefruit und Jasmin. Fruchtiger und würziger Gaumen: Aprikose, Kokosnuss, Nelke und Mizunara-Eichenweihrauch.'
FROM drinks WHERE name = 'Yamazaki 12 ans'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'de', 'Ikonischer Küsten-Single-Malt, einer der Classic Malts von Diageo. Nase: warm und süß, fruchtig (reifes Steinobst, Früchtekuchen) mit Getreide- und Orangennoten, dann leichte Salzigkeit und Rauch. Dichter und einhüllender Gaumen: Früchtebrot, Orangenzeste, Nelke und grüner Apfel. Langes Finish mit Tanninen von dunkler Schokolade.'
FROM drinks WHERE name = 'Oban 14 ans'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'de', 'Japanischer Blended Whisky von San Foods Co. aus der Präfektur Yamanashi. Leichte und blumige Nase mit fruchtigen Noten. Ausgewogener Gaumen zwischen holzigen, blumigen Noten und einem leicht honigsüßen Fruchttouche. Sanftes und dezentes Finish. Ideal als Highball mit Sprudelwasser und einer Zitronenzeste.'
FROM drinks WHERE name = 'Akanagi'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;
