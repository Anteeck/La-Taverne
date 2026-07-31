-- ============================================================
-- SEED translations SV
-- ============================================================

-- ---- BEERS ----
INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'sv', 'Hantverksmässigt blondt öl, jäst i flaskan, med noter av citrus, koriander och jäst.'
FROM drinks WHERE name = 'La Chouffe Blonde'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'sv', 'Gyllent klosteröl med fruktig och kryddig arom och en lätt maltsötma.'
FROM drinks WHERE name = 'Leffe Blonde'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'sv', 'Ofiltrerat veteöl med noter av apelsin och koriander, mycket uppfriskande.'
FROM drinks WHERE name = 'Hoegaarden Blanche'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'sv', 'Frisk och lätt bitter lager, en ikon inom internationellt öl.'
FROM drinks WHERE name = 'Heineken'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'sv', 'Certifierat klosterblondt med aromer av honung, frukt och blommig humle.'
FROM drinks WHERE name = 'Grimbergen Blonde'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'sv', 'Stort trappistöl med mahognyfärgad rob och komplexa aromer av torkad frukt och kryddor.'
FROM drinks WHERE name = 'Chimay Bleue'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'sv', 'Belgiskt starkt blondt öl med hög jäsning, generöst skum och karakteristisk torr beska.'
FROM drinks WHERE name = 'Duvel'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'sv', 'Tripel bryggd med tre spannmål (korn, vete, havre), med aromer av vanilj och frukt.'
FROM drinks WHERE name = 'Tripel Karmeliet'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'sv', 'Unikt trappistöl, återjäst med vilda jästar, med torr och fruktig beska.'
FROM drinks WHERE name = 'Orval'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'sv', 'Ikonisk stout med krämigt skum, aromer av kaffe och mörk choklad.'
FROM drinks WHERE name = 'Guinness Draught'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

-- ---- RUMS ----
INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'sv', '100% producerad och lagrad i Kuba från lokal sockerrörsmolasses. Näsa: mjuk bukett med toner av ek, melass och sockerrör. Välbalanserad och komplex smak: söt, mjuk och fruktig med en lätt citrusnot. Perfekt för Mojito och Daiquiri.'
FROM drinks WHERE name = 'Havana Club 3 ans'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'sv', 'Lagrad i ex-bourbonfat, denna rom avslöjar smakerna från det kubanska terroir: aromatisk tobak, söta tropiska frukter, melass, kryddor och vanilj. Exceptionell och delikat näsa med noter av kakao, vanilj, ceder och mild tobak. Intensiv, rund och sammetsmjuk smak.'
FROM drinks WHERE name = 'Havana Club 7 ans'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'sv', 'Elegant blandning av rumreserver lagrade upp till 12 år, främst i pot still och batch-alambik. Näsa: apelsinskal, toffee och lakrits. Smak: toner av fudge, ek och vanilj för ett långt och bestående finish. Världens nr 1 i volym i super premium-kategorin.'
FROM drinks WHERE name = 'Diplomatico Reserva Exclusiva'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'sv', 'Blandning av pot still- och kolonndestillerad rom, lagrad minst 12 år i det jamaicanska tropiska klimatet, kalkstenfiltrerat vatten, inga tillsatta aromer. Näsa: rostad ek, torkad frukt och hasselnöt. Smak: intensiv kakao, melass, apelsinskal, rik vanilj och kaffetoner. Långt, bittersött finish.'
FROM drinks WHERE name = 'Appleton Estate 12 ans'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'sv', 'AOC Martinique jordbruksrom destillerad från färsk sockerrörsjuice, lagrad 4 år i ex-bourbon och franska ekfat. Näsa: mokka, kakao, kanderad apelsin och vaniljstång. Mycket mjuk och balanserad smak, överväldigande noter av trä-vanilj och rostad kokosnöt.'
FROM drinks WHERE name = 'Rhum Clément VSOP'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'sv', 'AOC Martinique vit jordbruksrom, destillerad i Savalle-kolonn från sockerrörsjuice odlad på sluttningarna av Mont Pelée. Näsa: färsk lime, honung, sockerrörblomma och vit peppar. Mjuk och generös smak. Livlig, blommig och fruktig — perfekt i Ti''Punch.'
FROM drinks WHERE name = 'Rhum J.M Blanc 50'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'sv', 'En hyllning till 3 stora karibiska terroir: Barbados (rikedom), Trinidad (finhet) och Jamaica (struktur). Näsa: delikat brunt socker, honung, kaffeböna, bakverkskryddor, vanilj och kryddnejlika. Kexigt, bittersött och lätt smak. Snabbt och raffinerat finish. Perfekt för Daiquiri.'
FROM drinks WHERE name = 'Plantation 3 Stars'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'sv', 'Lätt och aromatisk rom lagrad 1-3 år i amerikanska ekfat, filtrerad med träkol för karakteristisk renhet och mildhet. Näsa: blommig och fruktig, noter av apelsinblomma och citrus. Smak: lätt, tropiska frukter, lätt sötma och subtil vanilj. Rent och friskt finish.'
FROM drinks WHERE name = 'Bacardi Carta Blanca'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'sv', 'Från världens äldsta rombränneri (1703). Blandning av romar lagrade 5-17 år i bourbon-, amerikansk whiskey- och cognacfat. Näsa: saltat karamell, rostad fikon, kryddnejlika och mörk choklad. Rund och komplex smak. Guldmedalj på San Francisco World Spirits 2025.'
FROM drinks WHERE name = 'Mount Gay XO'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'sv', 'Destillerad från det första pressandet av färsk sockerrörsjuice och lagrad på 2300m höjd med Sistema Solera i ex-bourbon-, sherry- och Pedro Ximénez-fat. Näsa: söt karamell, vanilj, kakao, butterscotch, karamelliserade cashewnötter. Komplex, generös och fyllig smak: torkad frukt, aprikos, ek, muskot och tobak.'
FROM drinks WHERE name = 'Zacapa 23'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

