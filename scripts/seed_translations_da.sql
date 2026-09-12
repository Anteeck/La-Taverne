-- ============================================================
-- SEED translations DA
-- ============================================================

-- ---- BEERS ----
INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'da', 'Håndværksbrygget blondt øl, gæret på flasken, med noter af citrus, koriander og gær.'
FROM drinks WHERE name = 'La Chouffe Blonde'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'da', 'Gyldent klosterøl med frugtige og krydrede aromaer og en let maltsødme.'
FROM drinks WHERE name = 'Leffe Blonde'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'da', 'Ufiltreret hvedeøl med noter af appelsin og koriander, meget forfriskende.'
FROM drinks WHERE name = 'Hoegaarden Blanche'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'da', 'Frisk og let bitter lager, et ikon inden for internationalt øl.'
FROM drinks WHERE name = 'Heineken'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'da', 'Certificeret klosterblondt med aromaer af honning, frugt og blomstret humle.'
FROM drinks WHERE name = 'Grimbergen Blonde'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'da', 'Stort trappistøl med mahognifarvede robe og komplekse aromaer af tørret frugt og krydderier.'
FROM drinks WHERE name = 'Chimay Bleue'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'da', 'Belgisk stærkt blondt øl med høj gæring, generøst skum og karakteristisk tør bitterhed.'
FROM drinks WHERE name = 'Duvel'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'da', 'Tripel brygget med tre korn (byg, hvede, havre), med aromaer af vanilje og frugt.'
FROM drinks WHERE name = 'Tripel Karmeliet'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'da', 'Unikt trappistøl, gæret igen med vilde gærceller, med tør og frugtig bitterhed.'
FROM drinks WHERE name = 'Orval'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'da', 'Ikonisk stout med cremet skum, aromaer af kaffe og mørk chokolade.'
FROM drinks WHERE name = 'Guinness Draught'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

-- ---- RUMS ----
INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'da', '100% fremstillet og lagret på Cuba fra lokal sukkerrørsmelasse. Næse: blød buket med toner af eg, melasse og sukkerrør. Velafbalanceret og kompleks smag: sød, blød og frugtig med en let citrusnote. Ideel til Mojito og Daiquiri.'
FROM drinks WHERE name = 'Havana Club 3 ans'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'da', 'Lagret på ex-bourbonfade, afslører denne rom smagene fra det cubanske terroir: aromatisk tobak, søde tropiske frugter, melasse, krydderier og vanilje. Exceptionel og delikat næse med noter af kakao, vanilje, ceder og mild tobak. Intens, rund og fløjlsblød smag.'
FROM drinks WHERE name = 'Havana Club 7 ans'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'da', 'Elegant blanding af romreserver lagret op til 12 år, primært i pot still og batch-alembik. Næse: appelsinskal, toffee og lakrids. Smag: noter af fudge, eg og vanilje for en lang og vedvarende afslutning. Verdens nr. 1 i volumen i super premium-kategorien.'
FROM drinks WHERE name = 'Diplomatico Reserva Exclusiva'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'da', 'Blanding af pot still og kolonnedestilleret rom, lagret mindst 12 år i det jamaicanske tropiske klima, kalkstensfiltreret vand, ingen tilsatte aromaer. Næse: ristet eg, tørret frugt og hasselnød. Smag: intens kakao, melasse, appelsinskal, rig vanilje og kaffetoner. Lang, bittersød afslutning.'
FROM drinks WHERE name = 'Appleton Estate 12 ans'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'da', 'AOC Martinique landbrugsrom destilleret fra frisk sukkerrørsjuice, lagret 4 år på ex-bourbon og franske egefade. Næse: mokka, kakao, kandiseret appelsin og vaniljestang. Meget blød og afbalanceret smag, overvældende noter af træ-vanilje og ristet kokosnød.'
FROM drinks WHERE name = 'Rhum Clément VSOP'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'da', 'AOC Martinique hvid landbrugsrom, destilleret i Savalle-kolonne fra sukkerrørsjuice dyrket på skråningerne af Mont Pelée. Næse: frisk lime, honning, sukkerrørsblomst og hvid peber. Blød og generøs smag. Livlig, blomstret og frugtig — ideel i Ti''Punch.'
FROM drinks WHERE name = 'Rhum J.M Blanc 50'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'da', 'En hyldest til 3 store caribiske terroir: Barbados (rigdom), Trinidad (finesse) og Jamaica (struktur). Næse: delikat brunt sukker, honning, kaffeböne, bagværkskrydderier, vanilje og nelliker. Kageagtig, bittersød og let smag. Hurtig og raffineret afslutning. Perfekt til Daiquiri.'
FROM drinks WHERE name = 'Plantation 3 Stars'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'da', 'Let og aromatisk rom lagret 1-3 år på amerikanske egefade, filtreret med trækul for karakteristisk renhed og blødhed. Næse: blomstret og frugtig, noter af appelsinblomst og citrus. Smag: let, tropiske frugter, let sødme og subtil vanilje. Ren og frisk afslutning.'
FROM drinks WHERE name = 'Bacardi Carta Blanca'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'da', 'Fra verdens ældste rombrænderi (1703). Blanding af rom lagret 5-17 år på bourbon-, amerikansk whiskey- og cognacfade. Næse: saltet karamel, ristet figen, nellike og mørk chokolade. Rund og kompleks smag. Guldmedalje ved San Francisco World Spirits 2025.'
FROM drinks WHERE name = 'Mount Gay XO'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'da', 'Destilleret fra den første presning af frisk sukkerrørsjuice og lagret på 2300m højde med Sistema Solera på ex-bourbon-, sherry- og Pedro Ximénez-fade. Næse: sød karamel, vanilje, kakao, butterscotch, karamelliserede cashewnødder. Kompleks, generøs og fyldig smag: tørret frugt, abrikos, eg, muskat og tobak.'
FROM drinks WHERE name = 'Zacapa 23'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

