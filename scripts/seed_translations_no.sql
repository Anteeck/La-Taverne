-- ============================================================
-- SEED translations NO
-- ============================================================

-- ---- BEERS ----
INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'no', 'Håndverksmessig lyst øl, gjæret på flasken, med noter av sitrus, koriander og gjær.'
FROM drinks WHERE name = 'La Chouffe Blonde'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'no', 'Gyllen klosterøl med fruktige og krydrede aromaer og en lett maltsødme.'
FROM drinks WHERE name = 'Leffe Blonde'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'no', 'Ufiltrert hveteøl med noter av appelsin og koriander, svært forfriskende.'
FROM drinks WHERE name = 'Hoegaarden Blanche'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'no', 'Frisk og lett bitter lager, et ikon innen internasjonalt øl.'
FROM drinks WHERE name = 'Heineken'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'no', 'Sertifisert klosterlyst øl med aromaer av honning, frukt og blomstret humle.'
FROM drinks WHERE name = 'Grimbergen Blonde'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'no', 'Stort trappistøl med mahognifarge og komplekse aromaer av tørket frukt og krydder.'
FROM drinks WHERE name = 'Chimay Bleue'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'no', 'Belgisk sterkt lyst øl med høy gjæring, sjenerøst skum og karakteristisk tørr bitterhet.'
FROM drinks WHERE name = 'Duvel'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'no', 'Tripel brygget med tre korn (bygg, hvete, havre), med aromaer av vanilje og frukt.'
FROM drinks WHERE name = 'Tripel Karmeliet'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'no', 'Unikt trappistøl, gjæret igjen med ville gjærceller, med tørr og fruktig bitterhet.'
FROM drinks WHERE name = 'Orval'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'no', 'Ikonisk stout med kremet skum, aromaer av kaffe og mørk sjokolade.'
FROM drinks WHERE name = 'Guinness Draught'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

-- ---- RUMS ----
INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'no', '100% produsert og modnet på Cuba fra lokal sukkerrørmelasse. Nese: myk bukett med toner av eik, melasse og sukkerrør. Velbalansert og kompleks smak: søt, myk og fruktig med en lett sitrusnote. Ideell til Mojito og Daiquiri.'
FROM drinks WHERE name = 'Havana Club 3 ans'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'no', 'Modnet på ex-bourbonfat, avslører denne rommen smakene fra det kubanske terroir: aromatisk tobakk, søte tropiske frukter, melasse, krydder og vanilje. Eksepsjonell og delikat nese med noter av kakao, vanilje, seder og mild tobakk. Intens, rund og fløyelsmyk smak.'
FROM drinks WHERE name = 'Havana Club 7 ans'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'no', 'Elegant blanding av rommreserver modnet opptil 12 år, primært i pot still og batch-alambik. Nese: appelsinskall, toffee og lakris. Smak: noter av fudge, eik og vanilje for en lang og vedvarende avslutning. Verdens nr. 1 i volum i super premium-kategorien.'
FROM drinks WHERE name = 'Diplomatico Reserva Exclusiva'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'no', 'Blanding av pot still og kolonnedestillert rom, modnet minimum 12 år i det jamaicanske tropiske klimaet, kalksteinfiltrert vann, ingen tilsatte aromaer. Nese: ristet eik, tørket frukt og hasselnøtt. Smak: intens kakao, melasse, appelsinskall, rik vanilje og kaffetoner. Lang, bittersøt avslutning.'
FROM drinks WHERE name = 'Appleton Estate 12 ans'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'no', 'AOC Martinique landbruksrom destillert fra fersk sukkerrørjuice, modnet 4 år på ex-bourbon og franske eikefat. Nese: mokka, kakao, kandisert appelsin og vaniljestang. Svært myk og balansert smak, overveldende noter av trévanilje og ristet kokosnøtt.'
FROM drinks WHERE name = 'Rhum Clément VSOP'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'no', 'AOC Martinique hvit landbruksrom, destillert i Savalle-kolonne fra sukkerrørjuice dyrket på skråningene av Mont Pelée. Nese: fersk lime, honning, sukkerrørblomst og hvit pepper. Myk og sjenerøs smak. Livlig, blomstret og fruktig — ideell i Ti''Punch.'
FROM drinks WHERE name = 'Rhum J.M Blanc 50'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'no', 'En hyllest til 3 store karibiske terroir: Barbados (rikdom), Trinidad (finesse) og Jamaica (struktur). Nese: delikat brunt sukker, honning, kaffebønne, bakverkskrydder, vanilje og nellik. Kjeksagtig, bittersøt og lett smak. Rask og raffinert avslutning. Perfekt til Daiquiri.'
FROM drinks WHERE name = 'Plantation 3 Stars'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'no', 'Lett og aromatisk rom modnet 1-3 år på amerikanske eikefat, filtrert med trekull for karakteristisk renhet og mildhet. Nese: blomstret og fruktig, noter av appelsinblomst og sitrus. Smak: lett, tropiske frukter, lett sødme og subtil vanilje. Ren og frisk avslutning.'
FROM drinks WHERE name = 'Bacardi Carta Blanca'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'no', 'Fra verdens eldste rombrenneri (1703). Blanding av rom modnet 5-17 år på bourbon-, amerikansk whiskey- og cognacfat. Nese: saltet karamell, ristet fiken, nellik og mørk sjokolade. Rund og kompleks smak. Gullmedalje ved San Francisco World Spirits 2025.'
FROM drinks WHERE name = 'Mount Gay XO'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'no', 'Destillert fra det første pressingen av fersk sukkerrørjuice og modnet på 2300m høyde med Sistema Solera på ex-bourbon-, sherry- og Pedro Ximénez-fat. Nese: søt karamell, vanilje, kakao, butterscotch, karamelliserte cashewnøtter. Kompleks, sjenerøs og fyldig smak: tørket frukt, aprikos, eik, muskat og tobakk.'
FROM drinks WHERE name = 'Zacapa 23'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