-- ---- WHISKIES ----
INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'sv', 'Lagrad i bourbon- och sherryfat. Fruktig näsa: färsk päron, grönt äpple, honung och vanilj. Mjuk och lätt krämig smak med stenfrukter, smör och kanel. Kort, sött finish.'
FROM drinks WHERE name = 'Glenfiddich 12 ans'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'sv', 'Ikonisk torfad single malt från Islay. Medicinsk näsa med torv, havsalger och Manuka-honung. Söt och aromatisk smak med noter av toffee, lönnsirap och mörk choklad. Långt, rökigt finish.'
FROM drinks WHERE name = 'Laphroaig 10 ans'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'sv', 'Lagrad i europeiska ekfat som tidigare använts för Jerez-sherry. Näsa: torkad frukt, kanderat apelsinskal, ek, ingefära och muskot. Smak: korintrosiner, ingefärssirap, kanel och vanilj.'
FROM drinks WHERE name = 'Macallan 12 ans Sherry Oak'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'sv', 'Blandning av whiskies lagrade minst 12 år. Näsa: mörka tropiska frukter och vanilj. Smak: djupa noter utvecklade i ekfat med krämig toffee. Finish: mjuk, uppvärmande rök — kännetecknet för huset Johnnie Walker.'
FROM drinks WHERE name = 'Johnnie Walker Black Label'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'sv', 'Filtrerad droppe för droppe genom 3 meter lönnkolträ och lagrad i nya vita ekfat. Balanserad och rund profil med noter av karamell, vanilj och trä, understruken av en lätt fruktarom. Anmärkningsvärd konsistens från flaska till flaska.'
FROM drinks WHERE name = 'Jack Daniel''s Old No.7'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'sv', 'Vetebourbon (rödvintervete istället för råg). Näsa: mjuk karamell, vanilj, brunt socker och blommiga noter. Lätt och silkeslen smak med karamell, vanilj och körsbär. Torrt finish med svartpeppar och lätt ek.'
FROM drinks WHERE name = 'Maker''s Mark'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'sv', 'Trippeldestillerad irländsk whiskey, en blandning av pot still och grain. Näsa: lätt blommig touch, kryddat trä och söta noter. Smak: perfekt balans av kryddor, nötter, vanilj och lätta sherrytoner. Exceptionellt mjuk textur.'
FROM drinks WHERE name = 'Jameson'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'sv', 'Blandning av malter och spannmål från destillerierna Yamazaki, Hakushu och Chita, lagrade i 5 typer av fat inklusive sällsynt Mizunara-ek. Näsa: blommig, ros, honung, yuzu och sandelträ. Silkeslen smak: vit persika, aprikos, mjölkchoklad och mjuka kryddor.'
FROM drinks WHERE name = 'Hibiki Japanese Harmony'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'sv', 'Japans första single malt, lagrad i amerikanska, spanska (Oloroso sherry) och japanska Mizunara-ekfat. Näsa: persika, ananas, grapefrukt och jasmin. Fruktig och kryddig smak: aprikos, kokosnöt, kryddnejlika och Mizunara-ekrök.'
FROM drinks WHERE name = 'Yamazaki 12 ans'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'sv', 'Ikonisk kust-single-malt, en av Diageos Classic Malts. Näsa: varm och söt, fruktig (mogen stenfrukter, fruktkaka) med spannmål och apelsinnoter, sedan lätt saltighet och rök. Tät och omslutande smak: fruktkaka, apelsinskal, kryddnejlika och grönt äpple. Långt finish med tanniner av mörk choklad.'
FROM drinks WHERE name = 'Oban 14 ans'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'sv', 'Japansk blandad whisky producerad av San Foods Co. i Yamanashi-prefekturen. Lätt och blommig näsa med fruktiga noter. Balanserad smak mellan vediga, blommiga noter och en lätt honungssöt fruktig touch. Mjukt och diskret finish. Perfekt som Highball med kolsyrat vatten och ett citronskal.'
FROM drinks WHERE name = 'Akanagi'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;