-- ---- WHISKIES ----
INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'da', 'Lagret på bourbon- og sherryfade. Frugtig næse: frisk pære, grønt æble, honning og vanilje. Blød og let cremet smag med stenfrugter, smør og kanel. Kort, sød afslutning.'
FROM drinks WHERE name = 'Glenfiddich 12 ans'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'da', 'Ikonisk tørvet single malt fra Islay. Medicinsk næse med tørv, havtang og Manuka-honning. Sød og aromatisk smag med noter af toffee, ahornsirup og mørk chokolade. Lang, røget afslutning.'
FROM drinks WHERE name = 'Laphroaig 10 ans'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'da', 'Lagret på europæiske egefade tidligere brugt til Jerez-sherry. Næse: tørret frukt, kandiseret appelsinskal, eg, ingefær og muskat. Smag: korintrosiner, ingefærsirup, kanel og vanilje.'
FROM drinks WHERE name = 'Macallan 12 ans Sherry Oak'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'da', 'Blanding af whiskies lagret mindst 12 år. Næse: mørke tropiske frugter og vanilje. Smag: dybe noter udviklet i egefade med cremet toffee. Afslutning: blød, opvarmende røg — kendetegnet for huset Johnnie Walker.'
FROM drinks WHERE name = 'Johnnie Walker Black Label'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'da', 'Filtreret dråbe for dråbe gennem 3 meter ahorntrækul og lagret på nye hvide egefade. Afbalanceret og rund profil med noter af karamel, vanilje og træ, understreget af en let frugtig aroma. Bemærkelsesværdig konsistens fra flaske til flaske.'
FROM drinks WHERE name = 'Jack Daniel''s Old No.7'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'da', 'Hvedebourbon (rød vinterhvede i stedet for rug). Næse: blød karamel, vanilje, brunt sukker og blomstrede noter. Let og silkeblød smag med karamel, vanilje og kirsebær. Tør afslutning med sort peber og let eg.'
FROM drinks WHERE name = 'Maker''s Mark'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'da', 'Tredobbelt destilleret irsk whiskey, en blanding af pot still og grain. Næse: let blomstret touch, krydret træ og søde noter. Smag: perfekt balance af krydderier, nødder, vanilje og lette sherrytoner. Exceptionelt blød tekstur.'
FROM drinks WHERE name = 'Jameson'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'da', 'Blanding af malte og korn fra destillerierne Yamazaki, Hakushu og Chita, lagret i 5 typer fade inklusiv sjælden Mizunara-eg. Næse: blomstret, rose, honning, yuzu og sandeltræ. Silkeblød smag: hvid fersken, abrikos, mælkechokolade og bløde krydderier.'
FROM drinks WHERE name = 'Hibiki Japanese Harmony'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'da', 'Japans første single malt, lagret på amerikanske, spanske (Oloroso sherry) og japanske Mizunara-egefade. Næse: fersken, ananas, grapefrugt og jasmin. Frugtig og krydret smag: abrikos, kokosnød, nellike og Mizunara-egerøg.'
FROM drinks WHERE name = 'Yamazaki 12 ans'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'da', 'Ikonisk kyst-single-malt, en af Diageos Classic Malts. Næse: varm og sød, frugtig (modne stenfrugter, frugtkage) med korn og appelsinnoder, derefter let saltighed og røg. Tæt og omsluttende smag: frugtkage, appelsinskal, nellike og grønt æble. Lang afslutning, tanniner af mørk chokolade.'
FROM drinks WHERE name = 'Oban 14 ans'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'da', 'Japansk blended whisky produceret af San Foods Co. i Yamanashi-præfekturet. Let og blomstret næse med frugtige noter. Afbalanceret smag mellem vedagtige, blomstrete noter og en let honningssød frugtig touch. Blød og diskret afslutning. Ideel som Highball med danskvand og et citronskræl.'
FROM drinks WHERE name = 'Akanagi'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;