-- ---- WHISKIES ----
INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'no', 'Modnet på bourbon- og sherryfat. Fruktig nese: fersk pære, grønt eple, honning og vanilje. Myk og lett kremet smak med steinfrukt, smør og kanel. Kort, søt avslutning.'
FROM drinks WHERE name = 'Glenfiddich 12 ans'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'no', 'Ikonisk torvete single malt fra Islay. Medisinsk nese med torv, tang og Manuka-honning. Søt og aromatisk smak med noter av toffee, lønnesirup og mørk sjokolade. Lang, røykfylt avslutning.'
FROM drinks WHERE name = 'Laphroaig 10 ans'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'no', 'Modnet på europeiske eikefat tidligere brukt til Jerez-sherry. Nese: tørket frukt, kandisert appelsinskall, eik, ingefær og muskat. Smak: korintrosiner, ingefærsirup, kanel og vanilje.'
FROM drinks WHERE name = 'Macallan 12 ans Sherry Oak'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'no', 'Blanding av whiskies modnet minimum 12 år. Nese: mørke tropiske frukter og vanilje. Smak: dype noter utviklet i eikefat med kremet toffee. Avslutning: myk, opvarmende røyk — kjennetegnet for huset Johnnie Walker.'
FROM drinks WHERE name = 'Johnnie Walker Black Label'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'no', 'Filtrert dråpe for dråpe gjennom 3 meter lønnkull og modnet på nye hvite eikefat. Balansert og rund profil med noter av karamell, vanilje og tre, understreket av en lett fruktig aroma. Bemerkelsesverdig konsistens fra flaske til flaske.'
FROM drinks WHERE name = 'Jack Daniel''s Old No.7'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'no', 'Hvetebourbon (rød vinterhvete i stedet for rug). Nese: myk karamell, vanilje, brunt sukker og blomstrede noter. Lett og silkemyk smak med karamell, vanilje og kirsebær. Tørr avslutning med sort pepper og lett eik.'
FROM drinks WHERE name = 'Maker''s Mark'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'no', 'Tre ganger destillert irsk whiskey, en blanding av pot still og grain. Nese: lett blomstret touch, krydret tre og søte noter. Smak: perfekt balanse mellom krydder, nøtter, vanilje og lette sherrynoter. Eksepsjonelt myk tekstur.'
FROM drinks WHERE name = 'Jameson'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'no', 'Blanding av malt og korn fra destilleriene Yamazaki, Hakushu og Chita, modnet i 5 typer fat inkludert sjelden Mizunara-eik. Nese: blomstret, rose, honning, yuzu og sandeltre. Silkemyk smak: hvit fersken, aprikos, melkesjokolade og milde krydder.'
FROM drinks WHERE name = 'Hibiki Japanese Harmony'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'no', 'Japans første single malt, modnet på amerikanske, spanske (Oloroso sherry) og japanske Mizunara-eikefat. Nese: fersken, ananas, grapefrukt og jasmin. Fruktig og krydret smak: aprikos, kokosnøtt, nellik og Mizunara-eikrøyk.'
FROM drinks WHERE name = 'Yamazaki 12 ans'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'no', 'Ikonisk kyst-single-malt, en av Diageos Classic Malts. Nese: varm og søt, fruktig (modne steinfrukt, fruktkake) med korn og appelsinnoder, deretter lett saltighet og røyk. Tett og omsluttende smak: fruktkake, appelsinskall, nellik og grønt eple. Lang avslutning, tanniner av mørk sjokolade.'
FROM drinks WHERE name = 'Oban 14 ans'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'no', 'Japansk blended whisky produsert av San Foods Co. i Yamanashi-prefekturet. Lett og blomstret nese med fruktige noter. Balansert smak mellom vedaktige, blomstrete noter og en lett honningssøt fruktig touch. Myk og diskret avslutning. Ideell som Highball med kullsyreholdig vann og et sitronskall.'
FROM drinks WHERE name = 'Akanagi'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;
